from datetime import date, datetime

from pydantic import BaseModel

from app.schemas.common import ORMModel


class RevisionOut(ORMModel):
    id: int
    topic_id: int
    revision_number: int
    revision_date: date
    status: str
    completed: bool
    completed_at: datetime | None
    notes: str | None


class RevisionReschedule(BaseModel):
    revision_date: date
