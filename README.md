# Ozempic Reddit data

Reddit posts and comments from six GLP-1 subreddits, collected daily (via the Arctic Shift
API) by the workflow in [Tsovinar1986/Ozempic](https://github.com/Tsovinar1986/Ozempic). This branch holds only data; the
code, the schema and how collection works are described in the [main README](https://github.com/Tsovinar1986/Ozempic#readme).

_Updated automatically after every run. Last update: 2026-12-19 19:17 UTC.
Oldest stream continues from 2025-06-11._

**Ozempic comments: 73,000 of 73,000 (100.0%)** `████████████████████`

## How much data

| | rows |
|---|---:|
| comments | 3,613,718 |
| posts | 237,282 |
| Ozempic export | 73,000 of 73,000 (100.0%) |

## Latest run

The run at 2026-12-19 19:17 UTC added **+15,684 comments**, **+983 posts** and **+0** Ozempic comments (now 73,000 of 73,000 (100.0%)); the oldest stream moved from 2025-06-09 to 2025-06-11.

Recent runs (newest first; full list in `state/run_history.jsonl`):

| run (UTC) | comments added | posts added | export rows added | comments total | posts total | oldest next day |
|---|---:|---:|---:|---:|---:|---|
| 2026-12-19 19:17 | +15,684 | +983 | +0 | 3,613,718 | 237,282 | 2025-06-11 |
| 2026-12-18 21:55 | +16,286 | +909 | +0 | 3,598,034 | 236,299 | 2025-06-09 |
| 2026-12-18 16:51 | +1,621 | +486 | +105 | 3,581,748 | 235,390 | 2025-06-07 |
| 2026-12-18 01:28 | +5,867 | +0 | +12 | 3,580,127 | 234,904 | 2025-06-07 |
| 2026-12-11 07:21 | +1,921 | +0 | +20 | 3,574,260 | 234,904 | 2025-06-06 |
| 2026-12-08 02:57 | +1,455 | +0 | +105 | 3,572,339 | 234,904 | 2025-06-06 |
| 2026-12-05 22:37 | +1,798 | +536 | +5 | 3,570,884 | 234,904 | 2025-06-06 |
| 2026-12-04 22:33 | +3,801 | +0 | +10 | 3,569,086 | 234,368 | 2025-06-05 |
| 2026-12-03 15:19 | +9,562 | +546 | +107 | 3,565,285 | 234,368 | 2025-06-05 |
| 2026-12-02 10:50 | +1,622 | +544 | +82 | 3,555,723 | 233,822 | 2025-06-04 |

## Where to get it

| repository | role | clone just the data |
|---|---|---|
| [UitbreidenAI/drug-exp-api](https://github.com/UitbreidenAI/drug-exp-api/tree/data) | main copy (private) | `git clone --branch data --single-branch https://github.com/UitbreidenAI/drug-exp-api.git ozempic-data` |
| [Tsovinar1986/Ozempic](https://github.com/Tsovinar1986/Ozempic/tree/data) | synced after every run (public) | `git clone --branch data --single-branch https://github.com/Tsovinar1986/Ozempic.git ozempic-data` |
| [adele-kha/uitbreiden_drug_experience](https://github.com/adele-kha/uitbreiden_drug_experience/tree/data) | synced after every run | `git clone --branch data --single-branch https://github.com/adele-kha/uitbreiden_drug_experience.git ozempic-data` |

## Ozempic export: 73,000 of 73,000 (100.0%)

`████████████████████` **73,000 of 73,000 (100.0%)** comments mentioning "ozempic" collected so far.

| | |
|---|---:|
| collected | 73,000 |
| target | 73,000 |
| still to collect | 0: target reached; each run now swaps the oldest comments for newer ones |
| added by the latest run | +0 |
| comment dates | 2024-01-04 → 2025-06-10 |

File: `exports/ozempic_100k_comments.csv`. Columns: `comment_id, subreddit, author, body, score, created_at, permalink`.
Bodies can contain line breaks, so count rows with a CSV reader, not `wc -l`.

## Collected so far

**Comments: 3,613,718 rows**

| subreddit | rows | from | through |
|---|---:|---|---|
| Zepbound | 1,299,973 | 2024-01-01 | 2025-06-10 |
| tirzepatidecompound | 771,958 | 2024-01-01 | 2025-06-10 |
| Mounjaro | 546,917 | 2024-01-01 | 2025-06-10 |
| Semaglutide | 539,378 | 2024-01-01 | 2025-06-10 |
| Ozempic | 418,025 | 2024-01-01 | 2025-06-10 |
| compoundedsemaglutide | 37,467 | 2024-01-01 | 2025-06-10 |

**Posts: 237,282 rows**

| subreddit | rows | from | through |
|---|---:|---|---|
| Zepbound | 86,529 | 2024-01-01 | 2025-06-11 |
| Mounjaro | 41,501 | 2024-01-01 | 2025-06-11 |
| tirzepatidecompound | 39,240 | 2024-01-01 | 2025-06-11 |
| Semaglutide | 39,206 | 2024-01-01 | 2025-06-11 |
| Ozempic | 27,273 | 2024-01-01 | 2025-06-11 |
| compoundedsemaglutide | 3,533 | 2024-01-01 | 2025-06-11 |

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
