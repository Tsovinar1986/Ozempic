import json

from app.knowledge import Experience
from app.routers.chat import get_assistant, get_index
from app.main import app
from tests.conftest import auth, signup


class FakeAssistant:
    def __init__(self):
        self.calls = []

    async def stream(self, *, system_note, history, question, experiences):
        self.calls.append({"note": system_note, "history": history, "question": question,
                           "experiences": experiences})
        for part in ("Many people ", "feel nausea early on."):
            yield part


class FakeIndex:
    def search(self, question, limit=5):
        return [Experience("Ozempic", "2025-05-01", "Nausea faded after week 3 for me.", 12,
                           "https://www.reddit.com/r/Ozempic/x")]


def events(response):
    return [json.loads(line[6:]) for line in response.text.splitlines() if line.startswith("data: ")]


def test_streams_reply_saves_messages_and_uses_profile(client):
    fake = FakeAssistant()
    app.dependency_overrides[get_assistant] = lambda: fake
    app.dependency_overrides[get_index] = lambda: FakeIndex()
    token = signup(client)
    client.put("/api/onboarding", json={"medication": "Ozempic", "goals": ["Lose weight"]}, headers=auth(token))
    convo = client.post("/api/conversations", headers=auth(token)).json()

    r = client.post(f"/api/conversations/{convo['id']}/messages",
                    json={"content": "Is nausea normal in the first weeks?"}, headers=auth(token))
    evs = events(r)
    assert evs[0]["type"] == "sources" and evs[0]["items"][0]["subreddit"] == "Ozempic"
    assert "".join(e["text"] for e in evs if e["type"] == "delta") == "Many people feel nausea early on."
    assert evs[-1]["type"] == "done"
    assert "Ozempic" in fake.calls[0]["note"] and "Ana" in fake.calls[0]["note"]

    detail = client.get(f"/api/conversations/{convo['id']}", headers=auth(token)).json()
    assert detail["title"].startswith("Is nausea normal")
    assert [m["role"] for m in detail["messages"]] == ["user", "assistant"]

    client.post(f"/api/conversations/{convo['id']}/messages", json={"content": "Thanks"}, headers=auth(token))
    assert len(fake.calls[1]["history"]) == 2


def test_conversations_are_private(client):
    app.dependency_overrides[get_assistant] = lambda: FakeAssistant()
    a, b = signup(client), signup(client, email="bo@example.com")
    convo = client.post("/api/conversations", headers=auth(a)).json()
    assert client.get(f"/api/conversations/{convo['id']}", headers=auth(b)).status_code == 404
    assert client.post(f"/api/conversations/{convo['id']}/messages", json={"content": "hi"},
                       headers=auth(b)).status_code == 404
    assert client.get("/api/conversations", headers=auth(b)).json() == []
    assert client.delete(f"/api/conversations/{convo['id']}", headers=auth(a)).status_code == 204
