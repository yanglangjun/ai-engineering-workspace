# AI Engineering Workspace

**An open-source AI-native software engineering workspace.**

AI Engineering Workspace is the unified user-facing workspace for software engineering. Its long-term direction is to bring AI deeply into three connected professional domains: requirements, development, and testing & quality.

## Product scope

The initial implementation focuses on **testing and development**. A dedicated requirements engine is deferred; requirements analysis, decomposition, and planning are initially supported through the ChatGPT interface. The architecture will preserve the concepts and relationships needed to integrate a requirements capability later.

## What this repository is

This repository is the **single, unified frontend** of AI Engineering Workspace. It is not a testing-only frontend and is not a collection of separate end-user applications. Testing, development, and future requirements experiences will be integrated into one coherent application.

## Professional capabilities

- **Testing & Quality:** test design and execution, quality evaluation, defect analysis, and evidence.
- **Development:** AI-assisted engineering collaboration, task coordination, code-change workflows, execution, and verification.
- **Requirements (future):** business intent, requirement analysis, acceptance criteria, and traceability.

## Backend capabilities

- [quality-engineering-platform](https://github.com/yanglangjun/quality-engineering-platform) provides testing and quality capabilities.
- [-qe-collaboration](https://github.com/yanglangjun/-qe-collaboration) provides AI-assisted development collaboration and execution/verification capabilities.
- A dedicated requirements engine may be introduced later.

Each repository owns its domain requirements and technical documentation. This repository owns workspace-wide frontend requirements, UX, frontend architecture, and frontend integration concerns.

## Principles

- One workspace and one end-user frontend.
- AI-native workflows with human governance over consequential actions.
- Professional capabilities collaborate through explicit contracts.
- Requirements, tasks, code changes, tests, defects, and evidence should be traceable.
- Evidence is distinct from AI interpretation or claims.
- Evolve incrementally; avoid premature micro-frontends and distributed complexity.
- Frontend source, frontend documentation, and frontend tests in this repository are public under the MIT License, subject to third-party notices and dependencies.

## Documentation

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
