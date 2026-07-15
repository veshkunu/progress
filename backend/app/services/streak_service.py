from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import RevisionEvent, RevisionStatus, Streak, Topic


def _get_or_create(db: Session, user_id: int) -> Streak:
    streak = db.scalar(select(Streak).where(Streak.user_id == user_id))
    if not streak:
        streak = Streak(user_id=user_id)
        db.add(streak)
        db.flush()
    return streak


def _due_today(db: Session, user_id: int, today: date):
    return db.scalars(
        select(RevisionEvent)
        .join(Topic)
        .where(Topic.user_id == user_id, RevisionEvent.revision_date == today)
    ).all()


def get_effective(db: Session, user_id: int, today: date | None = None) -> Streak:
    """Return the streak, resetting current to 0 if a full day was missed.

    A streak stays alive if the last completion was today or yesterday.
    """
    today = today or date.today()
    streak = _get_or_create(db, user_id)
    if streak.last_completed_date is None or streak.last_completed_date < today - timedelta(days=1):
        if streak.current_streak != 0:
            streak.current_streak = 0
            db.commit()
    return streak


def update_after_completion(db: Session, user_id: int, today: date | None = None) -> Streak:
    """Recompute the streak after a revision is completed.

    Increments only when every revision due today is completed and today
    hasn't already been counted.
    """
    today = today or date.today()
    streak = _get_or_create(db, user_id)

    due = _due_today(db, user_id, today)
    all_done = bool(due) and all(e.status == RevisionStatus.completed for e in due)
    if not all_done or streak.last_completed_date == today:
        return streak

    if streak.last_completed_date == today - timedelta(days=1):
        streak.current_streak += 1
    else:
        streak.current_streak = 1
    streak.last_completed_date = today
    streak.longest_streak = max(streak.longest_streak, streak.current_streak)
    db.commit()
    db.refresh(streak)
    return streak
