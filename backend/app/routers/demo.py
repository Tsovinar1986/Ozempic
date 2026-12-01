"""Public "try Cadence" chat for the website's chat bubble: no account, nothing stored, built-in
demo answers only (it never calls Claude, so it can't run up a bill), rate-limited per visitor."""

import time
from collections import defaultdict, deque

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from starlette.concurrency import run_in_threadpool

from app import topics
from app.assistant import DemoAssistant
from app.config import get_settings
from app.knowledge import ExperienceIndex
from app.routers.chat import _sse, get_index

router = APIRouter(prefix="/api/demo", tags=["demo"])
WINDOW_S = 600
_hits: dict[str, deque[float]] = defaultdict(deque)
_demo = DemoAssistant()


class DemoMessage(BaseModel):
    content: str = Field(min_length=1, max_length=1000)


def rate_limit(request: Request) -> None:
    key = request.client.host if request.client else "unknown"
    now = time.monotonic()
    hits = _hits[key]
    while hits and now - hits[0] > WINDOW_S:
        hits.popleft()
    if len(hits) >= get_settings().public_demo_limit:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS,
                            "You've tried a lot of questions! Create a free account to keep chatting.")
    hits.append(now)
    if len(_hits) > 10_000:  # forget idle visitors
        for k in [k for k, v in _hits.items() if not v or now - v[-1] > WINDOW_S]:
            _hits.pop(k, None)


@router.post("/chat", dependencies=[Depends(rate_limit)])
async def demo_chat(body: DemoMessage, index: ExperienceIndex = Depends(get_index)):
    question = body.content.strip()

    async def events():
        experiences = await run_in_threadpool(index.search, question, 3)
        async for text in _demo.stream(system_note="", history=[], question=question, experiences=experiences):
            yield _sse({"type": "delta", "text": text})
        yield _sse({"type": "suggestions", "items": topics.follow_ups(question)})
        yield _sse({"type": "done"})

    return StreamingResponse(events(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
