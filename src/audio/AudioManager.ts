/**
 * おと。すべて Web Audio API で つくっています (MP3 は つかいません)。
 *
 * iPhone は「ユーザーが さわるまで おとが ならない」ので、
 * タイトルがめんで さいしょに タップしたときに unlock() を よびます。
 */

import { TRACKS, type Channel, type Track, type WaveName } from './tracks';

const SETTINGS_KEY = 'harumon.audio';

interface AudioSettings {
  bgm: number; // 0..10
  se: number; // 0..10
  muted: boolean;
}

const NOTE_OFFSET: Record<string, number> = {
  C: 0,
  'C#': 1,
  D: 2,
  'D#': 3,
  E: 4,
  F: 5,
  'F#': 6,
  G: 7,
  'G#': 8,
  A: 9,
  'A#': 10,
  B: 11,
};

export function noteToFreq(name: string): number | null {
  if (!name || name === '-') return null;
  const m = name.match(/^([A-G]#?)(-?\d+)$/);
  if (!m) return null;
  const semi = NOTE_OFFSET[m[1]] + (parseInt(m[2], 10) + 1) * 12;
  return 440 * Math.pow(2, (semi - 69) / 12);
}

export interface NoteEvent {
  /** 16ぶおんぷ たんい の かいしいち */
  at: number;
  /** 16ぶおんぷ たんい の ながさ */
  len: number;
  freq: number | null;
}

/** "C4:4 -:2" を イベントの はいれつ に かえる */
export function parsePattern(pattern: string): { events: NoteEvent[]; length: number } {
  const events: NoteEvent[] = [];
  let cursor = 0;
  for (const token of pattern.trim().split(/\s+/)) {
    if (!token) continue;
    const [name, lenRaw] = token.split(':');
    const len = Math.max(1, parseInt(lenRaw ?? '4', 10) || 4);
    const freq = noteToFreq(name);
    events.push({ at: cursor, len, freq });
    cursor += len;
  }
  return { events, length: cursor };
}

export function trackLoopLength(track: Track): number {
  let max = 0;
  for (const ch of track.channels) {
    max = Math.max(max, parsePattern(ch.pattern).length);
  }
  return max;
}

function loadSettings(): AudioSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<AudioSettings>;
      return {
        bgm: typeof p.bgm === 'number' ? p.bgm : 6,
        se: typeof p.se === 'number' ? p.se : 7,
        muted: !!p.muted,
      };
    }
  } catch {
    /* ignore */
  }
  return { bgm: 6, se: 7, muted: false };
}

class AudioManager {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private seGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private waves = new Map<WaveName, PeriodicWave>();

  private timer: number | null = null;
  private currentTrack: Track | null = null;
  private currentName: string | null = null;
  private pausedName: string | null = null;
  private nextLoopTime = 0;
  private liveSources: { src: AudioScheduledSourceNode; endsAt: number }[] = [];

  settings: AudioSettings = loadSettings();

  get unlocked(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  get playingName(): string | null {
    return this.currentName;
  }

  /** さいしょの タップで よぶ */
  async unlock(): Promise<void> {
    if (!this.ctx) {
      const Ctor: typeof AudioContext =
        window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.connect(this.master);
      this.seGain = this.ctx.createGain();
      this.seGain.connect(this.master);
      this.buildNoise();
      this.applyVolumes();
    }
    if (this.ctx.state !== 'running') {
      try {
        await this.ctx.resume();
      } catch {
        /* ignore */
      }
    }
    // iOS むけ: むおんを 1かい ならして かくじつに ひらく
    const b = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
    const s = this.ctx.createBufferSource();
    s.buffer = b;
    s.connect(this.ctx.destination);
    s.start(0);
  }

  private buildNoise(): void {
    if (!this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * 0.5);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    let seed = 12345;
    for (let i = 0; i < len; i++) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      d[i] = (seed / 0x3fffffff) - 1;
    }
    this.noiseBuffer = buf;
  }

  private pulseWave(duty: number, key: WaveName): PeriodicWave | null {
    if (!this.ctx) return null;
    const cached = this.waves.get(key);
    if (cached) return cached;
    const n = 28;
    const real = new Float32Array(n);
    const imag = new Float32Array(n);
    for (let i = 1; i < n; i++) {
      imag[i] = (2 / (i * Math.PI)) * Math.sin(Math.PI * i * duty);
    }
    const w = this.ctx.createPeriodicWave(real, imag, { disableNormalization: false });
    this.waves.set(key, w);
    return w;
  }

