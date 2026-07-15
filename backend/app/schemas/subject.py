from pydantic import BaseModel, Field

from app.schemas.common import ORMModel


class SubjectBase(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    color: str = Field(default="#4F46E5", max_length=9)
    description: str | None = None


class SubjectCreate(SubjectBase):
    pass


class SubjectUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    color: str | None = Field(default=None, max_length=9)
    description: str | None = None


class SubjectOut(ORMModel):
    id: int
    name: str
    color: str
    description: str | None
    topic_count: int = 0
