"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

const storageKey = "electronicals:theme";
const systemTheme = "(prefers-color-scheme: dark)";
const themeChanged = "electronicals-theme-change";

function syncTheme() {
  let saved: string | null = null;
  try { saved = localStorage.getItem(storageKey); } catch {}
  document.documentElement.dataset.theme = saved === "dark" || saved === "light" ? saved : matchMedia(systemTheme).matches ? "dark" : "light";
}

function subscribe(notify: () => void) {
  const media = matchMedia(systemTheme);
  function update() { syncTheme(); notify(); }
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) update();
  }
  media.addEventListener("change", update);
  window.addEventListener("storage", onStorage);
  window.addEventListener(themeChanged, notify);
  return () => {
    media.removeEventListener("change", update);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(themeChanged, notify);
  };
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === "dark", () => false);
  function toggle() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(storageKey, next); } catch {}
    window.dispatchEvent(new Event(themeChanged));
  }
  return (
    <button type="button" className="header-utility theme-toggle" aria-label="Dark mode" aria-pressed={dark} title={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={toggle}>
      <Moon size={19} aria-hidden="true" className="theme-moon" />
      <Sun size={19} aria-hidden="true" className="theme-sun" />
    </button>
  );
}
