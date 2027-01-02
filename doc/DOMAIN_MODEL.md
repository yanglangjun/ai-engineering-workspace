# Domain Model

## 1. Purpose

This document defines the core business concepts, relationships, lifecycle boundaries, and invariants of AI Engineering Workspace.

It is the domain foundation for the product and its future implementation. It is not a database schema, API specification, or implementation plan. Those documents may refine technical representation, but must not contradict the domain rules defined here.

The product scope is governed by [MVP_SCOPE.md](MVP_SCOPE.md).

## 2. Domain principles

1. **Software Project is the unified business subject.** Project identity is independent of any Git repository, code-hosting provider, or execution environment.
2. **Project Knowledge and Project Management are capabilities of the same project.** They are not mutually exclusive project types.
3. **Project knowledge is evidence-based and reviewable.** A generated statement is not trusted knowledge merely because an analyzer produced it.
4. **History is preserved.** Baselines, analysis executions, snapshots, claim versions, evidence relationships, and reviews must remain traceable.
5. **Observation, inference, confirmation, review, and publication are distinct concepts.** They must not be collapsed into one status.
6. **Each domain owns its authoritative state.** Cross-domain integration uses explicit identifiers and contracts rather than shared ownership of business data.
7. **The platform does not depend on an LLM at runtime.** Analysis and domain behavior must remain meaningful without a model provider.

## 3. Domain overview

The primary domain relationships are:

```mermaid
erDiagram
    SOFTWARE_PROJECT ||--o{ PROJECT_REPOSITORY : owns
    PROJECT_REPOSITORY ||--o{ REPOSITORY_BASELINE : has
    REPOSITORY_BASELINE ||--o{ ANALYSIS_RUN : analyzed_by
    ANALYSIS_RUN ||--o| ANALYSIS_SNAPSHOT : produces
    SOFTWARE_PROJECT ||--o{ KNOWLEDGE_CLAIM : contains
    KNOWLEDGE_CLAIM ||--o{ CLAIM_VERSION : versions
    ANALYSIS_SNAPSHOT o|--o{ CLAIM_VERSION : may_inform
    CLAIM_VERSION ||--o{ CLAIM_VERSION_EVIDENCE : supported_by
    EVIDENCE ||--o{ CLAIM_VERSION_EVIDENCE : referenced_by
    CLAIM_VERSION ||--o{ REVIEW : reviewed_by
    ANALYSIS_SNAPSHOT ||--o{ ENGINEERING_RISK_SIGNAL : detects
    ENGINEERING_RISK_SIGNAL ||--o{ RISK_SIGNAL_EVIDENCE : supported_by
    EVIDENCE ||--o{ RISK_SIGNAL_EVIDENCE : referenced_by
```

The diagram expresses conceptual relationships, not a required physical schema. In particular, optionality and cardinality may be constrained further by the MVP implementation.

## 4. Software Project

### 4.1 Definition

A Software Project is the stable identity and lifecycle container for a software product or engineering project managed in the Workspace.

### 4.2 Core attributes

- `project_id`: stable unique identifier.
- `name`: project name.
- `description`: project description.
- `lifecycle_status`: project lifecycle state.
- `created_at`, `updated_at`: timestamps.

### 4.3 Rules

- A project may exist without a connected repository.
- A project may be associated with multiple repositories in the domain model.
- Changing a repository URL, default branch, or provider-side metadata does not change the project identity.
- A project may use Project Knowledge without enabling Project Management.
- Project Knowledge and Project Management may coexist on the same project.
- Archiving a project does not delete its knowledge, baselines, snapshots, evidence, or review history.
- The MVP may expose only the `active` and `archived` lifecycle states. More elaborate project states require a demonstrated workflow.

## 5. Project capabilities

Project Knowledge and Project Management are capability areas attached to Software Project, not subclasses or mutually exclusive project types.

### 5.1 Project Knowledge

Project Knowledge supports understanding, researching, recording, reviewing, and accumulating knowledge about a project.

It is the primary capability implemented by the MVP.

