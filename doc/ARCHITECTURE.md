# AI Engineering Workspace Architecture

## 1. Architectural position

AI Engineering Workspace is one product with a unified React web application and a Workspace Core backend in this repository. They are separate applications with an explicit API boundary; they are not a frontend-only repository and they do not share runtime code or database entities.

The product is based on software project lifecycle management, with project engineering knowledge as its core accumulating asset and engineering measurement and strategy optimization as long-term capabilities. Runtime behavior does not depend on an LLM.

## 2. System context

```text
AI Engineering Workspace repository
|
+-- React Web
|   +-- Workspace shell and navigation
|   +-- Software Project experience
|   +-- Project Knowledge experience
|   +-- Future Project Management experience
|   +-- QEP and QE Collaboration integration surfaces
|
+-- Workspace Core API
    +-- Software Project
    +-- Project Repository
    +-- Repository Baseline
    +-- Analysis Run and Snapshot
    +-- Project Knowledge
    +-- Engineering Risk Signal

External domain systems
+-- quality-engineering-platform: testing and quality authority
+-- -qe-collaboration: development collaboration and execution coordination
```

## 3. Application and backend boundaries

### React Web

The frontend owns the application shell, navigation, user interaction, frontend state, API clients, and presentation of Workspace and integrated external-domain capabilities.

The frontend must not connect directly to PostgreSQL, hold authoritative business rules, or persist canonical project state in browser storage.

The existing baseline is React + TypeScript + Vite. Domain screens should be organized by capability and consume documented API contracts.

### Workspace Core

Workspace Core is a modular monolith. It owns the authoritative state for:

- Software Project identity and lifecycle.
- Project Repository associations.
- Immutable Repository Baselines.
- Analysis Runs and Analysis Snapshots.
- Project Knowledge, Claim Versions, Evidence relationships, Reviews, and publication state.
- Engineering Risk Signals.

The first vertical slice implements project registration, GitHub repository inspection, and initial baseline creation. Source cloning and code analysis are not part of that slice.

Backend baseline:

- Python 3.11+.
- SQLAlchemy Core.
- psycopg 3.
- Alembic migrations.
- Explicit PostgreSQL transactions.
- A small standard-library HTTP server for the initial local API; do not introduce another web framework without a demonstrated need.

The backend can be run and deployed independently of the frontend. All frontend/backend communication uses versioned, explicit HTTP contracts.

## 4. Persistence boundaries

Workspace Core uses PostgreSQL as its authoritative business store.

Workspace and QEP may use the same PostgreSQL server/service, but must use separate databases:

- Workspace database: ai_engineering_workspace.
- QEP database: owned and configured by QEP.

They must not share tables, schemas as a substitute for ownership, SQLAlchemy metadata, migration histories, or direct database access. Each system owns its migrations, backups, connection settings, and authoritative state.

Workspace Core reads its connection from WORKSPACE_DATABASE_URL and requires the postgresql+psycopg driver and the dedicated Workspace database name. It must not silently fall back to SQLite, JSON files, or browser storage.

Large immutable artifacts may later use controlled artifact storage; PostgreSQL remains authoritative for identities, lifecycle state, relationships, and integrity metadata.

## 5. External domain integration

### QEP

quality-engineering-platform owns Test Run, Test Result, Defect, Quality Assessment, verification evidence, and human quality decisions.

Workspace Software Project is the authoritative project identity. QEP retains its own qep_project_id and associates it with Workspace project_id through an explicit mapping or API contract. QEP's project registry must not become the Workspace project database.

### QE Collaboration

-qe-collaboration owns collaboration tasks, execution records, handoffs, and coordination state. Workspace may reference these records but does not become their authoritative owner.

### Integration rules

- Use stable identifiers and explicit API/event contracts.
- Do not share business databases.
- Do not duplicate authoritative state.
- Do not turn Workspace Evidence into a universal cross-system data object.
- Preserve source-system identity and provenance for all imported facts.

## 6. Engineering principles

1. Preserve domain boundaries even when components run on one machine.
2. Keep the platform useful without an LLM provider.
3. Preserve immutable source baselines and historical analysis.
4. Separate observed facts, inferred interpretations, human confirmation, review decisions, and publication.
5. Make state transitions deterministic and testable.
6. Prefer a modular monolith over premature microservices.
7. Keep local execution and user-managed credentials outside browser code.
8. Treat database migrations and recovery as part of the feature, not later cleanup.

## 7. First vertical slice acceptance

The first slice is complete only when a user can:

1. Enter a credential-free GitHub HTTPS repository URL.
2. Inspect repository metadata and available branches through Workspace Core.
3. Select a branch and see its current full Commit SHA.
4. Register a Software Project.
5. Persist Software Project, Project Repository, and Repository Baseline in one PostgreSQL transaction.
6. Reload the page and see the persisted project and exact baseline SHA.

If the branch head changes between inspection and registration, the backend must reject the stale submission and require re-inspection. The persisted SHA, not the branch name, is the immutable source identity.
