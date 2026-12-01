"""Find real community experiences (curated Reddit comments) related to a question.

The comments come from this repository's collector (the data branch). They are loaded once,
lazily, into an in-memory DuckDB table; without data the search simply returns nothing, so
the assistant still works.
"""

import logging
import re
import threading
from dataclasses import dataclass
from pathlib import Path

import duckdb

log = logging.getLogger(__name__)

STOPWORDS = set("""
about above after again against also been before being below between both could does doing
down during each from further have having here hers herself himself into itself just more most
other ought ours ourselves over same should some such than that their theirs them themselves
then there these they this those through under until very what when where which while whom
with would your yours yourself yourselves really week weeks still feel like know think anyone
going because getting thing things dont want need much many make made take taking
""".split())


@dataclass
class Experience:
    subreddit: str
    date: str
    text: str
    score: int
    url: str


def keywords(question: str, limit: int = 6) -> list[str]:
    words = re.findall(r"[a-zA-Z][a-zA-Z'-]{3,}", question.lower())
    seen: list[str] = []
    for w in words:
        if w not in STOPWORDS and w not in seen:
            seen.append(w)
    return seen[:limit]


class ExperienceIndex:
    def __init__(self, data_dir: str):
        self.data_dir = Path(data_dir)
        self._con: duckdb.DuckDBPyConnection | None = None
        self._loaded = False
        self._lock = threading.Lock()

    def _load(self) -> None:
        with self._lock:
            if self._loaded:
                return
            self._loaded = True
            files = [str(p) for p in self.data_dir.rglob("*.jsonl") if p.stat().st_size > 0] \
                if self.data_dir.is_dir() else []
            if not files:
                log.warning("No curated comments under %s; answers won't cite community experiences",
                            self.data_dir)
                return
            con = duckdb.connect()
            con.execute("""
                CREATE TABLE comments AS
                SELECT subreddit, CAST(created_at AS VARCHAR) AS created_at, body,
                       COALESCE(score, 0) AS score, permalink
                FROM read_json_auto(?, union_by_name = true, ignore_errors = true)
                WHERE NOT COALESCE(is_removed, false)
                  AND length(body) BETWEEN 80 AND 1500
                  AND COALESCE(score, 0) >= 2
            """, [files])
            self._con = con
            log.info("Loaded %s community comments", con.execute("SELECT count(*) FROM comments").fetchone()[0])

    def search(self, question: str, limit: int = 5) -> list[Experience]:
        self._load()
        words = keywords(question)
        if self._con is None or not words:
            return []
        # Rank by how many keywords match, then by community score.
        match = " + ".join("CAST(body ILIKE ? AS INTEGER)" for _ in words)
        params = [f"%{w}%" for w in words]
        rows = self._con.cursor().execute(f"""
            SELECT subreddit, created_at, body, score, permalink, ({match}) AS hits
            FROM comments WHERE hits >= ? ORDER BY hits DESC, score DESC LIMIT ?
        """, [*params, min(2, len(words)), limit]).fetchall()
        return [
            Experience(subreddit=r[0], date=(r[1] or "")[:10], text=r[2], score=r[3],
                       url=f"https://www.reddit.com{r[4]}" if r[4] and r[4].startswith("/") else (r[4] or ""))
            for r in rows
        ]
