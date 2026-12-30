# Contributing

Thank you for your interest in AI Engineering Workspace. This repository is the public, unified frontend of the AI-native software engineering workspace.

## Before contributing

1. Read the project README.
2. Review the relevant documents in the doc directory, especially product vision, architecture, and repository boundaries.
3. For substantial changes, open an issue or discussion first so scope and ownership can be aligned.

## Contribution principles

- Keep the workspace a single, coherent end-user application.
- Keep domain-specific business rules in their owning backend capability.
- Integrate backend capabilities through explicit, documented contracts.
- Preserve accessibility, usability, and consistency across modules.
- Add or update tests for behavior changes.
- Never commit credentials, tokens, private customer data, production data, or local environment files.
- Do not claim a workflow succeeded unless its result is supported by execution evidence.

## Documentation ownership

Frontend requirements, UI behavior, design decisions, frontend architecture, and frontend integration contracts belong in this repository's doc directory.

Each backend repository owns its own domain requirements and technical documentation. Cross-repository work should be described in each affected repository from that repository's perspective and linked where practical. Do not duplicate another repository's full domain specification here.

## Pull requests

A pull request should explain the problem, scope, user-visible behavior, tests and checks performed, known limitations, and related issues or cross-repository changes. Include screenshots or recordings for UI changes when useful. Keep changes focused.