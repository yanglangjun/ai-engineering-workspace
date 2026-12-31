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

## 10. Verified local QEP integration

The Workspace's initial local integration uses the existing QEP HTTP server rather than creating a second project database or task queue. The contract was checked against QEP's web server implementation and its manual-task deployment documentation.

| Workspace capability | QEP contract |
|---|---|
| Load persistent project registrations | GET /api/projects |
| Inspect a remote repository and its branches | GET /api/git/inspect?url=... |
| Clone and register a selected branch | POST /api/projects/clone |
| Update / unregister a project | PUT /api/projects/{project_id}; DELETE /api/projects/{project_id} |
| Refresh and list exact Commit revisions | GET /api/projects/{project_id}/revisions?limit=100&refresh=1 |
| Create a Claude independent-test task | POST /api/claude-test-tasks |
| Read task lifecycle and report | GET /api/claude-test-tasks/{task_id} |
| Read project independent-verification history | GET /api/projects/{project_id}/independent-verifications |

The local Vite server proxies /api to QEP. The default upstream is http://127.0.0.1:8765 and can be changed with QEP_API_TARGET. This keeps Git credentials and QEP filesystem/database access on the local service side.

Private repository access is deliberately split by trust boundary: the QEP service account uses its configured Git credential helper for repository inspection, clone and fetch; qe-monitor may use a separate fine-grained read-only source token for its exact-SHA checkout. That token is injected only into Git subprocesses and is excluded from Claude's Agent SDK environment. No credential is carried in the task payload.
