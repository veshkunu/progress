"""CSV export / import of a user's topics (with their revision summary)."""
import csv
import io
from datetime import date, datetime

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models import Difficulty, RevisionStatus, Subject, Topic
from app.schemas.topic import TopicCreate
from app.services import topic_service

CSV_HEADERS = [
    "name",
    "subject",
    "study_date",
    "difficulty",
    "pattern",
    "notes",
    "revisions_completed",
    "revisions_total",
]


def export_csv(db: Session, user_id: int) -> str:
    topics = db.scalars(
        select(Topic)
        .options(joinedload(Topic.subject), joinedload(Topic.revisions))
        .where(Topic.user_id == user_id)
        .order_by(Topic.study_date)
    ).unique().all()

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(CSV_HEADERS)
    for t in topics:
        total = len(t.revisions)
        done = sum(1 for r in t.revisions if r.status == RevisionStatus.completed)
        writer.writerow([
            t.name,
            t.subject.name if t.subject else "",
            t.study_date.isoformat(),
            t.difficulty.value,
            "-".join(str(x) for x in (t.pattern or [])),
            (t.notes or "").replace("\n", " "),
            done,
            total,
        ])
    return buf.getvalue()


def _parse_pattern(raw: str) -> list[int] | None:
    if not raw:
        return None
    parts = [p for chunk in raw.replace(",", "-").split("-") if (p := chunk.strip())]
    nums = [int(p) for p in parts if p.isdigit()]
    return nums or None


def import_csv(db: Session, user_id: int, content: str) -> dict:
    reader = csv.DictReader(io.StringIO(content))
    subject_cache: dict[str, int] = {}
    created = 0
    errors: list[str] = []

    for i, row in enumerate(reader, start=2):  # row 1 is the header
        try:
            name = (row.get("name") or "").strip()
            if not name:
                continue

            # Resolve / create subject by name
            subject_id = None
            sname = (row.get("subject") or "").strip()
            if sname:
                if sname not in subject_cache:
                    existing = db.scalar(
                        select(Subject).where(Subject.user_id == user_id, Subject.name == sname)
                    )
                    if not existing:
                        existing = Subject(user_id=user_id, name=sname)
                        db.add(existing)
                        db.flush()
                    subject_cache[sname] = existing.id
                subject_id = subject_cache[sname]

            study_raw = (row.get("study_date") or "").strip()
            study = datetime.strptime(study_raw, "%Y-%m-%d").date() if study_raw else date.today()

            diff_raw = (row.get("difficulty") or "easy").strip().lower()
            difficulty = Difficulty(diff_raw) if diff_raw in Difficulty._value2member_map_ else Difficulty.easy

            topic_service.create_topic(
                db,
                user_id,
                TopicCreate(
                    name=name,
                    subject_id=subject_id,
                    study_date=study,
                    difficulty=difficulty,
                    notes=(row.get("notes") or "").strip() or None,
                    pattern=_parse_pattern((row.get("pattern") or "").strip()),
                ),
            )
            created += 1
        except Exception as exc:  # noqa: BLE001 - report per-row, keep going
            errors.append(f"Row {i}: {exc}")

    return {"created": created, "errors": errors}
