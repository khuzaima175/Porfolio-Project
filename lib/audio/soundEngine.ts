// Procedural Web Audio API micro-acoustic synthesizer (SSR-safe, opt-in muted by default)

let enabled = false;
let audioCtx: AudioContext | null = null;
let lastHoverTime = 0;
const listeners = new Set<(enabled: boolean) => void>();

const PENTATONIC_HZ = [
  261.63, // C4
  293.66, // D4
  329.63, // E4
  392.0,  // G4
  440.0,  // A4
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0,  // A5
];

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function isSoundEnabled(): boolean {
  return enabled;
}

export function subscribeSound(
  listener: (nextEnabled: boolean) => void
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function toggleSound(): boolean {
  enabled = !enabled;
  if (enabled) {
    getAudioContext();
    playClick();
  }
  listeners.forEach((fn) => fn(enabled));
  return enabled;
}

export function playHoverTick(): void {
  if (!enabled || typeof performance === "undefined") return;
  const nowMs = performance.now();
  if (nowMs - lastHoverTime < 45) return;
  lastHoverTime = nowMs;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1320, t);

    gain.gain.setValueAtTime(0.022, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.018);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.022);
  } catch {
    // Ignore locked audio devices
  }
}

export function playClick(): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(260, t);
    osc.frequency.exponentialRampToValueAtTime(95, t + 0.045);

    gain.gain.setValueAtTime(0.05, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.055);
  } catch {
    // Ignore locked audio devices
  }
}

export function playArtifactPulse(): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const t = ctx.currentTime;

    const oscRoot = ctx.createOscillator();
    const oscFifth = ctx.createOscillator();
    const gain = ctx.createGain();

    oscRoot.type = "sine";
    oscRoot.frequency.setValueAtTime(220, t);

    oscFifth.type = "triangle";
    oscFifth.frequency.setValueAtTime(330, t);

    gain.gain.setValueAtTime(0.045, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);

    oscRoot.connect(gain);
    oscFifth.connect(gain);
    gain.connect(ctx.destination);

    oscRoot.start(t);
    oscFifth.start(t);
    oscRoot.stop(t + 0.36);
    oscFifth.stop(t + 0.36);
  } catch {
    // Ignore locked audio devices
  }
}

export function playPianoNote(index: number): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const t = ctx.currentTime;
    const freq = PENTATONIC_HZ[Math.abs(index) % PENTATONIC_HZ.length];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.04, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.44);
  } catch {
    // Ignore locked audio devices
  }
}
