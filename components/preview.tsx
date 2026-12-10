"use client";
import { ArrowUpRight, Check, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
export function Preview() {
  const [idea, setIdea] = useState(
    "Create a learning plan for full-stack development. I have 6 weeks and 1 hour a day.",
  );
  const router = useRouter();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  function open() {
    try {
      sessionStorage.setItem("zam-draft", idea);
    } catch {}
    router.push("/workspace");
  }
  return (
    <div className="preview-window">
      <div className="window-chrome">
        <div className="window-dots">
          <i />
          <i />
          <i />
        </div>
        <span>One idea. A clearer direction.</span>
        <span className="tiny-label">PREVIEW</span>
      </div>
      <div className="preview-inner">
        <div className="preview-toolbar">
          <span>
            <Sparkles size={15} /> Generate
          </span>
          <span className="muted">
            Quick / <b>Pro</b> / Deep
          </span>
        </div>
        <div className="preview-panels">
          <div>
            <label htmlFor="preview-input">YOUR STARTING POINT</label>
            <textarea
              id="preview-input"
              disabled={!ready}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              maxLength={8000}
              aria-label="Preview idea"
            />
          </div>
          <div className="preview-result">
            <span className="tiny-label">A MORE USEFUL PROMPT</span>
            <p>
              Create a six-week learning roadmap for full-stack development.
            </p>
            <ul>
              <li>
                <Check /> One hour of focused practice each day
              </li>
              <li>
                <Check /> Weekly projects and clear milestones
              </li>
              <li>
                <Check /> Checks to verify understanding
              </li>
            </ul>
            <small>Illustrative example · edit your idea to begin</small>
          </div>
        </div>
        <button
          className="button primary preview-action"
          onClick={open}
          disabled={!ready}
        >
          Make it your own <ArrowUpRight size={17} />
        </button>
      </div>
    </div>
  );
}
