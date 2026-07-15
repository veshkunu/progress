from pydantic import BaseModel


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenWithUser(Token):
    user: "UserOut"


from app.schemas.user import UserOut  # noqa: E402

TokenWithUser.model_rebuild()
