from tests.conftest import auth, signup


def guest(client):
    r = client.post("/api/auth/guest")
    assert r.status_code == 201
    return r.json()


def test_guest_can_onboard_chat_and_then_save_account(client):
    g = guest(client)
    assert g["user"]["is_guest"] is True and g["user"]["onboarded"] is False
    t = g["token"]
    client.put("/api/onboarding", json={"medication": "Wegovy", "goals": ["Stay motivated"]}, headers=auth(t))
    convo = client.post("/api/conversations", headers=auth(t)).json()

    r = client.post("/api/auth/claim", json={"name": "Lia", "email": "Lia@example.com", "password": "long-password"},
                    headers=auth(t))
    assert r.status_code == 200
    me = r.json()["user"]
    assert me == {**me, "name": "Lia", "email": "lia@example.com", "is_guest": False, "onboarded": True}
    # Same account: chats are kept, and the new password works.
    assert [c["id"] for c in client.get("/api/conversations", headers=auth(r.json()["token"])).json()] == [convo["id"]]
    assert client.post("/api/auth/signin", json={"email": "lia@example.com", "password": "long-password"}).status_code == 200


def test_claim_rejects_taken_email_and_real_accounts(client):
    real = signup(client)
    t = guest(client)["token"]
    assert client.post("/api/auth/claim", json={"name": "x", "email": "ana@example.com", "password": "long-password"},
                       headers=auth(t)).status_code == 409
    assert client.post("/api/auth/claim", json={"name": "x", "email": "new@example.com", "password": "long-password"},
                       headers=auth(real)).status_code == 400


def test_each_guest_is_separate(client):
    a, b = guest(client)["token"], guest(client)["token"]
    client.post("/api/conversations", headers=auth(a))
    assert client.get("/api/conversations", headers=auth(b)).json() == []
