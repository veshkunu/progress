from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Integer, Text
from sqlalchemy import Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base
from app.models.enums import RevisionStatus


class RevisionEvent(Base):
    """A single scheduled revision for a topic (Revision 1, 2, 3, ...)."""

    __tablename__ = "revision_events"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    topic_id: Mapped[int] = mapped_column(
        ForeignKey("topics.id", ondelete="CASCADE"), index=True, nullable=False
    )
    revision_number: Mapped[int] = mapped_column(Integer, nullable=False)
    revision_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)

    status: Mapped[RevisionStatus] = mapped_column(
        SAEnum(RevisionStatus, name="revision_status"),
        default=RevisionStatus.pending,
        index=True,
    )
    completed: Mapped[bool] = mapped_column(Boolean, default=False)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    notes: Mapped[str | None] = mapped_column(Text)

    topic: Mapped["Topic"] = relationship(back_populates="revisions")
