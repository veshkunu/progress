from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Subject, Topic
from app.schemas.subject import SubjectCreate, SubjectUpdate


def list_subjects(db: Session, user_id: int) -> list[Subject]:
    """All subjects for a user with a topic_count attribute attached."""
    rows = db.execute(
        select(Subject, func.count(Topic.id))
        .outerjoin(Topic, Topic.subject_id == Subject.id)
        .where(Subject.user_id == user_id)
        .group_by(Subject.id)
        .order_by(Subject.name)
    ).all()
    result = []
    for subject, count in rows:
        subject.topic_count = count
        result.append(subject)
    return result


def get_owned(db: Session, user_id: int, subject_id: int) -> Subject:
    subject = db.scalar(
        select(Subject).where(Subject.id == subject_id, Subject.user_id == user_id)
    )
    if not subject:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Subject not found")
    return subject


def create_subject(db: Session, user_id: int, data: SubjectCreate) -> Subject:
    subject = Subject(user_id=user_id, **data.model_dump())
    db.add(subject)
    db.commit()
    db.refresh(subject)
    subject.topic_count = 0
    return subject


def update_subject(db: Session, user_id: int, subject_id: int, data: SubjectUpdate) -> Subject:
    subject = get_owned(db, user_id, subject_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(subject, field, value)
    db.commit()
    db.refresh(subject)
    subject.topic_count = db.scalar(
        select(func.count(Topic.id)).where(Topic.subject_id == subject.id)
    )
    return subject


def delete_subject(db: Session, user_id: int, subject_id: int) -> None:
    subject = get_owned(db, user_id, subject_id)
    db.delete(subject)
    db.commit()
