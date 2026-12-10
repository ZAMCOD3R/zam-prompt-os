# Application architecture

Next.js App Router serves landing, workspace and documentation. Client components own editable input, preferences and bounded local history. The API validates inputs and allowed models, checks request origin against the public Host header, throttles requests in-process, then selects deterministic demo output or server-side provider inference.

Prompt modules are read selectively and cached. Provider credentials never enter the public configuration response. The transport uses HTTPS and a 25-second timeout. Upstream failures remain failures; they never silently become demo responses. The UI preserves input for retry and aborts requests on cancellation.

The server has no database or accounts. Browser data is limited to 50 results and approximately 500 KB. Clearing browser storage removes history. The score bars are lexical checklist results, not semantic quality guarantees. Platform-level rate and spending controls are necessary before exposing paid inference publicly.

See TECH_DESIGN.md for the original skill architecture and docs/DEPLOYMENT.md for release operations.
