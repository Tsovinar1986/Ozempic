# Cadence backend (FastAPI)

Accounts, onboarding, the Claude-powered chat, and WebRTC signaling for 1:1 video calls.
Payments are frontend-only for now (no billing endpoints yet).

## Run

Step-by-step setup for macOS, Linux and Windows: see **Cadence app** in the [main README](../README.md#cadence-app-chatbot-website).

```bash
cd backend
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
cp .env.example .env            # optional: ANTHROPIC_API_KEY; set JWT_SECRET for anything shared
.venv/bin/uvicorn app.main:app --reload --port 8000
.venv/bin/python -m pytest -q   # tests (no API key needed)
```

**Without a key the chatbot still works:** `ASSISTANT_MODE=auto` (the default) uses Claude when
`ANTHROPIC_API_KEY` is set and otherwise answers from the built-in guide in
[app/topics.py](app/topics.py) (side effects, food, dose steps, plateaus, urgent symptoms…), quoting
community experiences when the data is available. `GET /api/health` reports which mode is active.
`POST /api/demo/chat` powers the website's public chat bubble: no account, nothing stored, demo
answers only (never calls Claude), limited to `PUBLIC_DEMO_LIMIT` questions per visitor per 10 minutes.

API docs: http://localhost:8000/docs

## What's here

| Area | Endpoints | Notes |
|---|---|---|
| Auth | `POST /api/auth/signup`, `POST /api/auth/signin`, `GET /api/auth/me` | Argon2 password hashes, JWT bearer tokens |
| Onboarding | `GET/PUT /api/onboarding` | Medication, dose, start date, goals, concerns, preferred tone |
| Chat | `GET/POST /api/conversations`, `GET/DELETE /api/conversations/{id}`, `POST /api/conversations/{id}/messages` | Reply streams as server-sent events: `sources`, `delta`…, `done`/`error` |
| WebRTC | `GET /api/rtc/ice-servers`, `POST /api/rtc/rooms`, `WS /api/rtc/ws/{room}?token=` | Signaling only; media is peer-to-peer |

**Chat.** [app/assistant.py](app/assistant.py) calls Claude (`claude-opus-5-5`, streaming) with a cached
system prompt, the user's onboarding profile, and community experiences found by
[app/knowledge.py](app/knowledge.py) in the curated Reddit comments this repo collects (`DATA_DIR`;
clone the `data` branch to `../data`). Without data, chat still works, just without community
quotes. The server-side refusal fallback (`fallbacks="default"`) is on, so a declined request is
retried on a fallback model.

**WebRTC.** The browser gets STUN/TURN servers from `/api/rtc/ice-servers`; TURN credentials are
short-lived (coturn "TURN REST API": HMAC of `expiry:user` with `TURN_SECRET`). Two peers join a
room over the signaling WebSocket, which relays offers, answers, ICE candidates, mute state and
hang-up. Rooms hold two people and live in memory, so run one worker (or move `RoomHub` to Redis).

TURN is needed for people on strict NATs/corporate networks. `docker compose up` runs the API and
coturn ([deploy/turnserver.conf](deploy/turnserver.conf)); set `static-auth-secret` there to the
same value as `TURN_SECRET`, set `external-ip`, open 3478/udp+tcp, 5349/tcp and 49160-49200/udp,
and use real TLS certificates for `turns:`.

## Before production

- Strong `JWT_SECRET`; serve over HTTPS (browsers require it for camera/microphone).
- Swap SQLite for Postgres (`DATABASE_URL`) and add Alembic migrations.
- Rate-limit sign-in and chat; consider httpOnly cookies instead of tokens in localStorage.
- Billing: add a payment provider (e.g. Stripe Checkout/Payment Element + webhooks) and store the
  subscription on the user; the frontend checkout is a preview that charges nothing.
