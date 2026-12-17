import json

from app.knowledge import ExperienceIndex, keywords


def test_keywords_drop_stopwords():
    assert keywords("What should I eat when the nausea gets bad?") == ["nausea", "gets"]


def test_search_ranks_matching_comments(tmp_path):
    day = tmp_path / "subreddit=Ozempic" / "date=2025-05-01.jsonl"
    day.parent.mkdir(parents=True)
    rows = [
        {"subreddit": "Ozempic", "created_at": "2025-05-01T10:00:00Z", "score": 40, "permalink": "/r/a",
         "is_removed": False, "body": "The nausea was rough at first but eating small protein meals every few hours helped a lot for me."},
        {"subreddit": "Ozempic", "created_at": "2025-05-01T11:00:00Z", "score": 90, "permalink": "/r/b",
         "is_removed": False, "body": "Totally unrelated comment about insurance coverage and pharmacy refills here."},
        {"subreddit": "Ozempic", "created_at": "2025-05-01T12:00:00Z", "score": 1, "permalink": "/r/c",
         "is_removed": False, "body": "Low score nausea comment with protein meals that should be filtered out by the minimum score."},
    ]
    day.write_text("\n".join(json.dumps(r) for r in rows))
    (tmp_path / "subreddit=Ozempic" / "date=2025-05-02.jsonl").write_text("")  # empty day
    hits = ExperienceIndex(str(tmp_path)).search("Does nausea get better with protein meals?")
    assert [h.url for h in hits] == ["https://www.reddit.com/r/a"]


def test_search_without_data_returns_nothing(tmp_path):
    assert ExperienceIndex(str(tmp_path / "missing")).search("nausea protein") == []
