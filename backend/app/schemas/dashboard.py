from datetime import date, datetime

from pydantic import BaseModel


class RevisionItem(BaseModel):
    id: int
    topic_id: int
    topic_name: str
    subject_name: str | None
    subject_color: str | None
    revision_number: int
    revision_date: date
    status: str
    difficulty: str


class ActivityItem(BaseModel):
    topic_name: str
    revision_number: int
    status: str
    at: datetime | None


class DashboardStats(BaseModel):
    current_streak: int
    longest_streak: int
    topics_studied: int
    revisions_completed: int
    pending_today: int
    completion_rate: float  # 0..100 for today


class DashboardOut(BaseModel):
    date: date
    greeting: str
    user_name: str | None
    stats: DashboardStats
    today: list[RevisionItem]
    upcoming: list[RevisionItem]
    recent_activity: list[ActivityItem]
