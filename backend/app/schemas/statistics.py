from datetime import date

from pydantic import BaseModel


class StatSummary(BaseModel):
    topics_studied: int
    revisions_completed: int
    revisions_missed: int
    current_streak: int
    longest_streak: int
    avg_topics_per_week: float
    avg_completion_rate: float  # 0..100


class SubjectCount(BaseModel):
    subject: str
    color: str
    count: int


class SuccessBreakdown(BaseModel):
    completed: int
    missed: int
    skipped: int
    pending: int
    rate: float  # completed / (completed + missed), 0..100


class MonthlyPoint(BaseModel):
    month: str  # "YYYY-MM"
    label: str  # "Jan"
    completed: int
    missed: int


class HeatmapPoint(BaseModel):
    date: date
    count: int


class WeekdayPoint(BaseModel):
    day: str  # "Mon"
    count: int


class StatisticsOut(BaseModel):
    summary: StatSummary
    topics_per_subject: list[SubjectCount]
    success: SuccessBreakdown
    monthly: list[MonthlyPoint]
    heatmap: list[HeatmapPoint]
    weekly_study: list[WeekdayPoint]
