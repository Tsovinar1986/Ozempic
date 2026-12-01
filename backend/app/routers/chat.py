import json
import logging
from functools import lru_cache

import anthropic
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.orm import Session
from starlette.concurrency import run_in_threadpool

from app import db as dbmod
from app import topics
from app.assistant import Assistant, make_assistant, profile_note
from app.config import get_settings
from app.db import get_db
from app.knowledge import ExperienceIndex
from app.models import Conversation, Message, User, utcnow
from app.schemas import ConversationDetail, ConversationOut, SendMessage
from app.security import current_user

router = APIRouter(prefix="/api/conversations", tags=["chat"])
log = logging.getLogger(__name__)
HISTORY_LIMIT = 40


@lru_cache
def get_assistant() -> Assistant:
    return make_assistant()


@lru_cache
def get_index() -> ExperienceIndex:
    return ExperienceIndex(get_settings().data_dir)


def _owned(db: Session, user: User, conversation_id: int) -> Conversation:
    convo = db.get(Conversation, conversation_id)
    if not convo or convo.user_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Conversation not found")
    return convo


@router.get("", response_model=list[ConversationOut])
def list_conversations(user: User = Depends(current_user), db: Session = Depends(get_db)):
    return db.scalars(select(Conversation).where(Conversation.user_id == user.id)
                      .order_by(Conversation.updated_at.desc())).all()


@router.post("", response_model=ConversationOut, status_code=status.HTTP_201_CREATED)
def create_conversation(user: User = Depends(current_user), db: Session = Depends(get_db)):
    convo = Conversation(user_id=user.id)
    db.add(convo)
    db.commit()
    return convo


@router.get("/{conversation_id}", response_model=ConversationDetail)
def get_conversation(conversation_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    return _owned(db, user, conversation_id)


@router.delete("/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(conversation_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    db.delete(_owned(db, user, conversation_id))
    db.commit()


def _sse(payload: dict) -> str:
    return f"data: {json.dumps(payload)}\n\n"


@router.post("/{conversation_id}/messages")
async def send_message(
    conversation_id: int,
    body: SendMessage,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
    assistant: Assistant = Depends(get_assistant),
    index: ExperienceIndex = Depends(get_index),
):
    """Save the user's message and stream the reply as server-sent events:
    {"type":"sources"}, then {"type":"delta","text":...}..., then {"type":"suggestions"} and
    {"type":"done"}, or {"type":"error"}."""
    convo = _owned(db, user, conversation_id)
    history = [{"role": m.role, "content": m.content} for m in convo.messages[-HISTORY_LIMIT:]]
    question = body.content.strip()
    db.add(Message(conversation_id=convo.id, role="user", content=question))
    if convo.title == "New chat":
        convo.title = question[:60] + ("…" if len(question) > 60 else "")
    convo.updated_at = utcnow()
    db.commit()
    note = profile_note(user.profile, user.name)

    async def events():
        experiences = await run_in_threadpool(index.search, question)
        yield _sse({"type": "sources", "items": [
            {"subreddit": e.subreddit, "date": e.date, "url": e.url, "excerpt": e.text[:220]}
            for e in experiences
        ]})
        parts: list[str] = []
        try:
            async for text in assistant.stream(system_note=note, history=history,
                                               question=question, experiences=experiences):
                parts.append(text)
                yield _sse({"type": "delta", "text": text})
        except anthropic.RateLimitError:
            yield _sse({"type": "error", "message": "Cadence is busy right now. Please try again in a moment."})
        except (anthropic.APIStatusError, anthropic.APIConnectionError) as e:
            log.exception("Claude request failed: %s", e)
            yield _sse({"type": "error", "message": "Something went wrong reaching the assistant. Please try again."})
        # Save whatever was produced, even when the stream was cut short.
        if parts:
            with dbmod.SessionLocal() as s:
                msg = Message(conversation_id=conversation_id, role="assistant", content="".join(parts))
                s.add(msg)
                s.commit()
                message_id = msg.id
            yield _sse({"type": "suggestions", "items": topics.follow_ups(question)})
            yield _sse({"type": "done", "message_id": message_id})

    return StreamingResponse(events(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
