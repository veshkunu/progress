"""The revision engine — heart of the app.

Given a study date and a day-offset pattern (e.g. [1, 4, 7]), it generates
the RevisionEvent schedule: study_date + offset for each offset, numbered 1..n.
"""
from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.models import DIFFICULTY_PATTERNS, Difficulty, RevisionEvent, RevisionStatus, Topic


def resolve_pattern(difficulty: Difficulty, custom: list[int] | None) -> list[int]:
    """Custom pattern wins when provided; otherwise fall back to the difficulty default."""
    if custom:
        # sanitise: positive, unique, sorted
        cleaned = sorted({int(x) for x in custom if int(x) > 0})
        if cleaned:
            return cleaned
    return DIFFICULTY_PATTERNS[difficulty]


def build_events(topic: Topic, pattern: list[int]) -> list[RevisionEvent]:
    """Return (unsaved) RevisionEvent rows for the given topic + pattern."""
    events = []
    for i, offset in enumerate(pattern, start=1):
        events.append(
            RevisionEvent(
                topic_id=topic.id,
                revision_number=i,
                revision_date=topic.study_date + timedelta(days=offset),
                status=RevisionStatus.pending,
            )
        )
    return events


def generate_for_topic(db: Session, topic: Topic, pattern: list[int]) -> None:
    """Create and persist the revision schedule for a freshly created topic."""
    db.add_all(build_events(topic, pattern))
    db.flush()


def regenerate_for_topic(db: Session, topic: Topic, pattern: list[int]) -> None:
    """Rebuild the schedule after a study-date/pattern/difficulty change.

    Completion state is preserved by revision_number where it still applies.
    """
    preserved = {
        ev.revision_number: (ev.status, ev.completed, ev.completed_at, ev.notes)
        for ev in topic.revisions
        if ev.status == RevisionStatus.completed
    }

    for ev in list(topic.revisions):
        db.delete(ev)
    db.flush()

    new_events = build_events(topic, pattern)
    for ev in new_events:
        if ev.revision_number in preserved:
            status, completed, completed_at, notes = preserved[ev.revision_number]
            ev.status = status
            ev.completed = completed
            ev.completed_at = completed_at
            ev.notes = notes
    db.add_all(new_events)
    db.flush()


def mark_missed(db: Session, user_id: int, today: date | None = None) -> int:
    """Flip past-due pending revisions to 'missed'. Returns count updated."""
    today = today or date.today()
    events = (
        db.query(RevisionEvent)
        .join(Topic)
        .filter(
            Topic.user_id == user_id,
            RevisionEvent.status == RevisionStatus.pending,
            RevisionEvent.revision_date < today,
        )
        .all()
    )
    for ev in events:
        ev.status = RevisionStatus.missed
    if events:
        db.commit()
    return len(events)
