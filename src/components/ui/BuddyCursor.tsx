import { useEffect, useRef } from "react";

/*
 * Buddy: a round cursor with a face that reacts to what it is over.
 * Only runs for a mouse or trackpad (hover + fine pointer). Touch, pen and keyboard
 * users keep the system behaviour. Under prefers-reduced-motion it keeps the
 * expressions but drops the trailing, stretching, blinking and ripples.
 */

type Mood =
  | "rest"
  | "hidden"
  | "happy"
  | "eager"
  | "excited"
  | "friendly"
  | "grab"
  | "peek"
  | "wink"
  | "curious"
  | "reading"
  | "surprised"
  | "sleep";

const IDLE_MS = 2800;
const READABLE = "p, li, h1, h2, h3, blockquote";

function moodFor(target: EventTarget | null): Mood {
  if (!(target instanceof Element)) return "rest";
  if (target.closest("input, textarea, select, [contenteditable]")) return "hidden";
  const hit = target.closest<HTMLElement>("a, button, .chip-sk, [data-cursor]");
  if (hit) {
    const forced = hit.dataset.cursor as Mood | undefined;
    if (forced) return forced;
    if (hit.matches(".chip-sk")) return "wink";
    if (hit.matches("a[download]")) return "grab";
    if (hit.matches('a[href^="mailto:"], a[href="#contact"], a[href="/#contact"]')) return "friendly";
    if (hit.matches(".work-row")) return "curious";
    if (hit.matches(".btn--flame")) return "excited";
    if (hit.matches('a[target="_blank"]')) return "peek";
    if (hit.matches(".btn, button")) return "eager";
    return "happy";
  }
  if (target.closest(READABLE)) return "reading";
  return "rest";
}

export default function BuddyCursor() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const ring = el.querySelector<HTMLElement>(".buddy-ring")!;
    const body = el.querySelector<HTMLElement>(".buddy-body")!;
    const eyes = el.querySelector<HTMLElement>(".buddy-eyes")!;
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const html = document.documentElement;

    const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
    const pos = { ...mouse };
    let hover: Mood = "rest";
    let mood: Mood = "rest";
    let down = false;
    let lastMove = performance.now();
    let active = false;
    let raf = 0;

    const setMood = (m: Mood) => {
      if (m === mood) return;
      mood = m;
      el.dataset.mood = m;
    };
    const hide = () => el.classList.add("is-hidden");

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return hide();
      if (!active) {
        // First real mouse movement: swap the system cursor for Buddy.
        active = true;
        html.classList.add("has-buddy");
        pos.x = e.clientX;
        pos.y = e.clientY;
      }
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      lastMove = performance.now();
      el.classList.remove("is-hidden");
      hover = moodFor(e.target);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      down = true;
      if (rm.matches) return;
      const r = document.createElement("span");
      r.className = "buddy-ripple";
      r.style.setProperty("--at", `translate(${mouse.x}px, ${mouse.y}px)`);
      el.appendChild(r);
      r.addEventListener("animationend", () => r.remove());
    };
    const onUp = () => {
      down = false;
    };
    // Keyboard users shouldn't see a cursor parked over the page.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") hide();
    };

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown);
    addEventListener("pointerup", onUp);
    addEventListener("keydown", onKey);
    addEventListener("blur", hide);
    document.addEventListener("pointerleave", hide);

    const blink = window.setInterval(() => {
      if (rm.matches || mood === "sleep") return;
      el.classList.add("blink");
      window.setTimeout(() => el.classList.remove("blink"), 130);
    }, 4200);

    const frame = (now: number) => {
      const reduce = rm.matches;
      const k = reduce ? 1 : 0.17;
      const px = pos.x;
      const py = pos.y;
      pos.x += (mouse.x - pos.x) * k;
      pos.y += (mouse.y - pos.y) * k;
      const vx = pos.x - px;
      const vy = pos.y - py;

      // Stretch along the direction of travel; keep the face upright.
      const stretch = reduce ? 0 : Math.min(Math.hypot(vx, vy), 40) / 90;
      const angle = stretch > 0.01 ? (Math.atan2(vy, vx) * 180) / Math.PI : 0;
      ring.style.transform = `translate(${pos.x}px, ${pos.y}px) rotate(${angle}deg) scale(${1 + stretch}, ${1 - stretch * 0.6})`;
      body.style.rotate = `${-angle}deg`;
      // Eyes look where you are heading.
      eyes.style.translate = reduce
        ? "0 0"
        : `${Math.max(-3, Math.min(3, vx * 0.6))}px ${Math.max(-3, Math.min(3, vy * 0.6))}px`;

      let m = hover;
      if ((m === "rest" || m === "reading") && !reduce && now - lastMove > IDLE_MS) m = "sleep";
      if (down && m !== "hidden") m = "surprised";
      setMood(m);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(blink);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      removeEventListener("keydown", onKey);
      removeEventListener("blur", hide);
      document.removeEventListener("pointerleave", hide);
      html.classList.remove("has-buddy");
    };
  }, []);

  return (
    <div ref={rootRef} className="buddy is-hidden" data-mood="rest" aria-hidden="true">
      <div className="buddy-ring">
        <div className="buddy-body">
          <div className="buddy-shape" />
          <div className="buddy-eyes">
            <span className="buddy-eye buddy-eye--l" />
            <span className="buddy-eye buddy-eye--r" />
          </div>
          <span className="buddy-zzz">z</span>
        </div>
      </div>
    </div>
  );
}
