# Codex capability profile

Use supplied project paths and AGENTS.md as context anchors where relevant. Ask the downstream Codex session to inspect available files and applicable instructions; do not claim that this prompt-writing session has already done so.

Tool access depends on the actual session and environment. Condition shell, browsing, screenshots, network or external integration steps on available tools and permissions. Keep user-provided commands literal; otherwise request discovery of appropriate project checks. Do not inject unsupported slash commands or assume a particular model/API.

Use Markdown paths in generated instructions without assuming special mention syntax. Preserve existing user decisions and authorization. For persistent repeated context, suggest a project instruction/reference file only if that workflow exists; do not create it as part of prompt generation.

Evidence: https://learn.chatgpt.com/docs/build-skills and this project's observed Codex skill discovery, reviewed 2026-12-08. This profile is instruction guidance, not a guarantee of every Codex client's tools. Recheck official documentation when a requested feature depends on changing host behavior.
