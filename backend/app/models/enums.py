import enum


class Difficulty(str, enum.Enum):
    """Topic difficulty. Drives the default revision pattern length."""

    easy = "easy"
    medium = "medium"
    hard = "hard"


class RevisionStatus(str, enum.Enum):
    """Lifecycle of a single revision event."""

    pending = "pending"      # due, not yet acted on
    completed = "completed"  # revised on time
    skipped = "skipped"      # user chose to skip
    missed = "missed"        # day passed without completion


# Difficulty -> default day offsets from the study date.
DIFFICULTY_PATTERNS: dict[Difficulty, list[int]] = {
    Difficulty.easy: [1, 4, 7],
    Difficulty.medium: [1, 4, 7, 15],
    Difficulty.hard: [1, 4, 7, 15, 30, 60],
}
