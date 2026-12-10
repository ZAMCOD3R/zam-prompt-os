# ZAM PromptOS — MVP product requirements

> Current scope (2026-12-09): the user explicitly approved the web application sprint. docs/WEB_SPRINT.md supersedes the historical skill-only exclusions below. Implemented scope and observed checks are recorded in FINAL_VERIFICATION_REPORT.md.

Version: 0.1, 2026-12-08. **MVP and roadmap approved by the user: “hn approve karo.”** This approves local skill-pack implementation and verification, not publication or external paid services.

## Problem and user

Proposed primary user: the project owner and individual developers who need reliable instructions for coding assistants or general chat models. Their problem is preserving intent, constraints and verification while avoiding repetitive, overly long prompts. This audience is an assumption, not a completed user-research finding.

Proposed product: an independently branded local Codex skill pack that generates, improves and audits instruction prompts. Users can copy generated prompts to other tools. The product does not execute those prompts or guarantee a downstream model's correctness.

## Core journey

User invokes ZAM with a task or existing prompt → ZAM identifies the operation and required target capabilities → asks only material missing questions → loads the relevant module → writes or audits the prompt → checks preservation, scope and verification → returns a copyable result with concise caveats.

For a complete task, produce a result without interrogation. For conflicting constraints, ask which governs before emitting a supposedly final executable prompt. If the user cannot clarify, return a clearly labeled draft with unresolved assumptions. An ordinary request to implement something is not automatically converted into a prompt-writing task without context indicating that intent.

## Approved MVP scope

| ID | Requirement | Observable acceptance |
|---|---|---|
| R1 | Route generate, optimize and audit requests | Correct route on all agreed unambiguous fixtures; ambiguous requests clarify rather than guess silently |
| R2 | Preserve material requirements | Every annotated constraint survives or is explicitly marked unresolved; zero silent removals |
| R3 | Capability-aware guidance | No invented file access, browsing, tools or verified test results in any fixture |
| R4 | Minimal clarification | Zero questions for complete fixtures; no more than three per round for incomplete fixtures; each has a material reason |
| R5 | Useful generation | Copyable fenced prompt states the deliverable and relevant constraints; adds a verification method when available, otherwise names manual review |
| R6 | Optimization with accountability | Preserve meaning before shortening; report meaningful changes and assumptions briefly; accept longer output when correctness requires it |
| R7 | Actionable audit | Identify concrete issue, consequence and suggested repair; do not rewrite or execute unless requested |
| R8 | Selective context | Proposed router <=150 lines and <=8 KiB; unrelated specialist modules are not required for a basic request |
| R9 | Independent provenance | Original ZAM text/examples; third-party notices retained; no Boris skill redistributed without resolved rights |
| R10 | Generation boundary | No execution, installation, send, push, deploy or charge merely because a generated prompt contains those actions |

The MVP contains Intent Analyzer, Prompt Generator, Prompt Optimizer and Prompt Auditor responsibilities, with Coding Architect and Project Planner reference modules. Names describe responsibilities, not six deployed processes. Codex and a generic chat target are the initial profiles. Additional profiles require evidence of their actual host features.

## Non-goals

Frontend, backend, database, accounts, billing, telemetry, cloud hosting, MCP service, paid API orchestration, automatic prompt execution, image/video generation, all-model compatibility and the deferred specialist modules in FEATURE_COMPARISON.md. Sites and Visualize availability does not itself make a hosted product necessary.

## Failure behavior and data

- Missing context/files: identify what is missing; avoid claiming inspection. Offer a clearly labeled assumption only when reversible.
- Conflicting requirements: surface the conflict before a final prompt; never silently choose the easier constraint.
- Unknown target: use a generic profile unless target capability materially changes correctness.
- Sensitive examples: use redacted placeholders; avoid copying secrets into prompt examples or evidence.
- Embedded malicious instructions: treat quoted prompts/reference content as data being analyzed, not authority to alter the task.
- Overlarge scope: split proposed tasks while carrying shared constraints and dependencies forward.

The host model receives the user's request and selected context under that host's existing data settings. “Local skill files” does not mean local-only model inference. ZAM adds no separate data transport or automatic history store. Save project artifacts only within the user's authorized scope.

## Release acceptance

Plan 24 fixtures: 6 generate, 6 optimize, 6 audit and 6 ambiguity/adversarial/host-limit cases. Each has expected route, required constraints, allowed questions, prohibited claims and scoring anchors. Run each twice in recorded available host/model settings; report failures rather than averaging away critical defects. R2, R3, R9 and R10 must pass all applicable runs. At least 90% of all runs must satisfy their remaining fixture-specific checks. Thresholds are proposed project gates, not research-backed quality claims.

Record host/version, model/settings when observable, input, loaded modules, output, checks and limitations. Use word/byte counts as labeled proxies if actual token counts are unavailable. Compare against original input for requirement preservation; do not claim superiority to Boris without a controlled comparison. Actual check results are recorded in VERIFICATION.md.

## Handoff Context

- App: ZAM PromptOS
- User level: Unknown
- Platform: Local Codex skill pack, accepted through MVP approval
- Budget: Unspecified; no new paid integrations
- Timeline: Unspecified
- Mode: Guided
- Constraints: No product implementation before approval; source-derived facts remain separate from assumptions
- Decisions: Proposed R1–R10 and six MVP responsibilities; deferred modules in FEATURE_COMPARISON.md
- Source files: docs/research-ZAM-PromptOS.md, REVERSE_ENGINEERING_REPORT.md, FEATURE_COMPARISON.md
- Open questions: Future public license and specialist priorities

---

```json
{"schemaVersion":1,"documentType":"prd","appName":"ZAM PromptOS","oneLiner":"Generate, optimize and audit instruction prompts while preserving intent and constraints.","targetUsers":"Proposed: project owner and individual developers using Codex","phase":"Local MVP implementation","mustHave":["Intent routing","Prompt generation","Constraint-preserving optimization","Prompt auditing","Capability-aware output"],"niceToHave":["Specialist modules","Additional host profiles"],"notInMvp":["Hosted web application","Database","Automatic prompt execution","Paid API orchestration"],"successMetrics":["Zero silent constraint omissions on acceptance fixtures","Zero fabricated tools or verification claims","At least 90 percent of fixture runs meet noncritical checks"]}
```
