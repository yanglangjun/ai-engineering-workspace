# Workspace Core

This backend owns Workspace project identity, GitHub repository associations, and immutable repository baselines.

## First vertical slice

- Inspect a GitHub repository and its branches.
- Register a Software Project and its GitHub repository.
- Resolve the selected branch to its current full Commit SHA.
- Persist Project, Repository, and Baseline in one PostgreSQL transaction.
- List registered projects and their initial baseline.

This slice does not clone repositories or perform source analysis.

## Runtime and database

Python 3.11+, SQLAlchemy Core, psycopg 3, and Alembic. The HTTP server uses Python's standard library to avoid introducing a second web framework dependency.

Create a dedicated PostgreSQL database named ai_engineering_workspace on the same PostgreSQL server used by QEP. The database and credentials must be provisioned separately; this application never creates a database or falls back to SQLite.

Copy .env.example to a private environment file and set WORKSPACE_DATABASE_URL. Optionally set WORKSPACE_GITHUB_TOKEN for private repository access. Never put credentials in a repository URL or frontend configuration.

Install dependencies, set WORKSPACE_DATABASE_URL, and run:

```bash
cd backend/workspace-core && python -m venv .venv && . .venv/bin/activate && pip install -e '.[dev]' && alembic upgrade head
```

Start the API with:

```bash
cd backend/workspace-core && WORKSPACE_DATABASE_URL='postgresql+psycopg://workspace_user:change-me@127.0.0.1:5432/ai_engineering_workspace' workspace-core
```

The API listens on 127.0.0.1:8770 by default. Vite proxies /api/workspace to this service.

## API

- GET /health
- GET /api/workspace/github/inspect?url=...
- GET /api/workspace/projects
- POST /api/workspace/projects

The POST body contains name, description, repository_url, and branch.
