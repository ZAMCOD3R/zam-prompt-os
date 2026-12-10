# Provider configuration and observed status

Configure server-only provider keys and MODEL or comma-separated MODELS allowlists. Execution selector uses provider:model IDs; auto chooses AI_ROUTE_QUICK/PRO/DEEP when configured, otherwise DEFAULT_AI_PROVIDER and then the first configured provider. It performs one request and zero automatic cross-provider retries. No universal provider-quality or cost ranking is claimed.

Verified endpoints: https://aistudio.google.com/docs/openai, https://console.groq.com/docs/openai, https://developers.openai.com/api/reference/resources/models/methods/list.

2026-12-09 observed: Gemini model discovery 200 and gemini-3.5-flash-lite minimal inference 200 with nonempty output. Earlier gemini-2.5-flash-lite inference returned 404 despite discovery. OpenAI discovery 200, minimal inference 429. Groq discovery 403; no inference attempted. These are point-in-time checks, not continuous health measurements.

Production live calls require a server AI_ACCESS_TOKEN and matching Authorization header. The public browser does not store that token. Use AI_MODE=demo for public hosting until durable quotas/access controls are provisioned. No global daily budget enforcement is claimed. Streaming, structured output, cost/context capability catalog and latency-aware routing remain pending; current UI uses loading/cancellation and plain Markdown.
