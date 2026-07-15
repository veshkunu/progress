# Revision 147

Spaced-repetition revision manager built on the **1-4-7 rule**. Study a topic today, the app auto-schedules revisions on day 1, day 4, and day 7 (or a custom / difficulty-based pattern). The dashboard answers one question every morning: **"What should I revise today?"**

Not a todo app — a revision management system.

## Tech Stack

| Layer      | Tech                                                             |
|------------|-----------------------------------------------------------------|
| Frontend   | React + Vite, Tailwind CSS, React Router, React Hook Form, Framer Motion, Recharts, FullCalendar, Lucide/React Icons |
| State      | Zustand + React Context                                          |
| Backend    | FastAPI, SQLAlchemy, JWT auth                                    |
| Database   | PostgreSQL                                                       |

## Repository Layout

```
revision147/
├── frontend/          # React + Vite SPA
│   ├── public/
│   └── src/
│       ├── api/           # axios client + endpoint modules
│       ├── assets/
│       ├── components/    # common, layout, dashboard, calendar, subjects, topics, statistics, settings
│       ├── context/       # auth / theme providers
│       ├── hooks/         # custom hooks
│       ├── lib/           # zustand stores, helpers
│       ├── pages/         # route-level pages
│       ├── routes/        # router + guards
│       ├── styles/        # global css / tailwind layers
│       └── utils/         # date, format, revision helpers
│
└── backend/           # FastAPI service
    ├── app/
    │   ├── api/routes/    # auth, subjects, topics, revisions, dashboard, calendar, stats
    │   ├── core/          # config, security, deps
    │   ├── db/            # session, base
    │   ├── models/        # SQLAlchemy models
    │   ├── schemas/       # Pydantic schemas
    │   └── services/      # revision engine, streak, stats
    ├── alembic/           # migrations
    └── tests/
```

## Color Palette

| Token      | Value     |
|------------|-----------|
| Background | `#F7F8FC` |
| Primary    | `#4F46E5` |
| Accent     | `#10B981` |
| Warning    | `#F59E0B` |
| Danger     | `#EF4444` |
| Cards      | `#FFFFFF` |
| Radius     | `16px`    |

## Local Development

**Backend** (needs Python 3.12+, and Postgres — or it falls back to SQLite):

```bash
cd backend
python -m venv .venv
.venv/Scripts/activate        # Windows;  source .venv/bin/activate on Unix
pip install -r requirements.txt
cp .env.example .env          # set DATABASE_URL + SECRET_KEY
alembic upgrade head          # create tables
uvicorn app.main:app --reload # http://localhost:8000  (docs: /api/docs)
```

**Frontend** (needs Node 20+):

```bash
cd frontend
npm install
cp .env.example .env          # VITE_API_BASE_URL=/api (dev proxy → :8000)
npm run dev                   # http://localhost:5173
```

## Production (Docker)

One command brings up Postgres + API (with auto-migrations) + nginx-served frontend:

```bash
cp .env.example .env          # set SECRET_KEY, POSTGRES_PASSWORD, etc.
docker compose up --build
```

- Frontend: <http://localhost:8080>
- API:      <http://localhost:8000/api/docs>

The backend container runs `alembic upgrade head` on start (`docker-entrypoint.sh`), then Uvicorn.
nginx serves the SPA and proxies `/api/*` to the backend service.

### Testing

```bash
cd backend && pytest        # 25 tests: auth, engine, CRUD, dashboard, stats, streak, data
```

## Build Order (all complete ✅)

1. Folder structure
2. Frontend init (Vite + Tailwind)
3. Backend init (FastAPI)
4. Database models + migration
5. Authentication (JWT)
6. Dashboard
7. Calendar
8. Revision engine + Subjects/Topics CRUD
9. Statistics
10. Notifications + streaks
11. Settings + CSV import/export
12. Testing (pytest)
13. Deployment (Docker)
