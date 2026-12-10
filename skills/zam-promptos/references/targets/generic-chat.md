# Generic chat capability profile

Assume only the supplied conversation text is available unless attachments, browsing, file access or other tools are established. Ask for missing source material when it is essential. Do not tell a tool-less model to run shell commands, inspect an unprovided repository or verify current web facts as if it can.

Provide self-contained context and a check the user can perform. If external facts are required, request sources or state that verification needs browsing; do not fabricate citations. An unspecified model name usually does not block a generic instruction prompt.

Use the user's target output format and language. Do not assume that Codex AGENTS.md, special file mentions or editor rule files work in a generic chat interface. If the user explicitly supplies capabilities, use those capabilities rather than the default limitation.
