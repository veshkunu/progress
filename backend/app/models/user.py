from datetime import time

from sqlalchemy import Boolean, String, Time
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str | None] = mapped_column(String(120))

    # Settings
    theme: Mapped[str] = mapped_column(String(10), default="light")
    notification_time: Mapped[time] = mapped_column(Time, default=time(8, 0))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    # Relationships
    subjects: Mapped[list["Subject"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    topics: Mapped[list["Topic"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    patterns: Mapped[list["RevisionPattern"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    daily_stats: Mapped[list["DailyStatistic"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    streak: Mapped["Streak"] = relationship(
        back_populates="user", cascade="all, delete-orphan", uselist=False
    )
