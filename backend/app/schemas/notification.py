from datetime import date

from pydantic import BaseModel


class Notification(BaseModel):
    id: str
    kind: str          # "morning" | "evening" | "streak" | "done"
    title: str
    body: str
    tone: str          # "info" | "success" | "warning"


class NotificationsOut(BaseModel):
    date: date
    due_today: int
    completed_today: int
    pending_today: int
    unread_count: int
    notifications: list[Notification]
