from datetime import date, datetime, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.models import RevisionEvent, RevisionStatus, Topic, User
from app.schemas.dashboard import (
    ActivityItem,
    DashboardOut,
    DashboardStats,
    RevisionItem,
)
from app.services import streak_service

UPCOMING_DAYS = 7
RECENT_LIMIT = 8


def _greeting(now: datetime) -> str:
    h = now.hour
    if h < 12:
        return "Good morning"
    if h < 17:
        return "Good afternoon"
    return "Good evening"


def _to_item(ev: RevisionEvent) -> RevisionItem:
    topic = ev.topic
    subject = topic.subject if topic else None
    return RevisionItem(
        id=ev.id,
        topic_id=ev.topic_id,
        topic_name=topic.name if topic else "",
        subject_name=subject.name if subject else None,
        subject_color=subject.color if subject else None,
        revision_number=ev.revision_number,
        revision_date=ev.revision_date,
        status=ev.status.value,
        difficulty=topic.difficulty.value if topic else "easy",
    )


def _events_query(db: Session, user_id: int):
    """Revision events for a user, eager-loading topic + subject."""
    return (
        select(RevisionEvent)
        .join(Topic, RevisionEvent.topic_id == Topic.id)
        .where(Topic.user_id == user_id)
        .options(joinedload(RevisionEvent.topic).joinedload(Topic.subject))
    )


def build_dashboard(db: Session, user: User, today: date | None = None) -> DashboardOut:
    now = datetime.now()
    today = today or now.date()

    # Today's revisions
    today_events = db.scalars(
        _events_query(db, user.id)
        .where(RevisionEvent.revision_date == today)
        .order_by(RevisionEvent.revision_number)
    ).all()

    # Upcoming (next N days, still pending)
    upcoming_events = db.scalars(
        _events_query(db, user.id)
        .where(
            RevisionEvent.revision_date > today,
            RevisionEvent.revision_date <= today + timedelta(days=UPCOMING_DAYS),
            RevisionEvent.status == RevisionStatus.pending,
        )
        .order_by(RevisionEvent.revision_date, RevisionEvent.revision_number)
    ).all()

    # Recent activity (completed / skipped, most recent first)
    recent_events = db.scalars(
        _events_query(db, user.id)
        .where(RevisionEvent.status.in_([RevisionStatus.completed, RevisionStatus.skipped]))
        .order_by(RevisionEvent.updated_at.desc())
        .limit(RECENT_LIMIT)
    ).all()

    # Aggregate counters
    topics_studied = db.scalar(
        select(func.count(Topic.id)).where(Topic.user_id == user.id)
    ) or 0
    revisions_completed = db.scalar(
        select(func.count(RevisionEvent.id))
        .join(Topic)
        .where(Topic.user_id == user.id, RevisionEvent.status == RevisionStatus.completed)
    ) or 0

    due_today = len(today_events)
    completed_today = sum(1 for e in today_events if e.status == RevisionStatus.completed)
    pending_today = sum(1 for e in today_events if e.status == RevisionStatus.pending)
    completion_rate = round((completed_today / due_today) * 100, 1) if due_today else 0.0

    streak = streak_service.get_effective(db, user.id, today)

    return DashboardOut(
        date=today,
        greeting=_greeting(now),
        user_name=user.full_name,
        stats=DashboardStats(
            current_streak=streak.current_streak if streak else 0,
            longest_streak=streak.longest_streak if streak else 0,
            topics_studied=topics_studied,
            revisions_completed=revisions_completed,
            pending_today=pending_today,
            completion_rate=completion_rate,
        ),
        today=[_to_item(e) for e in today_events],
        upcoming=[_to_item(e) for e in upcoming_events],
        recent_activity=[
            ActivityItem(
                topic_name=e.topic.name if e.topic else "",
                revision_number=e.revision_number,
                status=e.status.value,
                at=e.completed_at or e.updated_at,
            )
            for e in recent_events
        ],
    )
