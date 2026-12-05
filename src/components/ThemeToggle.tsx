"use client";

import { useEffect, useState } from "react";
import { THEME_KEY } from "@/lib/theme";

/** Small day / night switch. Light is the default; the choice is remembered on this device. */
export function ThemeToggle({ labels }: { labels: { dark: string; light: string } }) {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);

  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      /* private mode or storage blocked: the switch still works for this page */
    }
    setDark(next);
  }

  const label = dark ? labels.light : labels.dark;
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} aria-pressed={dark} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink ring-1 ring-ink/20 transition hover:bg-ink/5">
      {dark ? (
        <svg viewBox="0 0 24 24" className="h-[1.15rem] w-[1.15rem]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-[1.1rem] w-[1.1rem]" fill="currentColor" aria-hidden>
          <path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a.6.6 0 0 0-.8-.7A9.6 9.6 0 1 0 21.2 15.4a.6.6 0 0 0-.7-.8Z" />
        </svg>
      )}
    </button>
  );
}
