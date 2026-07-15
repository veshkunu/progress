from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.models import RevisionPattern, Streak, User
from app.schemas.user import UserCreate

# Patterns every new user starts with.
DEFAULT_PATTERNS = [
    ("1-4-7", [1, 4, 7], True),
    ("1-3-7-15-30", [1, 3, 7, 15, 30], False),
    ("Long term", [1, 4, 7, 15, 30, 60], False),
]


def get_user_by_email(db: Session, email: str) -> User | None:
    return db.scalar(select(User).where(User.email == email))


def create_user(db: Session, data: UserCreate) -> User:
    user = User(
        email=data.email.lower(),
        full_name=data.full_name,
        hashed_password=hash_password(data.password),
    )
    db.add(user)
    db.flush()  # assign user.id

    # Seed per-user defaults
    db.add(Streak(user_id=user.id))
    db.add_all(
        RevisionPattern(user_id=user.id, name=name, offsets=offsets, is_default=is_default)
        for name, offsets, is_default in DEFAULT_PATTERNS
    )

    db.commit()
    db.refresh(user)
    return user


def authenticate(db: Session, email: str, password: str) -> User | None:
    user = get_user_by_email(db, email.lower())
    if not user or not verify_password(password, user.hashed_password):
        return None
    return user
