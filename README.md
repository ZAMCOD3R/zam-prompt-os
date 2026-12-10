# ZAM PromptOS

**Turn ideas into better prompts.** A focused prompt engineering workspace for generating, optimizing and auditing instructions, with an independently authored Codex skill at its core.

Production deployment is not published yet. The included demo runs locally without API credentials and is clearly labeled; it does not claim to be AI inference.

![ZAM PromptOS landing page](docs/screenshots/landing-1440.png)

## Portfolio highlights

**Focus:** Prompt engineering, modular instruction routing, safe provider integration and responsive product design.

**Try locally:** The credential-free demo illustrates the workflow without claiming live AI inference.

## What it does

- Generate, optimize and audit prompts with Quick, Pro and Deep depth.
- Choose the target assistant separately from the server's configured execution models.
- Keep up to 50 results locally; search, filter, reopen, delete, copy and export them.
- Start with six editable templates; see statistics derived from real local history.
- Switch between dark/light themes; use a responsive keyboard-accessible workspace.
- Run real AI through a server-only OpenAI-compatible adapter, or explicitly use deterministic demo templates.

![Mobile workspace](docs/screenshots/workspace-390.png)

## Local setup

Use Node.js 22 or newer and npm. From the repository root:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production build, run `npm run build` then `npm start`.

Copy `.env.example` to `.env.local` to configure inference. `AI_MODE=demo` forces demo. `AI_MODE=auto` uses live inference only when a key and model are configured. `AI_MODE=live` fails visibly if configuration is incomplete.

| Variable | Purpose |
|---|---|
| `AI_API_KEY` | Server-only provider credential; `OPENAI_API_KEY` is also accepted |
| `AI_BASE_URL` | HTTPS OpenAI-compatible API base, ending in `/v1` where required |
| `AI_MODEL` | Default allowed model ID supported by your provider |
| `AI_MODELS` | Optional comma-separated allowed model IDs; overrides AI_MODEL list |
| `AI_MODE` | `auto`, `demo` or `live` |
| `NEXT_PUBLIC_REPOSITORY_URL` | Optional actual public repository URL; link omitted until set |

Never prefix a credential with `NEXT_PUBLIC_`. No model IDs or provider availability are invented. Provider-specific compatibility must be tested with your actual account.

## Architecture and stack

Next.js App Router, React, TypeScript, Tailwind CSS, Lucide icons and self-hosted Geist. Native controls and CSS motion keep dependencies small. No authentication, database or telemetry service.

```text
Browser workspace → POST /api/prompt → validate + throttle
  → demo templates OR selected skill modules → provider API
  → labeled result → local history / clipboard / export
```

The server loads only the operation, target and relevant coding/planning modules from `skills/zam-promptos/references`. API keys remain server-side. The application never executes generated prompts. See [deployment](docs/DEPLOYMENT.md) and [verification](VERIFICATION.md).

## Example workflow

Enter “Plan a six-week Python study roadmap, one hour a day, with weekly checks.” Select Generate / Pro, inspect the result, then copy or export Markdown. Choose Optimize to preserve and refine an existing prompt, or Audit for checklist feedback. Demo audit scores are lexical heuristics, not measured model quality.

## Original skill pack

The web application extends the original instruction-only MVP. In a compatible Codex environment, invoke `$zam-promptos` to generate, optimize or audit a prompt. Ordinary implementation requests are not silently converted to prompt-writing requests.

## Install and remove

Requires an existing Codex environment. The optional management and validation tools use Python 3.11+ standard library; the skill itself needs no Python runtime or package dependencies.

From this repository:

```powershell
python tools/validate_pack.py
python tools/install_pack.py install
```

This installs the authored `skills/zam-promptos/` into `.agents/skills/zam-promptos/` and records ownership hashes in `.agents/zam-promptos-install.json`. Repeating installation with identical files is harmless. Existing unmanaged destinations or differing installations are refused. It changes no global config and registers no MCP server.

For another existing project, pass `--root '../your-project'`. Keep a single managed source copy and avoid installing same-name skills in multiple active scopes. Codex skill discovery should list `zam-promptos`; refresh/restart the client only if it does not appear. Files on disk alone do not establish client discovery.

```powershell
python tools/install_pack.py uninstall
```

Removal prechecks all recorded files and refuses if any was edited or is missing. Back up your edits and compare them with the source before resolving that refusal. Unmanaged extra files are retained; empty skill directories alone are removed. For an update, preserve local edits, remove the unchanged managed version, validate the new source and reinstall. Do not edit only the installed copy and expect the source to update.


## Verification commands

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
python tools/validate_pack.py
python -m unittest discover -s tools -p "test_*.py" -v
```

Start the app before browser tests. Set `PLAYWRIGHT_BASE_URL` to use another local port. See [actual results and limitations](VERIFICATION.md); mocked provider tests are not real credentialed inference.

## Original contributions and acknowledgements

Original work includes ZAM's modular instruction routing, constraint-preserving optimizer, audit contract, safe managed skill installer, regression corpus, independently designed web interface, selective server adapter and local data workflows. Boris Prompts informed conceptual research; no Boris prompt text is shipped. Vibe Coding and REA were development methodology aids, not application runtime dependencies. See [acknowledgements](ACKNOWLEDGEMENTS.md).

Original ZAM material is covered by the MIT license described below. Third-party material retains its own applicable terms.

## Known limitations

History is browser-local and can be lost when site data is cleared. Live prompts are sent to the configured provider; its policies apply. Demo templates do not provide semantic AI optimization. Audit bars are deterministic checklist signals even with live text. No actual provider account or Vercel deployment has been verified. In-process throttling is not a global abuse-control system; configure platform protections before enabling paid inference publicly. The app supports an OpenAI-compatible chat-completions interface, not every provider protocol.

## Multi-provider increment
See [provider configuration](docs/PROVIDERS.md) for named model allowlists, auto routing and actual live test status. No public live inference is enabled without an operator token.

License update: the user authorized MIT for original contributions after review. LICENSE applies to independently authored ZAM material; dependency licenses remain separate. No Boris prompt text or reference archive is included. This supersedes earlier pending-license notes.
