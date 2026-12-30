// Subtle Web Audio API tactile micro-interaction feedback + gentle ambient Lo-Fi synth (zero external audio files)

let audioCtx: AudioContext | null = null;
let globalSoundEnabled = true;

export function setSoundEnabled(enabled: boolean) {
  globalSoundEnabled = enabled;
}

export function getSoundEnabled(): boolean {
  return globalSoundEnabled;
}

function getContext(ignoreMute = false): AudioContext | null {
  if ((!ignoreMute && !globalSoundEnabled) || typeof window === 'undefined') return null;
  try {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
  const ctx = getContext(force);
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
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.07);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.3);
      break;
    }
  }
}

/**
 * Gentle procedural Web Audio Lo-Fi chord & warm vinyl ambience player for the Vinyl Shelf.
 * Zero external audio downloads; each track index selects a distinct soothing chord progression.
 */
class AmbientVinylPlayer {
  private timer: number | null = null;
  private masterGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private playingTrack: number | null = null;
  private step = 0;

  private readonly progressions: number[][][] = [
    // 0: Midnight Code Session — warm Dm9 -> G13 -> Cmaj9 -> A7alt
    [
      [293.66, 349.23, 440.0, 523.25],
      [246.94, 329.63, 392.0, 493.88],
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 329.63, 392.0, 440.0],
    ],
    // 1: Aruarian Dance vibe — airy pentatonic Fmaj7 -> Em7 -> Dm7 -> Cmaj7
    [
      [349.23, 440.0, 523.25, 659.25],
      [329.63, 392.0, 493.88, 587.33],
      [293.66, 349.23, 440.0, 523.25],
      [261.63, 329.63, 392.0, 493.88],
    ],
    // 2: Digital Love vibe — dreamy lush synth pads
    [
      [220.0, 277.18, 329.63, 415.3],
      [246.94, 293.66, 369.99, 440.0],
      [293.66, 369.99, 440.0, 554.37],
      [277.18, 329.63, 415.3, 493.88],
    ],
    // 3: Sakamoto piano — minimalist calm intervals
    [
      [261.63, 392.0, 493.88, 587.33],
      [220.0, 329.63, 440.0, 523.25],
      [196.0, 293.66, 392.0, 493.88],
      [174.61, 261.63, 349.23, 440.0],
    ],
  ];

  isPlaying(trackIdx?: number): boolean {
    if (trackIdx === undefined) return this.playingTrack !== null;
    return this.playingTrack === trackIdx;
  }

  start(trackIdx: number) {
    this.stop();
    const ctx = getContext(true);
    if (!ctx) return;

    this.playingTrack = trackIdx;
    this.step = 0;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 0.6);

    // Warm low-pass filter so chords feel like soft Rhodes through vinyl
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1150, ctx.currentTime);
    master.connect(lp);
    lp.connect(ctx.destination);
    this.masterGain = master;

    // Very soft vinyl surface hiss (filtered pink-ish noise)
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (Math.random() > 0.997 ? 0.35 : 0.03);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(1800, ctx.currentTime);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.045, ctx.currentTime);
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(master);
    noise.start();
    this.noiseSource = noise;

    const chords = this.progressions[trackIdx % this.progressions.length];

    const triggerChord = () => {
      if (!this.masterGain || this.playingTrack === null) return;
      const now = ctx.currentTime;
      const chord = chords[this.step % chords.length];
      this.step++;

      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq * (i === 0 ? 0.5 : 1), now);
        const startOffset = i * 0.06;
        env.gain.setValueAtTime(0.0001, now + startOffset);
        env.gain.linearRampToValueAtTime(i === 0 ? 0.16 : 0.09, now + startOffset + 0.12);
        env.gain.exponentialRampToValueAtTime(0.0008, now + startOffset + 2.35);
        osc.connect(env);
        env.connect(master);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + 2.45);
      });
    };

    triggerChord();
    this.timer = window.setInterval(triggerChord, 2400);
  }

  stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.noiseSource) {
      try {
        this.noiseSource.stop();
      } catch {
        // ignore
      }
      this.noiseSource.disconnect();
      this.noiseSource = null;
    }
    if (this.masterGain && audioCtx) {
      const g = this.masterGain;
      try {
        g.gain.cancelScheduledValues(audioCtx.currentTime);
        g.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
        window.setTimeout(() => g.disconnect(), 300);
      } catch {
        g.disconnect();
      }
      this.masterGain = null;
    }
    this.playingTrack = null;
  }
}

export const ambientPlayer = new AmbientVinylPlayer();
