import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Layers3,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  WandSparkles,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Preview } from "@/components/preview";
const repository = process.env.NEXT_PUBLIC_REPOSITORY_URL;
export default function Home() {
  return (
    <>
      <header className="site-header">
        <div className="container nav">
          <Brand />
          <nav aria-label="Main navigation">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <Link href="/docs">Docs</Link>
            {repository && (
              <a href={repository} target="_blank" rel="noreferrer">
                GitHub <ArrowUpRight size={12} />
              </a>
            )}
          </nav>
          <div className="nav-actions">
            <ThemeToggle />
            <Link className="button primary small" href="/workspace">
              Open workspace <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </header>
      <main id="main">
        <section className="hero container">
          <div className="hero-copy">
            <h1>
              Turn ideas into
              <br />
              <span>better prompts.</span>
            </h1>
            <p>
              A little more clarity. A lot more possibility.
              <br />
              Generate, refine and audit your prompts in one focused
              workspace—without losing what matters.
            </p>
            <div className="hero-actions">
              <Link className="button primary" href="/workspace">
                Start creating <ArrowRight size={18} />
              </Link>
              <Link className="button secondary" href="/docs">
                <Code2 size={17} /> Explore the approach
              </Link>
            </div>
            <div className="hero-checks">
              <span>
                <Check /> No account required
              </span>
              <span>
                <Check /> Local history
              </span>
              <span>
                <Check /> Demo included
              </span>
            </div>
          </div>
          <div className="hero-preview">
            <Preview />
            <div className="preview-caption">
              <span className="pulse-dot" /> From an unfinished thought to a
              clear brief.
            </div>
          </div>
        </section>
        <section id="features" className="container features-section">
          <div className="section-heading">
            <div>
              <h2>
                Less guesswork.
                <br />
                More intention.
              </h2>
            </div>
            <p>
              Three ways to work. One principle:
              <br />
              make every instruction earn its place.
            </p>
          </div>
          <div className="feature-grid">
            <Link
              href="/workspace?task=generate"
              className="feature-card feature-large"
            >
              <span className="feature-icon">
                <Sparkles />
              </span>
              <h3>
                Start with an idea.
                <br />
                Leave with a plan.
              </h3>
              <p>
                Turn a rough request into a clear, structured prompt with
                context, constraints and a way to check the result.
              </p>
              <span className="text-link">
                Generate a prompt <ArrowUpRight size={16} />
              </span>
              <div className="mini-flow" aria-hidden="true">
                <span>Your idea</span>
                <ArrowRight size={16} />
                <span>Clear direction</span>
              </div>
            </Link>
            <Link href="/workspace?task=optimize" className="feature-card">
              <SlidersHorizontal className="accent" />
              <h3>Make every word work.</h3>
              <p>
                Improve structure and clarity while preserving the requirements
                that make your prompt yours.
              </p>
              <span className="text-link">
                Optimize <ArrowUpRight size={15} />
              </span>
            </Link>
            <Link href="/workspace?task=audit" className="feature-card">
              <ShieldCheck className="accent" />
              <h3>Find the missing pieces.</h3>
              <p>
                Inspect ambiguity, missing context and verification. Get
                suggestions you can actually act on.
              </p>
              <span className="text-link">
                Audit <ArrowUpRight size={15} />
              </span>
            </Link>
            <div className="feature-wide">
              <Layers3 />
              <div>
                <h3>The right depth for the task.</h3>
                <p>
                  Quick for momentum. Pro for structure. Deep for complexity.
                </p>
              </div>
              <Link
                href="/workspace"
                className="icon-button"
                aria-label="Try prompt modes"
              >
                <ArrowUpRight />
              </Link>
            </div>
            <div className="feature-wide">
              <Terminal />
              <div>
                <h3>Your tools. Your context.</h3>
                <p>
                  Separate the AI running the task from the assistant you’re
                  writing for.
                </p>
              </div>
              <Link
                href="/docs#models"
                className="icon-button"
                aria-label="Read about models"
              >
                <ArrowUpRight />
              </Link>
            </div>
          </div>
        </section>
        <section id="how-it-works" className="container how-section">
          <div className="section-heading">
            <h2>
              A clear path from
              <br />
              thought to prompt.
            </h2>
            <Link href="/workspace" className="text-link">
              Try it yourself <ArrowRight size={16} />
            </Link>
          </div>
          <div className="steps">
            <article>
              <h3>Bring your starting point.</h3>
              <p>
                An idea, a rough brief, or a prompt that isn’t quite working.
                Start where you are.
              </p>
            </article>
            <article>
              <h3>Choose the right approach.</h3>
              <p>
                Generate, optimize or audit. Choose your target assistant and
                the depth you need.
              </p>
            </article>
            <article>
              <h3>Take it somewhere useful.</h3>
              <p>
                Review the output, copy it to your assistant, or export it. Your
                history stays in this browser.
              </p>
            </article>
          </div>
        </section>
        <section className="container final-cta">
          <WandSparkles />
          <h2>
            Your next great result
            <br />
            starts with a better prompt.
          </h2>
          <Link href="/workspace" className="button primary">
            Open your workspace <ArrowRight size={18} />
          </Link>
          <p>No sign-up. No setup. Start with the labeled demo.</p>
        </section>
      </main>
      <footer className="container footer">
        <Brand compact />
        <span>Built for thoughtful work.</span>
        <Link href="/docs">Documentation</Link>
        <Link href="/docs#privacy">Privacy & data</Link>
      </footer>
    </>
  );
}
