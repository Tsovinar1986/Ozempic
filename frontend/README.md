# Cadence frontend (React + Vite + Tailwind CSS v4)

Landing page, pricing, sign up / sign in, onboarding, chat (streaming, voice mode, community
sources), 1:1 video calls (WebRTC), and checkout / billing screens.

Step-by-step setup for macOS, Linux and Windows: see **Cadence app** in the [main README](../README.md#cadence-app-chatbot-website).

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173, proxies /api (and the call WebSocket) to :8000
npm run build      # type-check + production build into dist/
```

If the backend runs on another port, put `API_TARGET=http://localhost:8010` in `frontend/.env.local`.

| Route | Page |
|---|---|
| `/` | Landing (hero, features, how it works, calls, pricing, FAQ) |
| `/pricing` | Plans with monthly/yearly toggle |
| `/signup`, `/signin` | Accounts |
| `/onboarding` | Onboarding as a chat: medication, dose, start date, goals, concerns, tone |
| `/app`, `/app/c/:id` | Chat |
| `/app/call`, `/app/call/:room` | Video call lobby and room |
| `/app/billing` | Plan & billing |
| `/checkout/:plan` | Checkout |

**Payments are UI only.** Checkout validates the card form (Luhn, expiry, CVC) but sends nothing
and charges nothing; it only remembers the chosen plan in localStorage. Prices in
[src/lib/plans.ts](src/lib/plans.ts) are placeholders. When billing is built, replace the card
fields with the provider's hosted fields so card numbers never reach our servers.

The public pages have a floating "try Cadence" chat bubble (demo answers, no account; links to
`#chat` open it). Voice uses the browser's speech recognition and speech synthesis (Safari, Edge,
Chrome): the mic dictates a question and sends it when you stop talking, and **Talk** mode keeps a
spoken back-and-forth going. The mic hides where unsupported (Firefox). Video calls need HTTPS outside localhost.
