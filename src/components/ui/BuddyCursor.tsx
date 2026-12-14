import { useEffect, useRef } from "react";
import { createScrollFx, type Pose } from "./buddyScrollFx";

/*
 * Buddy: a round cursor with a face that reacts to what it is over.
 * Only runs for a mouse or trackpad (hover + fine pointer). Touch, pen and keyboard
 * users keep the system behaviour. Under prefers-reduced-motion it keeps the
 * expressions but drops the trailing, stretching, blinking, ripples and scroll effects.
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
  | "sleep"
  | "whisper";

const IDLE_MS = 2800;
// Easter egg: 10 quick clicks on empty space puts Buddy in the next costume.
const COSTUMES = ["", "ghost", "rocket", "pixel"] as const;
type Costume = (typeof COSTUMES)[number];
const COSTUME_KEY = "buddy-costume";
// Easter egg: hold the mouse button still on empty space this long and Buddy shatters into pixels.
const HOLD_MS = 5000;
const HOLD_SLOP = 10; // px the mouse may drift before the hold counts as a drag
const HOLD_SHOW_MS = 400; // the ring stays hidden this long, so ordinary clicks never flash it
const REST_POSE: Pose = {
  rot: 0,
  tx: 0,
  ty: 0,
  sx: 1,
  sy: 1,
  eyeY: 0,
  eyeK: 1,
  heat: 0,
};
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
    const shape = el.querySelector<HTMLElement>(".buddy-shape")!;
    const fx = createScrollFx(el.querySelector("canvas")!);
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
    let lastT = performance.now();
    let lastY = scrollY;
    let pageMoved = false;
    let clicks = 0;
    let lastClick = 0;
    let costume: Costume = "";
    let holdStart = 0;
    let holdX = 0;
    let holdY = 0;
    let chargeColour = "";
    let shattered = false;
    const setCostume = (c: Costume, pop: boolean) => {
      costume = c;
      if (c) el.dataset.costume = c;
      else delete el.dataset.costume;
      try {
        if (c) localStorage.setItem(COSTUME_KEY, c);
        else localStorage.removeItem(COSTUME_KEY);
      } catch {
        // Storage blocked (private mode): the costume just won't survive a reload.
      }
      if (!pop) return;
      el.classList.remove("buddy-pop");
      void el.offsetWidth; // restart the pop animation
      el.classList.add("buddy-pop");
    };
    // Drop the pop class once it has played, so it can't mask mood animations on the body.
    const onPopEnd = (e: AnimationEvent) => {
      if (e.animationName === "buddy-pop") el.classList.remove("buddy-pop");
    };
    el.addEventListener("animationend", onPopEnd);
    try {
      const saved = localStorage.getItem(COSTUME_KEY);
      if (COSTUMES.includes(saved as Costume)) setCostume(saved as Costume, false);
    } catch {
      // Storage blocked: start as plain Buddy.
    }

    // DevTools: a page can't ask whether they're open, so watch for the window losing
    // room. The smallest gap seen is the browser's own chrome; a zoom change resets it.
    // Catches docked DevTools on any side; undocked ones can't be seen.
    let gapW = Infinity;
    let gapH = Infinity;
    let gapDpr = devicePixelRatio;
    const checkDevtools = () => {
      // Some browsers report a 0 outer size while loading or in a background tab.
      if (!outerWidth || !outerHeight) return;
      if (devicePixelRatio !== gapDpr) {
        gapW = gapH = Infinity;
        gapDpr = devicePixelRatio;
      }
      gapW = Math.min(gapW, outerWidth - innerWidth);
      gapH = Math.min(gapH, outerHeight - innerHeight);
      const open = outerWidth - innerWidth - gapW > 150 || outerHeight - innerHeight - gapH > 150;
      el.toggleAttribute("data-devtools", open);
    };
    checkDevtools();

    const setMood = (m: Mood) => {
      if (m === mood) return;
      mood = m;
      el.dataset.mood = m;
    };
    const hide = () => {
      holdStart = 0;
      el.classList.add("is-hidden");
    };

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
      if (holdStart && Math.hypot(e.clientX - holdX, e.clientY - holdY) > HOLD_SLOP) holdStart = 0;
      lastMove = performance.now();
      el.classList.remove("is-hidden");
      hover = moodFor(e.target);
      wake();
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      down = true;
      lastMove = performance.now(); // a click is activity: wake up and restart the idle clock
      wake();
      const target = moodFor(e.target);
      const empty = target === "rest" || target === "reading";
      clicks = empty ? (e.timeStamp - lastClick < 1000 ? clicks + 1 : 1) : 0;
      lastClick = e.timeStamp;
      if (empty && !shattered && !rm.matches) {
        holdStart = performance.now();
        holdX = e.clientX;
        holdY = e.clientY;
        chargeColour = getComputedStyle(el).getPropertyValue("--flame").trim() || "#ff3b04";
      }
      if (clicks >= 10) {
        clicks = 0;
        setCostume(COSTUMES[(COSTUMES.indexOf(costume) + 1) % COSTUMES.length], true);
      }
      if (rm.matches) return;
      const r = document.createElement("span");
      r.className = "buddy-ripple";
      r.style.setProperty("--at", `translate(${mouse.x}px, ${mouse.y}px)`);
      el.appendChild(r);
      r.addEventListener("animationend", () => r.remove());
    };
    const onUp = () => {
      down = false;
      lastMove = performance.now(); // count idle time from the release, not the press
      holdStart = 0;
      wake();
    };
    // Scrolling is activity too: Buddy stays awake while the page moves.
    const onScroll = () => {
      lastMove = performance.now();
      pageMoved = true;
      wake();
    };
    // Keyboard users shouldn't see a cursor parked over the page.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") hide();
    };

    // Disco starting or ending (a class on <html>) wakes Buddy; the idle clock restarts after it.
    const onHtmlClass = new MutationObserver(() => {
      lastMove = performance.now();
      wake();
    });
    onHtmlClass.observe(html, { attributes: true, attributeFilter: ["class"] });

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown);
    addEventListener("pointerup", onUp);
    addEventListener("keydown", onKey);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", fx.resize);
    addEventListener("resize", checkDevtools);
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
      const dt = Math.min(50, now - lastT) / 16.7;
      lastT = now;
      const scrolled = scrollY - lastY;
      lastY = scrollY;
      // The page moved under a still cursor: no pointermove fires, so ask what's under it now.
      if (pageMoved && active) hover = moodFor(document.elementFromPoint(mouse.x, mouse.y));
      pageMoved = false;
      const px = pos.x;
      const py = pos.y;
      pos.x += (mouse.x - pos.x) * k;
      pos.y += (mouse.y - pos.y) * k;
      const vx = pos.x - px;
      const vy = pos.y - py;

      // Stretch along the direction of travel; keep the face upright.
      // The pixel arrow stays crisp: no stretching.
      const stretch = reduce || costume === "pixel" ? 0 : Math.min(Math.hypot(vx, vy), 40) / 90;
      const angle = stretch > 0.01 ? (Math.atan2(vy, vx) * 180) / Math.PI : 0;
      ring.style.transform = `translate(${pos.x}px, ${pos.y}px) rotate(${angle}deg) scale(${1 + stretch}, ${1 - stretch * 0.6})`;

      // Scrolling: falls going down, climbs going up, with wind, embers and smoke.
      const visible = active && !el.classList.contains("is-hidden");
      let p: Pose = REST_POSE;
      let fxBusy = false;
      const held = holdStart && visible ? now - holdStart : 0;
      let charge = Math.min(1, held / HOLD_MS);
      const chargeAlpha = Math.min(1, Math.max(0, (held - HOLD_SHOW_MS) / 200));
      if (charge >= 1) {
        holdStart = 0;
        charge = 0;
        shattered = true;
        lastMove = now; // a fresh Buddy starts its idle clock over
        el.classList.add("is-shattered");
        fx.shatter(pos.x, pos.y, now);
      }
      if (scrolled) fx.scrollBy(scrolled);
      if (reduce) fx.clear();
      else
        ({ pose: p, busy: fxBusy } = fx.step(
          now,
          dt,
          pos.x,
          pos.y,
          visible ? scrolled / Math.max(dt, 0.5) : 0,
          chargeAlpha > 0 ? charge : 0,
          chargeColour,
          chargeAlpha,
        ));
      if (shattered && !fx.isShattering()) {
        // The pixels are home: Buddy is back, squinting for a moment.
        shattered = false;
        lastMove = now;
        el.classList.remove("is-shattered");
        el.classList.add("blink");
        window.setTimeout(() => el.classList.remove("blink"), 500);
      }
      body.style.rotate = `${p.rot - angle}deg`;
      body.style.translate = `${p.tx}px ${p.ty}px`;
      shape.style.scale = `${p.sx} ${p.sy}`;
      shape.style.borderColor =
        p.heat > 0.01 ? `color-mix(in srgb, var(--flame) ${Math.round(p.heat * 70)}%, var(--bone-60))` : "";
      // Eyes look where you are heading.
      eyes.style.translate = reduce
        ? "0 0"
        : `${Math.max(-3, Math.min(3, vx * 0.6))}px ${Math.max(-3, Math.min(3, vy * 0.6)) + p.eyeY}px`;
      eyes.style.scale = `1 ${p.eyeK}`;

      let m = hover;
      // Costumes without a face (rocket, pixel arrow) never doze off, and nobody sleeps through disco.
      const canSleep = costume !== "rocket" && costume !== "pixel" && !html.classList.contains("disco");
      if ((m === "rest" || m === "reading") && canSleep && !reduce && now - lastMove > IDLE_MS) m = "sleep";
      if (down && m !== "hidden") m = "surprised";
      setMood(m);

      // Park the loop once Buddy has caught up and has no mood change pending
      // (rest/reading still turn into sleep), so an idle page costs no frames.
      const settled = Math.abs(mouse.x - pos.x) < 0.1 && Math.abs(mouse.y - pos.y) < 0.1;
      const sleepPending = (m === "rest" || m === "reading") && canSleep && !reduce;
      raf = settled && !down && !sleepPending && !fxBusy ? 0 : requestAnimationFrame(frame);
    };
    function wake() {
      if (raf) return;
      // Restart timing from now so a parked loop doesn't read the gap as one huge scroll.
      lastT = performance.now();
      lastY = scrollY;
      raf = requestAnimationFrame(frame);
    }
    wake();

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(blink);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      removeEventListener("keydown", onKey);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", fx.resize);
      removeEventListener("resize", checkDevtools);
      removeEventListener("blur", hide);
      document.removeEventListener("pointerleave", hide);
      el.removeEventListener("animationend", onPopEnd);
      onHtmlClass.disconnect();
      html.classList.remove("has-buddy");
    };
  }, []);

  return (
    <div ref={rootRef} className="buddy is-hidden" data-mood="rest" aria-hidden="true">
      <div className="buddy-ring">
        <div className="buddy-body">
          <div className="buddy-shape" />
          {/* Costumes sit under the eyes so the ghost keeps its face. */}
          <svg className="buddy-costume buddy-costume--ghost" viewBox="0 0 38 40">
            <path d="M3 19a16 16 0 0 1 32 0v19l-5-4-5 4-6-4-6 4-5-4-5 4z" />
          </svg>
          <svg className="buddy-costume buddy-costume--rocket" viewBox="0 0 40 48">
            <path className="buddy-flame" d="M15 36q5 12 10 0z" />
            <path className="buddy-fins" d="M12 26l-6 9 7-1M28 26l6 9-7-1" />
            <path className="buddy-hull" d="M20 2c8 7 10 18 8 34H12C10 20 12 9 20 2z" />
            <circle className="buddy-porthole" cx="20" cy="17" r="4" />
          </svg>
          <svg className="buddy-costume buddy-costume--pixel" viewBox="0 0 15 20" shapeRendering="crispEdges">
            <path
              className="buddy-pixel-edge"
              d="M0 0h2v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H8v1h1v1h1v2H9v1H7v-1H6v-2H5v-1H4v1H3v1H2v1H0z"
            />
            <path
              className="buddy-pixel-fill"
              d="M1 2h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H7v1h1v2H7v-2H6v-1H5v-1H3v1H2v1H1z"
            />
          </svg>
          <div className="buddy-eyes">
            <span className="buddy-eye buddy-eye--l" />
            <span className="buddy-eye buddy-eye--r" />
          </div>
          <span className="buddy-prompt">&gt;</span>
          <span className="buddy-caret" />
          <span className="buddy-zzz">z</span>
          <span className="buddy-psst">psst…</span>
        </div>
      </div>
      <canvas className="buddy-fx" />
    </div>
  );
}
