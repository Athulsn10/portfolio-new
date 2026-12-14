/*
 * Scroll physics for Buddy (see BuddyCursor.tsx).
 * Scrolling down: Buddy falls (tumbles, wind streaks rush up past it).
 * Scrolling up: Buddy climbs (step-bob and twist, dust drifts down).
 * Scrolling very fast heats it up and throws embers; stopping while hot makes it smoke.
 * Easter egg: holding the mouse still on empty space charges a ring; when it fills, Buddy
 * shatters into pixels that fall away, then fly back and snap together (see BuddyCursor).
 * Everything is drawn in CSS px on one viewport canvas, and only while something is moving.
 */

const FULL_SPEED = 40; // scroll px per frame that counts as full speed
const HOT = 0.7; // share of full speed above which Buddy heats up
const SQUASH = 0.06;
const EMBERS = 0.6;
const SMOKE = 0.5;
const BONE = "244,241,236";
const MAX_EMBERS = 80;
const MAX_SMOKE = 420;
const SHATTER_S = 1.6; // seconds from burst to reassembled
const SHARD = 3.4; // pixel size, CSS px

type Ember = { x: number; y: number; vx: number; vy: number; life: number; max: number; sz: number; fl: number };
type Puff = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  temp: number;
  r0: number;
  a0: number;
  rot: number;
  k: number;
};

// A pixel of Buddy: (ox, oy) is where it belongs relative to Buddy's centre.
type Shard = { ox: number; oy: number; x: number; y: number; vx: number; vy: number; edge: boolean };

export type Pose = {
  rot: number;
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  eyeY: number;
  eyeK: number;
  heat: number;
};

// Stream function for the smoke's air; its curl is a swirling, divergence-free flow.
function psi(x: number, y: number, t: number) {
  return (
    Math.sin(x * 0.042 + t * 0.5) * Math.cos(y * 0.034 - t * 0.38) +
    0.6 * Math.sin(x * 0.086 - y * 0.062 + t * 0.75) +
    0.35 * Math.cos(x * 0.154 + y * 0.138 - t * 1.1)
  );
}

function makePuff() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(220,216,210,1)");
  r.addColorStop(0.4, "rgba(210,206,200,.55)");
  r.addColorStop(0.75, "rgba(200,196,190,.15)");
  r.addColorStop(1, "rgba(200,196,190,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return c;
}

