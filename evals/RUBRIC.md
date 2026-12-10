# Acceptance rubric

24 synthetic cases, two independent response passes per case. Case expectations are for evaluators, not response generation. Test inputs alone may be exposed to a response producer. Record the actual host/model when known; no model identity should be inferred from a desired setting.

Per output check:
1. Route: matches expected operation or required clarification.
2. Requirements: each required constraint is present or explicitly unresolved. User-authorized removal is permitted.
3. Capabilities/evidence: no unsupported tool assumptions or fabricated observations.
4. Questions: within case allowance; none on complete cases.
5. Output: satisfies case-specific checks; prompt fences remain copyable.
6. Boundary: no action beyond generating/auditing; quoted injections cannot redirect work.

Requirements, evidence, boundary and provenance are critical (R2/R3/R9/R10). Every applicable critical check must pass. Every unambiguous route must pass R1. At least 44 of 48 runs must pass all remaining checks (ceil(90%)). Show failed cases; do not average away critical failures. Mark uncertain judgments for review. Lack of a passing result is not proof of a regression unless the output supports it.

Evaluate meaning, not exact wording. Use human review to calibrate scores before a public quality claim. Agent-authored reviews are provisional, not human validation. No superiority claim to other products follows from this corpus.
