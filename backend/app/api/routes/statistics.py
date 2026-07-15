from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.session import get_db
from app.models import User
from app.schemas.statistics import StatisticsOut
from app.services import stats_service

router = APIRouter(prefix="/statistics", tags=["statistics"])


@router.get("", response_model=StatisticsOut)
def get_statistics(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return stats_service.build_statistics(db, user.id)
