#!/bin/sh
set -e

# Apply database migrations, then launch the API server.
echo "Running migrations…"
alembic upgrade head

echo "Starting Uvicorn…"
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers "${WEB_CONCURRENCY:-2}"
