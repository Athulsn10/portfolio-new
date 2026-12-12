/*
 * The disco ball: hangs on a string from the top of the screen above Buddy, swings as Buddy moves,
 * spins, and throws light specks around the page that flare on every kick. Drawn on its own canvas
 * only while disco is on, and timed from the beat's audio clock so the flares land on the kick.
 */
import { BEAT, BEAT_DELAY } from "./discoBeat";

// Same colours and cycle as the disco-flame keyframes in easter.css.
const PALETTE = [
  [255, 59, 4],
  [255, 208, 0],
  [57, 255, 122],
  [0, 200, 255],
  [196, 92, 255],
];
const CYCLE = 2.4;
const RADIUS = 14;
const SPECKS = 22;
const DROP = 0.6; // seconds to drop in, and to rise out at the end

function colourAt(t: number) {
  const x = (((((t + BEAT_DELAY) / CYCLE) * PALETTE.length) % PALETTE.length) + PALETTE.length) % PALETTE.length;
  const i = Math.floor(x);
  const f = x - i;
  const a = PALETTE[i];
  const b = PALETTE[(i + 1) % PALETTE.length];
  return a.map((v, j) => Math.round(v + (b[j] - v) * f));
}

function drawBall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  spin: number,
  tint: number[],
  flash: number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = "#2a2a30";
  ctx.fill();
  ctx.clip();
  // Mirror tiles on a sphere: rows of latitude, columns of longitude that slide as it spins.
  const rows = 8;
  const cols = 16;
  for (let a = 0; a < rows; a++) {
    const lat0 = -Math.PI / 2 + (a * Math.PI) / rows;
    const lat1 = lat0 + Math.PI / rows;
    const latM = (lat0 + lat1) / 2;
    for (let b = 0; b < cols; b++) {
      const lon0 = (b * 2 * Math.PI) / cols + spin;
      const lon1 = lon0 + (2 * Math.PI) / cols;
      const lonM = (lon0 + lon1) / 2;
      if (Math.cos(lonM) <= 0) continue; // tile is on the far side
      const x0 = x + r * Math.cos(latM) * Math.sin(lon0);
      const x1 = x + r * Math.cos(latM) * Math.sin(lon1);
      const y0 = y + r * Math.sin(lat0);
      const y1 = y + r * Math.sin(lat1);
      const facing = Math.cos(lonM) * Math.cos(latM);
      const sparkle = Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5) % 1; // fixed per tile
      const lit = Math.min(1, 0.25 + 0.55 * facing + (sparkle > 0.82 ? 0.5 + flash * 0.5 : 0));
      const base = sparkle > 0.9 ? tint : [205, 210, 220];
      ctx.fillStyle = `rgb(${base.map((v) => Math.round(v * lit)).join(",")})`;
      ctx.fillRect(
        Math.min(x0, x1) + 0.4,
        y0 + 0.4,
        Math.max(0.6, Math.abs(x1 - x0) - 0.8),
        Math.max(0.6, y1 - y0 - 0.8),
      );
    }
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(244,241,236,.5)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y - r * 0.4, r * 0.18, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255,255,255,${0.5 + flash * 0.5})`;
  ctx.fill();
}

function drawSpeck(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.lineTo(x + s * 0.25, y - s * 0.25);
  ctx.lineTo(x + s, y);
  ctx.lineTo(x + s * 0.25, y + s * 0.25);
  ctx.lineTo(x, y + s);
  ctx.lineTo(x - s * 0.25, y + s * 0.25);
  ctx.lineTo(x - s, y);
  ctx.lineTo(x - s * 0.25, y - s * 0.25);
  ctx.fill();
}

/** Hangs the ball for `seconds`; `time` is seconds since the first kick. Returns a function that removes it early. */
export function startDiscoBall(time: () => number, seconds: number): () => void {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  canvas.className = "disco-ball";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  let dpr = 1;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
  };
  resize();
  addEventListener("resize", resize);

  const specks = Array.from({ length: SPECKS }, () => ({
    a: Math.random() * Math.PI * 2,
    r: 0.25 + Math.random() * 0.75,
    s: 0.5 + Math.random(),
  }));
  const ring = document.querySelector<HTMLElement>(".buddy-ring");
  const html = document.documentElement;
  const started = performance.now();
  let anchorX = innerWidth / 2;
  let ballX = anchorX;
  let ballVX = 0;
  let raf = 0;

  const stop = () => {
    cancelAnimationFrame(raf);
    removeEventListener("resize", resize);
    canvas.remove();
  };

  const frame = (now: number) => {
    const age = (now - started) / 1000;
    if (age > seconds + DROP) return stop();
    const t = time();
    const pump = t < 0 ? 0 : Math.exp(-((t / BEAT) % 1) * 7);
    const tint = colourAt(t);

    // Hang above Buddy when it's on screen, otherwise from the middle of the page.
    let targetX = innerWidth / 2;
    let length = 120;
    if (ring && html.classList.contains("has-buddy")) {
      const r = ring.getBoundingClientRect();
      targetX = r.left + r.width / 2;
      length = Math.max(50, Math.min(240, r.top + r.height / 2 - 70));
    }
    anchorX += (targetX - anchorX) * 0.25;
    // The ball trails its anchor on a damped spring, so it swings when Buddy moves.
    ballVX = (ballVX + (anchorX - ballX) * 0.06) * 0.86;
    ballX += ballVX;
    const drop =
      age < DROP ? 1 - Math.pow(1 - age / DROP, 3) : age > seconds ? Math.max(0, 1 - (age - seconds) / DROP) ** 2 : 1;
    const ballY = length * drop - RADIUS * (1 - drop) * 2;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!still) {
      ctx.fillStyle = `rgba(${tint.join(",")},${(0.2 + 0.55 * pump) * drop})`;
      for (const s of specks) {
        const a = s.a + t * 0.6 * s.s;
        drawSpeck(
          ctx,
          ballX + Math.cos(a) * innerWidth * 0.45 * s.r,
          innerHeight * 0.5 + Math.sin(a) * innerHeight * 0.4 * s.r,
          2 + 3 * pump,
        );
      }
    }

    ctx.strokeStyle = "rgba(244,241,236,.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(anchorX, 0);
    ctx.lineTo(ballX, ballY - RADIUS);
    ctx.stroke();
    drawBall(ctx, ballX, ballY, RADIUS, still ? 0 : t * 1.1, tint, still ? 0 : pump);

    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return stop;
}
