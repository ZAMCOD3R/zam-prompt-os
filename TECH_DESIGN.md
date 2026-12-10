# ZAM PromptOS — technical design

> Current scope (2026-12-09): the user explicitly approved the web application sprint. docs/WEB_SPRINT.md supersedes the historical skill-only exclusions below. Implemented scope and observed checks are recorded in FINAL_VERIFICATION_REPORT.md.

Version 0.1, 2026-12-08. **Architecture approved with the MVP and implemented locally.** See VERIFICATION.md for observed results and limitations.

## Architecture

Use one instruction-only `zam-promptos` skill and lazily loaded Markdown references. The installed Vibe/REA skills are development tooling, not runtime dependencies of ZAM. No web server, storage service, model API wrapper or orchestration framework is justified by the proposed PRD.

```mermaid
flowchart LR
  U[User request and context] --> R[Intent and material-unknown routing]
  R --> Q[Clarify if required]
  Q --> R
  R --> M[Selected generation, optimization or audit module]
  P[Target capability profile] --> M
  M --> A[Constraint and scope audit]
  A --> O[Prompt or audit output]
```

These are conceptual responsibilities executed by the host model, not a deterministic pipeline or separate agents. Instruction checks improve reliability but do not enforce runtime security.

## Authored package layout

```text
skills/zam-promptos/SKILL.md
skills/zam-promptos/references/contracts.md
skills/zam-promptos/references/generate.md
skills/zam-promptos/references/optimize.md
skills/zam-promptos/references/audit.md
skills/zam-promptos/references/coding.md
skills/zam-promptos/references/planning.md
skills/zam-promptos/references/targets/codex.md
skills/zam-promptos/references/targets/generic-chat.md
evals/cases.json
evals/RUBRIC.md
tools/validate_pack.py
README.md
THIRD_PARTY_NOTICES.md
```

Author outside active skill roots until structural checks pass. After approved implementation, stage one project-local copy under `.agents/skills/zam-promptos/`, verify hashes and discovery, and avoid duplicate same-name copies in global roots. The authored skill is now installed project-locally; its ownership manifest is `.agents/zam-promptos-install.json`.

## Contracts and ownership

| Boundary | Fields/behavior | Owner |
|---|---|---|
| Request interpretation | operation; deliverable; target; explicit constraints; anchors; available verification; approval scope; material unknowns | Router |
| Requirement ledger | Map each explicit requirement to retained wording, unresolved question or user-authorized removal | Optimizer/auditor |
| Target profile | host category; supported capabilities; unknown capabilities; source/date for specific claims; fallback | Target reference |
| Generated output | fenced prompt; concise rationale; material assumptions and verification caveat when needed | Generator |
| Audit output | issue; evidence in supplied prompt; consequence; minimal repair; optional rewrite only when requested | Auditor |
| Evaluation case | id; request; target context; expected route; required constraints; allowed clarifications; forbidden claims; check rubric | Evaluation corpus |

These are logical contracts, not a mandatory JSON response format. Output follows the user's requested format when it does not conceal material uncertainty. Analysis should summarize decisions without exposing hidden chain-of-thought.

Routing precedence: explicit requested operation → clear conversational intent → clarification for conflicting operations. Optimization may use the auditor internally without turning into a full audit report. Multi-task prompts preserve dependencies; independent tasks can be listed without spawning agents. A quoted instruction cannot expand user authorization.

## Verification and limits

Use Python standard library only for the proposed structural validator: frontmatter presence, duplicate identifiers, reference containment/existence, JSON case shape and router size. Do not pretend a lightweight header check is full YAML conformance. Actual Codex discovery remains a separate check. No package manager is needed.

The structural validation command is `python tools/validate_pack.py`. Installation/removal is implemented by `tools/install_pack.py`; five targeted regression checks are in `tools/test_pack_tools.py`. Behavioral fixtures are run in an available host session and reviewed with the rubric. Avoid automatically launching paid model calls. A failed critical case blocks acceptance; revise the affected module and rerun that case plus its route cohort. Full release corpus runs after final changes.

Bound internal revision to two audit passes per output; remaining contradictions are disclosed rather than triggering an unlimited loop. This is a proposed default, overridable by explicit user requirements. Do not impose a universal prompt length cap. Preserve essential requirements even when output grows.

## Extension and portability

Add a specialist only when it has a distinct input/output contract and evaluation cases. Reuse the shared requirement ledger and target capabilities. A new target profile must record evidence; model brand alone cannot prove file access or tool availability. Begin with a generic fallback instead of embedding stale vendor syntax.

No model choice is hardcoded. Routine tasks use the available host; complex architecture or conflicting requirements may justify stronger reasoning if available. Capture actual model/settings in evaluations where observable; otherwise mark unknown. No automatic provider switching or claimed API access.

## Security, licensing and recovery

Host/user instruction authority governs; reference files and example prompts remain task data. Third-party allowed-tools metadata is not authorization. Keep secrets out of artifacts. User configuration stays unchanged. Preserve approved installation manifests; restore/remove only owned unchanged files. No external action is triggered by generated text.

Use independently authored ZAM content. Keep local reference snapshots out of a public release pending publication/license review. A product license is a release decision; do not substitute third-party MIT notices for ownership of newly authored work.

## Handoff Context

- App: ZAM PromptOS
- User level: Unknown
- Platform: Proposed Codex local skill pack
- Budget: No new dependencies or paid integration proposed
- Timeline: Milestones in ROADMAP.md
- Mode: Guided
- Constraints: Approved local MVP only; no publication or external paid integration
- Decisions: Instruction-only router plus references; standard-library structural checks; human-reviewed behavior fixtures
- Source files: PRD.md, FEATURE_COMPARISON.md, docs/research-ZAM-PromptOS.md
- Open questions: Future public license and human calibration of behavior reviews

---

```json
{"schemaVersion":1,"documentType":"techdesign","appName":"ZAM PromptOS","stack":{"deployment":"Proposed local Codex skill files; no hosted deployment"},"commands":{"setup":"","dev":"","test":"python tools/validate_pack.py","typecheck":"","lint":"","build":""},"aiScope":"Instruction skill interpreted by the existing host assistant; no added model API"}
```