### 5.2 Project Management

Project Management supports requirements, plans, tasks, development activities, testing, defects, and delivery.

It is a long-term capability and is outside the MVP implementation scope except where future compatibility affects domain boundaries.

### 5.3 Capability evolution

A project may begin in a knowledge-research workflow and later adopt full project management. This evolution must preserve the same `project_id` and existing project knowledge.

The implementation must not require converting one project type into another or migrating knowledge into a newly created project.

## 6. Project Repository

### 6.1 Definition

A Project Repository is an external source-code repository associated with a Software Project.

It is a business association with a source repository, not the project identity and not a local working copy.

### 6.2 Core attributes

- `repository_id`: stable Workspace identifier.
- `project_id`: owning project.
- `provider`: hosting provider.
- `external_repository_id`: provider-side repository identifier when available.
- `repository_url`: repository address.
- `default_branch`: observed or configured default branch.
- `connection_status`: current integration/availability information.
- `created_at`, `updated_at`: timestamps.

### 6.3 Rules

- A repository belongs to one Software Project association.
- A Software Project may have multiple repository associations in the domain model.
- Repository URL and provider metadata may change without changing `repository_id` or `project_id`.
- Connection failure does not invalidate the Software Project or erase historical analysis.
- The MVP supports GitHub as its repository provider. This implementation constraint must not make the domain concept synonymous with GitHub.
- The MVP may limit a project to one active repository association, while retaining a model that can evolve to multiple repositories.
- A local clone or working directory is an execution resource, not an authoritative Project Repository identity.

## 7. Repository Baseline

### 7.1 Definition

A Repository Baseline identifies an immutable source-code state of a Project Repository for analysis and traceability.

### 7.2 Core attributes

- `baseline_id`: Workspace baseline identifier.
- `repository_id`: source repository association.
- `commit_sha`: exact Git commit identifier.
- `branch_name`: branch selected when the baseline was created, if applicable.
- `created_at`: creation time.

### 7.3 Rules

- The commit SHA is the authoritative source revision and is immutable after baseline creation.
- A branch name is contextual metadata, not a substitute for the commit SHA.
- A branch moving forward or being deleted must not change an existing baseline.
- A new source revision creates a new baseline; it does not overwrite an existing baseline.
- The same commit may be analyzed more than once, including with different analyzer versions, rule sets, or configurations.
- A baseline belongs to a repository association. If repository identity or association changes, historical baselines must retain their original source context.

## 8. Analysis Run

### 8.1 Definition

An Analysis Run is one execution attempt to collect and analyze engineering information for a Repository Baseline.

### 8.2 Core attributes

- `run_id`: unique execution identifier.
- `baseline_id`: baseline being analyzed.
- `analyzer_version`: analyzer implementation version.
- `ruleset_version`: rule-set version.
- `config_hash`: fingerprint of effective analysis configuration.
- `status`: execution state.
- `started_at`, `completed_at`: execution timestamps.
- `error_details`: failure or cancellation details where applicable.

### 8.3 Statuses

- `pending`
- `running`
- `succeeded`
- `failed`
- `cancelled`

### 8.4 Rules

- Every execution attempt has its own Run record.
- A Run records enough context to explain how it was performed and to distinguish it from other runs against the same baseline.
- Failed and cancelled runs remain available for operational history and diagnosis.
- A new run never overwrites an earlier run.
- Only a successfully completed run may produce an Analysis Snapshot.
- A retry is a new Run, not a mutation that erases the previous attempt.

## 9. Analysis Snapshot

### 9.1 Definition

An Analysis Snapshot is the immutable, traceable result set produced by a successful Analysis Run.

### 9.2 Core attributes

- `snapshot_id`: unique snapshot identifier.
- `run_id`: the successful source run.
- `baseline_id`: analyzed baseline.
- `result_manifest_hash`: integrity fingerprint of the result manifest.
- `created_at`: creation time.

### 9.3 Rules

