# Frontend API Integration Principles

## 1. Purpose

This document defines frontend-facing integration principles for professional backend capabilities. It is not a finalized API specification. Concrete endpoint paths, schemas, authentication flows, and versioning rules must be agreed with the owning backend repository before implementation.

## 2. Contract ownership

- The backend capability that owns a domain defines and maintains its authoritative API contract.
- This repository documents how the frontend consumes that contract and any frontend-specific aggregation needs.
- Do not invent endpoint paths or payload fields based on assumptions.
- Link to the source contract in the owning repository and record the version or commit used for integration.

## 3. Integration principles

- Use explicit, documented HTTP APIs or other agreed interfaces.
- Isolate each backend integration behind a service/client adapter.
- Keep backend transport models separate from UI view models where transformation is needed.
- Validate untrusted responses at appropriate boundaries.
- Handle timeouts, unavailable services, authorization failures, and partial results explicitly.
- Never expose service credentials or privileged tokens in browser code.
- Do not rely on frontend checks as a substitute for backend authorization.
- Avoid coupling a domain module to another engine's database schema.

## 4. Cross-domain identifiers

Where applicable, contracts should expose stable identifiers for projects and engineering resources, including requirements and acceptance criteria, tasks/work items, code changes/commits/pull requests, test assets and test runs, defects/findings, evidence, and acceptance decisions.

The canonical format and ownership of each identifier must be agreed by the relevant services. The frontend should preserve identifiers and relationship provenance rather than synthesize authoritative identities.

## 5. Status and outcome semantics

Contracts must distinguish task status, code-change status, test execution outcome, quality assessment, and acceptance decision.

For test/execution outcomes, preserve at least PASS, FAIL, BLOCKED, and SKIPPED. The frontend must not render BLOCKED or SKIPPED as success. A successful code submission is not proof of successful testing, and successful testing is not proof of independent acceptance.

## 6. Evidence and provenance

Where an API returns an AI-generated assessment or workflow outcome, the contract should make available, as appropriate: the subject and operation being assessed; actor or agent; execution/evaluation identifier; relevant commit or version; timestamps; tool/command execution records and exit status; test results, logs, reports, or evidence references; and whether the conclusion is AI-suggested, automatically verified, or human-confirmed.

The frontend should present the distinction between an AI interpretation and the underlying observed evidence.

## 7. Events and refresh

If backend services publish events, event names, schemas, ordering guarantees, delivery semantics, and versioning must be documented by the event owner.

The frontend should treat pushed events as signals to refresh or reconcile authoritative state unless the contract explicitly defines stronger guarantees. It must handle reconnects, duplicate notifications, and stale views.

## 8. Contract evolution

- Prefer additive, backward-compatible changes.
- Version breaking changes explicitly.
- Document deprecation and migration windows.
- Keep contract examples and tests synchronized with the owning backend.
- Coordinate changes across affected repositories before depending on them in the frontend.

## 9. Initial integration scope

The first implementation should integrate only capabilities whose contracts and runtime behavior have been inspected and verified. Do not build speculative screens around unconfirmed APIs. Initial focus is testing/quality and development collaboration; requirements integration is deferred.