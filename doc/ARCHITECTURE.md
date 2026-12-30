# Frontend Architecture

## 1. Architectural position

This repository owns the single user-facing frontend of AI Engineering Workspace. The frontend is not a thin shell around the testing engine. It is the common application in which testing, development, and eventually requirements experiences coexist.

The frontend presents workflows and coordinates backend capabilities. It does not own domain rules or duplicate backend business logic.

The architecture serves the product's **Personal Team** mission: a human owner combines AI capabilities and software tools to perform work across the software lifecycle. The frontend should make those capabilities understandable, controllable, and traceable rather than expose a collection of disconnected agents.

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
|   +-- Human control and project context
|   +-- Shared interaction and UI foundations
|   +-- Capability-oriented work surfaces
|   |   +-- Requirements (initially ChatGPT Web; future module)
|   |   +-- Development collaboration
|   |   +-- Testing and Quality
|   +-- Cross-domain traceability and evidence
|   +-- AI/tool activity and decision provenance
|
+-- API and integration boundary
|
+-- Professional capabilities
|   +-- Testing and Quality Engine: quality-engineering-platform
|   +-- Development Collaboration Engine: -qe-collaboration
|   +-- Requirements capability (initially ChatGPT Web)
|
+-- Local-first execution and shared coordination
    +-- Participant-owned WSL/Linux workspaces and test environments
    +-- GitHub as the current shared code-hosting center
    +-- Task, event, handoff, and identity contracts
    +-- Evidence references and audit trail
    +-- User-managed AI tools and model API configuration
