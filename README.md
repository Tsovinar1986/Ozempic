# Ozempic Reddit data

Reddit posts and comments from six GLP-1 subreddits, collected daily (via the Arctic Shift
API) by the workflow in [Tsovinar1986/Ozempic](https://github.com/Tsovinar1986/Ozempic). This branch holds only data; the
code, the schema and how collection works are described in the [main README](https://github.com/Tsovinar1986/Ozempic#readme).

_Updated automatically after every run. Last update: 2026-12-17 15:14 UTC.
Oldest stream continues from 2025-06-06._

**Ozempic comments: 72,883 of 73,000 (99.8%)** `████████████████████`

## How much data

| | rows |
|---|---:|
| comments | 3,574,260 |
| posts | 234,904 |
| Ozempic export | 72,883 of 73,000 (99.8%) |

## Latest run

The run at 2026-12-11 07:21 UTC added **+1,921 comments**, **+0 posts** and **+20** Ozempic comments (now 72,883 of 73,000 (99.8%)).

Recent runs (newest first; full list in `state/run_history.jsonl`):

| run (UTC) | comments added | posts added | export rows added | comments total | posts total | oldest next day |
|---|---:|---:|---:|---:|---:|---|
| 2026-12-11 07:21 | +1,921 | +0 | +20 | 3,574,260 | 234,904 | 2025-06-06 |
| 2026-12-08 02:57 | +1,455 | +0 | +105 | 3,572,339 | 234,904 | 2025-06-06 |
| 2026-12-05 22:37 | +1,798 | +536 | +5 | 3,570,884 | 234,904 | 2025-06-06 |
| 2026-12-04 22:33 | +3,801 | +0 | +10 | 3,569,086 | 234,368 | 2025-06-05 |
| 2026-12-03 15:19 | +9,562 | +546 | +107 | 3,565,285 | 234,368 | 2025-06-05 |
| 2026-12-02 10:50 | +1,622 | +544 | +82 | 3,555,723 | 233,822 | 2025-06-04 |
| 2026-12-01 02:41 | +5,743 | +0 | +13 | 3,554,101 | 233,278 | 2025-06-04 |
| 2026-11-29 21:59 | +3,068 | +0 | +104 | 3,548,358 | 233,278 | 2025-06-03 |
| 2026-11-28 22:10 | +10,818 | +1,039 | +126 | 3,545,290 | 233,278 | 2025-06-03 |
| 2026-11-27 23:19 | +3,627 | +0 | +14 | 3,534,472 | 232,239 | 2025-06-01 |

## Where to get it

| repository | role | clone just the data |
|---|---|---|
| [UitbreidenAI/drug-exp-api](https://github.com/UitbreidenAI/drug-exp-api/tree/data) | main copy (private) | `git clone --branch data --single-branch https://github.com/UitbreidenAI/drug-exp-api.git ozempic-data` |
| [Tsovinar1986/Ozempic](https://github.com/Tsovinar1986/Ozempic/tree/data) | synced after every run (public) | `git clone --branch data --single-branch https://github.com/Tsovinar1986/Ozempic.git ozempic-data` |
| [adele-kha/uitbreiden_drug_experience](https://github.com/adele-kha/uitbreiden_drug_experience/tree/data) | synced after every run | `git clone --branch data --single-branch https://github.com/adele-kha/uitbreiden_drug_experience.git ozempic-data` |

## Ozempic export: 72,883 of 73,000 (99.8%)

`████████████████████` **72,883 of 73,000 (99.8%)** comments mentioning "ozempic" collected so far.

| | |
|---|---:|
| collected | 72,883 |
| target | 73,000 |
| still to collect | 117 |
| added by the latest run | +20 |
| comment dates | 2024-01-01 → 2025-06-06 |

<!-- data-stats:start -->
<!-- Written by scripts/write_data_readme.py after every collection run; edits here are overwritten. -->
**Ozempic export: 72,883 of 73,000 (99.8%)** `████████████████████` 117 still to collect.

## Collected so far

**Comments: 3,574,260 rows**

| subreddit | rows | from | through |
|---|---:|---|---|
| comments | 3,574,260 | Zepbound 1.28M · tirzepatidecompound 762k · Mounjaro 541k · Semaglutide 536k · Ozempic 415k · compoundedsemaglutide 37k | 2024-01-01 → 2025-06-05 … 2025-06-06 |
| posts | 234,904 | Zepbound 86k · Mounjaro 41k · Semaglutide 39k · tirzepatidecompound 39k · Ozempic 27k · compoundedsemaglutide 3.5k | 2024-01-01 → 2025-06-06 |
| Ozempic export | 72,883 of 73,000 (99.8%) | comments from any subreddit mentioning "ozempic" | 2024-01-01 → 2025-06-06 |
<!-- data-stats:end -->

The block above is rewritten on `main` by the workflow after every run. The `data` branch's own README.md is regenerated after every run with current numbers, the same
"X of 73,000" progress, and a **Latest run** section showing how many comments, posts and Ozempic
comments that run added (history in `state/run_history.jsonl`, headline numbers in
`state/progress.json`).

| subreddit | rows | from | through |
|---|---:|---|---|
| Zepbound | 85,573 | 2024-01-01 | 2025-06-06 |
| Mounjaro | 40,999 | 2024-01-01 | 2025-06-06 |
| Semaglutide | 38,979 | 2024-01-01 | 2025-06-06 |
| tirzepatidecompound | 38,774 | 2024-01-01 | 2025-06-06 |
| Ozempic | 27,084 | 2024-01-01 | 2025-06-06 |
| compoundedsemaglutide | 3,495 | 2024-01-01 | 2025-06-06 |

## Files

| path | contents |
|---|---|
| `curated/comments/subreddit=<name>/date=<YYYY-MM-DD>.jsonl` | one comment per line, schema v1.0; `text` is the field for NLP |
| `curated/posts/subreddit=<name>/date=<YYYY-MM-DD>.jsonl` | one post per line, schema v1.0; join comments with `post_id == fullname` |
| `exports/ozempic_100k_comments.csv` | up to 73,000 most recent comments mentioning "ozempic" |
| `raw/<kind>/subreddit=<name>/date=<YYYY-MM-DD>.jsonl.gz` | the API response, unchanged |
| `state/checkpoint.json` | next day to collect per stream |
| `state/run_history.jsonl` | totals after each run that added data, behind the "Latest run" numbers |
| `state/progress.json` | headline numbers, read by the progress badge in the main README |

## Loading

After cloning from any repository above:

```python
import glob
import pandas as pd

comments = pd.concat(
    pd.read_json(f, lines=True) for f in glob.glob("ozempic-data/curated/comments/subreddit=*/*.jsonl")
)
ozempic = pd.read_csv("ozempic-data/exports/ozempic_100k_comments.csv")
```

### History

Until 2026-10-31 the data was collected on this repository's own `data` branch and copied to both
team repositories. From then until 2026-11-18 only drug-exp-api was updated; from 2026-11-21 all
three copies were merged and synced after every run. Since 2026-12-01 the data goes to drug-exp-api
and this repository only; adele-kha/uitbreiden_drug_experience's `data` branch stops at that date. The code is also kept on the `research-data-reddit` branch of both team repositories.

### Size

The branch is about 870 MB on disk (271 MB as stored by GitHub) for roughly 100 days of comments;
curated JSONL is most of it. A full backfill to 2026 would be about ten times that, past GitHub's
recommended 1 GB. Setting `curated_format: parquet` in `config/subreddits.yaml` writes Parquet
instead, typically 5–10× smaller, and the export script reads either format.

## Converting raw data you already have

```bash
python scripts/raw_to_schema.py path/to/raw_dir_or_files --out data/share --csv --validate
```

This accepts `.jsonl`, `.ndjson`, `.json` (array or `{"data": [...]}`), plain or `.gz`/`.zst`
compressed (Arctic Shift/Pushshift dump downloads). It writes `posts.jsonl`, `comments.jsonl`
and, with `--csv`, CSV copies that open directly in Google Sheets.

## Running

```bash
python3 -m venv .venv && source .venv/bin/activate   # keeps global packages out of the way
pip install -r requirements.txt
python -m collector.collect --dest data          # local test run, writes to ./data
python -m pytest tests
```

## Exporting up to 73,000 Ozempic comments

The scheduled GitHub Actions workflow writes a refreshed CSV to
`exports/ozempic_100k_comments.csv` on the `data` branch after each collection.
It contains the latest matching comments (case-insensitive mention of
`ozempic`), up to 73,000 rows. The daily collector continues adding data;
the export rolls forward to include the newest matches.

To generate the same export from local curated data:

```bash
python scripts/extract_ozempic_comments.py
```

By default this reads `data/curated/comments/` (Parquet or JSONL) and writes
`ozempic_100k_comments.csv`. The export contains up to 73,000 records; it may
contain fewer until enough matching data has been collected. The daily collector
continues to add data independently. Override paths or the cap with `--input`,
`--output`, and `--limit`.

GitHub Actions setup ([.github/workflows/collect.yml](.github/workflows/collect.yml)): the workflow
reads and pushes drug-exp-api's `data` branch, then copies it to this repository, with the
`TEAM_REPO_TOKEN` secret: a classic personal access token (`ghp_…`) with the `repo` scope from an
account with write access to drug-exp-api. A fine-grained
token (`github_pat_…`) does not work: it cannot reach repositories owned by another account. The
copy in this repository is pushed with the workflow's own token. When the secret expires, runs fail
at **Check out data branch** until it is replaced; nothing is lost meanwhile. Start a run by hand from the **Actions** tab → **Collect Reddit data** → **Run workflow**;
set **max_minutes** to e.g. 5 for a quick test. A long backfill is spread across runs: the collector
stops starting new days after 5 hours (Collect step capped at 345 minutes, job at the 360-minute GitHub maximum), and the next run continues from the checkpoint.

## Arctic Shift API notes (measured 2026-10-11)

- Requests without a browser-like or custom `User-Agent` get **403** from Cloudflare.
- `after` and `before` are both **exclusive**.
- About 20 requests/min trips **422 `"Timeout. Maybe slow down a bit"`**, followed by a multi-minute
  block (`x-ratelimit-reset-at` moves ahead). The collector sends 1 request per 4s (3s still tripped blocks on long runs), waits for `reset-at`,
  and if a request still fails after 20 minutes, pauses 30 minutes and retries the same day.
- Volume (Oct 2026): roughly 6–120 posts/day per subreddit; comments up to ~2,000/day (r/Zepbound).
  One day of all 6 configured subreddits is about 50 requests, an estimated 3–4 minutes.

## Cadence app (chatbot website)

A GLP-1 companion chatbot built on this data: a landing page with a "try it" chat bubble, sign
up / sign in, chat-style onboarding, the chat itself (with voice: tap the mic, or **Talk** for a
hands-free conversation), 1:1 video calls (WebRTC), and pricing/checkout screens (payments are
not connected yet). Code: [frontend/](frontend/) (React + Tailwind) and [backend/](backend/) (FastAPI).

### What you need

- **Python 3.10+** and **Node.js 20+** ([python.org](https://www.python.org/downloads/), [nodejs.org](https://nodejs.org/))
- A browser: Safari, Edge or Chrome (Firefox works, but has no voice input)
- Optional: a Claude API key. Without one, chat replies come from Cadence's built-in guide
  ("Demo answers" badge); with one, Claude answers every question personally.

Run the backend and the frontend in **two terminal windows**, then open **http://localhost:5173**.

### macOS and Linux

Terminal 1 (backend):

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env              # optional: put your key after ANTHROPIC_API_KEY=
uvicorn app.main:app --reload --port 8000
```

Terminal 2 (frontend):

```bash
cd frontend
npm install
npm run dev
```

On Linux, if `python3 -m venv` fails, install the venv package first
(Debian/Ubuntu: `sudo apt install python3-venv`).

### Windows (PowerShell)

Terminal 1 (backend):

```powershell
cd backend
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env            # optional: put your key after ANTHROPIC_API_KEY=
uvicorn app.main:app --reload --port 8000
```

If PowerShell refuses to run `Activate.ps1`, run this once and try again:
`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. (In the old Command Prompt, use
`.venv\Scripts\activate.bat` instead.)

Terminal 2 (frontend):

```powershell
cd frontend
npm install
npm run dev
```

### If port 8000 is already in use

Start the backend on another port (for example `--port 8010`), then create a file
`frontend/.env.local` containing `API_TARGET=http://localhost:8010` and run `npm run dev` again.
This works the same on every system.

### Trying it out

1. Open http://localhost:5173 and click the chat bubble (bottom right) to try Cadence without an account.
2. **Get started free** → create an account → answer the onboarding questions in the chat.
3. Ask questions by typing, by tapping the mic, or with **Talk** for a spoken conversation.
   The browser asks for microphone permission the first time.
4. **Video call**: start a call, copy the invite link, and open it in a second browser signed in
   with another account. Both browsers ask for camera and microphone access.
5. To stop, press `Ctrl+C` in both terminals.

Run the backend tests with `python -m pytest -q` inside `backend/` (with the virtual environment active).
Details: [backend/README.md](backend/README.md), [frontend/README.md](frontend/README.md).
