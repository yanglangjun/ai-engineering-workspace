# Workspace Roadmap

## Guiding mission

Build AI Engineering Workspace around **Personal Team**: enable one person, equipped with suitable software tools and AI foundation models, to operate with the capabilities of a complete software engineering team.

The goal is not to maximize the number of agents or AI features. It is to increase an individual's ability to deliver reliable software across the lifecycle while reducing coordination overhead and total cost.

The human remains the owner and final decision-maker. AI provides specialist capabilities. Software organizes workflows, context, collaboration, governance, and evidence.

## Product constraints

The current product model is intentionally opinionated:

- GitHub is the only code-hosting integration target.
- ChatGPT Web and Claude Code are the current AI work endpoints; the model/API configured for Claude Code may change.
- WSL/Linux is the current local execution environment.
- Local development, builds, tests, and verification are the default; a cloud server is not required for core workflows.
- Multi-person collaboration shares tasks, ownership, status, GitHub references, verification summaries, evidence references, and decisions without centralizing each participant's local environment.
- Minimize token, human time, infrastructure, setup, and maintenance costs.
- Reuse existing tools; productize a capability only when a real workflow gap justifies it.

This roadmap describes direction, not a claim that listed features already exist. Scope may change as repository and integration constraints become clear.

## Phase 0 — Product and repository foundation

- [x] Establish the public frontend repository.
- [x] Define the unified workspace product vision.
- [x] Define frontend responsibilities and repository boundaries.
- [x] Establish initial contribution and licensing guidance.
- [x] Select the frontend technology baseline: React + TypeScript + Vite + shadcn/ui + Tailwind CSS.
- [x] Establish Personal Team as the product north star and document human/AI/software responsibilities.
- [x] Record current GitHub, ChatGPT Web, Claude Code, WSL/Linux, and local-first constraints.
- [ ] Inspect and inventory the existing testing frontend.
- [ ] Confirm the migration baseline and workflow acceptance criteria from actual source code.

## Phase 1 — Unified frontend foundation

- [ ] Establish the Vite/React/TypeScript application bootstrap, routing, layout, and navigation.
- [ ] Establish Tailwind configuration, design tokens, shadcn/ui component conventions, and accessibility standards.
- [ ] Establish project/workspace context and a clear human control surface.
- [ ] Establish typed API client conventions, error handling, and environment configuration.
- [ ] Establish frontend unit, integration, build, and browser verification.
- [ ] Define the migration approach for accepted testing experiences without losing working behavior.

## Phase 2 — Testing and quality experience

- [ ] Integrate testing and quality APIs.
- [ ] Present test assets, execution, results, defects, and evidence.
- [ ] Make status and evidence semantics explicit.
- [ ] Support navigation from defects to related test runs and available code-change references.
- [ ] Complete migration of the accepted testing workflows from quality-engineering-platform.

## Phase 3 — Development collaboration experience

- [ ] Define and validate frontend-facing contracts with -qe-collaboration.
- [ ] Add development workspaces, tasks, execution activity, and verification views.
- [ ] Present AI actions, tool execution, outcomes, provenance, and evidence distinctly.
- [ ] Connect development work to testing and quality workflows.
- [ ] Make human authorization and review points visible for consequential actions.

## Phase 4 — Cross-domain traceability

- [ ] Establish consistent cross-domain identifiers and relationship presentation.
- [ ] Link tasks, code changes, test runs, defects, findings, and evidence.
- [ ] Surface impact analysis and candidate root-cause relationships with provenance.
- [ ] Distinguish suggested relationships from confirmed relationships.

## Phase 5 — Multi-person collaboration without centralized execution

- [ ] Define participant identity, task ownership, and execution ownership contracts.
- [ ] Share the minimum coordination records needed across participants.
- [ ] Preserve independent local workspaces, credentials, model configuration, and test environments.
- [ ] Define task claim, duplicate execution, concurrent verification, stale update, and conflict-resolution semantics.
- [ ] Attribute verification outcomes and evidence to their participant and execution context.
- [ ] Avoid mandatory central build/test workers or shared local filesystems.

This phase should build on the collaboration contracts in -qe-collaboration. It must not introduce a cloud dependency merely to make multiple participants visible to one another.

## Phase 6 — Requirements experience

This phase depends on a future requirements capability. Until then, requirements analysis and planning are supported through the ChatGPT interface.

- [ ] Define requirements-capability integration contracts.
- [ ] Add requirements and acceptance-criteria experiences to this same frontend.
- [ ] Connect requirements to tasks, code changes, tests, and defects.
- [ ] Support feedback from development and testing to requirements.

## Ongoing quality attributes

- Human authority and explicit authorization for consequential actions.
- Local-first execution and participant data ownership.
- Privacy and security by design; never sync secrets by default.
- Low token, time, infrastructure, setup, and maintenance cost.
- Accessible and consistent interaction.
- Maintainable capability and repository boundaries.
- Observable API and workflow failures.
- Evidence-backed status presentation.
- Automated checks for repeatable frontend behavior.
- Reuse existing tools before building overlapping capabilities.

## Prioritization test

Prioritize work that materially expands an individual's ability to deliver software, improves reliability or traceability, reduces coordination or total cost, and cannot be adequately supplied by an existing tool. Avoid speculative infrastructure and generic abstractions without a demonstrated workflow need.


## Current workflow integration priorities

Before expanding AI orchestration, prioritize the following sequence:

1. Add the official ChatGPT Web external link to the unified Workspace navigation; open it in a new tab.
2. Generate a project startup package bound to a fixed repository/commit and approved context artifacts; keep the user handoff explicit.
3. Add QEP's manual Claude test-task entry using repository address, branch, target commit SHA, and test prompt.
4. Finalize QE Collaboration task registration and local qe-monitor dispatch contracts.
5. Evaluate Claude Agent SDK behind the local runtime only after a focused compatibility/security spike.
6. Present execution status, test verdict, report, evidence, and final human decision in the workspace.

Do not prioritize ChatGPT API integration, a replacement chat UI, or role-specific ChatGPT pages in the first phase.
