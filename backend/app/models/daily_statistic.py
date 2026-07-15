from datetime import date

from sqlalchemy import Date, Float, ForeignKey, Integer, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base


class DailyStatistic(Base):
    """Aggregated per-user, per-day snapshot for stats and heatmap."""

    __tablename__ = "daily_statistics"
    __table_args__ = (UniqueConstraint("user_id", "date", name="uq_daily_user_date"),)

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    date: Mapped[date] = mapped_column(Date, nullable=False, index=True)

    topics_studied: Mapped[int] = mapped_column(Integer, default=0)
    revisions_due: Mapped[int] = mapped_column(Integer, default=0)
    revisions_completed: Mapped[int] = mapped_column(Integer, default=0)
    revisions_missed: Mapped[int] = mapped_column(Integer, default=0)
    completion_rate: Mapped[float] = mapped_column(Float, default=0.0)

    user: Mapped["User"] = relationship(back_populates="daily_stats")
