from collections import defaultdict
from datetime import date, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import RevisionEvent, RevisionStatus, Subject, Topic
from app.services import streak_service
from app.schemas.statistics import (
    HeatmapPoint,
    MonthlyPoint,
    StatisticsOut,
    StatSummary,
    SubjectCount,
    SuccessBreakdown,
    WeekdayPoint,
)

HEATMAP_DAYS = 182  # ~6 months
MONTHLY_MONTHS = 6
WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
_MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def _is_missed(ev: RevisionEvent, today: date) -> bool:
    return ev.status == RevisionStatus.missed or (
        ev.status == RevisionStatus.pending and ev.revision_date < today
    )


def build_statistics(db: Session, user_id: int) -> StatisticsOut:
    today = date.today()

    # Pull all revision events for the user once
    events = db.scalars(
        select(RevisionEvent).join(Topic).where(Topic.user_id == user_id)
    ).all()

    completed = [e for e in events if e.status == RevisionStatus.completed]
    skipped = [e for e in events if e.status == RevisionStatus.skipped]
    missed = [e for e in events if _is_missed(e, today)]
    pending = [
        e for e in events
        if e.status == RevisionStatus.pending and e.revision_date >= today
    ]

    n_completed, n_missed, n_skipped, n_pending = (
        len(completed), len(missed), len(skipped), len(pending)
    )
    rate = round(n_completed / (n_completed + n_missed) * 100, 1) if (n_completed + n_missed) else 0.0

    # Topics
    topics = db.scalars(select(Topic).where(Topic.user_id == user_id)).all()
    topics_studied = len(topics)

    # avg topics per week (since first study date)
    if topics:
        first = min(t.study_date for t in topics)
        weeks = max(1, ((today - first).days / 7))
        avg_per_week = round(topics_studied / weeks, 1)
    else:
        avg_per_week = 0.0

    # Topics per subject (incl. "No subject")
    subject_rows = db.execute(
        select(Subject.name, Subject.color, func.count(Topic.id))
        .join(Topic, Topic.subject_id == Subject.id)
        .where(Subject.user_id == user_id)
        .group_by(Subject.id)
        .order_by(func.count(Topic.id).desc())
    ).all()
    topics_per_subject = [SubjectCount(subject=n, color=c, count=cnt) for n, c, cnt in subject_rows]
    no_subject = sum(1 for t in topics if t.subject_id is None)
    if no_subject:
        topics_per_subject.append(SubjectCount(subject="No subject", color="#94A3B8", count=no_subject))

    # Monthly (last N months): completed & missed by revision month
    monthly = _monthly(completed, missed, today)

    # Heatmap: completed revisions per day, last HEATMAP_DAYS
    heat = defaultdict(int)
    start = today - timedelta(days=HEATMAP_DAYS)
    for e in completed:
        d = (e.completed_at.date() if e.completed_at else e.revision_date)
        if d >= start:
            heat[d] += 1
    heatmap = [HeatmapPoint(date=d, count=c) for d, c in sorted(heat.items())]

    # Weekly study graph: completed revisions by weekday over last 7 days
    week_counts = {d: 0 for d in WEEKDAYS}
    week_start = today - timedelta(days=6)
    for e in completed:
        d = (e.completed_at.date() if e.completed_at else e.revision_date)
        if week_start <= d <= today:
            week_counts[WEEKDAYS[d.weekday()]] += 1
    weekly = [WeekdayPoint(day=d, count=week_counts[d]) for d in WEEKDAYS]

    streak = streak_service.get_effective(db, user_id, today)

    return StatisticsOut(
        summary=StatSummary(
            topics_studied=topics_studied,
            revisions_completed=n_completed,
            revisions_missed=n_missed,
            current_streak=streak.current_streak if streak else 0,
            longest_streak=streak.longest_streak if streak else 0,
            avg_topics_per_week=avg_per_week,
            avg_completion_rate=rate,
        ),
        topics_per_subject=topics_per_subject,
        success=SuccessBreakdown(
            completed=n_completed, missed=n_missed, skipped=n_skipped, pending=n_pending, rate=rate
        ),
        monthly=monthly,
        heatmap=heatmap,
        weekly_study=weekly,
    )


def _monthly(completed, missed, today) -> list[MonthlyPoint]:
    # Build the last MONTHLY_MONTHS month buckets
    buckets: list[tuple[int, int]] = []
    y, m = today.year, today.month
    for _ in range(MONTHLY_MONTHS):
        buckets.append((y, m))
        m -= 1
        if m == 0:
            m = 12
            y -= 1
    buckets.reverse()
    index = {(yy, mm): i for i, (yy, mm) in enumerate(buckets)}

    comp = [0] * MONTHLY_MONTHS
    miss = [0] * MONTHLY_MONTHS
    for e in completed:
        d = e.completed_at.date() if e.completed_at else e.revision_date
        key = (d.year, d.month)
        if key in index:
            comp[index[key]] += 1
    for e in missed:
        key = (e.revision_date.year, e.revision_date.month)
        if key in index:
            miss[index[key]] += 1

    return [
        MonthlyPoint(month=f"{yy}-{mm:02d}", label=_MONTH_LABELS[mm - 1], completed=comp[i], missed=miss[i])
        for i, (yy, mm) in enumerate(buckets)
    ]
