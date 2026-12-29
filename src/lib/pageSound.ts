let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Synthesizes a subtle, realistic thick cotton paper rustle sound when turning a page.
 */
export function playPageFlipSound(enabled: boolean, direction: 'forward' | 'backward' = 'forward'): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.54;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Filtered pink-ish noise burst with gentle paper slide envelope
    let b0 = 0;
    let b1 = 0;
    for (let i = 0; i < sampleCount; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.96 * b0 + white * 0.08;
      b1 = 0.85 * b1 + white * 0.14;
      const t = i / sampleCount;
      const env = Math.sin(Math.PI * Math.pow(t, 0.78)) * Math.exp(-t * 1.45);
      data[i] = (b0 + b1) * env * 0.48;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(direction === 'forward' ? 760 : 660, now);
    filter.frequency.exponentialRampToValueAtTime(direction === 'forward' ? 1850 : 1450, now + 0.34);
    filter.Q.value = 0.85;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + duration);
  } catch {
    // Ignore audio errors on restricted environments
  }
}
