from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models import RevisionEvent, RevisionStatus, Topic
from app.schemas.calendar import CalendarEvent


def _display_status(ev: RevisionEvent, today: date) -> str:
    """Pending revisions whose date has passed are shown as missed."""
    if ev.status == RevisionStatus.pending and ev.revision_date < today:
        return "missed"
    return ev.status.value


def get_events(db: Session, user_id: int, start: date, end: date) -> list[CalendarEvent]:
    today = date.today()
    events: list[CalendarEvent] = []

    # Study sessions (topic.study_date within range)
    topics = db.scalars(
        select(Topic)
        .options(joinedload(Topic.subject))
        .where(Topic.user_id == user_id, Topic.study_date >= start, Topic.study_date <= end)
    ).all()
    for t in topics:
        events.append(
            CalendarEvent(
                key=f"study-{t.id}",
                type="study",
                title=t.name,
                date=t.study_date,
                topic_id=t.id,
                topic_name=t.name,
                subject_name=t.subject.name if t.subject else None,
                subject_color=t.subject.color if t.subject else None,
                notes=t.notes,
            )
        )

    # Revision events within range
    revisions = db.scalars(
        select(RevisionEvent)
        .join(Topic, RevisionEvent.topic_id == Topic.id)
        .options(joinedload(RevisionEvent.topic).joinedload(Topic.subject))
        .where(
            Topic.user_id == user_id,
            RevisionEvent.revision_date >= start,
            RevisionEvent.revision_date <= end,
        )
    ).all()
    for ev in revisions:
        topic = ev.topic
        subject = topic.subject if topic else None
        events.append(
            CalendarEvent(
                key=f"rev-{ev.id}",
                type="revision",
                title=topic.name if topic else "",
                date=ev.revision_date,
                topic_id=ev.topic_id,
                topic_name=topic.name if topic else "",
                subject_name=subject.name if subject else None,
                subject_color=subject.color if subject else None,
                revision_number=ev.revision_number,
                status=_display_status(ev, today),
                notes=ev.notes,
            )
        )

    return events
