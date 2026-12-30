# AI Development and Quality Workflow

Status: approved product direction; implementation is incremental and must be verified against owning-repository contracts.

## 1. Product operating decision

AI Engineering Workspace is the user's unified operating surface. The current division of work is:

- **ChatGPT Web is the primary design and development collaborator.** It supports requirements analysis, architecture/design, development proposals, implementation, code changes, debugging, and fixes.
- **Claude Code, invoked through the local qe-monitor runtime, is used for independent AI-assisted testing and acceptance.** It does not replace ChatGPT as the primary design/development collaborator.
- **CI remains responsible for deterministic, repeatable checks.** AI testing supplements CI where code understanding, exploratory reasoning, or independent review adds value.
- **Workspace owns the end-to-end workflow presentation and governance.** QEP owns testing/quality workflows, QE Collaboration owns cross-tool task coordination, qe-monitor owns local execution lifecycle, and GitHub remains the code and engineering-history source of truth.
- The human remains the requirements authority and final delivery decision-maker.

This direction supersedes any interpretation that Claude Code should become the sole AI entry point or that the workspace should immediately build a model API gateway.

## 2. ChatGPT Web integration

The first integration is deliberately lightweight:

- Add ChatGPT's official website as an external link in the Workspace navigation.
- Open it in a new browser tab.
- Do not build a replacement chat UI.
- Do not require ChatGPT API access.
- Do not introduce separate ChatGPT role pages or a role registry in the first phase.
- Keep one ChatGPT entry point for design and development work.

A normal external link cannot inject a system prompt, force a particular conversation context, or control the ChatGPT Web session. The workspace must not depend on unsupported URL parameters, DOM automation, or browser scripting to achieve this.

## 3. Human-in-the-loop workflow closure

The goal is to keep project operations in one workspace wherever supported, while acknowledging that ChatGPT Web remains an external interaction surface.

The workspace should progressively support:

1. Project registration and GitHub repository association.
2. Generation of a context startup package bound to the project, repository, fixed commit SHA, prompt release, and current development cycle.
3. Opening ChatGPT Web and copying the startup package into a new conversation.
4. Persisting approved requirements, design decisions, development proposals, acceptance prompts, and handoff records in Git.
5. Tracking code commits and deterministic CI results.
6. Creating a Claude test task from the QEP testing experience.
7. Dispatching the task through QE Collaboration to the local qe-monitor runtime.
8. Presenting execution status, test verdict, report, evidence, and provenance in QEP/Workspace.
9. Returning to ChatGPT Web for analysis and code fixes where needed.
10. Recording the human's final acceptance or rejection.

This is a human-in-the-loop closed workflow, not a claim that Workspace can fully control ChatGPT Web or automate every browser interaction.

## 4. Claude test task: four required inputs

A manually triggered Claude test task has four essential business inputs:

| Input | Suggested field | Meaning |
|---|---|---|
| Repository address | `repository_url` | GitHub repository to test |
| Branch name | `branch` | Branch associated with the selected code version |
| Target commit SHA | `target_commit_sha` | Exact immutable code version to test |
| Test prompt | `acceptance_prompt` | Complete task-specific testing and acceptance instructions |

The branch is contextual provenance; the full commit SHA is the authoritative source version. Execution must check out the exact SHA and must not silently substitute the branch's latest head.

The test prompt must be snapshotted at task creation. Record its source path and version/commit when applicable, plus a content digest. The runtime must execute the snapshotted content, not re-read a mutable prompt path later.

The platform may attach generated runtime metadata such as task ID, requester, creation time, execution ID, workspace path, and permission profile. These do not replace the four required inputs.

## 5. Trigger and responsibility boundaries

- A user manually initiates the Claude test from the QEP page.
- QEP validates and submits the four required inputs.
- QE Collaboration registers the immutable task, assigns its identity, tracks lifecycle and records.
- qe-monitor retrieves an eligible task from QE Collaboration, prepares an isolated checkout at the exact SHA, invokes the configured local Agent runtime, monitors execution, and returns results.
- Claude performs the requested test/acceptance work within the granted permissions.
- QEP displays the task, execution status, test verdict, report, and evidence.
- Workspace/ChatGPT supports subsequent analysis and repair decisions.

GitHub code changes alone must not silently create a Claude test task in the target manual-trigger workflow. Any future automatic testing policy must be an explicit QEP/workflow policy, not implicit inference inside qe-monitor.

## 6. Status semantics

Keep these concepts separate:

- **Task lifecycle:** registered, queued, claimed, running, completed, cancelled, blocked.
- **Execution status:** whether the runner/Agent execution completed, failed, timed out, or was interrupted.
- **Test verdict:** pass, fail, blocked, or insufficient evidence.
- **Human acceptance:** accepted, rejected, or pending.

A successfully completed Agent execution may produce a failing test verdict. Never collapse execution success into test success.

## 7. Incremental implementation sequence

1. Add the ChatGPT Web external link and basic project context presentation.
2. Define and implement the QEP manual test-task form using the four required inputs.
3. Finalize the QEP-to-QE Collaboration task contract and immutable prompt snapshot semantics.
4. Adapt qe-monitor from its current monitor/task-discovery implementation toward task-driven local execution.
5. Replace direct non-interactive CLI orchestration with a Claude Agent SDK adapter only after a focused technical spike validates the required DeepSeek/model compatibility, streaming, cancellation, permissions, and evidence capture.
6. Complete end-to-end result presentation and Git-backed context continuity.

Do not combine the SDK migration, task-trigger redesign, and unrelated monitor persistence changes into one unreviewable refactor.
