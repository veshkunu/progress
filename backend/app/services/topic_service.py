from datetime import date

from fastapi import HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, joinedload

from app.models import RevisionEvent, RevisionStatus, Subject, Topic
from app.schemas.topic import TopicCreate, TopicProgress, TopicUpdate
from app.services import revision_engine


# ----------------------------- helpers -----------------------------

def _validate_subject(db: Session, user_id: int, subject_id: int | None) -> None:
    if subject_id is None:
        return
    exists = db.scalar(
        select(Subject.id).where(Subject.id == subject_id, Subject.user_id == user_id)
    )
    if not exists:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Subject not found")


def _attach_progress(topic: Topic) -> Topic:
    revs = topic.revisions
    total = len(revs)
    completed = sum(1 for r in revs if r.status == RevisionStatus.completed)
    percent = round((completed / total) * 100, 1) if total else 0.0
    topic.progress = TopicProgress(total=total, completed=completed, percent=percent)
    # next pending revision date (earliest)
    pending = sorted(
        (r.revision_date for r in revs if r.status == RevisionStatus.pending)
    )
    topic.next_revision_date = pending[0] if pending else None
    return topic


def _base_query(user_id: int):
    return (
        select(Topic)
        .options(joinedload(Topic.subject), joinedload(Topic.revisions))
        .where(Topic.user_id == user_id)
    )


# ----------------------------- CRUD -----------------------------

def create_topic(db: Session, user_id: int, data: TopicCreate) -> Topic:
    _validate_subject(db, user_id, data.subject_id)
    pattern = revision_engine.resolve_pattern(data.difficulty, data.pattern)

    topic = Topic(
        user_id=user_id,
        name=data.name,
        subject_id=data.subject_id,
        study_date=data.study_date,
        difficulty=data.difficulty,
        notes=data.notes,
        pattern=pattern,
    )
    db.add(topic)
    db.flush()  # assign topic.id
    revision_engine.generate_for_topic(db, topic, pattern)
    db.commit()
    db.refresh(topic)
    return _attach_progress(topic)


def get_topic(db: Session, user_id: int, topic_id: int) -> Topic:
    topic = db.scalar(_base_query(user_id).where(Topic.id == topic_id))
    if not topic:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Topic not found")
    return _attach_progress(topic)


def list_topics(
    db: Session,
    user_id: int,
    *,
    q: str | None = None,
    subject_id: int | None = None,
    difficulty: str | None = None,
    status_filter: str | None = None,
    start: date | None = None,
    end: date | None = None,
) -> list[Topic]:
    query = _base_query(user_id)

    if q:
        like = f"%{q}%"
        query = query.where(or_(Topic.name.ilike(like), Topic.notes.ilike(like)))
    if subject_id is not None:
        query = query.where(Topic.subject_id == subject_id)
    if difficulty:
        query = query.where(Topic.difficulty == difficulty)
    if start:
        query = query.where(Topic.study_date >= start)
    if end:
        query = query.where(Topic.study_date <= end)

    query = query.order_by(Topic.is_pinned.desc(), Topic.study_date.desc())

    topics = db.scalars(query).unique().all()
    topics = [_attach_progress(t) for t in topics]

    # status filter is derived (from revision events), so apply in Python
    if status_filter:
        topics = [t for t in topics if _matches_status(t, status_filter)]
    return topics


def _matches_status(topic: Topic, status_filter: str) -> bool:
    statuses = {r.status for r in topic.revisions}
    if status_filter == "completed":
        return bool(statuses) and statuses == {RevisionStatus.completed}
    if status_filter == "pending":
        return RevisionStatus.pending in statuses
    if status_filter == "missed":
        return RevisionStatus.missed in statuses
    return True


def update_topic(db: Session, user_id: int, topic_id: int, data: TopicUpdate) -> Topic:
    topic = db.scalar(_base_query(user_id).where(Topic.id == topic_id))
    if not topic:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Topic not found")

    payload = data.model_dump(exclude_unset=True)
    if "subject_id" in payload:
        _validate_subject(db, user_id, payload["subject_id"])

    # Detect whether the schedule needs rebuilding
    schedule_changed = False
    if "study_date" in payload and payload["study_date"] != topic.study_date:
        schedule_changed = True
    new_difficulty = payload.get("difficulty", topic.difficulty)
    new_custom = payload.get("pattern", None)

    for field, value in payload.items():
        if field == "pattern":
            continue  # handled via engine below
        setattr(topic, field, value)

    if "pattern" in payload or "difficulty" in payload:
        schedule_changed = True

    if schedule_changed:
        new_pattern = revision_engine.resolve_pattern(
            new_difficulty, new_custom if new_custom is not None else topic.pattern
        )
        topic.pattern = new_pattern
        db.flush()
        revision_engine.regenerate_for_topic(db, topic, new_pattern)

    db.commit()
    db.refresh(topic)
    return _attach_progress(topic)


def delete_topic(db: Session, user_id: int, topic_id: int) -> None:
    topic = db.scalar(select(Topic).where(Topic.id == topic_id, Topic.user_id == user_id))
    if not topic:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Topic not found")
    db.delete(topic)
    db.commit()
