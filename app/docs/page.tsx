import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
export const metadata = { title: "Documentation" };
export default function Docs() {
  return (
    <>
      <header className="site-header">
        <div className="container nav">
          <Brand />
          <div className="nav-actions">
            <ThemeToggle />
            <Link href="/workspace" className="button primary small">
              Workspace <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </header>
      <main id="main" className="container docs-layout">
        <aside>
          <a href="#start">Getting started</a>
          <a href="#modes">Tasks & depth</a>
          <a href="#models">Models & providers</a>
          <a href="#audit">Understanding audits</a>
          <a href="#privacy">Privacy & data</a>
          <a href="#project">Project & attribution</a>
        </aside>
        <article>
          <h1>
            A little clarity
            <br />
            goes a long way.
          </h1>
          <p className="lead">
            Everything you need to make ZAM PromptOS part of your workflow.
          </p>
          <section id="start">
            <h2>Start with what you know.</h2>
            <p>
              Open the workspace, choose a task, and enter an idea or existing
              prompt. Include the outcome, audience, important constraints and
              any way to verify the result. Copy or export the output after
              reviewing it.
            </p>
            <p>
              Without configured provider credentials, the app uses a clearly
              labeled local demo. It restructures your input with fixed
              guidance; it does not understand or intelligently rewrite it.
            </p>
          </section>
          <section id="modes">
            <h2>Three tasks. Three depths.</h2>
            <p>
              <strong>Generate</strong> builds a brief from an idea.{" "}
              <strong>Optimize</strong> preserves requirements while improving
              the prompt. <strong>Audit</strong> reviews the prompt and suggests
              repairs.
            </p>
            <p>
              <strong>Quick</strong> favors concise output. <strong>Pro</strong>{" "}
              adds structure and acceptance criteria. <strong>Deep</strong>{" "}
              considers tradeoffs, failure cases and verification. These are
              output-depth settings, not subscription tiers.
            </p>
          </section>
          <section id="models">
            <h2>Execution model ≠ target assistant.</h2>
            <p>
              The execution model is the configured server-side model doing the
              work. The target assistant is who will receive your finished
              prompt. Selecting Claude or Gemini as a target does not mean those
              services are called.
            </p>
            <p>
              Operators configure an OpenAI-compatible Chat Completions endpoint
              using <code>AI_API_KEY</code>, <code>AI_MODEL</code>, optional{" "}
              <code>AI_MODELS</code> and <code>AI_BASE_URL</code>. Keys never
              belong in a browser field or a <code>NEXT_PUBLIC_</code> variable.
              Compatibility and model access must be verified with the chosen
              provider.
            </p>
            <p>
              Errors remain errors: live failures never silently become
              simulated results. Requests time out after 25 seconds; the server
              uses best-effort throttling. Public live usage needs platform rate
              limits and spend controls.
            </p>
          </section>
          <section id="audit">
            <h2>Useful signals, not a quality verdict.</h2>
            <p>
              The eight-point checklist checks lexical cues for clarity,
              context, specificity, structure, constraints, actionability,
              economy and verification. Each cue scores present or absent. It is
              deterministic and limited: a well-written prompt can miss a
              keyword, and a poor prompt can contain one.
            </p>
            <p>
              The live AI audit, when configured, is a separate text assessment.
              Neither a checklist score nor an AI opinion proves that the
              downstream prompt will work. Review results against your
              requirements.
            </p>
          </section>
          <section id="privacy">
            <h2>Your history stays in this browser.</h2>
            <p>
              The last 50 results are stored in localStorage on this browser and
              origin, with a 500 KB storage budget. Shared-device users can
              access that history. You can delete individual entries or clear it
              in Settings. Private browsing, browser cleanup or storage limits
              may prevent persistence; the app reports save failures.
            </p>
            <p>
              Live requests send your input and selected ZAM instructions to the
              operator’s configured AI provider. Demo requests are processed by
              this app’s server using fixed templates. Local history does not
              imply local-only AI inference. Avoid entering credentials or
              private production data.
            </p>
          </section>
          <section id="project">
            <h2>An independent implementation.</h2>
            <p>
              ZAM PromptOS builds on independently authored prompt instructions
              and a modular skill pack. Research was informed by Boris Prompts,
              with development methodology from Vibe Coding and source-analysis
              routing from REA. Their code and prompt text are not bundled into
              this web application.
            </p>
            <p>
              The app is prepared for a local portfolio review. A public
              repository and production URL will be linked after publication is
              approved and verified. Original-source licensing and attribution
              are documented in the repository.
            </p>
          </section>
          <Link href="/workspace" className="button primary">
            Put it into practice <ArrowRight size={17} />
          </Link>
        </article>
      </main>
    </>
  );
}
