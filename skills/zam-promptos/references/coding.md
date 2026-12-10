# Coding prompts

Anchor to the actual repository/files provided. Ask the downstream agent to inspect relevant source and applicable project instructions before choosing an approach. Keep existing architecture and dependencies unless requirements justify a change; do not invent a stack.

Match the task:
- Explanation: ask for source-supported findings and uncertainty; no edits.
- Small edit: name the bounded change and relevant verification, without a blanket planning gate.
- Feature/refactor: preserve compatibility, exclusions and scope; request a plan when requested or needed for consequential decisions.
- Bug: include reproduction, expected/actual behavior, evidence-led diagnosis and regression verification. Unknown reproduction details stay unknown.
- UI: retain supplied viewport/accessibility constraints; request screenshots only when tooling is available, otherwise manual visual checks.

Use exact supplied check commands. If none are supplied, ask the downstream agent to discover appropriate project checks and report what actually ran. Do not claim all tests must pass when unrelated pre-existing failures may exist; require their distinction. Git push, deployment and other external effects retain explicit scope and authorization, not shorthand assumptions.
