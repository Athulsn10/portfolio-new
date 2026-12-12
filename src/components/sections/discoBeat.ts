/*
 * The disco easter egg's music: a 120 bpm four-on-the-floor loop synthesized with Web Audio,
 * so there is no audio file to ship. Kick on every beat, hi-hat on the off-beats, clap on 2 and 4,
 * and a disco octave bass over A–F–C–G. Must start from a click (browsers block audio otherwise).
 * Returns stop() to end it early, and time(): seconds since the first kick on the audio clock,
 * so visuals can land exactly on the beat (it falls back to the page clock without Web Audio).
 */

export const BEAT = 0.5; // seconds, 120 bpm
export const BEAT_DELAY = 0.05; // the first kick lands this long after start
const BASS_ROOTS = [55, 43.65, 65.41, 49]; // A1 F1 C2 G1, one per bar
const VOLUME = 0.28;

export type DiscoBeat = { stop: () => void; time: () => number };

export function playDiscoBeat(seconds: number): DiscoBeat {
  const Ctx =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) {
    const start = performance.now() / 1000 + BEAT_DELAY;
    return { stop: () => {}, time: () => performance.now() / 1000 - start };
  }
  const ctx = new Ctx();

  const master = ctx.createGain();
  master.connect(ctx.destination);
  const t0 = ctx.currentTime + BEAT_DELAY;
  const pageStart = performance.now() / 1000 + BEAT_DELAY;
  const end = t0 + seconds;
  master.gain.setValueAtTime(VOLUME, t0);
  master.gain.setValueAtTime(VOLUME, end - 1);
  master.gain.linearRampToValueAtTime(0.0001, end); // fade out over the last second

  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  const envelope = (t: number, peak: number, decay: number) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(peak, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    g.connect(master);
    return g;
  };

  const kick = (t: number) => {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    osc.connect(envelope(t, 1, 0.3));
    osc.start(t);
    osc.stop(t + 0.3);
  };

  const noiseHit = (t: number, type: BiquadFilterType, freq: number, peak: number, decay: number) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    src.connect(filter).connect(envelope(t, peak, decay));
    src.start(t);
    src.stop(t + decay);
  };

  const bass = (t: number, freq: number) => {
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = freq;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 700;
    filter.Q.value = 6;
    osc.connect(filter).connect(envelope(t, 0.28, 0.2));
    osc.start(t);
    osc.stop(t + 0.2);
  };

  // Schedule every eighth note up front; Web Audio plays them on time.
  for (let i = 0; t0 + (i * BEAT) / 2 < end; i++) {
    const t = t0 + (i * BEAT) / 2;
    if (i % 2 === 0) kick(t);
    else noiseHit(t, "highpass", 7000, 0.35, 0.05);
    if (i % 4 === 2) noiseHit(t, "bandpass", 1500, 0.6, 0.16);
    const root = BASS_ROOTS[Math.floor(i / 8) % BASS_ROOTS.length];
    bass(t, i % 2 ? root * 2 : root); // octave bounce: low, high, low, high
  }

  const closeTimer = window.setTimeout(() => ctx.close(), (seconds + 0.3) * 1000);
  return {
    stop: () => {
      clearTimeout(closeTimer);
      if (ctx.state !== "closed") ctx.close();
    },
    // A suspended context (audio blocked) has a frozen clock; keep the visuals moving on page time.
    time: () => (ctx.state === "running" ? ctx.currentTime - t0 : performance.now() / 1000 - pageStart),
  };
}
