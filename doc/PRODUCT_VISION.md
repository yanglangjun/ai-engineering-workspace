# Product Vision

## 1. Product definition

AI Engineering Workspace is a unified, AI-native software engineering workspace built around the mission of **Personal Team**: enable one person, equipped with suitable software tools and AI foundation models, to operate with the capabilities of a complete software engineering team.

The product expands an individual's ability to conceive, plan, build, verify, deliver, and continuously improve software. It is not simply an AI code-generation interface, nor does it aim to replace human judgment. The human remains the owner and final decision-maker; AI supplies professional capabilities; software organizes workflows, context, collaboration, governance, and evidence.

See [Product Mission: Personal Team](PRODUCT_MISSION.md) for the complete mission, operating model, constraints, and product decision criteria.

## 2. Product form

The product is **one unified workspace**, not three independent products with separate end-user frontends.

This repository is intended to become the workspace's single frontend. It evolves from the frontend currently associated with quality-engineering-platform, but its product identity and scope are broader than testing. Testing, development, and future requirements experiences should be integrated as modules within this application.

The workspace coordinates specialist capabilities without duplicating their domain rules or requiring a separate AI agent for every professional role.

## 3. Human, AI, and software

- **Human:** defines goals and constraints, provides business context, prioritizes work, makes consequential decisions, authorizes sensitive actions, and remains accountable.
- **AI:** performs or assists with specialist work such as requirements analysis, architecture, implementation, test design, debugging, documentation, and review. Roles are capability definitions, not mandatory one-agent-per-role boundaries.
- **Software:** structures tasks and handoffs, preserves project context, coordinates tools and participants, integrates execution, enforces workflow constraints, and records evidence and traceability.

AI-generated findings remain proposals until supported by evidence and, where required, confirmed by an authorized person.

## 4. Product operating model

The workspace is local-first and collaborative by design.

- Each participant can develop and verify locally in their own computer and WSL/Linux environment.
- Multi-person collaboration shares the necessary project context, task ownership, status, dependencies, GitHub references, commit identifiers, verification summaries, evidence references, and decisions.
- Collaboration does not require shared local workspaces or centralized development and test execution.
- GitHub is the only code-hosting integration target in the current product model.
- ChatGPT Web and Claude Code are the current AI work endpoints. Claude Code's underlying model/API can be changed without changing the collaboration model.
- Core workflows should not require a cloud server. Hosted infrastructure is optional and must be justified by a concrete need.
- Minimize token, time, infrastructure, setup, and maintenance costs. Prefer deterministic software workflows over unnecessary model calls.

## 5. Professional capability domains

The workspace brings together three connected domains:

- **Requirements:** business intent, requirement analysis, decomposition, constraints, and acceptance criteria. Initially supported through the ChatGPT interface; a dedicated requirements engine is deferred.
- **Development:** architecture, implementation, code-change workflows, task coordination, execution, and verification collaboration.
- **Testing & Quality:** test design and execution, quality evaluation, defect analysis, independent verification, and evidence.

These domains mutually empower one another rather than operate as a one-way pipeline.

- Development capabilities can implement and improve testing-platform features; testing capabilities can verify those changes.
- Requirements provide development with business intent, constraints, and acceptance criteria.
- Requirements provide testing with business rules, scenarios, and acceptance criteria.
- Development can report technical constraints and feasibility concerns back to requirements.
- Testing can identify ambiguous, missing, contradictory, or untestable requirements and feed those findings back.
- All domains can use shared project context, knowledge, workflow coordination, and traceability.

## 6. Delivery sequence

### Initial stage: testing and development

The first implementation stages concentrate on testing and quality workflows, AI-assisted development collaboration, and the shared workspace foundations needed by both domains.

### Later stage: requirements

A dedicated requirements engine is deferred. Requirements analysis, decomposition, and planning are initially supported through the ChatGPT interface.

Deferring the engine does not mean ignoring requirements in the architecture. Stable project identity and traceability concepts should be preserved so a requirements capability can be integrated later.

## 7. Self-improvement with governance

The workspace may use its own development, testing, and eventually requirements capabilities to build, inspect, and improve itself.

Self-improvement must not mean unrestricted self-modification. Changes to architecture, permissions, sensitive configuration, release state, or other consequential areas require explicit human authorization and auditable evidence.

## 8. Product principles

- **Personal Team:** expand one person's ability to deliver software across the lifecycle.
- **Human authority:** the human owns goals, decisions, permissions, and accountability.
- **AI as capability:** reuse suitable AI tools and models; do not create artificial agent boundaries without need.
- **Software as organizer:** workflows, context, contracts, coordination, governance, and evidence are core product value.
- **Local-first:** local development and testing are the default execution model.
- **Collaboration without centralization:** share coordination information while keeping each participant's execution environment independent.
- **GitHub-only integration (current scope):** do not prematurely add other code-hosting adapters.
- **Cost discipline:** minimize token, time, infrastructure, setup, and maintenance costs.
- **Traceability and evidence:** engineering objects and decisions can be linked across domains; execution evidence is distinct from AI interpretation.
- **Incremental architecture:** preserve future options without prematurely introducing distributed-system complexity.
- **Open frontend:** frontend source and documentation in this repository are public under MIT, with third-party license obligations respected.

## 9. What this product is not

- Not a testing-only frontend.
- Not three separate end-user applications combined by links.
- Not merely an AI code-generation wrapper.
- Not a requirement to build a separate agent or engine for every professional role.
- Not a replacement for human judgment or accountability.
- Not a centralized cloud development environment required for every participant.
- Not a replacement for every specialist backend engine.
- Not an autonomous system allowed to change and approve its own consequential work without governance.
- Not a claim that future requirements capabilities are already implemented.

## 10. Success direction

The workspace should progressively make it possible for one person to enter a project once and work across engineering domains; delegate suitable specialist work to AI; coordinate tasks and tools with minimal overhead; navigate from a defect to related test evidence, code changes, tasks, and eventually requirements; understand what AI proposed and what tools actually executed; and add professional capabilities without fragmenting the user experience.

The ultimate measure is not the number of agents or AI features. It is whether an individual can reliably deliver more complete, higher-quality software with less coordination overhead and lower total cost.


## 11. Current AI collaboration decision

ChatGPT Web remains the primary design and development collaborator. Its first Workspace integration is a simple official external link opened in a new tab. The initial product does not replace ChatGPT's chat interface, require ChatGPT API access, or split ChatGPT into multiple role-specific entry points.

Claude Code is used for independent AI-assisted testing and acceptance through the local qe-monitor runtime. QEP is the manual task initiation surface; QE Collaboration owns task coordination; GitHub remains the source of code and engineering history. The product target is a human-in-the-loop closed workflow, not unsupported full control of an external ChatGPT Web session.
