"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  Clipboard,
  Clock3,
  Code2,
  Download,
  FileText,
  History,
  LayoutDashboard,
  LayoutGrid,
  LoaderCircle,
  Maximize2,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Brand } from "./brand";
import { ThemeToggle } from "./theme-toggle";
import {
  MAX_INPUT,
  modes,
  operations,
  parseHistory,
  targets,
  templates,
  type AppConfig,
  type HistoryItem,
  type Mode,
  type Operation,
  type PromptResult,
} from "@/lib/prompt";

const labels = { generate: "Generate", optimize: "Optimize", audit: "Audit" };
const taskIcons = {
  generate: Sparkles,
  optimize: SlidersHorizontal,
  audit: ShieldCheck,
};
const nav = [
  { id: "workspace", label: "Workspace", icon: MessageSquare },
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "history", label: "History", icon: History },
  { id: "templates", label: "Templates", icon: LayoutGrid },
];

function download(text: string, format: "md" | "json", data?: unknown) {
  const blob = new Blob(
    [format === "json" ? JSON.stringify(data ?? { text }, null, 2) : text],
    {
      type:
        format === "json" ? "application/json" : "text/markdown;charset=utf-8",
    },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `zam-prompt.${format}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Workspace({
  view,
  initialTask,
}: {
  view: string;
  initialTask?: string;
}) {
  const router = useRouter();
  const activeView = [
    "workspace",
    "overview",
    "history",
    "templates",
    "settings",
  ].includes(view)
    ? view
    : "workspace";
  const [operation, setOperation] = useState<Operation>(
    operations.includes(initialTask as Operation)
      ? (initialTask as Operation)
      : "generate",
  );
  const [mode, setMode] = useState<Mode>("pro");
  const [target, setTarget] = useState("Generic chat");
  const [model, setModel] = useState("demo");
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [configError, setConfigError] = useState("");
  const [input, setInput] = useState("");
  const [result, setResult] = useState<PromptResult | null>(null);
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [expanded, setExpanded] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tell = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(""), 6000);
  }, []);
  const loadConfig = useCallback(async () => {
    setConfigError("");
    try {
      const response = await fetch("/api/config");
      if (!response.ok) throw new Error();
      const data: AppConfig = await response.json();
      setConfig(data);
      setModel(data.models[0] || "");
    } catch {
      setConfigError("Could not load model configuration. Retry to reconnect.");
    }
  }, []);
  useEffect(() => {
    void loadConfig();
    try {
      setItems(parseHistory(localStorage.getItem("zam-history")));
      const prefs = JSON.parse(localStorage.getItem("zam-preferences") || "{}");
      if (modes.includes(prefs.mode)) setMode(prefs.mode);
      if (targets.includes(prefs.target)) setTarget(prefs.target);
      const draft = sessionStorage.getItem("zam-draft");
      if (draft) {
        setInput(draft.slice(0, MAX_INPUT));
        sessionStorage.removeItem("zam-draft");
      }
    } catch {
      tell(
        "Browser storage is unavailable. You can still work and export results.",
      );
    }
    return () => {
      controller.current?.abort();
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    };
  }, [loadConfig, tell]);
  useEffect(() => {
    if (operations.includes(initialTask as Operation))
      setOperation(initialTask as Operation);
  }, [initialTask]);
  useEffect(() => {
    setMobileNav(false);
  }, [view]);
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setExpanded(false);
        setMobileNav(false);
      }
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);

  function saveHistory(next: HistoryItem[]) {
    const bounded = next.slice(0, 50);
    while (new Blob([JSON.stringify(bounded)]).size > 500000) bounded.pop();
    setItems(bounded);
    try {
      localStorage.setItem("zam-history", JSON.stringify(bounded));
    } catch {
      tell(
        "Result is available, but history could not be saved. Export it before leaving.",
      );
    }
  }
  function preferences(nextMode: Mode, nextTarget: string) {
    setMode(nextMode);
    setTarget(nextTarget);
    try {
      localStorage.setItem(
        "zam-preferences",
        JSON.stringify({ mode: nextMode, target: nextTarget }),
      );
    } catch {
      tell("Preferences apply for this session only.");
    }
  }
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      tell("Copied to clipboard.");
    } catch {
      tell(
        "Clipboard access is blocked. Select the output text or export it instead.",
      );
    }
  }
  async function run() {
    if (controller.current || !config) return;
    if (input.trim().length < 8) {
      setError("Add a little more context—at least 8 characters.");
      return;
    }
    const abort = new AbortController();
    controller.current = abort;
    setBusy(true);
    setError("");
    const request = { input, operation, mode, target, model };
    try {
      const response = await fetch("/api/prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
        signal: abort.signal,
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(
          data.error || "Request failed. Your input is preserved; try again.",
        );
      if (abort.signal.aborted) return;
      setResult(data);
      saveHistory([
        {
          ...request,
          ...data,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        },
        ...items,
      ]);
      tell(
        data.source === "demo"
          ? "Demo result ready. Review before using."
          : "AI result ready. Review before using.",
      );
    } catch (cause) {
      if (!abort.signal.aborted)
        setError(
          cause instanceof Error
            ? cause.message
            : "Connection failed. Please retry.",
        );
    } finally {
      if (controller.current === abort) {
        controller.current = null;
        setBusy(false);
      }
    }
  }
  function cancel() {
    controller.current?.abort();
    tell("Request cancelled. Your input is preserved.");
  }
  function reuse(item: HistoryItem) {
    setInput(item.input);
    setOperation(item.operation);
    setMode(item.mode);
    setTarget(item.target);
    setResult(item);
    setError("");
    router.push("/workspace");
  }
  function loadTemplate(text: string) {
    setInput(text);
    setResult(null);
    setOperation("generate");
    setError("");
    router.push("/workspace");
  }
  function clear() {
    setInput("");
    setResult(null);
    setError("");
  }
  const filtered = items.filter(
    (item) =>
      (filter === "all" || item.operation === filter) &&
      `${item.input} ${item.text}`.toLowerCase().includes(query.toLowerCase()),
  );
  const title = {
    workspace: "Prompt workspace",
    overview: "Your creative overview",
    history: "Prompt history",
    templates: "A useful starting point",
    settings: "Make it your workspace",
  }[activeView];
  const repository = process.env.NEXT_PUBLIC_REPOSITORY_URL;
  const usage = items.reduce(
    (sum, item) => sum + (item.usage?.input || 0) + (item.usage?.output || 0),
    0,
  );

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "mobile-open" : ""}`}>
        <Brand compact />
        <div className="sidebar-section-label">YOUR WORKBENCH</div>
        <nav aria-label="Workspace navigation">
          {nav.map(({ id, label, icon: Icon }) => (
            <Link
              key={id}
              href={`/workspace${id === "workspace" ? "" : `?view=${id}`}`}
              className={`sidebar-link ${activeView === id ? "active" : ""}`}
              aria-current={activeView === id ? "page" : undefined}
            >
              <Icon size={18} />
              {label}
              {id === "history" && items.length > 0 && (
                <small>{items.length}</small>
              )}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link className="sidebar-link" href="/docs">
            <BookOpen size={18} /> Documentation <ArrowUpRight size={13} />
          </Link>
          <Link
            className={`sidebar-link ${activeView === "settings" ? "active" : ""}`}
            href="/workspace?view=settings"
          >
            <Settings size={18} /> Settings
          </Link>
          {repository && (
            <a
              className="sidebar-link"
              href={repository}
              target="_blank"
              rel="noreferrer"
            >
              <Code2 size={18} /> GitHub <ArrowUpRight size={13} />
            </a>
          )}
          <div className="workspace-identity">
            <div className="identity-avatar">Z</div>
            <div>
              <strong>Personal workspace</strong>
              <span>Stored in this browser</span>
            </div>
          </div>
        </div>
      </aside>
      <div className="app-content">
        <header className="app-header">
          <div className="breadcrumbs">
            <button
              className="icon-button mobile-menu"
              onClick={() => setMobileNav(!mobileNav)}
              aria-label="Toggle navigation"
              aria-expanded={mobileNav}
            >
              {mobileNav ? <X size={18} /> : <Menu size={18} />}
            </button>
            <span>ZAM PromptOS</span>
            <ChevronRight size={14} />
            <strong>{activeView === "workspace" ? "Workspace" : title}</strong>
          </div>
          <div className="nav-actions">
            <span
              className={`source-indicator ${config?.source === "ai" ? "live" : ""}`}
            >
              <i />
              {config?.source === "ai" ? "Live AI" : "Demo mode"}
            </span>
            <ThemeToggle />
          </div>
        </header>
        <main id="main" className="workspace-main">
          <div className="workspace-heading">
            <div>
              <h1>{title}</h1>
              <p>
                {activeView === "workspace"
                  ? "A focused space for clearer thinking and better instructions."
                  : activeView === "history"
                    ? "Pick up where you left off. Your last 50 results, saved locally."
                    : activeView === "templates"
                      ? "Thoughtful briefs you can customize. No blank-page pressure."
                      : activeView === "settings"
                        ? "Simple preferences. No accounts, no hidden setup."
                        : "A real view of the work saved in this browser."}
              </p>
            </div>
            {activeView !== "workspace" && (
              <Link href="/workspace" className="button secondary small">
                <Plus size={16} />
                New prompt
              </Link>
            )}
          </div>
          {configError && (
            <div className="error-box" role="alert">
              {configError}
              <button className="text-button" onClick={loadConfig}>
                Retry connection
              </button>
            </div>
          )}
          {config && !config.ready && (
            <div className="error-box" role="alert">
              Live AI needs a server API key and model. See{" "}
              <Link href="/docs#models">provider setup</Link>.
            </div>
          )}

          {activeView === "workspace" && (
            <>
              <div className="workspace-controls">
                <div className="segmented task-tabs" aria-label="Prompt task">
                  {operations.map((task) => {
                    const Icon = taskIcons[task];
                    return (
                      <button
                        key={task}
                        disabled={busy}
                        aria-pressed={operation === task}
                        onClick={() => setOperation(task)}
                      >
                        <Icon size={16} />
                        {labels[task]}
                      </button>
                    );
                  })}
                </div>
                <div
                  className="segmented depth-tabs"
                  aria-label="Response depth"
                >
                  {modes.map((depth) => (
                    <button
                      key={depth}
                      disabled={busy}
                      onClick={() => preferences(depth, target)}
                      aria-pressed={mode === depth}
                      title={
                        {
                          quick: "Concise and focused",
                          pro: "Structured with acceptance criteria",
                          deep: "Tradeoffs, failure cases and verification",
                        }[depth]
                      }
                    >
                      {depth[0].toUpperCase() + depth.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="model-row">
                <label>
                  Writing for
                  <select
                    aria-label="Target assistant"
                    value={target}
                    onChange={(e) => preferences(mode, e.target.value)}
                    disabled={busy}
                  >
                    {targets.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                {config?.models.some((m) => m.includes(":")) && (
                  <label>
                    Provider
                    <select
                      aria-label="Provider"
                      disabled={busy}
                      value={model.includes(":") ? model.split(":")[0] : "auto"}
                      onChange={(e) =>
                        setModel(
                          e.target.value === "auto"
                            ? "auto"
                            : config.models.find((m) =>
                                m.startsWith(e.target.value + ":"),
                              ) || "auto",
                        )
                      }
                    >
                      <option value="auto">Auto � configured preference</option>
                      {[
                        ...new Set(
                          config.models
                            .filter((m) => m.includes(":"))
                            .map((m) => m.split(":")[0]),
                        ),
                      ].map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label>
                  Execution model
                  <select
                    aria-label="Execution model"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    disabled={busy || !config}
                  >
                    {(config?.models || ["demo"]).map((m) => (
                      <option key={m} value={m}>
                        {m === "demo" ? "Local template · demo" : m}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="depth-note">
                  {mode === "quick"
                    ? "Just the essentials."
                    : mode === "pro"
                      ? "Clarity, structure, and a way to verify."
                      : "Make room for the important details."}
                </span>
              </div>
              {config?.source === "demo" && (
                <div className="demo-notice">
                  <span className="demo-label">DEMO</span>
                  <p>
                    Try the full workflow with local templates. Results are
                    deterministic, not AI-generated.
                  </p>
                  <Link href="/docs#models">
                    About live AI <ArrowUpRight size={13} />
                  </Link>
                </div>
              )}
              <div
                className={`editor-grid ${expanded ? "expanded-output" : ""}`}
              >
                <section className="editor-panel input-panel">
                  <div className="panel-heading">
                    <label htmlFor="prompt-input">
                      <MessageSquare size={17} />
                      {operation === "generate" ? "Your idea" : "Your prompt"}
                    </label>
                    <span className="tiny-label">INPUT</span>
                  </div>
                  <textarea
                    id="prompt-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    maxLength={MAX_INPUT}
                    disabled={busy}
                    placeholder={
                      operation === "generate"
                        ? "What would you like to create?\n\nDescribe your goal, add some context, and tell us what a good result looks like."
                        : "Paste the prompt you want to improve or review…"
                    }
                    aria-describedby="input-help"
                  />
                  <div className="input-detail">
                    <span id="input-help">Be specific about what matters.</span>
                    <span>
                      {input.length.toLocaleString()} /{" "}
                      {MAX_INPUT.toLocaleString()}
                    </span>
                  </div>
                  <div className="editor-actions">
                    <button
                      className="button ghost small"
                      onClick={clear}
                      disabled={busy || (!input && !result)}
                    >
                      <Trash2 size={15} />
                      Clear
                    </button>
                    {busy ? (
                      <button className="button secondary" onClick={cancel}>
                        <X size={16} />
                        Cancel
                      </button>
                    ) : (
                      <button
                        className="button primary"
                        onClick={run}
                        disabled={!config?.ready || Boolean(configError)}
                      >
                        <Sparkles size={17} />
                        {labels[operation]} prompt <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                </section>
                <section className="editor-panel output-panel" aria-busy={busy}>
                  <div className="panel-heading">
                    <h2>
                      <FileText size={17} />
                      {operation === "audit"
                        ? "Prompt review"
                        : "Your refined prompt"}
                    </h2>
                    <button
                      className="icon-button"
                      onClick={() => setExpanded(!expanded)}
                      aria-label={
                        expanded ? "Close expanded output" : "Expand output"
                      }
                    >
                      {expanded ? <X size={16} /> : <Maximize2 size={16} />}
                    </button>
                  </div>
                  <div className="output-body">
                    {busy ? (
                      <div className="output-empty" role="status">
                        <LoaderCircle className="spinner" size={30} />
                        <h3>Making room for clarity.</h3>
                        <p>
                          {config?.source === "demo"
                            ? "Preparing your template…"
                            : "Your AI request is running. You can cancel at any time."}
                        </p>
                      </div>
                    ) : result ? (
                      <>
                        <div className="output-meta">
                          <span className={`result-badge ${result.source}`}>
                            {result.source === "demo"
                              ? "DEMO OUTPUT · NOT AI"
                              : "AI OUTPUT"}
                          </span>
                          <span>{result.model}</span>
                        </div>
                        <pre tabIndex={0} aria-label="Generated output">
                          {result.text}
                        </pre>
                      </>
                    ) : (
                      <div className="output-empty">
                        <div className="empty-symbol">
                          <Sparkles size={28} />
                        </div>
                        <h3>
                          Good ideas deserve
                          <br />
                          great instructions.
                        </h3>
                        <p>
                          Your result will appear here.
                          <br />
                          Start with an idea or choose a template below.
                        </p>
                        <div className="empty-lines" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="editor-actions output-actions">
                    <span>
                      {result?.usage
                        ? `${result.usage.input + result.usage.output} tokens · provider-reported`
                        : result
                          ? "Ready for your review"
                          : "A clear next step starts here"}
                    </span>
                    <div>
                      <button
                        className="icon-button"
                        disabled={!result || busy}
                        onClick={() => result && copy(result.text)}
                        aria-label="Copy output"
                      >
                        <Clipboard size={17} />
                      </button>
                      <button
                        className="icon-button"
                        disabled={!result || busy}
                        onClick={() => result && download(result.text, "md")}
                        aria-label="Export Markdown"
                      >
                        <Download size={17} />
                      </button>
                      <button
                        className="icon-button"
                        disabled={!result || busy}
                        onClick={() =>
                          result && download(result.text, "json", result)
                        }
                        aria-label="Export JSON"
                      >
                        <Code2 size={17} />
                      </button>
                    </div>
                  </div>
                </section>
              </div>
              {error && (
                <div className="error-box" role="alert">
                  {error}
                  <button className="text-button" disabled={busy} onClick={run}>
                    Try again
                  </button>
                </div>
              )}
              {result && operation === "audit" ? (
                <section className="audit-panel">
                  <div>
                    <h2>Eight-point checklist</h2>
                    <p>Lexical cues only—not a quality score or AI judgment.</p>
                  </div>
                  <div className="audit-grid">
                    {result.metrics.map((m) => (
                      <div key={m.name} title={m.reason}>
                        <span>{m.name}</span>
                        <span className={m.score ? "cue-found" : "muted"}>
                          {m.score ? (
                            <>
                              <Check size={14} />
                              Cue present
                            </>
                          ) : (
                            "Review"
                          )}
                        </span>
                        <p>{m.advice}</p>
                      </div>
                    ))}
                  </div>
                  <button
                    className="button secondary small"
                    onClick={() => {
                      setOperation("optimize");
                      setResult(null);
                      tell(
                        "Switched to Optimize. Your original input is preserved.",
                      );
                    }}
                  >
                    Improve this prompt <ArrowRight size={15} />
                  </button>
                </section>
              ) : (
                <section className="starter-section">
                  <div>
                    <h2>Start a little further ahead.</h2>
                    <Link
                      href="/workspace?view=templates"
                      className="text-link"
                    >
                      All templates <ArrowRight size={14} />
                    </Link>
                  </div>
                  <div className="starter-grid">
                    {templates.slice(0, 3).map((t) => (
                      <button
                        key={t.title}
                        disabled={busy}
                        onClick={() => loadTemplate(t.text)}
                      >
                        <span>{t.category}</span>
                        <strong>{t.title}</strong>
                        <ArrowUpRight size={16} />
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          {activeView === "history" && (
            <>
              <div className="history-filters">
                <label className="search-box">
                  <Search size={17} />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search your prompts"
                    aria-label="Search history"
                  />
                </label>
                <select
                  aria-label="Filter history"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="all">All tasks</option>
                  {operations.map((o) => (
                    <option key={o} value={o}>
                      {labels[o]}
                    </option>
                  ))}
                </select>
                <button
                  className="button secondary small"
                  disabled={!filtered.length}
                  onClick={() => download("", "json", filtered)}
                >
                  <Download size={15} />
                  Export results
                </button>
              </div>
              {filtered.length ? (
                <div className="history-list">
                  {filtered.map((item) => (
                    <article key={item.id}>
                      <div className="history-icon">
                        <FileText size={19} />
                      </div>
                      <button
                        className="history-open"
                        onClick={() => reuse(item)}
                      >
                        <strong>{item.input}</strong>
                        <span>
                          {labels[item.operation]} ·{" "}
                          {item.source === "demo" ? "Demo" : item.model} ·{" "}
                          {new Date(item.createdAt).toLocaleString()}
                        </span>
                      </button>
                      <button
                        className="icon-button"
                        onClick={() => copy(item.text)}
                        aria-label="Copy history result"
                      >
                        <Clipboard size={16} />
                      </button>
                      <button
                        className="icon-button"
                        onClick={() =>
                          saveHistory(items.filter((i) => i.id !== item.id))
                        }
                        aria-label="Delete history result"
                      >
                        <Trash2 size={16} />
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <Empty
                  icon="history"
                  title={
                    items.length
                      ? "No matching prompts."
                      : "Your ideas will feel at home here."
                  }
                  text={
                    items.length
                      ? "Try another search or task filter."
                      : "Create your first prompt and it will be saved in this browser."
                  }
                />
              )}
            </>
          )}

          {activeView === "templates" && (
            <div className="template-grid">
              {templates.map((t, index) => (
                <button
                  key={t.title}
                  className="template-card"
                  onClick={() => loadTemplate(t.text)}
                >
                  <span className="template-icon">
                    {index % 3 === 0 ? (
                      <Code2 />
                    ) : index % 3 === 1 ? (
                      <ShieldCheck />
                    ) : (
                      <LayersIcon />
                    )}
                  </span>
                  <span className="tiny-label">{t.category}</span>
                  <h2>{t.title}</h2>
                  <p>{t.text}</p>
                  <span className="text-link">
                    Use template <ArrowRight size={16} />
                  </span>
                </button>
              ))}
            </div>
          )}

          {activeView === "overview" && (
            <>
              <div className="stats-grid">
                {[
                  {
                    label: "Saved prompts",
                    value: items.length,
                    icon: FileText,
                  },
                  {
                    label: "Generated",
                    value: items.filter((i) => i.operation === "generate")
                      .length,
                    icon: Sparkles,
                  },
                  {
                    label: "Optimized",
                    value: items.filter((i) => i.operation === "optimize")
                      .length,
                    icon: SlidersHorizontal,
                  },
                  {
                    label: "Audited",
                    value: items.filter((i) => i.operation === "audit").length,
                    icon: ShieldCheck,
                  },
                ].map((s) => (
                  <div className="stat-card" key={s.label}>
                    <s.icon size={20} />
                    <span>{s.label}</span>
                    <strong>{s.value}</strong>
                  </div>
                ))}
              </div>
              <p className="data-note">
                Counts reflect retained browser history, including labeled
                demos—not lifetime usage.{" "}
                {usage
                  ? `${usage.toLocaleString()} provider-reported tokens across saved AI results.`
                  : "No provider token usage recorded."}
              </p>
              <section className="overview-recent">
                <div className="section-heading">
                  <h2>Recent work</h2>
                  <Link className="text-link" href="/workspace?view=history">
                    View all <ArrowRight size={15} />
                  </Link>
                </div>
                {items.length ? (
                  items.slice(0, 5).map((item) => (
                    <button
                      className="recent-row"
                      key={item.id}
                      onClick={() => reuse(item)}
                    >
                      <FileText size={18} />
                      <span>{item.input}</span>
                      <small>{labels[item.operation]}</small>
                      <ChevronRight size={15} />
                    </button>
                  ))
                ) : (
                  <Empty
                    title="A fresh canvas."
                    text="Create a prompt to start building your personal library."
                  />
                )}
              </section>
              <section className="starter-section">
                <div>
                  <h2>What will you create next?</h2>
                </div>
                <div className="starter-grid">
                  {templates.slice(0, 3).map((t) => (
                    <button key={t.title} onClick={() => loadTemplate(t.text)}>
                      <span>{t.category}</span>
                      <strong>{t.title}</strong>
                      <ArrowUpRight size={16} />
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeView === "settings" && (
            <div className="settings-stack">
              <section className="settings-card">
                <h2>Default preferences</h2>
                <p>Saved locally. You can override these in the workspace.</p>
                <label>
                  Response depth
                  <select
                    value={mode}
                    onChange={(e) =>
                      preferences(e.target.value as Mode, target)
                    }
                  >
                    {modes.map((m) => (
                      <option key={m} value={m}>
                        {m[0].toUpperCase() + m.slice(1)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Target assistant
                  <select
                    value={target}
                    onChange={(e) => preferences(mode, e.target.value)}
                  >
                    {targets.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <div className="settings-row">
                  <span>Color theme</span>
                  <ThemeToggle />
                </div>
              </section>
              <section className="settings-card">
                <h2>AI connection</h2>
                <p>
                  {config?.source === "ai"
                    ? "AI is configured on the server. Your browser never receives the API key."
                    : "You’re using the local template demo. Enable AI by configuring a provider on the server."}
                </p>
                <Link className="text-link" href="/docs#models">
                  Read provider setup <ArrowUpRight size={15} />
                </Link>
              </section>
              <section className="settings-card">
                <h2>Your local data</h2>
                <p>
                  {items.length} saved results in this browser. Export a copy
                  before clearing your history.
                </p>
                <div className="settings-buttons">
                  <button
                    className="button secondary small"
                    disabled={!items.length}
                    onClick={() => download("", "json", items)}
                  >
                    <Download size={15} />
                    Export history
                  </button>
                  <button
                    className="button danger small"
                    disabled={!items.length}
                    onClick={() => setConfirmClear(true)}
                  >
                    <Trash2 size={15} />
                    Clear history
                  </button>
                </div>
                {confirmClear && (
                  <div className="confirm-inline" role="alert">
                    <p>
                      Delete all {items.length} saved results from this browser?
                      This cannot be undone.
                    </p>
                    <button
                      className="button danger small"
                      onClick={() => {
                        saveHistory([]);
                        setConfirmClear(false);
                        tell("History cleared.");
                      }}
                    >
                      Delete all results
                    </button>
                    <button
                      className="button ghost small"
                      onClick={() => setConfirmClear(false)}
                    >
                      Keep history
                    </button>
                  </div>
                )}
              </section>
            </div>
          )}
          <footer className="workspace-footer">
            <span>
              <ShieldCheck size={14} />
              Your intent stays at the center.
            </span>
            <Link href="/docs#privacy">
              How your data is used <ArrowUpRight size={12} />
            </Link>
          </footer>
        </main>
      </div>
      <div
        className={`toast ${notice ? "visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        {notice && (
          <>
            <Check size={16} />
            {notice}
          </>
        )}
      </div>
    </div>
  );
}

function Empty({
  title,
  text,
  icon,
}: {
  title: string;
  text: string;
  icon?: string;
}) {
  return (
    <div className="empty-state">
      {icon === "history" ? <Clock3 size={30} /> : <Sparkles size={30} />}
      <h2>{title}</h2>
      <p>{text}</p>
      <Link href="/workspace" className="button secondary small">
        Create a prompt <ArrowRight size={15} />
      </Link>
    </div>
  );
}
function LayersIcon() {
  return <LayoutGrid />;
}
