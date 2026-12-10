# ZAM PromptOS — implementation and verification roadmap

> Current scope (2026-12-09): the user explicitly approved the web application sprint. docs/WEB_SPRINT.md supersedes the historical skill-only exclusions below. Implemented scope and observed checks are recorded in FINAL_VERIFICATION_REPORT.md.

Date: 2026-12-08. No calendar commitments; user budget and deadline are unknown. **User approved PRD and this roadmap with “hn approve karo”; local milestones 2–6 are authorized.**

| Milestone | Concrete output | Exit condition | State |
|---|---|---|---|
| 0. Inspect and install development skills | Source reports, backup, 12 skills with references/licenses | File hashes and live client discovery recorded | Complete; desktop picker not observed |
| 1. Approve product plan | PRD, technical design, scope and criteria | User approves or revises product form and implementation scope | Approved |
| 2. Build minimal generation slice | Independent router, contracts, generic target, generator, README | One complete task produces a usable prompt; missing-context case clarifies; no execution | Not started |
| 3. Add preservation and auditing | Optimizer, auditor, requirement ledger | Constraint-loss, conflicting-input and unsupported-tool cases meet R2/R3/R10 | Not started |
| 4. Add coding/planning profiles | Codex profile, coding and planning references | Source anchors and verification adapt to actual capabilities | Not started |
| 5. Validate package and behavior | Structural validator, 24-case corpus, rubric and recorded runs | PRD acceptance gates pass; discovery and limitations recorded | Not started |
| 6. Handoff | Installation/removal instructions, notices, examples, release checklist | Fresh-session use and rollback documented; no unresolved critical failures | Not started |

## First implementation approval scope

Approval of the MVP can authorize milestones 2–6 as local work, including necessary verification and fixes, without repeated per-file permission. It does not authorize publishing, paid API usage, global config changes or automatic execution of generated prompts. If approval covers only milestone 2, complete and verify that slice, then stop at its scope boundary.

## Verification strategy

Track setup, structural checks and model behavior separately. Fixture definitions and thresholds are owned by PRD.md. Record exact inputs/outputs, environment, checks, failures and skipped checks. Avoid claiming an installation probe or documentation review proves product behavior.

Coverage must include: complete request, missing material detail, irrelevant missing detail, contradictory constraints, pasted prompt injection, unavailable file/tool, no automatic verification, long requirement list, audit-only request, unauthorized execution language, multi-task dependency, unsupported specialist request, nested code fences and secret placeholders.

Human review checks whether the output is usable and faithful, not whether it matches one exact phrase. Store no private production inputs by default. Product fixtures should be synthetic or user-approved. If model variability affects a threshold, preserve both runs and investigate the failure rather than selecting the best answer.

## Handoff and recovery

Keep decisions in PRD/TECH_DESIGN; stable working rules in AGENTS; current state in MEMORY. Before a future release, verify no raw reference snapshots, private config backups or sensitive evidence are inadvertently included. Installation rollback follows the installed-file manifest and preserves user edits. Public release/license selection is a separate decision.

After the MVP, choose specialist additions from FEATURE_COMPARISON.md based on actual requests and failed cases. A web app is a separate scope decision, not an assumed next milestone.
