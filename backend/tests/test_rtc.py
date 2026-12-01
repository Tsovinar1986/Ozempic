import base64
import hashlib
import hmac

import pytest
from starlette.websockets import WebSocketDisconnect

from app.config import get_settings
from app.routers.rtc import turn_credentials
from tests.conftest import auth, signup


def test_turn_credentials_follow_coturn_rest_scheme():
    user, pw = turn_credentials(7, "s3cret", 600, now=1_000)
    assert user == "1600:7"
    assert pw == base64.b64encode(hmac.new(b"s3cret", b"1600:7", hashlib.sha1).digest()).decode()


def test_ice_servers_include_turn_only_when_configured(client, monkeypatch):
    token = signup(client)
    servers = client.get("/api/rtc/ice-servers", headers=auth(token)).json()["iceServers"]
    assert len(servers) == 1 and servers[0]["urls"][0].startswith("stun:")
    s = get_settings()
    monkeypatch.setattr(s, "turn_urls", "turn:turn.example.com:3478")
    monkeypatch.setattr(s, "turn_secret", "abc")
    servers = client.get("/api/rtc/ice-servers", headers=auth(token)).json()["iceServers"]
    assert servers[1]["urls"] == ["turn:turn.example.com:3478"] and servers[1]["credential"]


def test_signaling_relays_between_two_peers_and_limits_room(client):
    a, b, c = signup(client), signup(client, email="b@example.com", name="Bo"), signup(client, email="c@example.com")
    room = client.post("/api/rtc/rooms", headers=auth(a)).json()["room_id"]
    with client.websocket_connect(f"/api/rtc/ws/{room}?token={a}") as wa:
        joined = wa.receive_json()
        assert joined["type"] == "joined" and joined["peers"] == []
        with client.websocket_connect(f"/api/rtc/ws/{room}?token={b}") as wb:
            jb = wb.receive_json()
            assert [p["name"] for p in jb["peers"]] == ["Ana Smith"]
            assert wa.receive_json() == {"type": "peer-joined", "peer": jb["self"]}

            wb.send_json({"type": "offer", "sdp": "v=0..."})
            got = wa.receive_json()
            assert got == {"type": "offer", "sdp": "v=0...", "from": jb["self"]["id"]}
            wa.send_json({"type": "answer", "sdp": "v=0 answer", "to": jb["self"]["id"]})
            assert wb.receive_json()["type"] == "answer"
            wa.send_json({"type": "bogus"})
            assert wa.receive_json()["type"] == "error"

            with client.websocket_connect(f"/api/rtc/ws/{room}?token={c}") as wc:
                assert wc.receive_json() == {"type": "room-full"}
        assert wa.receive_json()["type"] == "peer-left"


def test_signaling_rejects_bad_token(client):
    with pytest.raises(WebSocketDisconnect):
        with client.websocket_connect("/api/rtc/ws/someroom?token=bad") as ws:
            ws.receive_json()
