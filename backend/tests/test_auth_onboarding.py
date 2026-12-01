from tests.conftest import auth, signup


def test_signup_signin_me(client):
    token = signup(client)
    me = client.get("/api/auth/me", headers=auth(token)).json()
    assert me["email"] == "ana@example.com" and me["onboarded"] is False

    r = client.post("/api/auth/signin", json={"email": "ANA@example.com", "password": "correct-horse"})
    assert r.status_code == 200 and r.json()["user"]["name"] == "Ana Smith"


def test_rejects_duplicate_email_wrong_password_and_short_password(client):
    signup(client)
    assert client.post("/api/auth/signup", json={"name": "x", "email": "ana@example.com",
                                                 "password": "another-pass"}).status_code == 409
    assert client.post("/api/auth/signin", json={"email": "ana@example.com",
                                                 "password": "nope-nope"}).status_code == 401
    assert client.post("/api/auth/signup", json={"name": "x", "email": "b@example.com",
                                                 "password": "short"}).status_code == 422


def test_requires_token(client):
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/auth/me", headers=auth("garbage")).status_code == 401


def test_onboarding_saves_profile_and_marks_user_onboarded(client):
    token = signup(client)
    assert client.get("/api/onboarding", headers=auth(token)).json() is None
    body = {"medication": "Ozempic", "dose": "0.5 mg", "started_on": "2026-10-01",
            "goals": ["Lose weight"], "concerns": ["Nausea"], "tone": "direct"}
    r = client.put("/api/onboarding", json=body, headers=auth(token))
    assert r.status_code == 200 and r.json()["medication"] == "Ozempic"
    assert client.get("/api/auth/me", headers=auth(token)).json()["onboarded"] is True
