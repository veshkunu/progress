from datetime import date, timedelta

from sqlalchemy import select

from app.models import RevisionEvent, Streak, Topic
from app.services import streak_service


def _complete_all_today(client, headers, db):
    """Make a topic with one revision due today and complete it."""
    study = (date.today() - timedelta(days=1)).isoformat()
    topic = client.post(
        "/api/topics",
        json={"name": "S", "study_date": study, "difficulty": "easy"},
        headers=headers,
    ).json()
    rid = topic["revisions"][0]["id"]
    client.post(f"/api/revisions/{rid}/complete", headers=headers)


def test_streak_increments_on_all_today_completed(client, auth, db_session):
    session, _ = db_session
    H = auth["headers"]
    uid = auth["user"]["id"]

    # pretend yesterday's streak was 2
    streak = session.scalar(select(Streak).where(Streak.user_id == uid))
    streak.current_streak = 2
    streak.longest_streak = 2
    streak.last_completed_date = date.today() - timedelta(days=1)
    session.commit()

    _complete_all_today(client, H, session)

    refreshed = client.get("/api/dashboard", headers=H).json()
    assert refreshed["stats"]["current_streak"] == 3
    assert refreshed["stats"]["longest_streak"] == 3


def test_streak_resets_after_missed_day(client, auth, db_session):
    session, _ = db_session
    uid = auth["user"]["id"]

    streak = session.scalar(select(Streak).where(Streak.user_id == uid))
    streak.current_streak = 5
    streak.last_completed_date = date.today() - timedelta(days=3)  # gap > 1 day
    session.commit()

    effective = streak_service.get_effective(session, uid)
    assert effective.current_streak == 0