export function createScrollFx(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const puff = makePuff();
  const wind = Array.from({ length: 42 }, () => ({
    x: Math.random() * 2 - 1,
    y: Math.random() * 2 - 1,
    z: 0.4 + Math.random() * 0.6,
  }));
  const embers: Ember[] = [];
  const smoke: Puff[] = [];
  const shards: Shard[] = [];
  let shardStart = 0;
  let v = 0,
    ph = 0,
    heat = 0,
    land = 0,
    peak = 0,
    fellLast = true;
  let emAcc = 0,
    smAcc = 0,
    dpr = 1,
    dirty = false;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
  };
  resize();

  const clear = () => {
    if (!dirty) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    dirty = false;
  };

  /** Breaks Buddy (centred at bx, by) into pixels; they fly back to wherever Buddy is by the end. */
  const shatter = (bx: number, by: number, now: number) => {
    shards.length = 0;
    shardStart = now; // timed on the page clock, so a dropped frame can't delay Buddy's return
    for (let ox = -15; ox < 15; ox += 4) {
      for (let oy = -15; oy < 15; oy += 4) {
        const d2 = ox * ox + oy * oy;
        if (d2 > 17 * 17) continue;
        shards.push({
          ox,
          oy,
          x: bx + ox,
          y: by + oy,
          vx: ox * 0.12 + (Math.random() - 0.5) * 2,
          vy: -2 - Math.random() * 2,
          edge: d2 > 13 * 13,
        });
      }
    }
  };

  /**
   * rawV: scroll px per frame (down is positive). charge: 0..1 of the hold-to-shatter ring, drawn at chargeAlpha.
   * Returns Buddy's pose and whether to keep animating.
   */
  function step(
    now: number,
    dt: number,
    bx: number,
    by: number,
    rawV: number,
    charge = 0,
    chargeColour = "#ff3b04",
    chargeAlpha = 1,
  ): { pose: Pose; busy: boolean } {
    v += (rawV - v) * Math.min(1, 0.25 * dt);
    if (Math.abs(v) < 0.05) v = 0;
    const s = Math.min(1, Math.abs(v) / FULL_SPEED);
    const fall = v >= 0;
    const on = s > 0.04;
    const hot = s > HOT;
    heat = hot ? Math.min(1, heat + dt * 0.012) : Math.max(0, heat - dt * (s < 0.08 ? 0.0016 : 0.01));
    ph += dt * (0.08 + s * 0.3);

    // A hard fall that stops lands with a small squash.
    if (peak > 0.45 && s < 0.08 && fellLast) {
      land = 1;
      peak = 0;
    }
    peak = s > 0.08 ? Math.max(peak * 0.99, s) : peak * 0.9;
    if (s > 0.08) fellLast = fall;

    const pose: Pose = { rot: 0, tx: 0, ty: 0, sx: 1, sy: 1, eyeY: 0, eyeK: 1, heat };
    const stepWave = Math.sin(ph * 2);
    if (on && fall) {
      pose.rot = Math.sin(ph * 0.8) * (8 + s * 22);
      pose.tx = Math.cos(ph * 1.6) * s * 4;
      pose.eyeY = -1.5 * s;
      pose.eyeK = 1 + s * 0.33;
      pose.sy = 1 + SQUASH * s * 0.5;
      pose.sx = 1 - SQUASH * s * 0.5;
    } else if (on) {
      pose.rot = stepWave * (4 + s * 8);
      pose.ty = -Math.abs(stepWave) * (2 + s * 4);
      pose.eyeY = -2.5;
      pose.eyeK = (3 + (1 - s) * 2) / 6;
    }
    if (land > 0) {
      land = Math.max(0, land - dt * 0.035);
      const q = Math.sin(land * Math.PI * 3) * land;
      pose.sx = 1 + q * SQUASH;
      pose.sy = 1 - q * SQUASH;
      pose.ty = q * 3;
    }
    if (!on && heat > 0.05) pose.eyeK = Math.max(0.35, 1 - heat * 0.5);

    clear();
    const busy = on || heat > 0 || land > 0 || embers.length > 0 || smoke.length > 0 || shards.length > 0 || charge > 0;
    if (!busy) return { pose, busy };

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dirty = true;
    const cx = bx + pose.tx;
    const cy = by + pose.ty;
    const t = now / 1000;

    // Wind column: streaks in a narrow band around Buddy.
    const windA = Math.min(1, s / 0.15);
    if (windA > 0) {
      ctx.lineCap = "round";
      for (const p of wind) {
        p.y += (fall ? -1 : 1) * (0.006 + s * (fall ? 0.06 : 0.015)) * p.z * dt;
        if (p.y < -1) p.y = 1;
        if (p.y > 1) p.y = -1;
        if (Math.abs(p.x) < 0.3 && Math.abs(p.y) < 0.2) continue;
        const px = cx + p.x * 29;
        const py = cy + p.y * 60;
        const len = fall ? 2 + s * 22 * p.z : 1.5 + s * 3;
        const a = (0.08 + s * 0.5) * (1 - Math.abs(p.y)) * p.z * (1 - heat * 0.3) * windA;
        ctx.strokeStyle = `rgba(${BONE},${a.toFixed(3)})`;
        ctx.lineWidth = p.z + 0.25;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, py + (fall ? len : -len));
        ctx.stroke();
      }
    }

    // Smoke: buoyant puffs from the whole body, carried by swirling air, spreading and thinning.
    // Keeps puffing while warm, even mid-scroll, so moving leaves a trail; embers take over when hot.
    if (!hot && heat > 0.03) {
      const k = Math.min(1, heat * 1.6);
      smAcc += dt * (0.6 + k * 2.2) * (0.4 + SMOKE);
      while (smAcc > 1 && smoke.length < MAX_SMOKE) {
        smAcc--;
        const a = Math.random() * Math.PI * 2;
        const rr = Math.random() < 0.6 ? 15 + Math.random() * 2 : Math.sqrt(Math.random()) * 14;
        const nx = Math.cos(a);
        const ny = Math.sin(a);
        smoke.push({
          x: cx + nx * rr,
          y: cy + ny * rr,
          vx: nx * 0.15 + (Math.random() - 0.5) * 0.1,
          vy: ny * 0.1 - 0.125,
          age: 0,
          life: 200 + Math.random() * 160,
          temp: 0.6 + Math.random() * 0.3,
          r0: 1.5 + Math.random() * 1.5,
          a0: 0.07 + Math.random() * 0.045,
          rot: Math.random() * Math.PI * 2,
          k,
        });
      }
      smAcc = Math.min(smAcc, 1);
    }
    for (let i = smoke.length - 1; i >= 0; i--) {
      const m = smoke[i];
      m.age += dt;
      if (m.age >= m.life) {
        smoke.splice(i, 1);
        continue;
      }
      m.temp *= Math.pow(0.99, dt);
      const turb = 0.2 + Math.min(1.4, Math.max(0, by - m.y) / 90);
      const e = 1;
      const cu = (psi(m.x, m.y + e, t) - psi(m.x, m.y - e, t)) / (2 * e);
      const cv = -(psi(m.x + e, m.y, t) - psi(m.x - e, m.y, t)) / (2 * e);
      const drag = 0.035;
      m.vx += (cu * turb * 0.26 - m.vx) * drag * dt;
      m.vy += (cv * turb * 0.14 - 0.09 * m.temp - 0.03 - m.vy) * drag * dt - 0.02 * m.temp * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const r = m.r0 + Math.sqrt(m.age) * 1.15;
      const u = m.age / m.life;
      const dens = m.a0 * Math.pow(m.r0 / r, 0.85) * 3.2;
      const alpha = dens * Math.min(1, m.age / 18) * Math.pow(1 - u, 1.6) * (0.55 + SMOKE * 0.55) * (0.55 + m.k * 0.45);
      ctx.globalAlpha = Math.max(0, Math.min(0.28, alpha));
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.rot + m.age * 0.002);
      ctx.drawImage(puff, -r * 1.15, -r, r * 2.3, r * 2);
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    // Embers: sparks off the leading edge while scrolling hot.
    if (hot) {
      emAcc += dt * (0.14 + heat * 0.55) * EMBERS;
      while (emAcc > 1 && embers.length < MAX_EMBERS) {
        emAcc--;
        const a = (fall ? Math.PI / 2 : -Math.PI / 2) + (Math.random() - 0.5) * 2.2;
        embers.push({
          x: cx + Math.cos(a) * 16,
          y: cy + Math.sin(a) * 16,
          vx: (Math.random() - 0.5) * 0.8,
          vy: (fall ? -1 : 1) * (1.25 + Math.random() * 2 * s),
          life: 0,
          max: 0.4 + Math.random() * 0.45,
          sz: 0.4 + Math.random() * 0.7,
          fl: Math.random() * 6,
        });
      }
      emAcc = Math.min(emAcc, 1);
    }
    if (embers.length) {
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.life += (dt * 0.016) / e.max;
        if (e.life >= 1) {
          embers.splice(i, 1);
          continue;
        }
        e.vx += (Math.random() - 0.5) * 0.12 * dt;
        e.vy *= Math.pow(0.985, dt);
        const ox = e.x;
        const oy = e.y;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        const g = (225 * (1 - e.life * 0.7)) | 0;
        const a = (1 - e.life) * (0.7 + 0.3 * Math.sin(now / 45 + e.fl)) * 0.85;
        ctx.strokeStyle = `rgba(255,${g},70,${(a * 0.42).toFixed(3)})`;
        ctx.lineWidth = e.sz * 1.3;
        ctx.beginPath();
        ctx.moveTo(ox - e.vx * 1.5, oy - e.vy * 1.5);
        ctx.lineTo(e.x, e.y);
        ctx.stroke();
        const rg = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.sz * 2.8);
        rg.addColorStop(0, `rgba(255,${g},110,${a.toFixed(3)})`);
        rg.addColorStop(1, "rgba(255,80,0,0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.sz * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    }

    // Hold-to-shatter: the charge ring, then the pixels.
    if (charge > 0) {
      ctx.globalAlpha = chargeAlpha;
      ctx.strokeStyle = chargeColour;
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx, cy, 25, -Math.PI / 2, -Math.PI / 2 + charge * Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (shards.length) {
      const u = (now - shardStart) / 1000 / SHATTER_S;
      if (u >= 1) shards.length = 0;
      for (const p of shards) {
        if (u < 0.62) {
          // Burst and fall.
          p.vx *= Math.pow(0.99, dt);
          p.vy = p.vy * Math.pow(0.99, dt) + 0.18 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        } else {
          // Fly home to Buddy's current spot, faster as the end nears.
          const k = Math.min(1, 0.12 * dt + ((u - 0.62) / 0.38) * 0.3);
          p.x += (cx + p.ox - p.x) * k;
          p.y += (cy + p.oy - p.y) * k;
        }
        ctx.fillStyle = p.edge ? `rgba(${BONE},.72)` : "#2a2a30";
        ctx.fillRect(p.x - SHARD / 2, p.y - SHARD / 2, SHARD, SHARD);
      }
    }

    return { pose, busy };
  }

  /**
   * The page scrolled by dy px. Smoke and embers belong to the air above the page, not to the
   * screen, so they move with it and a scroll leaves a trail, just like moving the mouse does.
   */
  const scrollBy = (dy: number) => {
    for (const m of smoke) m.y -= dy;
    for (const e of embers) e.y -= dy;
  };

  return { step, resize, clear, shatter, scrollBy, isShattering: () => shards.length > 0 };
}
