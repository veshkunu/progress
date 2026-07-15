from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.session import get_db
from app.models import User
from app.schemas.subject import SubjectCreate, SubjectOut, SubjectUpdate
from app.services import subject_service

router = APIRouter(prefix="/subjects", tags=["subjects"])


@router.get("", response_model=list[SubjectOut])
def list_subjects(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return subject_service.list_subjects(db, user.id)


@router.post("", response_model=SubjectOut, status_code=status.HTTP_201_CREATED)
def create_subject(
    data: SubjectCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    return subject_service.create_subject(db, user.id, data)


@router.patch("/{subject_id}", response_model=SubjectOut)
def update_subject(
    subject_id: int,
    data: SubjectUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return subject_service.update_subject(db, user.id, subject_id, data)


@router.delete("/{subject_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subject(
    subject_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    subject_service.delete_subject(db, user.id, subject_id)
