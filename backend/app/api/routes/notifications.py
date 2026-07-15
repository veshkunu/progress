from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.session import get_db
from app.models import User
from app.schemas.notification import NotificationsOut
from app.services import notification_service

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("", response_model=NotificationsOut)
def get_notifications(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return notification_service.build_notifications(db, user)
