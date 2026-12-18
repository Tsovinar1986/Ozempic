# Ozempic Reddit data

Reddit posts and comments from six GLP-1 subreddits, collected daily (via the Arctic Shift
API) by the workflow in [Tsovinar1986/Ozempic](https://github.com/Tsovinar1986/Ozempic). This branch holds only data; the
code, the schema and how collection works are described in the [main README](https://github.com/Tsovinar1986/Ozempic#readme).

_Updated automatically after every run. Last update: 2026-12-18 01:28 UTC.
Oldest stream continues from 2025-06-07._

**Ozempic comments: 72,895 of 73,000 (99.9%)** `████████████████████`

## How much data

| | rows |
|---|---:|
| comments | 3,580,127 |
| posts | 234,904 |
| Ozempic export | 72,895 of 73,000 (99.9%) |

## Latest run

The run at 2026-12-18 01:28 UTC added **+5,867 comments**, **+0 posts** and **+12** Ozempic comments (now 72,895 of 73,000 (99.9%)); the oldest stream moved from 2025-06-06 to 2025-06-07.

Recent runs (newest first; full list in `state/run_history.jsonl`):

| run (UTC) | comments added | posts added | export rows added | comments total | posts total | oldest next day |
|---|---:|---:|---:|---:|---:|---|
| 2026-12-18 01:28 | +5,867 | +0 | +12 | 3,580,127 | 234,904 | 2025-06-07 |
| 2026-12-11 07:21 | +1,921 | +0 | +20 | 3,574,260 | 234,904 | 2025-06-06 |
| 2026-12-08 02:57 | +1,455 | +0 | +105 | 3,572,339 | 234,904 | 2025-06-06 |
| 2026-12-05 22:37 | +1,798 | +536 | +5 | 3,570,884 | 234,904 | 2025-06-06 |
| 2026-12-04 22:33 | +3,801 | +0 | +10 | 3,569,086 | 234,368 | 2025-06-05 |
| 2026-12-03 15:19 | +9,562 | +546 | +107 | 3,565,285 | 234,368 | 2025-06-05 |
| 2026-12-02 10:50 | +1,622 | +544 | +82 | 3,555,723 | 233,822 | 2025-06-04 |
| 2026-12-01 02:41 | +5,743 | +0 | +13 | 3,554,101 | 233,278 | 2025-06-04 |
| 2026-11-29 21:59 | +3,068 | +0 | +104 | 3,548,358 | 233,278 | 2025-06-03 |
| 2026-11-28 22:10 | +10,818 | +1,039 | +126 | 3,545,290 | 233,278 | 2025-06-03 |

## Where to get it

| repository | role | clone just the data |
|---|---|---|
| [UitbreidenAI/drug-exp-api](https://github.com/UitbreidenAI/drug-exp-api/tree/data) | main copy (private) | `git clone --branch data --single-branch https://github.com/UitbreidenAI/drug-exp-api.git ozempic-data` |
| [Tsovinar1986/Ozempic](https://github.com/Tsovinar1986/Ozempic/tree/data) | synced after every run (public) | `git clone --branch data --single-branch https://github.com/Tsovinar1986/Ozempic.git ozempic-data` |
| [adele-kha/uitbreiden_drug_experience](https://github.com/adele-kha/uitbreiden_drug_experience/tree/data) | synced after every run | `git clone --branch data --single-branch https://github.com/adele-kha/uitbreiden_drug_experience.git ozempic-data` |

## Ozempic export: 72,895 of 73,000 (99.9%)

`████████████████████` **72,895 of 73,000 (99.9%)** comments mentioning "ozempic" collected so far.

| | |
|---|---:|
| collected | 72,895 |
| target | 73,000 |
| still to collect | 105 |
| added by the latest run | +12 |
| comment dates | 2024-01-01 → 2025-06-06 |

File: `exports/ozempic_100k_comments.csv`. Columns: `comment_id, subreddit, author, body, score, created_at, permalink`.
Bodies can contain line breaks, so count rows with a CSV reader, not `wc -l`.

## Collected so far

**Comments: 3,580,127 rows**

| subreddit | rows | from | through |
|---|---:|---|---|
| Zepbound | 1,286,179 | 2024-01-01 | 2025-06-06 |
| tirzepatidecompound | 764,381 | 2024-01-01 | 2025-06-06 |
| Mounjaro | 541,321 | 2024-01-01 | 2025-06-06 |
| Semaglutide | 535,728 | 2024-01-01 | 2025-06-06 |
| Ozempic | 415,355 | 2024-01-01 | 2025-06-06 |
| compoundedsemaglutide | 37,163 | 2024-01-01 | 2025-06-06 |

**Posts: 234,904 rows**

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