- A Snapshot is created only from a successful Run.
- A Snapshot is immutable after creation.
- A Snapshot must be traceable to exactly one Run and its Baseline.
- A Baseline may have multiple Snapshots from different Runs.
- Snapshot results must be represented by a traceable manifest or referenced artifacts; the domain does not require all results to be stored in one unstructured JSON field.
- Knowledge claims and risk signals derived from analysis must retain their source Snapshot context.
- A new Snapshot does not silently replace or invalidate previous knowledge or analysis history.

## 10. Project Knowledge

Project Knowledge is the set of structured, evidence-backed knowledge assets associated with a Software Project.

The MVP uses four knowledge layers:

1. **Product Positioning** — project purpose, users, value, product goals, and product boundaries.
2. **Domain Objects** — domain concepts, entities, relationships, and business rules.
3. **Architecture and Module Boundaries** — system structure, module responsibilities, dependencies, and architectural constraints.
4. **Engineering Evolution and Technical Debt** — historical changes, engineering decisions, known limitations, and technical debt.

These are knowledge classification layers, not project lifecycle states.

## 11. Knowledge Claim and Claim Version

### 11.1 Definition

A Knowledge Claim is a stable identity for a knowledge statement about a Software Project.

A Claim Version is one immutable, reviewable formulation of that statement.

Separating identity from version allows the knowledge to evolve without erasing what was previously asserted or reviewed.

### 11.2 Knowledge Claim attributes

- `claim_id`: stable claim identifier.
- `project_id`: owning project.
- `knowledge_layer`: one of the four knowledge layers.
- `created_at`: creation time.

### 11.3 Claim Version attributes

- `claim_version_id`: unique version identifier.
- `claim_id`: parent claim.
- `version_number`: monotonically increasing version number within the claim.
- `title`: concise title.
- `statement`: knowledge statement.
- `scope`: context and applicability boundaries.
- `epistemic_type`: cognitive/epistemic classification.
- `origin_snapshot_id`: optional Analysis Snapshot that informed this version.
- `created_at`: creation time.

### 11.4 Epistemic types

- `observed`: directly observed in an identified source or event.
- `inferred`: a reasoned interpretation derived from evidence, but not itself directly established by that evidence.
- `confirmed`: explicitly verified as true within a stated scope and supported by sufficient evidence.

### 11.5 Claim creation sources

The domain supports both:

- **Analyzer-originated claims:** candidate claims proposed from repository analysis.
- **Human-originated claims:** claims explicitly recorded by a user based on project knowledge or other sources.

Both sources enter the same Claim Version, Evidence, and Review model. Origin does not bypass evidence requirements or review rules.

### 11.6 Rules

- Claim identity is stable; changes to the statement, scope, or epistemic classification create a new Claim Version.
- Claim Versions are immutable after creation.
- Every Claim belongs to one Software Project and one knowledge layer.
- A Claim Version has an explicit scope. A statement without applicability boundaries may be misleading when applied to another version, module, or context.
- An origin Snapshot is optional because claims may be created manually or from sources other than repository analysis.
- A Claim Version may be supported, contradicted, or qualified by multiple Evidence records.
- A Claim Version without sufficient evidence cannot pass the knowledge publication gate.
- Analyzer output is a candidate, not confirmed project knowledge by default.
- Inferences must not be presented as confirmed product positioning or domain facts.
- An accepted Review does not automatically change `epistemic_type` to `confirmed`.
- The current version of a Claim may be exposed as a convenient reference, but historical versions remain immutable and accessible.

## 12. Evidence

### 12.1 Definition

Evidence is a traceable source artifact or observation used to support, contradict, or qualify a specific Claim Version.

Evidence is distinct from the claim it relates to. It records what source material is available and where it can be inspected.

### 12.2 Conceptual attributes

- `evidence_id`: stable evidence identifier.
- `source_type`: kind of source.
- `source_locator`: structured location within the source.
- `source_commit_sha`: source commit where applicable.
- `content_hash`: integrity fingerprint of the captured content.
- `excerpt`: relevant captured excerpt where appropriate.
- `extraction_method`: how the evidence was collected.
- `created_at`: capture time.

