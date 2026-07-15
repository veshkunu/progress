from datetime import date

from sqlalchemy import Boolean, Date, ForeignKey, JSON, String, Text
from sqlalchemy import Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base
from app.models.enums import Difficulty


class Topic(Base):
    __tablename__ = "topics"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    subject_id: Mapped[int | None] = mapped_column(
        ForeignKey("subjects.id", ondelete="SET NULL"), index=True
    )

    name: Mapped[str] = mapped_column(String(200), nullable=False)
    notes: Mapped[str | None] = mapped_column(Text)
    study_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    difficulty: Mapped[Difficulty] = mapped_column(
        SAEnum(Difficulty, name="difficulty"), default=Difficulty.easy
    )

    # The day-offset pattern used to generate this topic's revisions, e.g. [1, 4, 7].
    pattern: Mapped[list[int]] = mapped_column(JSON, default=list)

    is_pinned: Mapped[bool] = mapped_column(Boolean, default=False)
    is_favorite: Mapped[bool] = mapped_column(Boolean, default=False)

    user: Mapped["User"] = relationship(back_populates="topics")
    subject: Mapped["Subject"] = relationship(back_populates="topics")
    revisions: Mapped[list["RevisionEvent"]] = relationship(
        back_populates="topic",
        cascade="all, delete-orphan",
        order_by="RevisionEvent.revision_number",
    )
