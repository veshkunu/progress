from datetime import date

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.session import get_db
from app.models import User
from app.schemas.topic import TopicCreate, TopicListItem, TopicOut, TopicUpdate
from app.services import topic_service

router = APIRouter(prefix="/topics", tags=["topics"])


@router.get("", response_model=list[TopicListItem])
def list_topics(
    q: str | None = Query(None, description="Search topic name/notes"),
    subject_id: int | None = None,
    difficulty: str | None = Query(None, pattern="^(easy|medium|hard)$"),
    status_filter: str | None = Query(None, alias="status", pattern="^(pending|completed|missed)$"),
    start: date | None = None,
    end: date | None = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return topic_service.list_topics(
        db, user.id, q=q, subject_id=subject_id, difficulty=difficulty,
        status_filter=status_filter, start=start, end=end,
    )


@router.post("", response_model=TopicOut, status_code=status.HTTP_201_CREATED)
def create_topic(
    data: TopicCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    return topic_service.create_topic(db, user.id, data)


@router.get("/{topic_id}", response_model=TopicOut)
def get_topic(topic_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return topic_service.get_topic(db, user.id, topic_id)


@router.patch("/{topic_id}", response_model=TopicOut)
def update_topic(
    topic_id: int,
    data: TopicUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return topic_service.update_topic(db, user.id, topic_id, data)


@router.delete("/{topic_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_topic(topic_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    topic_service.delete_topic(db, user.id, topic_id)
