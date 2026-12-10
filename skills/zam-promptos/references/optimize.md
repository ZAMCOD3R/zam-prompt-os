# Optimize

First map the source prompt's material requirements using the shared contract. Remove duplicated statements, filler and irrelevant background; retain goals, scope exclusions, constraints, acceptance criteria, target, language and output format.

Keep required context self-contained unless the user explicitly has a persistent file or attachment mechanism. Suggest extracting reusable background, but do not replace it with a nonexistent file reference. Preserve source paths and commands literally when their exact spelling matters. Missing task details that do not prevent improving the wording can remain explicitly unspecified, for example `[requested change]`; do not invent them or turn a wording edit into an implementation interview.

For conflicting requirements, clarify rather than silently weakening one. If a requested length cannot fit all requirements, explain the tradeoff and return the shortest faithful draft when permitted. Explicitly authorized deletions are allowed; compression is not authorization to delete.

Return the revised fenced prompt and a concise account of meaningful changes or unresolved assumptions. “Prompt only” suppresses optional commentary, not necessary unresolved markers. Do not claim that the new prompt is empirically better or that its requested checks passed without evaluation evidence.
