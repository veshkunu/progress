from datetime import date, datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import RevisionEvent, RevisionStatus, Topic, User
from app.schemas.notification import Notification, NotificationsOut
from app.services import streak_service


def build_notifications(db: Session, user: User) -> NotificationsOut:
    now = datetime.now()
    today = now.date()

    due = db.scalars(
        select(RevisionEvent)
        .join(Topic)
        .where(Topic.user_id == user.id, RevisionEvent.revision_date == today)
    ).all()

    due_today = len(due)
    completed_today = sum(1 for e in due if e.status == RevisionStatus.completed)
    pending_today = sum(1 for e in due if e.status == RevisionStatus.pending)

    notifications: list[Notification] = []

    if due_today == 0:
        notifications.append(
            Notification(
                id=f"clear-{today}",
                kind="done",
                title="Nothing due today",
                body="You're all caught up. Add a topic to keep the momentum going.",
                tone="info",
            )
        )
    elif pending_today == 0:
        notifications.append(
            Notification(
                id=f"done-{today}",
                kind="done",
                title="All revisions done! 🎉",
                body=f"You completed all {due_today} revisions today. Great work.",
                tone="success",
            )
        )
    else:
        # Morning-style reminder while work remains
        notifications.append(
            Notification(
                id=f"morning-{today}",
                kind="morning",
                title="Revisions waiting",
                body=f"You have {pending_today} revision{'s' if pending_today != 1 else ''} to revise today.",
                tone="warning",
            )
        )
        # Evening nudge summarising progress
        if now.hour >= 18:
            notifications.append(
                Notification(
                    id=f"evening-{today}",
                    kind="evening",
                    title="Evening check-in",
                    body=f"You completed {completed_today} of {due_today} revisions today.",
                    tone="info",
                )
            )

    # Streak milestone
    streak = streak_service.get_effective(db, user.id, today)
    if streak.current_streak >= 3:
        notifications.append(
            Notification(
                id=f"streak-{today}-{streak.current_streak}",
                kind="streak",
                title=f"{streak.current_streak}-day streak 🔥",
                body="Keep it alive — complete today's revisions.",
                tone="success",
            )
        )

    return NotificationsOut(
        date=today,
        due_today=due_today,
        completed_today=completed_today,
        pending_today=pending_today,
        unread_count=len(notifications),
        notifications=notifications,
    )
