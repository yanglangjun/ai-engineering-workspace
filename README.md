# AI Engineering Workspace

**Personal Team: one person, equipped with AI and software tools, with the capabilities of a software engineering team.**

AI Engineering Workspace is an open-source, AI-native software engineering workspace. Its mission is to expand an individual's ability to conceive, plan, build, verify, deliver, and continuously improve software products.

The human remains the owner and final decision-maker. AI provides specialist capabilities. Software organizes workflows, context, collaboration, governance, and evidence. The goal is not simply to generate code faster, but to make end-to-end software delivery more accessible, reliable, and cost-effective for an individual.

## Product mission

The north star is **Personal Team**: one person + AI capabilities + well-designed software = team-scale engineering capacity.

This does not require a separate AI agent for every professional role. The workspace should reuse suitable tools and models, organize their work, preserve human authority, and make outcomes verifiable.

Read [Product Mission: Personal Team](doc/PRODUCT_MISSION.md) for the complete mission, operating model, product constraints, success criteria, and decision test.

## Product scope

The workspace brings together three connected professional domains:

- **Requirements:** business intent, requirement analysis, decomposition, constraints, and acceptance criteria. Initially supported through the ChatGPT interface; a dedicated requirements engine is deferred.
- **Development:** architecture, implementation, AI-assisted engineering collaboration, task coordination, code-change workflows, execution, and verification.
- **Testing & Quality:** test design and execution, quality evaluation, defect analysis, independent verification, and evidence.

The initial implementation focuses on testing and development. Requirements capabilities will be productized only when a real workflow gap justifies it.

## Local-first and collaboration

The product supports solo work and multi-person collaboration without requiring centralized development execution.

- Each participant can develop, build, test, and verify in their own local computer and WSL/Linux environment.
- Collaboration shares the necessary project context, task ownership, status, dependencies, GitHub references, verification summaries, evidence references, and decisions.
- Participants do not need to share local workspaces or upload every local log and file.
- GitHub is the only code-hosting integration target in the current product model.
- ChatGPT Web is the primary design and development collaborator. Claude Code, invoked by the local qe-monitor runtime, is reserved for independent AI-assisted testing and acceptance. The model/API configured underneath Claude Code may change.
- Core workflows should not require a cloud server.

The product prioritizes low token consumption, low human coordination time, low infrastructure cost, and low maintenance burden.

## Repository roles

- **This repository — [ai-engineering-workspace](https://github.com/yanglangjun/ai-engineering-workspace):** the single unified React frontend and user-facing workspace.
- **[quality-engineering-platform](https://github.com/yanglangjun/quality-engineering-platform):** specialist testing and quality capabilities, including test workflows and evidence.
- **[-qe-collaboration](https://github.com/yanglangjun/-qe-collaboration):** cross-tool and cross-person development collaboration, task coordination, handoffs, execution records, and verification coordination.
- **Requirements capability:** initially supplied through ChatGPT Web; a dedicated engine is deferred.

Each repository owns its domain requirements and technical documentation. This repository owns workspace-wide frontend requirements, UX, frontend architecture, and frontend integration concerns.

## Principles

- Personal Team: expand one person's end-to-end software delivery capability.
- Human authority and accountability over consequential decisions.
- AI as reusable professional capability, not an artificial one-agent-per-role structure.
- Software organizes workflow, context, coordination, governance, and evidence.
- One workspace and one end-user frontend.
- Local-first execution; collaboration does not centralize participant environments.
- GitHub-only code-hosting integration in the current scope.
- Evidence is distinct from AI interpretation or claims.
- Minimize token, time, infrastructure, setup, and maintenance costs.
- Evolve incrementally; avoid premature micro-frontends and distributed complexity.
- Frontend source, frontend documentation, and frontend tests in this repository are public under the MIT License, subject to third-party notices and dependencies.

## Documentation

- [Product Mission: Personal Team](doc/PRODUCT_MISSION.md)
- [Product Vision](doc/PRODUCT_VISION.md)
- [Frontend Architecture](doc/ARCHITECTURE.md)
- [Repository Boundaries](doc/REPOSITORY_BOUNDARIES.md)
- [Roadmap](doc/ROADMAP.md)
- [API Integration Principles](doc/API_CONTRACTS.md)

## Status

This repository is in its foundation stage. These documents establish product direction and boundaries; they do not claim that all described capabilities are implemented.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

This project is licensed under the [MIT License](LICENSE).


## Current AI workflow

ChatGPT Web remains the primary design and development collaborator and is integrated initially as an external link opened in a new tab. The workspace does not replace its chat interface, require ChatGPT API access, or create separate ChatGPT role pages in the first phase. Claude Code is used for independent AI-assisted testing and acceptance through the local qe-monitor runtime. QEP is the manual test-task entry point; QE Collaboration coordinates tasks; GitHub preserves code and engineering history.

See [AI Development and Quality Workflow](doc/AI_DEVELOPMENT_AND_QUALITY_WORKFLOW.md) for the approved workflow direction and task-input contract.


## Local QEP integration

The Workspace frontend now uses QEP as its local persistence and testing backend instead of browser-based localStorage:

- Project registration calls QEP remote-Git inspection and clone APIs. Project metadata is stored in QEP's SQLite project registry; the managed working copy remains under QEP's configured allowed project root.
- Branch discovery and private-repository cloning use the Git credentials configured for the operating-system account running QEP. No GitHub token is sent to browser JavaScript or stored in Workspace project records.
- Commit choices are refreshed from the QEP-managed clone and carry the full commit SHA.
- Claude test submission calls QEP's POST /api/claude-test-tasks; status and independent-verification history are read back from QEP. QEP writes the immutable task snapshot to the shared QE_COLLABORATION_TASK_INBOX consumed by qe-monitor.

Start QEP with its normal local service configuration (including QE_ALLOWED_PROJECT_ROOTS and the shared task inbox), then start this frontend with npm run dev. The Vite dev/preview server proxies /api to http://127.0.0.1:8765 by default. Override the target with QEP_API_TARGET when QEP listens elsewhere. The frontend does not expose QEP's filesystem or database directly.

For a private source repository, configure a read-only GitHub credential for the QEP service account so it can inspect and clone the repository. If that project will also be tested by qe-monitor, configure a separate fine-grained read-only source-repository token for qe-monitor using its source-github-token systemd credential (or QE_MONITOR_SOURCE_GITHUB_TOKEN). The monitor injects that token only into Git checkout subprocesses; it is excluded from the Claude Agent SDK environment. Never place credentials in repository URLs, task JSON, source files, or reports.
