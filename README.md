# Ozempic Reddit data pipeline

[![Ozempic comments](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FTsovinar1986%2FOzempic%2Fdata%2Fstate%2Fprogress.json&query=%24.ozempic_export&label=Ozempic%20comments&color=blue)](https://github.com/Tsovinar1986/Ozempic/tree/data)
[![comments](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FTsovinar1986%2FOzempic%2Fdata%2Fstate%2Fprogress.json&query=%24.comments&label=comments%20collected&color=informational)](https://github.com/Tsovinar1986/Ozempic/tree/data)
[![updated](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FTsovinar1986%2FOzempic%2Fdata%2Fstate%2Fprogress.json&query=%24.updated&label=last%20update&color=lightgrey)](https://github.com/Tsovinar1986/Ozempic/actions/workflows/collect.yml)

Automated daily collection of posts and comments from GLP-1 subreddits (task 2.1),
normalized into a fixed schema.

## How it works

```mermaid
flowchart LR
    cron["GitHub Actions<br/>daily cron 06:17 UTC"] --> script["collector/collect.py"]
    cfg["config/subreddits.yaml<br/>subreddits, start_date,<br/>settle_hours"] --> script
    ckpt[("data branch: state/checkpoint.json<br/>next day per subreddit+kind")] -- "1. read" --> script
    script -- "2. GET /posts/search<br/>GET /comments/search<br/>(paged, 1 req / 4s)" --> api["Arctic Shift API"]
    script -- "3. full records, untouched" --> raw[("data branch: raw/<br/>JSONL.gz")]
    script -- "4. schema v1.0<br/>(collector/schema.py)" --> cur[("data branch: curated/<br/>JSONL")]
    script -- "5. advance (after 3 & 4)" --> ckpt
    cur --> use["analysis / labeling"]
```

Each run, for every `(kind, subreddit)`:

1. Read the checkpoint: the next UTC day to collect (or `start_date` the first time).
2. Pick the days that are **finished and settled**: the day ended at least `settle_hours` (72h) ago.
   Arctic Shift captures items within minutes of posting and re-captures them 36–61h later,
   so waiting 72h means `score`/`num_comments` are the refreshed values, not ~0.
   At most `max_days_per_run` days are done per run, so a long backfill spreads across runs.
3. For each day, page through the API (`sort=asc`, 100 items per page) for `[00:00, 24:00)` UTC.
4. Write that day's raw records and curated records, then advance the checkpoint by one day.

Days are taken from whichever `(kind, subreddit)` is furthest behind, one day at a time, so a run
cut short by its time budget still advances all streams evenly.

Because every day maps to fixed file paths, a crash or a re-run overwrites the same files:
no duplicates and no gaps.

The workflow runs in this public repository (free GitHub Actions minutes) and stores everything
on the `data` branch of the private team repository
[UitbreidenAI/drug-exp-api](https://github.com/UitbreidenAI/drug-exp-api/tree/data). After every
run that branch is copied, unchanged, to the `data` branch of this repository, so both hold the
same data:

```text
data branch/
├── raw/{posts|comments}/subreddit=Ozempic/date=2026-10-05.jsonl.gz    # exactly what the API returned
├── curated/{posts|comments}/subreddit=Ozempic/date=2026-10-05.jsonl   # schema v1.0 + ingested_at, one JSON record per line
├── exports/ozempic_100k_comments.csv                                  # see below
└── state/checkpoint.json                                              # {"posts/Ozempic": "2026-10-08", ...}
```

Curated files are JSON Lines because `config/subreddits.yaml` sets `curated_format: jsonl`;
set it to `parquet` to write Parquet instead. `--dest` also accepts an `s3://bucket/prefix`
URI if the data later moves to S3.

## Data schema (v1.0)

JSON Schemas: [schema/post.schema.json](schema/post.schema.json),
[schema/comment.schema.json](schema/comment.schema.json). The transform is in
[collector/schema.py](collector/schema.py), and the collector and the converter script both use it.

| | post | comment |
|---|---|---|
| identity | `id`, `fullname` (`t3_…`), `subreddit`, `author` | `id`, `fullname` (`t1_…`), `subreddit`, `author` |
| time | `created_utc`, `created_at`, `edited_utc`, `retrieved_utc` | same |
| text | `title`, `body`, **`text`** (title + body) | `body`, **`text`** |
| thread | `num_comments` | `post_id` → post `fullname`, `parent_id`, `is_top_level`, `is_submitter` |
| engagement | `score`, `upvote_ratio` | `score`, `controversiality` |
| moderation | `is_removed`, `removed_by`, `over_18`, `flair` | `is_removed` |
| provenance | `schema_version`, `type`, `source`, `permalink`, `url`, `is_self` | `schema_version`, `type`, `source`, `permalink` |

Conventions: deleted authors become `null`; `[removed]`/`[deleted]` bodies become `null`, with
`is_removed: true` and `text: ""`. `text` is the field to run NLP on.
Join comments to posts with `comment.post_id == post.fullname`.

## Collected data

Everything the workflow collects lives on the **`data` branch of
[UitbreidenAI/drug-exp-api](https://github.com/UitbreidenAI/drug-exp-api/tree/data)**, and is copied
after every run to the `data` branch of [this repository](https://github.com/Tsovinar1986/Ozempic/tree/data).
The `main` branch here holds only code.

<!-- data-stats:start -->
<!-- Written by scripts/write_data_readme.py after every collection run; edits here are overwritten. -->
**Ozempic export: 72,743 of 100,000 (72.7%)** `███████████████░░░░░` 27,257 still to collect.

_Numbers as of 2026-12-03 15:19 UTC; next day to collect: 2025-06-05. The latest run (2026-12-03 15:19 UTC) added +9,562 comments, +546 posts and +107 Ozempic comments._

| | rows | by subreddit | days covered |
|---|---:|---|---|
| comments | 3,565,285 | Zepbound 1.28M · tirzepatidecompound 760k · Mounjaro 539k · Semaglutide 535k · Ozempic 415k · compoundedsemaglutide 37k | 2024-01-01 → 2025-06-04 … 2025-06-05 |
| posts | 234,368 | Zepbound 85k · Mounjaro 41k · Semaglutide 39k · tirzepatidecompound 39k · Ozempic 27k · compoundedsemaglutide 3.5k | 2024-01-01 → 2025-06-05 |
| Ozempic export | 72,743 of 100,000 (72.7%) | comments from any subreddit mentioning "ozempic" | 2024-01-01 → 2025-06-05 |
<!-- data-stats:end -->

The block above is rewritten on `main` by the workflow after every run. The `data` branch's own README.md is regenerated after every run with current numbers, the same
"X of 100,000" progress, and a **Latest run** section showing how many comments, posts and Ozempic
comments that run added (history in `state/run_history.jsonl`, headline numbers in
`state/progress.json`).

Each run collects about 5 hours' worth (roughly 130–190 days of comments across all six
subreddits) and always continues with the subreddit that is furthest behind, so comments are
catching up with posts. `state/checkpoint.json` shows the next day to collect per stream, and each
data commit message names the oldest one (`Collect data (oldest next day: 2024-04-08)`).

### Which files to use

| path | contents | use it for |
|---|---|---|
| `curated/comments/subreddit=<name>/date=<YYYY-MM-DD>.jsonl` | one comment per line, [schema v1.0](#data-schema-v10) | analysis; `text` is the field for NLP |
| `curated/posts/subreddit=<name>/date=<YYYY-MM-DD>.jsonl` | one post per line, schema v1.0 | analysis; join comments with `post_id == fullname` |
| `exports/ozempic_100k_comments.csv` | up to 100,000 most recent comments mentioning "ozempic": `comment_id, subreddit, author, body, score, created_at, permalink` | opening in Excel/Google Sheets, labeling |
| `raw/…/*.jsonl.gz` | the API response, unchanged | re-deriving fields the schema leaves out |
| `state/checkpoint.json` | next day to collect per stream | checking progress |

The CSV `body` field can contain line breaks, so count rows with a CSV reader, not `wc -l`.

### Getting the data

Browse it on GitHub with the branch selector set to `data` in either repository (the
copy in this repository is public; drug-exp-api needs team access), or clone it next to the code:

```bash
git clone --branch data --single-branch https://github.com/UitbreidenAI/drug-exp-api.git data
# or, without team access: https://github.com/Tsovinar1986/Ozempic.git
git -C data pull                     # later, to get new days; ./data is git-ignored here
```

Load it in Python:

```python
import glob
import pandas as pd

comments = pd.concat(
    pd.read_json(f, lines=True) for f in glob.glob("data/curated/comments/subreddit=*/*.jsonl")
)
ozempic = pd.read_csv("data/exports/ozempic_100k_comments.csv")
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

## Exporting up to 100,000 Ozempic comments

The scheduled GitHub Actions workflow writes a refreshed CSV to
`exports/ozempic_100k_comments.csv` on the `data` branch after each collection.
It contains the latest matching comments (case-insensitive mention of
`ozempic`), up to 100,000 rows. The daily collector continues adding data;
the export rolls forward to include the newest matches.

To generate the same export from local curated data:

```bash
python scripts/extract_ozempic_comments.py
```

By default this reads `data/curated/comments/` (Parquet or JSONL) and writes
`ozempic_100k_comments.csv`. The export contains up to 100,000 records; it may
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
