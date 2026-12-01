"""WebRTC support: ICE server configuration and the signaling channel for 1:1 calls.

Media never passes through this server. Browsers exchange SDP offers/answers and ICE
candidates over the WebSocket below, then connect peer-to-peer (or via the TURN relay when a
direct path is blocked). Rooms live in memory, so run a single backend process, or replace
`RoomHub` with a Redis pub/sub version to scale out.
"""

import asyncio
import json
import base64
import hashlib
import hmac
import re
import secrets
import time

from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect, status
from pydantic import BaseModel

from app import db as dbmod
from app.config import get_settings
from app.models import User
from app.security import current_user, user_from_token

router = APIRouter(prefix="/api/rtc", tags=["rtc"])

ROOM_ID = re.compile(r"^[A-Za-z0-9_-]{6,40}$")
ROOM_CAPACITY = 2
RELAYED = {"offer", "answer", "candidate", "media-state", "hangup"}
MAX_MESSAGE_BYTES = 64 * 1024


class IceServer(BaseModel):
    urls: list[str]
    username: str | None = None
    credential: str | None = None


class IceConfig(BaseModel):
    iceServers: list[IceServer]
    ttl: int


def turn_credentials(user_id: int, secret: str, ttl: int, now: float | None = None) -> tuple[str, str]:
    """Time-limited TURN credentials (the coturn "TURN REST API" / use-auth-secret scheme):
    username = "<expiry>:<user>", password = base64(HMAC-SHA1(secret, username))."""
    username = f"{int((now or time.time()) + ttl)}:{user_id}"
    digest = hmac.new(secret.encode(), username.encode(), hashlib.sha1).digest()
    return username, base64.b64encode(digest).decode()


@router.get("/ice-servers", response_model=IceConfig)
def ice_servers(user: User = Depends(current_user)):
    s = get_settings()
    servers = [IceServer(urls=s.stun_url_list)] if s.stun_url_list else []
    if s.turn_url_list and s.turn_secret:
        username, credential = turn_credentials(user.id, s.turn_secret, s.turn_ttl_seconds)
        servers.append(IceServer(urls=s.turn_url_list, username=username, credential=credential))
    return IceConfig(iceServers=servers, ttl=s.turn_ttl_seconds)


@router.post("/rooms", status_code=status.HTTP_201_CREATED)
def create_room(user: User = Depends(current_user)):
    return {"room_id": secrets.token_urlsafe(9)}


class Peer:
    def __init__(self, ws: WebSocket, user: User):
        self.ws = ws
        self.id = secrets.token_hex(4)
        self.user_id = user.id
        self.name = user.name

    def public(self) -> dict:
        return {"id": self.id, "name": self.name}


class RoomHub:
    def __init__(self):
        self.rooms: dict[str, dict[str, Peer]] = {}
        self.lock = asyncio.Lock()

    async def join(self, room_id: str, peer: Peer) -> list[Peer] | None:
        async with self.lock:
            room = self.rooms.setdefault(room_id, {})
            if len(room) >= ROOM_CAPACITY:
                return None
            others = list(room.values())
            room[peer.id] = peer
            return others

    async def leave(self, room_id: str, peer: Peer) -> list[Peer]:
        async with self.lock:
            room = self.rooms.get(room_id, {})
            room.pop(peer.id, None)
            if not room:
                self.rooms.pop(room_id, None)
            return list(room.values())

    def others(self, room_id: str, peer: Peer) -> list[Peer]:
        return [p for p in self.rooms.get(room_id, {}).values() if p.id != peer.id]


hub = RoomHub()


async def _send(peer: Peer, payload: dict) -> None:
    try:
        await peer.ws.send_json(payload)
    except Exception:  # the peer is going away; its own handler cleans up
        pass


@router.websocket("/ws/{room_id}")
async def signaling(ws: WebSocket, room_id: str):
    """Connect with ?token=<JWT> (browsers can't set headers on WebSockets).

    Server -> client: joined {self, peers}, peer-joined {peer}, peer-left {peer}, room-full, error.
    Client -> server: offer / answer / candidate / media-state / hangup, each optionally with
    "to": <peer id>; the server adds "from" and forwards it to the other peer(s) in the room.
    """
    with dbmod.SessionLocal() as db:
        user = user_from_token(ws.query_params.get("token", ""), db)
    if user is None or not ROOM_ID.match(room_id):
        await ws.close(code=status.WS_1008_POLICY_VIOLATION)
        return
    await ws.accept()
    peer = Peer(ws, user)
    existing = await hub.join(room_id, peer)
    if existing is None:
        await ws.send_json({"type": "room-full"})
        await ws.close()
        return
    await ws.send_json({"type": "joined", "self": peer.public(), "peers": [p.public() for p in existing]})
    for other in existing:
        await _send(other, {"type": "peer-joined", "peer": peer.public()})
    try:
        while True:
            raw = await ws.receive_text()
            if len(raw) > MAX_MESSAGE_BYTES:
                await ws.send_json({"type": "error", "message": "message too large"})
                continue
            try:
                msg = json.loads(raw)
            except ValueError:
                await ws.send_json({"type": "error", "message": "invalid JSON"})
                continue
            if not isinstance(msg, dict) or msg.get("type") not in RELAYED:
                if isinstance(msg, dict) and msg.get("type") == "ping":
                    await ws.send_json({"type": "pong"})
                else:
                    await ws.send_json({"type": "error", "message": "unknown message type"})
                continue
            msg["from"] = peer.id
            target = msg.pop("to", None)
            for other in hub.others(room_id, peer):
                if target in (None, other.id):
                    await _send(other, msg)
    except WebSocketDisconnect:
        pass
    finally:
        for other in await hub.leave(room_id, peer):
            await _send(other, {"type": "peer-left", "peer": peer.public()})
