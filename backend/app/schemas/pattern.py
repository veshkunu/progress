from pydantic import BaseModel, Field

from app.schemas.common import ORMModel


class PatternBase(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    offsets: list[int] = Field(min_length=1)
    is_default: bool = False


class PatternCreate(PatternBase):
    pass


class PatternUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=80)
    offsets: list[int] | None = None
    is_default: bool | None = None


class PatternOut(ORMModel):
    id: int
    name: str
    offsets: list[int]
    is_default: bool
