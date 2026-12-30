# Frontend Architecture

## 1. Architectural position

This repository owns the single user-facing frontend of AI Engineering Workspace. The frontend is not a thin shell around the testing engine. It is the common application in which testing, development, and eventually requirements experiences coexist.

The frontend presents workflows and coordinates backend capabilities. It does not own domain rules or duplicate backend business logic.

## 2. Frontend technology baseline

The approved frontend baseline is:

- React + TypeScript for the application UI and type system.
- Vite for local development, bundling, and frontend build tooling.
- React Router for client-side routing.
- TanStack Query for server-state fetching, caching, synchronization, and mutations.
- shadcn/ui for the shared component foundation, with Tailwind CSS for styling and design tokens.
- Vitest for unit/component tests and Playwright for browser-level acceptance tests.
- Zustand only when a concrete cross-route client-state need justifies it; do not add it by default.

This is a client-rendered application backed by professional backend APIs. Next.js is not the selected baseline: server rendering, SEO, and a Next.js-owned server layer are not current product requirements. Revisit that decision only if product requirements materially change.

shadcn/ui components are owned as source within this repository. Establish shared wrappers and conventions where consistency is needed; avoid copying ad hoc variants across domain modules. Use specialist libraries for capabilities that shadcn/ui does not provide by itself, such as advanced data grids, charts, code editing, or workflow visualization, and document those choices when introduced.

## 3. Logical architecture

```text
AI Engineering Workspace
|
+-- Unified Frontend (this repository)
|   +-- Workspace shell and navigation
|   +-- Project context
|   +-- Shared interaction and UI foundations
|   +-- Testing and Quality module
|   +-- Development module
|   +-- Requirements module (future)
|   +-- Cross-domain traceability views
|   +-- AI interaction surfaces
|
+-- API integration boundary
|
+-- Professional backend capabilities
|   +-- Testing and Quality Engine: quality-engineering-platform
|   +-- Development Collaboration Engine: -qe-collaboration
|   +-- Requirements Engine (future)
|
+-- Shared or integrated platform concerns
    +-- Project and resource identity
    +-- Knowledge and context
    +-- Workflow and event contracts
    +-- AI model/agent access
    +-- Git and CI integration
    +-- Authorization and audit
    +-- Evidence and traceability
```

This is a logical architecture, not a mandate to deploy every box as a separate microservice. Deployment topology and data ownership remain with the relevant backend design.

## 4. Frontend responsibilities

The frontend owns the unified application shell, navigation, layouts, interaction conventions, project-context presentation, shared UI components and design tokens, frontend state, domain-module presentation, API client integration, frontend-facing error handling, cross-domain views assembled from documented contracts, and display of execution status and evidence.

The frontend does not own canonical business rules, authoritative task/test/defect/requirements state, secret credentials, AI execution or CI orchestration, or final authorization for sensitive backend actions.

## 5. Module boundaries

The codebase should be organized around a shared workspace foundation and domain-oriented modules.

- app/: application bootstrap and route composition.
- core/: cross-cutting frontend foundations.
- layouts/: workspace layouts.
- components/: shared application components and shadcn/ui-based wrappers.
- modules/testing/: testing and quality experiences.
- modules/development/: development collaboration experiences.
- modules/requirements/: reserved for a future requirements experience.
- services/: API clients and integration adapters.
- types/: shared frontend types and contract types.
- tests/: frontend test suites.

This is a target organizational model, not a requirement to create empty directories before they are needed. Avoid premature abstraction.

## 6. Integration model

The frontend communicates with backend capabilities through explicit, documented API contracts.

- Keep transport and backend-specific details behind service/adaptor boundaries.
- Do not let UI components depend directly on backend database schemas.
- Do not assume all engines share one database or one deployment.
- Handle unavailable engines and partial data as explicit UI states.
- Authentication and authorization must be enforced by trusted backend boundaries; frontend route guards are not security controls.
- Treat event notifications as signals to reconcile with authoritative backend state.

An API gateway or BFF may be introduced if justified. It is not a prerequisite for the first frontend milestone.

## 7. Shared identity and traceability

The workspace should progressively support stable identifiers and links for projects, requirements, acceptance criteria, tasks, code changes, commits, pull requests, test assets, test runs, defects, findings, evidence, and acceptance decisions.

The frontend should consume canonical identifiers and relationships from owning services or an explicitly defined integration contract. It must not invent authoritative cross-engine state locally.

A defect-to-root-cause path may connect a defect to test evidence, code changes, tasks, and requirements. AI root-cause analysis is a hypothesis until verified; the interface must distinguish suggested relationships from confirmed ones.

## 8. Status and evidence semantics

Do not collapse task status, code-change status, test execution status, quality assessment status, and independent acceptance status into one generic field.

Execution outcomes should distinguish PASS, FAIL, BLOCKED, and SKIPPED. A commit does not imply tests passed; tests passing does not imply independent acceptance passed.

When presenting an AI conclusion, show its provenance and associated evidence where available. Do not display an unverified AI interpretation as an authoritative fact.

## 9. Repository evolution

This repository is the long-term independent home of the unified frontend. The existing testing UI in quality-engineering-platform is the initial source of working product capability, not a second frontend product.

Migration should respect the source repository's acceptance gates:

1. Establish workspace-level product identity, repository boundaries, and frontend technology baseline here.
2. Complete and independently accept the existing HTML/JavaScript testing workflows in quality-engineering-platform.
3. After that acceptance, migrate/adapt the accepted workflows into this repository's React application and move frontend build/test ownership here.
4. Integrate development experiences through contracts.
5. Add requirements experiences when a requirements engine or suitable service contract exists.

Until the migration is accepted, the existing HTML/JavaScript UI remains in quality-engineering-platform for its Stage 3 scope. Do not create a competing React frontend there. Do not introduce micro-frontends or a large-scale rewrite solely to satisfy the repository boundary.

## 10. Security and open-source boundary

This repository is public. Never commit secrets, private customer data, production records, or internal credentials.

Public API schemas and example configuration are appropriate. Environment-specific access tokens and private operational configuration are not. Use environment variable templates with non-secret placeholders.

The frontend may be open source while backend engines, deployments, data, or hosted services have different visibility and licensing.
