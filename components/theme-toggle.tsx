"use client";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
export function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => {
    const sync = () =>
      setLight(document.documentElement.dataset.theme === "light");
    sync();
    window.addEventListener("zam-theme-change", sync);
    return () => window.removeEventListener("zam-theme-change", sync);
  }, []);
  function toggle() {
    const next = document.documentElement.dataset.theme !== "light";
    setLight(next);
    document.documentElement.dataset.theme = next ? "light" : "dark";
    window.dispatchEvent(new Event("zam-theme-change"));
    try {
      localStorage.setItem("zam-theme", next ? "light" : "dark");
    } catch {
      /* Theme still works for this session. */
    }
  }
  return (
    <button
      className="icon-button"
      onClick={toggle}
      aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
    >
      {light ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}
