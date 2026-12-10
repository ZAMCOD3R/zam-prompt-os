# Changelog

## Unreleased — v1.0 candidate
- Added Gemini, Groq and OpenAI endpoint adapters with explicit configured model allowlists.
- Added manual provider/model selection and configurable per-mode auto routing; one inference per operation, no hidden fallback.
- Added production operator-token gate to prevent anonymous paid inference.
- Preserved selective prompt modules, real usage metadata, demo labeling and error/input preservation.
- Live verification: Gemini passed; OpenAI inference429 and Groq discovery403 remain release blockers.
- Cost-aware capability catalog, streaming and structured output are not yet complete. No v1.0 tag or public deployment has been created.
