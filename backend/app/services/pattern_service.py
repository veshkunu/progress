from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import RevisionPattern
from app.schemas.pattern import PatternCreate, PatternUpdate


def list_patterns(db: Session, user_id: int) -> list[RevisionPattern]:
    return db.scalars(
        select(RevisionPattern)
        .where(RevisionPattern.user_id == user_id)
        .order_by(RevisionPattern.is_default.desc(), RevisionPattern.id)
    ).all()


def get_owned(db: Session, user_id: int, pattern_id: int) -> RevisionPattern:
    pattern = db.scalar(
        select(RevisionPattern).where(
            RevisionPattern.id == pattern_id, RevisionPattern.user_id == user_id
        )
    )
    if not pattern:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Pattern not found")
    return pattern


def _clean(offsets: list[int]) -> list[int]:
    cleaned = sorted({int(x) for x in offsets if int(x) > 0})
    if not cleaned:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Pattern needs at least one positive offset")
    return cleaned


def _clear_defaults(db: Session, user_id: int) -> None:
    for p in db.scalars(
        select(RevisionPattern).where(
            RevisionPattern.user_id == user_id, RevisionPattern.is_default.is_(True)
        )
    ):
        p.is_default = False


def create_pattern(db: Session, user_id: int, data: PatternCreate) -> RevisionPattern:
    if data.is_default:
        _clear_defaults(db, user_id)
    pattern = RevisionPattern(
        user_id=user_id, name=data.name, offsets=_clean(data.offsets), is_default=data.is_default
    )
    db.add(pattern)
    db.commit()
    db.refresh(pattern)
    return pattern


def update_pattern(db: Session, user_id: int, pattern_id: int, data: PatternUpdate) -> RevisionPattern:
    pattern = get_owned(db, user_id, pattern_id)
    payload = data.model_dump(exclude_unset=True)
    if payload.get("is_default"):
        _clear_defaults(db, user_id)
    if "offsets" in payload and payload["offsets"] is not None:
        payload["offsets"] = _clean(payload["offsets"])
    for field, value in payload.items():
        setattr(pattern, field, value)
    db.commit()
    db.refresh(pattern)
    return pattern


def delete_pattern(db: Session, user_id: int, pattern_id: int) -> None:
    pattern = get_owned(db, user_id, pattern_id)
    db.delete(pattern)
    db.commit()
