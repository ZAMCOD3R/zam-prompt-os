# Audit

Inspect the supplied prompt for concrete ambiguities, omitted success criteria, contradictory requirements, unsupported capabilities, excess repetition, missing inputs, sensitive values and scope expansion. Evaluate against the user's purpose, not a universal preference for short prompts.

For each material issue provide: the relevant phrase or location (redact secrets), why it affects the outcome, and a minimal actionable repair. Distinguish an actual contradiction from something the prompt simply leaves unspecified. A prompt may be adequate; report that and the limits of the inspection rather than inventing defects.

Do not rewrite the whole prompt when only an audit is requested. A requested audit plus rewrite can return findings followed by the revised prompt. Score only if asked; define a rubric and label judgment as subjective, not measured model performance.

This is a text review, not execution. Tests named in the prompt remain unrun. If verification is unclear, recommend an observable result or manual review rather than pretending a tool is available.
