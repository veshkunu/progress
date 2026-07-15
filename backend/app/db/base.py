# Import Base and all models here so Alembic's autogenerate sees full metadata.
from app.db.base_class import Base  # noqa: F401
from app.models import (  # noqa: F401
    DailyStatistic,
    RevisionEvent,
    RevisionPattern,
    Streak,
    Subject,
    Topic,
    User,
)
