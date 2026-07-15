from datetime import date, timedelta

from app.models import Difficulty
from app.services import revision_engine


def test_resolve_pattern_custom_wins():
    assert revision_engine.resolve_pattern(Difficulty.easy, [7, 1, 4]) == [1, 4, 7]
    # dedupe + drop non-positive
    assert revision_engine.resolve_pattern(Difficulty.easy, [1, 1, -3, 4]) == [1, 4]


def test_resolve_pattern_difficulty_defaults():
    assert revision_engine.resolve_pattern(Difficulty.easy, None) == [1, 4, 7]
    assert revision_engine.resolve_pattern(Difficulty.medium, None) == [1, 4, 7, 15]
    assert revision_engine.resolve_pattern(Difficulty.hard, []) == [1, 4, 7, 15, 30, 60]


def test_create_topic_generates_correct_dates(client, auth):
    r = client.post(
        "/api/topics",
        json={"name": "N", "study_date": "2026-07-15", "difficulty": "easy"},
        headers=auth["headers"],
    )
    assert r.status_code == 201
    revs = r.json()["revisions"]
    assert [x["revision_date"] for x in revs] == ["2026-07-16", "2026-07-19", "2026-07-22"]
    assert [x["revision_number"] for x in revs] == [1, 2, 3]


def test_reschedule_preserves_completion(client, auth):
    H = auth["headers"]
    topic = client.post(
        "/api/topics",
        json={"name": "T", "study_date": "2026-07-15", "difficulty": "easy"},
        headers=H,
    ).json()
    rid = topic["revisions"][0]["id"]
    client.post(f"/api/revisions/{rid}/complete", headers=H)

    # move study date -> schedule rebuilt, but revision 1 stays completed
    updated = client.patch(
        f"/api/topics/{topic['id']}", json={"study_date": "2026-07-20"}, headers=H
    ).json()
    assert updated["progress"]["completed"] == 1
    assert updated["revisions"][0]["status"] == "completed"
    assert updated["revisions"][0]["revision_date"] == "2026-07-21"


def test_custom_pattern_length(client, auth):
    r = client.post(
        "/api/topics",
        json={"name": "C", "study_date": "2026-07-15", "difficulty": "easy", "pattern": [2, 5, 9, 20]},
        headers=auth["headers"],
    )
    assert len(r.json()["revisions"]) == 4
    assert r.json()["pattern"] == [2, 5, 9, 20]
