---
name: zam-promptos
description: Generate, optimize, or audit instruction prompts for coding assistants and chat models. Use when the user asks for a prompt or a review of one; ordinary requests to implement work are not prompt-writing requests. Does not generate image or video model prompts.
---

# ZAM PromptOS

Turn the user's intent into a usable instruction prompt, or inspect an existing prompt without executing it. Preserve essential requirements before shortening.

## Route

1. Use the explicitly requested operation. Otherwise infer it from clear context:
   - New prompt: [generate](references/generate.md).
   - Improve, shorten, or adapt an existing prompt: [optimize](references/optimize.md).
   - Review, diagnose, or score a prompt: [audit](references/audit.md).
   - Conflicting requested operations: clarify the intended output. A request for both audit and rewrite authorizes both, in that order.
2. Read [shared contracts](references/contracts.md) and only the selected operation reference.
3. Load one relevant target profile: [Codex](references/targets/codex.md) when identified; otherwise [generic chat](references/targets/generic-chat.md). A brand name alone does not prove tool access.
4. Add [coding](references/coding.md) for coding prompts or [planning](references/planning.md) for task breakdowns. Load both only when both apply.

An explicit invocation with an ordinary implementation request does not authorize converting execution into a prompt-writing task silently: explain the boundary and ask whether a prompt is wanted. If prompt-writing intent is absent in normal conversation, leave the implementation request to the host workflow.

Image/video model prompting and specialist execution are outside this version. Explain that limit without inventing a specialist route; offer an instruction prompt for a human/chat assistant only when useful and clearly labeled.

## Resolve material gaps

Ask only when an unknown changes correctness, scope, authorization or a necessary output decision. Use context already supplied. Ask at most three focused questions per round through the host's question facility or ordinary chat; never require a particular tool name.

Complete requests need no questions. Assess completeness for the requested prompt operation, not for executing the eventual task. A wording improvement can preserve an unspecified change as an explicit input placeholder without interviewing about implementation. Use a generic target for nonmaterial target ambiguity. Contradictory constraints require clarification before a final prompt. If the user cannot clarify or asks for a draft, retain unresolved choices explicitly rather than silently selecting one.

## Finish

Every generated or optimized prompt must include an explicit verification method inside the copyable output, including prompt-only, generic-target and nested-fence requests. When no tool or test is available, require manual review against the stated requirements. Never imply that this check has already run.

Check the result against the shared contracts. Revise at most twice internally; then disclose unresolved issues. A shorter result is not better if it drops a requirement. Do not expose hidden reasoning; provide only concise decisions, findings or requested rationale.

Return the operation's output in the user's requested language and format. If no format is specified, generation/optimization use a copyable fenced prompt plus a short useful note; audits use actionable findings. “Prompt only” removes commentary, not the copyable fence, unless the user requests plain text or another format. Make the outer fence longer than fences inside the prompt. Never claim that generated instructions have been executed or verified.
