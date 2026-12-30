# Product Mission: Personal Team

## 1. North star

**Personal Team: enable one person, equipped with suitable software tools and AI foundation models, to operate with the capabilities of a complete software engineering team.**

AI Engineering Workspace exists to expand an individual's ability to conceive, plan, build, verify, deliver, and continuously improve software products. The goal is not merely faster code generation. It is to make professional engineering capabilities accessible and composable around one accountable human.

A capable individual should be able to take an idea through requirements, architecture, implementation, testing, quality assessment, delivery, and iteration without having to personally perform every specialist task or assemble a conventional team for every project.

## 2. The operating model

The product combines three complementary elements:

- **Human — owner and decision-maker.** The person defines goals and constraints, supplies business context, makes trade-offs, reviews consequential outcomes, grants authorization, and remains accountable.
- **AI — professional capability.** AI tools and models help perform specialist work such as product analysis, architecture, implementation, test design, debugging, documentation, and review. Different tools may take different roles; roles do not require one agent or one model each.
- **Software — organization and governance.** The workspace and specialist tools structure work, preserve context, coordinate handoffs, enforce workflow constraints, integrate execution, record evidence, and make outcomes traceable.

The equation is not "AI replaces the human." It is **one person + AI capabilities + well-designed software = team-scale engineering capacity**.

## 3. Organize capabilities, not artificial agents

The workspace should expose the professional capabilities needed across the software lifecycle:

- Product and requirements analysis: intent, scope, constraints, decomposition, and acceptance criteria.
- Architecture and design: system boundaries, technical decisions, interfaces, and trade-offs.
- Development: implementation, refactoring, integration, and maintenance.
- Testing and quality: test strategy, execution, defect analysis, independent verification, and evidence.
- Delivery and coordination: task planning, dependencies, progress, handoffs, and release readiness.
- Knowledge and continuous improvement: project context, decisions, reusable practices, and lessons learned.

These are capability areas, not a mandate to build a separate agent, model, or backend for every job title. Reuse existing tools and models where they are effective. A single tool may cover several capabilities; multiple tools may collaborate on one capability. Productize a capability only when a real workflow gap justifies it.

## 4. Human authority and trustworthy outcomes

AI output is assistance, not automatic truth. The workspace must distinguish proposals, tool execution, observed results, and human decisions.

- Keep the human in control of goals, priorities, permissions, and consequential decisions.
- Require explicit authorization for sensitive or irreversible actions.
- Preserve provenance for AI-generated conclusions and link conclusions to execution evidence where possible.
- Do not treat generated code as verified code, a successful test run as independent acceptance, or an AI assessment as a human approval.
- Make uncertainty, blockers, skipped work, and missing evidence visible rather than hiding them behind a single success status.

The system should reduce coordination overhead without removing accountability.

## 5. Local-first, collaborative by design

Personal Team is compatible with both solo work and multi-person collaboration.

**Local execution is independent.** Each participant can use their own computer, WSL/Linux environment, working tree, credentials, model API keys, and test environment. Development, builds, tests, and local verification do not need to move to a central server.

**Collaboration is shared.** Participants share the information needed to coordinate work: project identity, tasks, ownership, status, dependencies, GitHub references, commit identifiers, verification summaries, evidence references, and decisions.

The platform should not require participants to share local workspaces or upload every local log and file. It should synchronize only what is needed for collaboration and traceability. Concurrent work requires clear ownership and conflict handling; one person's local execution state must not silently overwrite another's.

## 6. Product constraints and cost principles

The current product model is deliberately opinionated:

- **GitHub is the only code-hosting integration target** for the current product. Do not build GitLab or generic local-repository hosting adapters into the initial architecture.
- **Current AI work endpoints are ChatGPT Web and Claude Code.** ChatGPT Web supports planning and decision-making; Claude Code runs locally for repository-aware development and verification workflows. The underlying model/API configured for Claude Code may change without changing the collaboration model.
- **WSL/Linux is the current bound local execution environment**, not an optional cloud execution tier.
- **Local-first is the default.** A cloud server is not a prerequisite for core workflows. Introduce hosted infrastructure only when a concrete requirement outweighs its operating and maintenance cost.
- **Use the user's existing tools and API keys.** The product does not require ChatGPT API access or a separately operated model-routing service for the current workflow.
- **Minimize total cost:** token consumption, human waiting and context-switching time, cloud infrastructure, setup, and ongoing maintenance.
- **Keep deterministic work deterministic.** Task state transitions, identifiers, event delivery, commit association, repeatable tests, and evidence indexing should be handled by software rather than unnecessary model calls.

These are current product boundaries, not a claim that the platform can never evolve. Any expansion should be justified by user value and actual demand.

## 7. Product capabilities and repository roles

The product is one coherent workspace supported by specialist capabilities:

- **ai-engineering-workspace:** the single unified React frontend and user-facing workspace.
- **-qe-collaboration:** cross-tool and cross-person development collaboration, task coordination, handoffs, execution records, and verification coordination.
- **quality-engineering-platform:** specialist testing and quality capabilities, including test workflows and evidence.
- **Requirements capability:** initially supplied through ChatGPT Web; a dedicated engine is deferred until a real gap warrants productization.

The workspace should orchestrate and present these capabilities without duplicating their domain rules or requiring every capability to become a separate AI agent.

## 8. Success criteria

Progress should be measured by whether an individual can reliably do more, with less overhead and without sacrificing quality:

- Complete a larger share of the software lifecycle with a small amount of human coordination.
- Move from idea to verified, traceable delivery with fewer manual handoffs.
- Reuse project context and prior decisions instead of repeatedly reconstructing them.
- Delegate suitable work to AI while retaining clear human authority.
- Verify outcomes through reproducible execution and independent evidence.
- Work locally by default and collaborate with others without centralizing their development environments.
- Reduce total cost in tokens, time, infrastructure, and maintenance.

## 9. Product decision test

For every proposed feature, ask:

1. Does it materially expand an individual's ability to deliver software?
2. Does it improve reliability, quality, traceability, or decision-making?
3. Does it reduce coordination, context-switching, or total operating cost?
4. Can an existing tool provide the capability adequately without us rebuilding it?
5. Does it preserve local execution, human authority, and clear ownership?

Features that add novelty but do not improve these outcomes should not take priority.

## 10. What Personal Team does not mean

- It does not mean replacing human judgment, accountability, or domain knowledge.
- It does not require one independent agent per professional title.
- It does not mean building every professional capability from scratch.
- It does not require centralizing everyone's code, credentials, local environments, or test execution.
- It does not mean cloud infrastructure, multi-provider repository adapters, or enterprise deployment must exist in the initial product.
- It does not mean AI-generated output is trusted without evidence or review.
- It does not exclude multi-person collaboration; it makes collaboration additive rather than a prerequisite for productive engineering.
