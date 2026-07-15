from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.session import get_db
from app.models import User
from app.schemas.revision import RevisionOut, RevisionReschedule
from app.services import revision_service

router = APIRouter(prefix="/revisions", tags=["revisions"])


@router.post("/{event_id}/complete", response_model=RevisionOut)
def complete(event_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return revision_service.complete_revision(db, user.id, event_id)


@router.post("/{event_id}/skip", response_model=RevisionOut)
def skip(event_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return revision_service.skip_revision(db, user.id, event_id)


@router.patch("/{event_id}/reschedule", response_model=RevisionOut)
def reschedule(
    event_id: int,
    data: RevisionReschedule,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return revision_service.reschedule_revision(db, user.id, event_id, data.revision_date)
