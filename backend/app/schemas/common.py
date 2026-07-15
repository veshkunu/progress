from pydantic import BaseModel, ConfigDict


class ORMModel(BaseModel):
    """Base schema that reads attributes off SQLAlchemy models."""

    model_config = ConfigDict(from_attributes=True)


class Message(BaseModel):
    message: str
