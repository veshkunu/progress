from datetime import date

from pydantic import BaseModel, Field

from app.models.enums import Difficulty
from app.schemas.common import ORMModel
from app.schemas.revision import RevisionOut


class SubjectMini(ORMModel):
    id: int
    name: str
    color: str


class TopicBase(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    subject_id: int | None = None
    study_date: date
    difficulty: Difficulty = Difficulty.easy
    notes: str | None = None
    # Optional custom offsets, e.g. [1, 4, 7]. Empty/omitted -> difficulty default.
    pattern: list[int] | None = None


class TopicCreate(TopicBase):
    pass


class TopicUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    subject_id: int | None = None
    study_date: date | None = None
    difficulty: Difficulty | None = None
    notes: str | None = None
    pattern: list[int] | None = None
    is_pinned: bool | None = None
    is_favorite: bool | None = None


class TopicProgress(BaseModel):
    total: int
    completed: int
    percent: float


class TopicListItem(ORMModel):
    id: int
    name: str
    study_date: date
    difficulty: Difficulty
    is_pinned: bool
    is_favorite: bool
    subject: SubjectMini | None
    progress: TopicProgress
    next_revision_date: date | None


class TopicOut(ORMModel):
    id: int
    name: str
    study_date: date
    difficulty: Difficulty
    notes: str | None
    pattern: list[int]
    is_pinned: bool
    is_favorite: bool
    subject: SubjectMini | None
    revisions: list[RevisionOut]
    progress: TopicProgress