### 12.3 Evidence relationships

Claim Version and Evidence have a many-to-many relationship, represented conceptually by a Claim Version Evidence association.

The association records the role of the evidence:

- `supports`
- `contradicts`
- `qualifies`

One Claim Version may require several pieces of evidence. One Evidence item may be relevant to several Claim Versions.

### 12.4 Rules

- Evidence must identify its source and provide a locator sufficient for a reviewer to inspect it, subject to source capabilities.
- Git-based evidence must preserve repository identity, exact commit SHA, file path, and line range when applicable.
- Content hashes help detect source-content changes; they do not by themselves prove that a claim is true.
- Evidence may originate from sources other than Git. The MVP initially implements Git repository evidence, but the domain must not restrict Evidence to Git file paths.
- Evidence relationships are version-specific. Evidence attached to an earlier Claim Version must not silently be treated as evidence for a later version.
- The set of evidence considered by a Review must be reproducible or identifiable. Adding or removing evidence after review must not rewrite what the reviewer previously considered.

## 13. Review

### 13.1 Definition

A Review is an append-only decision record evaluating whether the evidence available for a specific Claim Version sufficiently supports that version's statement and scope.

The central review question is:

**Is the available evidence sufficient to support this knowledge claim?**

### 13.2 Core attributes

- `review_id`: unique review identifier.
- `claim_version_id`: exact Claim Version reviewed.
- `reviewer`: person or authorized reviewing identity.
- `decision`: review outcome.
- `rationale`: explanation for the decision.
- `reviewed_evidence_set_hash` or equivalent immutable reference: identifies the evidence set considered.
- `reviewed_at`: review time.

### 13.3 Decisions

- `accepted`: the evidence sufficiently supports the claim within its stated scope.
- `downgraded`: the evidence does not support the claim at its current strength; a weaker formulation or epistemic classification is required.
- `conflicted`: relevant evidence is inconsistent and the conflict is unresolved.
- `rejected`: the evidence does not support the claim.

### 13.4 Rules

- A Review always targets one exact Claim Version, never only a Claim ID.
- Reviews are append-only; a later review does not overwrite an earlier decision.
- A new Claim Version requires its own review before it can pass a version-specific publication gate.
- A Review preserves the evidence set or immutable evidence-set reference considered at review time.
- Review decision and epistemic type are independent dimensions.
- `accepted` does not mean `confirmed`.
- A `downgraded` decision does not silently rewrite the reviewed version. A revised formulation is a new Claim Version.
- A `conflicted` decision records an unresolved conflict; it must not be presented as settled knowledge.
- A `rejected` version remains part of the historical record.

## 14. Knowledge publication

Publication is a distinct business action and must not be treated as a synonym for Review acceptance or epistemic confirmation.

The domain distinguishes:

- **Review acceptance:** a reviewer considers the evidence sufficient for the specific claim version.
- **Epistemic confirmation:** the claim's knowledge classification is `confirmed`.
- **Publication:** a claim version satisfies the applicable rules and is included in the formal project knowledge archive.

The publication gate must evaluate the applicable evidence and review requirements, the claim's epistemic type, and its knowledge layer.

In particular:

- An accepted inferred claim does not automatically become confirmed.
- Product Positioning and Domain Objects must not turn unsupported inference into confirmed facts.
- A claim version that has not passed the publication gate must remain visibly distinguishable from published knowledge.
- Publication history must be traceable. The detailed publication record and withdrawal/republication workflow will be specified in the Knowledge Model.

## 15. Engineering Risk Signal

### 15.1 Definition

An Engineering Risk Signal is a finding produced by an analyzer or rule set that identifies a potentially relevant engineering condition in a specific Analysis Snapshot.

A risk signal describes a detected condition. It is not automatically a knowledge claim or a confirmed defect.

### 15.2 Core attributes

