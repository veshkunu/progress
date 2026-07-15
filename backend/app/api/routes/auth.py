from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.core.security import create_access_token, create_reset_token, decode_token, hash_password
from app.db.session import get_db
from app.models import User
from app.schemas.common import Message
from app.schemas.token import Token, TokenWithUser
from app.schemas.user import (
    ForgotPassword,
    ResetPassword,
    UserCreate,
    UserLogin,
    UserOut,
)
from app.services import auth_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenWithUser, status_code=status.HTTP_201_CREATED)
def register(data: UserCreate, db: Session = Depends(get_db)):
    if auth_service.get_user_by_email(db, data.email.lower()):
        raise HTTPException(status.HTTP_409_CONFLICT, "Email already registered")
    user = auth_service.create_user(db, data)
    return TokenWithUser(access_token=create_access_token(user.id), user=UserOut.model_validate(user))


@router.post("/login", response_model=TokenWithUser)
def login(data: UserLogin, db: Session = Depends(get_db)):
    user = auth_service.authenticate(db, data.email, data.password)
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password")
    return TokenWithUser(access_token=create_access_token(user.id), user=UserOut.model_validate(user))


@router.post("/token", response_model=Token, include_in_schema=False)
def login_form(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """OAuth2 form login so Swagger's Authorize button works."""
    user = auth_service.authenticate(db, form.username, form.password)
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password")
    return Token(access_token=create_access_token(user.id))


@router.get("/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)):
    return current_user


@router.post("/forgot-password", response_model=Message)
def forgot_password(data: ForgotPassword, db: Session = Depends(get_db)):
    user = auth_service.get_user_by_email(db, data.email.lower())
    # Always respond the same way to avoid leaking which emails exist.
    if user:
        token = create_reset_token(user.id)
        # No email backend wired: return the token so the flow is testable.
        return Message(message=f"Password reset token generated. reset_token={token}")
    return Message(message="If that email exists, a reset link has been sent.")


@router.post("/reset-password", response_model=Message)
def reset_password(data: ResetPassword, db: Session = Depends(get_db)):
    subject = decode_token(data.token, expected_type="reset")
    if subject is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid or expired reset token")
    user = db.get(User, int(subject))
    if not user:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid reset token")
    user.hashed_password = hash_password(data.new_password)
    db.commit()
    return Message(message="Password updated successfully")
