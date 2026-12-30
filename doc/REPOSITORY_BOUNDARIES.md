# Repository Boundaries

## 1. Purpose

AI Engineering Workspace is developed across multiple repositories. Repository separation clarifies ownership and enables independent evolution; it must not fragment the end-user experience or create duplicate ownership of business rules.

Each repository maintains its own documentation directory according to its existing naming convention.

## 2. Current repository map

| Repository | Responsibility | Documentation ownership |
|---|---|---|
| ai-engineering-workspace | The single unified React frontend | Workspace-wide frontend requirements, UX, React/Vite/shadcn UI architecture, frontend integration contracts |
| quality-engineering-platform | Testing and quality professional capabilities | Testing/quality domain requirements, design, implementation, and backend contracts |
| -qe-collaboration | AI-assisted development collaboration, task coordination, execution, and verification infrastructure | Development collaboration, orchestration, execution, and verification requirements |
| Future requirements engine | Requirements analysis, modeling, management, and traceability capabilities | Requirements-domain requirements and technical design |

The requirements engine is deferred. Requirements analysis and planning are initially supported through the ChatGPT interface. No separate requirements repository is required at this stage.

## 3. Ownership rules

### This repository: unified frontend

Owns the only end-user frontend, workspace shell, navigation, shared UI and design system, interaction standards, frontend modules for testing/development/future requirements, frontend-facing API integration, cross-domain presentation, and frontend-specific requirements and tests.

The approved frontend stack is React + TypeScript + Vite + shadcn/ui + Tailwind CSS. Next.js is not the current framework baseline.

It does not own backend domain rules or authoritative state belonging to another engine.

### quality-engineering-platform: testing and quality

Owns testing and quality domain behavior, persistence, execution semantics, evidence, and its backend/API contracts.

Its current HTML/JavaScript frontend is the starting point from which accepted testing workflows will be migrated into the unified frontend. It is a transitional implementation surface, not a separate end-user frontend product. The repository must not create a competing React frontend. The existing Stage 3 completion and independent-acceptance gate remains in force before Stage 4 migration.

### -qe-collaboration: development collaboration

Owns AI-assisted development collaboration and the underlying coordination, execution, and verification capabilities assigned to that repository. GitHub Actions, CLI, and CI adapters are integration surfaces, not the product's only identity.

It does not own the unified workspace frontend.

### Future requirements engine

When introduced, it will own requirements-domain behavior and authoritative requirements data. Its user experience will be implemented as a module in this repository, not as a separate end-user frontend.

## 4. Documentation ownership

- Store repository-specific documents under each repository's existing documentation directory (doc/ here; docs/ in quality-engineering-platform).
- Keep this repository's documents focused on frontend and workspace integration concerns.
- Keep testing domain specifications in quality-engineering-platform/docs/.
- Keep development collaboration specifications in -qe-collaboration's documentation directory.
- For cross-repository changes, record the implementation requirement in every affected repository from that repository's point of view.
- Link related documents rather than copying entire specifications.
- Shared concepts do not imply shared document ownership.

## 5. Cross-repository coordination

Cross-repository work should identify the user-visible outcome, owning domain and repository for each behavior, API/event/identifier contract, compatibility and rollout expectations, and evidence required to verify the integrated behavior.

Use stable references such as issue URLs, commit SHAs, API schema versions, and document links. Avoid relying on copied snippets as the source of truth.

## 6. Data and service boundaries

Separate repositories do not imply that every service must immediately be deployed independently or use a separate database. They do imply that ownership must be explicit.

- Each engine owns its domain invariants and authoritative writes.
- Cross-domain reads and commands use documented interfaces.
- The frontend is not a direct database integration layer.
- A shared database is not assumed as the integration strategy.
- Shared identifiers and event semantics should be agreed through explicit contracts.

## 7. Change-impact checklist

For a change spanning repositories, consider whether it changes the frontend contract, which backend owns the behavior and data, whether identifiers and status semantics are consistent, whether authorization and audit responsibilities are clear, whether integration can be tested with evidence, and whether all affected repositories document their own part without duplicating another domain's specification.