- `signal_id`: unique signal identifier.
- `snapshot_id`: source Analysis Snapshot.
- `rule_id`: rule that generated the signal.
- `ruleset_version`: version of the applied rule set.
- `severity`: rule-defined severity.
- `description`: explanation of the detected condition.

### 15.3 Evidence relationship

A Risk Signal may reference one or more Evidence items through a Risk Signal Evidence association.

### 15.4 Rules

- Every Risk Signal belongs to a specific Snapshot.
- A signal must provide enough source context to inspect the detected condition.
- Re-running analysis creates new signals for the new Snapshot; it does not overwrite historical signals.
- A Risk Signal is not automatically a Knowledge Claim.
- A user may investigate a signal and create a Knowledge Claim from the resulting evidence and reasoning.
- A signal's severity is a rule output, not a universal measurement of actual business impact.

## 16. Cross-domain ownership and integration

AI Engineering Workspace is the authoritative owner of:

- Software Project identity.
- Project Repository associations.
- Repository Baselines.
- Analysis Runs and Snapshots.
- Project Knowledge Claims and Claim Versions.
- Workspace-managed Evidence and Reviews.
- Engineering Risk Signals.

Other repositories retain authority over their own domains:

| Domain | Authoritative owner | Examples |
|---|---|---|
| Project and Project Knowledge | AI Engineering Workspace | Project, Repository, Baseline, Claim, Evidence, Review |
| Testing and Quality | quality-engineering-platform | Test Run, Test Result, Defect, Quality Assessment |
| Development Collaboration | -qe-collaboration | Collaboration Task, Execution, Handoff |

Cross-domain references do not transfer ownership.

For example, Workspace may reference a QEP Test Result as an external source relevant to a knowledge claim, but QEP remains authoritative for that Test Result and its execution semantics.

The systems integrate through explicit APIs, events, and stable external references. They must not rely on direct writes to another domain's database or duplicate another domain's authoritative state.

## 17. Domain invariants

The following invariants apply across implementation stages:

| ID | Invariant |
|---|---|
| DM-01 | Software Project identity is independent of repository identity and URL. |
| DM-02 | A project may have multiple repository associations in the domain model. |
| DM-03 | A Repository Baseline's commit SHA is immutable. |
| DM-04 | Every Analysis Run is a distinct execution record; retries do not overwrite history. |
| DM-05 | An Analysis Snapshot is immutable and can only be produced by a successful Run. |
| DM-06 | Knowledge Claim identity is separate from Claim Version content. |
| DM-07 | A Claim Version is immutable; material changes create a new version. |
| DM-08 | Evidence preserves source provenance and an inspectable locator where possible. |
| DM-09 | Evidence relationships target specific Claim Versions. |
| DM-10 | Review targets a specific Claim Version and preserves the evidence set considered. |
| DM-11 | Review decision, epistemic type, and publication status are distinct dimensions. |
| DM-12 | Inference must not be presented as confirmed fact. |
| DM-13 | Engineering Risk Signal is distinct from Knowledge Claim. |
| DM-14 | Each domain retains authority over its own business state. |
| DM-15 | Archiving a project does not erase its historical knowledge and engineering records. |

## 18. MVP boundary

The MVP implements the minimum coherent slice needed to validate evidence-backed project knowledge:

- Software Project foundation.
- GitHub Project Repository association.
- Immutable Repository Baseline.
- Analysis Run and Analysis Snapshot.
- Four-layer Project Knowledge classification.
- Knowledge Claim and Claim Version.
- Git-based Evidence and version-specific evidence associations.
- Version-specific Review.
- Engineering Risk Signal rule set v0.
- Knowledge publication gate and project knowledge archive export.

The following remain outside the MVP implementation scope:

- Full Project Management workflows.
- Cross-project knowledge aggregation.
- General-purpose non-Git evidence ingestion.
- Full multi-provider repository support.
- Automatic engineering strategy optimization.
- Enterprise multi-tenant collaboration and permission administration.

These exclusions limit implementation scope; they do not authorize breaking the domain boundaries or long-term evolution principles defined above.
