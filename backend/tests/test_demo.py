import json

from app import topics
from app.assistant import DemoAssistant, make_assistant
from app.config import get_settings
from app.main import app
from app.routers.chat import get_assistant, get_index
from tests.conftest import auth, signup


class NoIndex:
    def search(self, question, limit=5):
        return []


def events(r):
    return [json.loads(l[6:]) for l in r.text.splitlines() if l.startswith("data: ")]


def test_topics_match_and_urgent_wins():
    assert topics.match("I feel so queasy").id == "nausea"
    assert topics.match("nausea and severe stomach pain").id == "urgent"
    assert topics.match("hello") is None
    assert topics.follow_ups("hello") == topics.DEFAULT_FOLLOW_UPS


def test_auto_mode_uses_demo_without_key(monkeypatch):
    for var in ("ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN"):
        monkeypatch.delenv(var, raising=False)
    monkeypatch.setattr(get_settings(), "anthropic_api_key", "")
    assert isinstance(make_assistant(), DemoAssistant)


def test_signed_in_chat_works_in_demo_mode_with_suggestions(client):
    app.dependency_overrides[get_assistant] = lambda: DemoAssistant(delay=0)
    app.dependency_overrides[get_index] = lambda: NoIndex()
    token = signup(client)
    convo = client.post("/api/conversations", headers=auth(token)).json()
    evs = events(client.post(f"/api/conversations/{convo['id']}/messages",
                             json={"content": "What helps with nausea?"}, headers=auth(token)))
    text = "".join(e["text"] for e in evs if e["type"] == "delta")
    assert "Nausea is one of the most common" in text
    assert [e["type"] for e in evs][-2:] == ["suggestions", "done"]


def test_public_demo_chat_streams_and_is_rate_limited(client, monkeypatch):
    app.dependency_overrides[get_index] = lambda: NoIndex()
    monkeypatch.setattr("app.routers.demo._demo", DemoAssistant(delay=0))
    monkeypatch.setattr(get_settings(), "public_demo_limit", 2)
    r = client.post("/api/demo/chat", json={"content": "I'm constipated"})
    assert "Constipation" in "".join(e.get("text", "") for e in events(r))
    assert client.post("/api/demo/chat", json={"content": "hi"}).status_code == 200
    assert client.post("/api/demo/chat", json={"content": "hi"}).status_code == 429


def test_health_reports_mode(client):
    assert client.get("/api/health").json()["assistant"] in ("demo", "claude")
