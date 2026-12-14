import { useEffect, useRef, useState } from "react";
import { site } from "../../data";
import { startDiscoBall } from "./discoBall";
import { playDiscoBeat } from "./discoBeat";

// The secrets list behind the footer egg. `mouse` ones need Buddy, so they are hidden on touch screens.
const EASTER_EGGS: { name: string; how: React.ReactNode; mouse?: boolean }[] = [
  { name: "Costume swap", how: "Click empty space 10 times, quickly", mouse: true },
  {
    name: "Terminal mode",
    how: (
      <>
        {["↑", "↑", "↓", "↓", "←", "→", "←", "→", "B", "A"].map((k, i) => (
          <kbd key={i}>{k}</kbd>
        ))}
      </>
    ),
  },
  { name: "Disco", how: "Triple-click © 2026 in the footer" },
  { name: "Self-destruct", how: "Hold the mouse still on empty space for 5 seconds", mouse: true },
  { name: "Peeking dev", how: "Open DevTools and watch Buddy", mouse: true },
  { name: "Speed demon", how: "Scroll really fast, then stop", mouse: true },
];

export default function Footer() {
  const [time, setTime] = useState("--:--");
  const discoTimer = useRef(0);
  const stopDisco = useRef<() => void>();
  const eggButton = useRef<HTMLButtonElement>(null);
  const eggPanel = useRef<HTMLDivElement>(null);

  const [eggsOpen, setEggsOpen] = useState(false);

  // The secrets card is a plain fixed element, not a native popover: the popover top layer
  // would sit above Buddy, whatever its z-index. While open it stays pinned just above the egg,
  // and closes on a click outside or Esc (which hands focus back to the egg).
  useEffect(() => {
    const panel = eggPanel.current;
    const button = eggButton.current;
    if (!eggsOpen || !panel || !button) return;
    const place = () => {
      const r = button.getBoundingClientRect();
      // Right-align with the egg, but never past either edge of a narrow screen.
      const right = Math.min(Math.max(16, innerWidth - r.right), innerWidth - 16 - panel.offsetWidth);
      panel.style.right = `${Math.max(16, right)}px`;
      panel.style.bottom = `${innerHeight - r.top + 10}px`;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!panel.contains(e.target as Node) && !button.contains(e.target as Node)) setEggsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setEggsOpen(false);
      button.focus();
    };
    place();
    addEventListener("scroll", place, { passive: true });
    addEventListener("resize", place);
    addEventListener("pointerdown", onPointerDown);
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("scroll", place);
      removeEventListener("resize", place);
      removeEventListener("pointerdown", onPointerDown);
      removeEventListener("keydown", onKey);
    };
  }, [eggsOpen]);

  // Easter egg: triple-click the copyright for 10 seconds of disco: a beat, a disco ball, and Buddy
  // bobbing along (styles in easter.css).
  const startDisco = (e: React.MouseEvent) => {
    if (e.detail !== 3) return;
    getSelection()?.removeAllRanges();
    document.documentElement.classList.add("disco");
    clearTimeout(discoTimer.current);
    discoTimer.current = window.setTimeout(() => document.documentElement.classList.remove("disco"), 10000);
    stopDisco.current?.();
    const beat = playDiscoBeat(10);
    const stopBall = startDiscoBall(beat.time, 10);
    stopDisco.current = () => {
      beat.stop();
      stopBall();
    };
  };
  useEffect(
    () => () => {
      clearTimeout(discoTimer.current);
      stopDisco.current?.();
    },
    [],
  );

  useEffect(() => {
    const tick = () => {
      setTime(
        new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: site.footer.timezone,
        }),
      );
    };

    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer className="footer">
      <div className="shell footer-inner">
        <p className="label footer-copy" onClick={startDisco}>
          {site.footer.copyright}
          <span className="disco-viz" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} />
            ))}
          </span>
        </p>
        <p className="label">
          {site.location} · <span id="clock">{time}</span>{" "}
          {site.footer.timezoneLabel}
          <button
            ref={eggButton}
            className="egg-button"
            type="button"
            aria-expanded={eggsOpen}
            aria-controls="easter-eggs"
            data-cursor="whisper"
            onClick={() => setEggsOpen((open) => !open)}
            aria-label="Easter eggs on this site"
            title="Easter eggs"
          >
            <svg width="13" height="15" viewBox="0 0 13 15" aria-hidden="true">
              <path d="M6.5 1C3.6 1 1.2 5.6 1.2 9a5.3 5.3 0 0 0 10.6 0C11.8 5.6 9.4 1 6.5 1z" />
              <path className="egg-zigzag" d="M2 8.6l2-1.4 2 1.4 2-1.4 2 1.4 1.4-1" />
            </svg>
          </button>
        </p>
        <a className="label" href="#top">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </div>
      <div
        ref={eggPanel}
        id="easter-eggs"
        className={eggsOpen ? "egg-panel is-open" : "egg-panel"}
        role="region"
        aria-labelledby="easter-eggs-title"
      >
        <p id="easter-eggs-title" className="egg-panel-title">
          Hidden on this site
        </p>
        <ul>
          {EASTER_EGGS.map((egg) => (
            <li key={egg.name} data-mouse={egg.mouse || undefined}>
              <b>{egg.name}</b>
              <span>{egg.how}</span>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
