// Subtle Web Audio API tactile micro-interaction feedback (zero external audio files needed)

let audioCtx: AudioContext | null = null;
let globalSoundEnabled = true;

export function setSoundEnabled(enabled: boolean) {
  globalSoundEnabled = enabled;
}

export function getSoundEnabled(): boolean {
  return globalSoundEnabled;
}

function getContext(): AudioContext | null {
  if (!globalSoundEnabled || typeof window === 'undefined') return null;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    // Keep audio strictly opt-in if desired, still allow explicit trigger
  }
  try {
    const AudioContextCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextCtor();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export type SoundKind = 'tick' | 'click' | 'pop' | 'switch' | 'chime';

export function playSound(kind: SoundKind = 'click', force = false) {
  if (!force && !globalSoundEnabled) return;
  const ctx = (() => {
    if (force && typeof window !== 'undefined') {
      const prev = globalSoundEnabled;
      globalSoundEnabled = true;
      const c = getContext();
      globalSoundEnabled = prev;
      return c;
    }
    return getContext();
  })();

  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  switch (kind) {
    case 'tick': {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1150, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.025);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.028);
      osc.start(now);
      osc.stop(now + 0.03);
      break;
    }
    case 'click': {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.045);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.052);
      break;
    }
    case 'pop': {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.06);
      gain.gain.setValueAtTime(0.065, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.start(now);
      osc.stop(now + 0.08);
      break;
    }
    case 'switch': {
      osc.type = 'square';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.setValueAtTime(680, now + 0.022);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.start(now);
      osc.stop(now + 0.07);
      break;
    }
    case 'chime': {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.setValueAtTime(880, now + 0.07); // A5
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.3);
      break;
    }
  }
}
