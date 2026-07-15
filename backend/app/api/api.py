from fastapi import APIRouter

from app.api.routes import (
    auth,
    calendar,
    dashboard,
    data,
    health,
    notifications,
    patterns,
    revisions,
    statistics,
    subjects,
    topics,
    users,
)

# Aggregate all route modules.
api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(dashboard.router)
api_router.include_router(revisions.router)
api_router.include_router(calendar.router)
api_router.include_router(subjects.router)
api_router.include_router(topics.router)
api_router.include_router(patterns.router)
api_router.include_router(statistics.router)
api_router.include_router(notifications.router)
api_router.include_router(users.router)
api_router.include_router(data.router)
