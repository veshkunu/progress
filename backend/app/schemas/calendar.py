from datetime import date

from pydantic import BaseModel


class CalendarEvent(BaseModel):
    key: str                 # unique id, e.g. "study-12" or "rev-45"
    type: str                # "study" | "revision"
    title: str
    date: date
    topic_id: int
    topic_name: str
    subject_name: str | None
    subject_color: str | None
    revision_number: int | None = None
    status: str | None = None  # revision display status (incl. computed "missed")
    notes: str | None = None
