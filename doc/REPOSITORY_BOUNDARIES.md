# Repository Boundaries

## 1. Purpose

The repositories form one integrated software engineering workspace while retaining clear ownership of business domains and authoritative data.

## 2. Repository map

| Repository | Authoritative responsibility |
|---|---|
| ai-engineering-workspace | Unified React Web and Workspace Core API; Software Project, Project Repository, Repository Baseline, Project Knowledge, Analysis Snapshot, and Engineering Risk Signal |
| quality-engineering-platform | Testing and quality domain; QEP project mapping, requirements snapshots, verification tasks/runs, test evidence, defects, quality assessments, and human quality decisions |
| -qe-collaboration | Collaboration tasks, execution coordination, handoffs, participant execution records, and verification coordination |

## 3. This repository: AI Engineering Workspace

This repository contains two independently runnable applications:

- React Web: unified user-facing application, navigation, domain screens, API clients, and integration presentation.
- Workspace Core: modular-monolith backend and authoritative Workspace persistence.

The frontend must use Workspace Core APIs for Workspace project data. It must not read or write the Workspace database directly.

Workspace Core owns Software Project identity, repository associations, immutable repository baselines, analysis records, project knowledge, and engineering risk signals.

Backend persistence uses PostgreSQL, SQLAlchemy Core, psycopg 3, and Alembic. Workspace uses a dedicated database named ai_engineering_workspace.

## 4. QEP: testing and quality

QEP remains the authority for testing and quality behavior, including verification task lifecycle, test execution records, evidence, reports, defects, quality assessments, and human quality decisions.

QEP may retain qep_project_id. It must not treat that identifier as the Workspace Software Project identity. Cross-system association uses Workspace project_id and an explicit QEP mapping.

QEP may use the same PostgreSQL server/service as Workspace, but it must retain a separate database, migration history, credentials, and data ownership.

## 5. QE Collaboration

QE Collaboration owns task coordination, execution/handoff records, and collaboration protocol state. It does not own Workspace project knowledge or QEP quality decisions.

## 6. Cross-repository contracts

Cross-system integration uses explicit HTTP APIs, events, and stable external references.

- Never share business database tables or direct database credentials across repositories.
- Never duplicate authoritative state to simplify a frontend query.
- Keep each domain's identifiers and lifecycle semantics distinct.
- Preserve source identity and evidence provenance.
- For a cross-repository feature, document each repository's own contract and acceptance responsibility.

## 7. Current implementation boundary

The first Workspace Core vertical slice covers GitHub repository inspection, Software Project registration, and immutable initial baseline creation. It does not clone the repository, run code analysis, create Project Knowledge claims, or replace QEP's testing workflow.
