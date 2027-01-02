# AI Engineering Workspace

AI Engineering Workspace is a software engineering workspace built around the full lifecycle of software projects. Its core long-term asset is structured project engineering knowledge, supported by engineering data analysis and continuous strategy improvement.

The platform does not depend on an LLM at runtime. AI tools may assist people during design and development, but core project identity, persistence, analysis records, evidence, and review workflows remain deterministic software capabilities.

## Product capabilities

The workspace uses Software Project as its unified business subject and develops two complementary capabilities:

- Project Knowledge: understand, research, record, review, and accumulate project knowledge.
- Project Management: manage requirements, plans, tasks, development, testing, defects, and delivery.

A project may begin as a knowledge-research project and later adopt fuller project-management workflows without changing its identity.

## Architecture

This repository contains two independently runnable applications:

- React Web: the unified user-facing workspace, built with React, TypeScript, and Vite.
- Workspace Core: the backend authority for Workspace projects, repository associations, baselines, analysis snapshots, project knowledge, and engineering risk signals.

Workspace Core uses Python 3.11+, SQLAlchemy Core, psycopg 3, Alembic, and PostgreSQL.

Workspace and QEP may use the same PostgreSQL server/service but must use separate databases. Workspace uses the dedicated database ai_engineering_workspace. It does not share QEP tables, credentials, or migration history.

## First implementation slice

The first vertical slice imports an existing GitHub repository, reads its metadata and branches, lets the user select a branch, and persists a Software Project, Project Repository, and immutable baseline identified by the full Commit SHA.

It does not clone the repository or perform code analysis yet.

See [Workspace Core setup and API](backend/workspace-core/README.md), [MVP scope](doc/MVP_SCOPE.md), [Domain Model](doc/DOMAIN_MODEL.md), and [Architecture](doc/ARCHITECTURE.md).

## Repository roles

- [ai-engineering-workspace](https://github.com/yanglangjun/ai-engineering-workspace): unified React Web and Workspace Core backend.
- [quality-engineering-platform](https://github.com/yanglangjun/quality-engineering-platform): testing and quality domain authority.
- [-qe-collaboration](https://github.com/yanglangjun/-qe-collaboration): collaboration tasks, execution coordination, and handoffs.

Each repository owns its domain behavior and authoritative data. Cross-system integration uses explicit APIs, events, and stable identifiers, never shared business tables.

## Development

Frontend:

```bash
npm install && npm run dev
```

Workspace Core setup, dedicated database configuration, migrations, and startup instructions are in [backend/workspace-core/README.md](backend/workspace-core/README.md).

## Documentation

- [MVP Scope](doc/MVP_SCOPE.md)
- [Domain Model](doc/DOMAIN_MODEL.md)
- [Architecture](doc/ARCHITECTURE.md)
- [Repository Boundaries](doc/REPOSITORY_BOUNDARIES.md)
- [Workspace Core setup](backend/workspace-core/README.md)

## License

See [LICENSE](LICENSE).
