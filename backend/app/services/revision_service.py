from datetime import date, datetime

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import RevisionEvent, RevisionStatus, Topic
from app.services import streak_service


def _get_owned_event(db: Session, user_id: int, event_id: int) -> RevisionEvent:
    """Fetch a revision event, enforcing that it belongs to the user."""
    event = db.scalar(
        select(RevisionEvent)
        .join(Topic, RevisionEvent.topic_id == Topic.id)
        .where(RevisionEvent.id == event_id, Topic.user_id == user_id)
    )
    if not event:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Revision not found")
    return event


def complete_revision(db: Session, user_id: int, event_id: int) -> RevisionEvent:
    event = _get_owned_event(db, user_id, event_id)
    event.status = RevisionStatus.completed
    event.completed = True
    event.completed_at = datetime.now()
    db.commit()
    db.refresh(event)
    # Completing may finish today's revisions -> bump the streak
    streak_service.update_after_completion(db, user_id)
    return event


def skip_revision(db: Session, user_id: int, event_id: int) -> RevisionEvent:
    event = _get_owned_event(db, user_id, event_id)
    event.status = RevisionStatus.skipped
    event.completed = False
    event.completed_at = None
    db.commit()
    db.refresh(event)
    return event


def reschedule_revision(
    db: Session, user_id: int, event_id: int, new_date: date
) -> RevisionEvent:
    event = _get_owned_event(db, user_id, event_id)
    event.revision_date = new_date
    if event.status in (RevisionStatus.missed, RevisionStatus.skipped):
        event.status = RevisionStatus.pending
    db.commit()
    db.refresh(event)
    return event