  private applyVolumes(): void {
    if (!this.ctx || !this.master || !this.bgmGain || !this.seGain) return;
    const m = this.settings.muted ? 0 : 1;
    this.master.gain.value = m;
    this.bgmGain.gain.value = this.settings.bgm / 10;
    this.seGain.gain.value = this.settings.se / 10;
  }

  setBgmVolume(v: number): void {
    this.settings.bgm = Math.min(10, Math.max(0, v));
    this.saveSettings();
  }

  setSeVolume(v: number): void {
    this.settings.se = Math.min(10, Math.max(0, v));
    this.saveSettings();
  }

  setMuted(m: boolean): void {
    this.settings.muted = m;
    this.saveSettings();
  }

  toggleMuted(): void {
    this.setMuted(!this.settings.muted);
  }

  private saveSettings(): void {
    this.applyVolumes();
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    } catch {
      /* ignore */
    }
  }

  // ------------------------------------------------------------------ BGM

  playBgm(name: string): void {
    if (this.currentName === name) return;
    const track = TRACKS[name];
    if (!track) {
      console.warn('しらない BGM:', name);
      return;
    }
    this.stopBgm();
    this.currentTrack = track;
    this.currentName = name;
    if (!this.ctx) return; // まだ アンロックまえ。unlock ごに よびなおされます
    this.nextLoopTime = this.ctx.currentTime + 0.08;
    this.scheduleLoop();
    this.timer = window.setInterval(() => this.tick(), 120);
  }

  /** unlock のあと、よやくされていた BGM を ならしなおす */
  resumeBgm(): void {
    const name = this.currentName;
    if (!name) return;
    this.currentName = null;
    this.playBgm(name);
  }

  /**
   * アプリが うらに まわった とき。
   * iPhone は うらに いくと おとが とまるので、いったん きれいに とめます。
   */
  pauseForBackground(): void {
    if (this.currentName) this.pausedName = this.currentName;
    this.stopBgm();
    try {
      void this.ctx?.suspend();
    } catch {
      /* ignore */
    }
  }

  /** アプリが おもてに もどった とき */
  resumeFromBackground(): void {
    if (!this.ctx) return;
    const restart = () => {
      const name = this.pausedName;
      this.pausedName = null;
      if (name) this.playBgm(name);
    };
    if (this.ctx.state !== 'running') {
      this.ctx.resume().then(restart, restart);
    } else {
      restart();
    }
  }

  stopBgm(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    for (const s of this.liveSources) {
      try {
        s.src.stop();
      } catch {
        /* ignore */
      }
    }
    this.liveSources = [];
    this.currentTrack = null;
    this.currentName = null;
  }

  private tick(): void {
    if (!this.ctx || !this.currentTrack) return;
    const now = this.ctx.currentTime;

    // タブを はなれて もどってきた ときなど、よやくが おおきく おくれていたら
    // いまから やりなおす (ここを しないと なんびゃくかいぶんも いっきに ならしてしまう)
    if (this.nextLoopTime < now) this.nextLoopTime = now + 0.05;

    let guard = 0;
    while (this.nextLoopTime - now < 0.6 && guard++ < 4) {
      this.scheduleLoop();
    }

    // おわった おとを かたづける
    this.liveSources = this.liveSources.filter((s) => s.endsAt > now);
  }

  private scheduleLoop(): void {
    const track = this.currentTrack;
    if (!this.ctx || !track || !this.bgmGain) return;
    const sixteenth = 60 / track.bpm / 4;
    const loopLen = trackLoopLength(track) * sixteenth;
    const start = this.nextLoopTime;

    for (const ch of track.channels) {
      const { events } = parsePattern(ch.pattern);
      for (const ev of events) {
        if (ev.freq === null && ch.wave !== 'noise') continue;
        this.scheduleNote(ch, start + ev.at * sixteenth, ev.len * sixteenth, ev.freq);
      }
    }
    this.nextLoopTime = start + loopLen;
  }

  private scheduleNote(ch: Channel, when: number, dur: number, freq: number | null): void {
    if (!this.ctx || !this.bgmGain) return;
    if (freq === null) return;
    const gain = this.ctx.createGain();
    gain.connect(this.bgmGain);

    const len = Math.max(0.04, dur * 0.92);
    const peak = ch.volume;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(peak, when + 0.008);
    gain.gain.setValueAtTime(peak, when + len * 0.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + len);

    let src: AudioScheduledSourceNode;
    if (ch.wave === 'noise' && this.noiseBuffer) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      n.loop = true;
      n.playbackRate.value = Math.max(0.2, freq / 440);
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1200;
      n.connect(hp);
      hp.connect(gain);
      src = n;
    } else {
      const osc = this.ctx.createOscillator();
      if (ch.wave === 'triangle') {
        osc.type = 'triangle';
      } else {
        const duty = ch.wave === 'pulse12' ? 0.125 : ch.wave === 'pulse25' ? 0.25 : 0.5;
        const w = this.pulseWave(duty, ch.wave);
        if (w) osc.setPeriodicWave(w);
        else osc.type = 'square';
      }
      osc.frequency.value = freq;
      osc.connect(gain);
      src = osc;
    }

    src.start(when);
    src.stop(when + len + 0.02);
    this.liveSources.push({ src, endsAt: when + len + 0.05 });
  }

  // ------------------------------------------------------------------- SE

  private blip(
    freqs: number[],
    stepMs: number,
    type: OscillatorType | 'pulse',
    volume = 0.25,
    sustain = 1,
  ): void {
    if (!this.ctx || !this.seGain) return;
    const t0 = this.ctx.currentTime;
    freqs.forEach((f, i) => {
      const when = t0 + (i * stepMs) / 1000;
      const dur = ((stepMs * sustain) / 1000) * 0.95;
      const osc = this.ctx!.createOscillator();
      if (type === 'pulse') {
        const w = this.pulseWave(0.25, 'pulse25');
        if (w) osc.setPeriodicWave(w);
        else osc.type = 'square';
      } else {
        osc.type = type;
      }
      osc.frequency.setValueAtTime(f, when);
      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(volume, when + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      osc.connect(g);
      g.connect(this.seGain!);
      osc.start(when);
      osc.stop(when + dur + 0.02);
    });
  }

  private noise(durMs: number, volume = 0.2, hz = 800, sweepTo?: number): void {
    if (!this.ctx || !this.seGain || !this.noiseBuffer) return;
    const t0 = this.ctx.currentTime;
    const dur = durMs / 1000;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(hz, t0);
    if (sweepTo) filt.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(volume, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(this.seGain);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  playSe(name: string): void {
    if (!this.ctx) return;
    switch (name) {
      case 'cursor':
        this.blip([880], 45, 'pulse', 0.18);
        break;
      case 'confirm':
        this.blip([740, 1180], 55, 'pulse', 0.22);
        break;
      case 'cancel':
        this.blip([520, 330], 55, 'pulse', 0.2);
        break;
      case 'step':
        this.noise(45, 0.06, 500, 260);
        break;
      case 'bump':
        this.blip([140], 60, 'square', 0.12);
        break;
      case 'door':
        this.blip([392, 523], 70, 'square', 0.18);
        break;
      case 'encounter':
        this.blip([220, 330, 220, 440, 330, 660], 60, 'pulse', 0.24);
        break;
      case 'attack':
        this.noise(120, 0.22, 1800, 300);
        break;
      case 'damage':
        this.blip([180, 120], 90, 'square', 0.22);
        this.noise(150, 0.12, 700, 200);
        break;
      case 'heal':
        this.blip([523, 659, 784, 1047], 70, 'triangle', 0.2);
        break;
      case 'levelup':
        this.blip([523, 659, 784, 1047, 1319], 80, 'pulse', 0.22);
        break;
      case 'ball_throw':
        this.noise(180, 0.16, 2200, 500);
        break;
      case 'ball_shake':
        this.blip([660, 880], 50, 'pulse', 0.18);
        break;
      case 'catch':
        this.blip([523, 784, 1047, 1319, 1568], 90, 'pulse', 0.24);
        break;
      case 'evolve':
        this.blip([392, 523, 659, 784, 1047, 1319], 100, 'triangle', 0.22);
        break;
      case 'item':
        this.blip([784, 988, 1319], 70, 'pulse', 0.22);
        break;
      case 'save':
        this.blip([659, 880, 1047], 90, 'triangle', 0.22);
        break;
      case 'error':
        this.blip([200, 160], 100, 'square', 0.2);
        break;
      default:
        this.blip([660], 50, 'pulse', 0.18);
    }
  }
}

export const Audio = new AudioManager();