```

This is a logical architecture, not a mandate to deploy every box as a separate microservice. Deployment topology and data ownership remain with the relevant backend design. The current product does not require a central cloud execution plane.

## 4. Frontend responsibilities

The frontend owns the unified application shell, navigation, layouts, interaction conventions, project-context presentation, shared UI components and design tokens, frontend state, domain-module presentation, API client integration, frontend-facing error handling, cross-domain views assembled from documented contracts, and display of execution status and evidence.

It should help the human understand and control work: who or what is responsible, what is proposed, what is running, what actually completed, what evidence exists, and which decisions require human authorization.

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

This is a target organizational model, not a requirement to create empty directories before they are needed. Avoid premature abstraction. Organize around user workflows and capability boundaries, not around a proliferation of agent-specific modules.

## 6. Integration model

The frontend communicates with backend capabilities through explicit, documented API contracts.

- Keep transport and backend-specific details behind service/adaptor boundaries.
- Do not let UI components depend directly on backend database schemas.
- Do not assume all engines share one database or one deployment.
- Handle unavailable engines and partial data as explicit UI states.
- Authentication and authorization must be enforced by trusted backend boundaries; frontend route guards are not security controls.
- Treat event notifications as signals to reconcile with authoritative backend state.
- Reuse the user's existing AI tools and endpoints where practical; do not introduce a model-routing backend merely to wrap the current ChatGPT Web and Claude Code workflow.

An API gateway or BFF may be introduced if justified. It is not a prerequisite for the first frontend milestone.

## 7. Shared identity and traceability

The workspace should progressively support stable identifiers and links for projects, requirements, acceptance criteria, tasks, code changes, commits, pull requests, test assets, test runs, defects, findings, evidence, and acceptance decisions.

The frontend should consume canonical identifiers and relationships from owning services or an explicitly defined integration contract. It must not invent authoritative cross-engine state locally.

A defect-to-root-cause path may connect a defect to test evidence, code changes, tasks, and requirements. AI root-cause analysis is a hypothesis until verified; the interface must distinguish suggested relationships from confirmed ones.

## 8. Status and evidence semantics

Do not collapse task status, code-change status, test execution status, quality assessment status, and independent acceptance status into one generic field.

Execution outcomes should distinguish PASS, FAIL, BLOCKED, and SKIPPED. A commit does not imply tests passed; tests passing does not imply independent acceptance passed.

When presenting an AI conclusion, show its provenance and associated evidence where available. Do not display an unverified AI interpretation as an authoritative fact.

## 9. Local-first and multi-person collaboration

Local execution is participant-owned. Each participant may use an independent computer, WSL/Linux environment, working tree, credentials, model API configuration, and test environment. Development, builds, tests, and local verification should run locally by default.

Collaboration shares coordination information rather than centralizing execution. Shared records may include project identity, task ownership, task status, dependencies, GitHub issue/commit/pull-request references, verification summaries, evidence references, and human decisions.

Architectural implications:

- Do not require a shared working tree or shared local filesystem.
- Do not require a central server to execute every build or test.
- Do not automatically upload all local logs, source files, credentials, or environment data.
- Give tasks and execution records explicit participant/worker ownership and stable identifiers.
- Isolate participant-local execution state; synchronize only the agreed collaboration result and evidence references.
- Handle concurrent claims, duplicate verification, stale updates, and conflicting results explicitly. Prefer append-only execution/verification records and deterministic conflict rules over last-write-wins replacement.
- A participant may independently verify a commit; multiple results should remain attributable and distinguishable rather than overwrite one another.

The exact synchronization and conflict-resolution contracts belong to -qe-collaboration and should be defined before implementing multi-user workflows.

## 10. Current integration and runtime constraints

The current product baseline is intentionally narrow:

- GitHub is the only code-hosting integration target. Do not add GitLab or generic local-repository hosting adapters to the current scope.
- ChatGPT Web and Claude Code are the current AI work endpoints. The model/API configured underneath Claude Code may change; the collaboration contract should not depend on a particular model vendor.
- WSL/Linux is the current local execution environment for Claude Code and related development/verification workflows.
- Core product workflows should work without a cloud server. Hosted services may be considered later only when a concrete need justifies their cost and operational burden.
- The current workflow uses the user's existing ChatGPT Web access through an external link; it does not require ChatGPT API access or a separately operated model gateway. The first integration does not add separate ChatGPT role pages or a replacement chat interface.
- Keep deterministic state management, task transitions, event handling, commit association, repeatable checks, and evidence indexing in software rather than spending tokens on avoidable model calls.

These constraints describe the current product model. Any expansion must be driven by demonstrated user needs, not speculative generality.

## 11. Security and open-source boundary

This repository is public. Never commit secrets, private customer data, production records, or internal credentials.

Public API schemas and example configuration are appropriate. Environment-specific access tokens and private operational configuration are not. Use environment variable templates with non-secret placeholders.

The frontend may be open source while backend engines, deployments, data, or hosted services have different visibility and licensing.

## 12. Architecture decision test

For a proposed architectural component or integration, evaluate whether it expands an individual's end-to-end delivery capability, whether it reuses existing tools before duplicating them, whether it preserves local execution and independent participant environments, whether its coordination data has clear ownership and conflict semantics, and whether its ongoing token, infrastructure, and maintenance costs are justified.

Do not introduce distributed infrastructure, generic provider adapters, agent registries, or autonomous orchestration layers without a concrete workflow that needs them.


## 13. Current AI workflow and integration boundary

ChatGPT Web is the primary design/development collaborator. The first Workspace integration is an official external link opened in a new tab; the frontend does not embed or replace ChatGPT's chat UI, inject prompts into its session, require ChatGPT API access, or create separate ChatGPT role pages. Context continuity is provided through versioned Git artifacts and generated startup packages, with explicit user handoff into ChatGPT Web.

Claude Code is reserved for independent AI-assisted testing and acceptance. QEP initiates a test task manually; QE Collaboration coordinates it; qe-monitor runs the local Agent runtime and returns evidence. The task's four essential inputs are repository address, branch name, target commit SHA, and snapshotted test prompt. The exact commit SHA is authoritative for checkout.

The workspace coordinates the complete human-in-the-loop workflow but must not claim direct programmatic control over ChatGPT Web. See [AI Development and Quality Workflow](AI_DEVELOPMENT_AND_QUALITY_WORKFLOW.md).
