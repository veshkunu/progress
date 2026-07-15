from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.session import get_db
from app.models import User
from app.schemas.pattern import PatternCreate, PatternOut, PatternUpdate
from app.services import pattern_service

router = APIRouter(prefix="/patterns", tags=["patterns"])


@router.get("", response_model=list[PatternOut])
def list_patterns(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return pattern_service.list_patterns(db, user.id)


@router.post("", response_model=PatternOut, status_code=status.HTTP_201_CREATED)
def create_pattern(
    data: PatternCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    return pattern_service.create_pattern(db, user.id, data)


@router.patch("/{pattern_id}", response_model=PatternOut)
def update_pattern(
    pattern_id: int,
    data: PatternUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return pattern_service.update_pattern(db, user.id, pattern_id, data)


@router.delete("/{pattern_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_pattern(
    pattern_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    pattern_service.delete_pattern(db, user.id, pattern_id)
