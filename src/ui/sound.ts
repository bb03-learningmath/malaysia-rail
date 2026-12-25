/** Music and sound effects, all made in the browser while the game runs. There are no sound files. Nothing important is told by sound alone. */
import type { RegionId } from '../sim/types';
import { barOf, BEATS, beatSec, type Voice } from './score';
import type { Mood } from './faces';

export interface SoundSet { music: boolean; fx: boolean; musicVol: number; fxVol: number }
const KEY = 'restoring-malayan-rail-sound', FIRST: SoundSet = { music: true, fx: true, musicVol: 0.5, fxVol: 0.7 };
export type Fx = 'click' | 'open' | 'spend' | 'earn' | 'good' | 'bad' | 'level' | 'alert' | 'no' | 'depart' | 'pass' | 'chime' | 'build' | 'ready' | 'stamp';
export type TrainKind = 'diesel' | 'electric' | 'freight' | 'tram';

export class Sound {
  set: SoundSet = { ...FIRST };
  private c: BaseAudioContext | null = null; private live: AudioContext | null = null; private music!: GainNode; private fx!: GainNode; private room!: AudioNode;
  private strings = new Map<number, AudioBuffer>(); private noise!: AudioBuffer; private timer = 0; private bar = 0; private next = 0; private region: RegionId = 'peninsula'; private lastAt: Record<string, number> = {};
  constructor() { try { const s = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<SoundSet>; this.set = { ...FIRST, ...s }; } catch { /* the first settings are kept */ } }
  /** Browsers only allow sound after a click or a key. */
  wake() {
    if (this.live) { if (this.live.state === 'suspended' && !document.hidden) void this.live.resume(); return; } const A = window.AudioContext; if (!A) return;
    try { this.live = new A(); } catch { return; } this.wire(this.live); this.play();
  }
  /** Connects everything to a context. Tests use one that does not play aloud. */
  wire(c: BaseAudioContext) {
    this.c = c; const out = c.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 6; const master = c.createGain(); master.gain.value = 0.85; out.connect(master).connect(c.destination);
    this.music = c.createGain(); this.fx = c.createGain(); this.music.connect(out); this.fx.connect(out); this.levels(true);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = this.noise.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823 - 1; }
    // A small hall: noise that dies away.
    const hall = c.createConvolver(), h = c.createBuffer(2, c.sampleRate * 1.6, c.sampleRate); for (const ch of [0, 1]) { const x = h.getChannelData(ch); for (let i = 0; i < x.length; i++) x[i] = d[(i * (ch + 1) + ch * 991) % d.length] * (1 - i / x.length) ** 3.2; } hall.buffer = h; const wet = c.createGain(); wet.gain.value = 0.16; hall.connect(wet).connect(this.music); this.room = hall;
  }
  private levels(now = false) { if (!this.c) return; const t = this.c.currentTime, m = this.set.music ? this.set.musicVol ** 1.5 * 1.3 : 0, f = this.set.fx ? this.set.fxVol ** 1.5 * 2 : 0; for (const [g, v] of [[this.music, m], [this.fx, f]] as [GainNode, number][]) { g.gain.cancelScheduledValues(t); if (now) g.gain.value = v; else g.gain.setTargetAtTime(v, t, 0.12); } }
  change(x: Partial<SoundSet>) { Object.assign(this.set, x); try { localStorage.setItem(KEY, JSON.stringify(this.set)); } catch { /* not kept */ } this.levels(); this.play(); }
  hide(on: boolean) { if (!this.live) return; if (on) void this.live.suspend(); else { void this.live.resume(); this.next = 0; } }
  go(r: RegionId) { if (r === this.region) return; this.region = r; this.bar = 0; }

  // ---- music ----
  private play() {
    clearInterval(this.timer); if (!this.live || !this.set.music) return; this.next = 0;
    this.timer = window.setInterval(() => { const c = this.live!; if (c.state !== 'running') return; if (this.next < c.currentTime) this.next = c.currentTime + 0.15; while (this.next < c.currentTime + 0.9) this.next += this.barAt(this.region, this.bar++, this.next); }, 250);
  }
  /** Plays one bar and returns how long it lasts. */
  barAt(r: RegionId, bar: number, t: number) { const b = beatSec(r); for (const n of barOf(r, bar)) this.note(n.voice, t + n.at * b, n.len * b, n.pitch, n.loud); return b * BEATS; }
  private env(t: number, up: number, peak: number, len: number, to: AudioNode) { const g = this.c!.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + up); g.gain.exponentialRampToValueAtTime(0.0001, t + up + len); g.connect(to); return g; }
  private osc(type: OscillatorType, f: number, t: number, end: number, to: AudioNode) { const o = this.c!.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to); o.start(t); o.stop(end + 0.05); return o; }
  private filter(type: BiquadFilterType, f: number, q: number, to: AudioNode) { const x = this.c!.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; x.connect(to); return x; }
  private hiss(t: number, len: number, to: AudioNode, rate = 1) { const s = this.c!.createBufferSource(); s.buffer = this.noise; s.loop = true; s.playbackRate.value = rate; s.connect(to); s.start(t, (t * 7.13) % 1.5); s.stop(t + len + 0.05); return s; }
  /** A plucked string: a short burst of noise that runs round a loop and gets softer. */
  private string(pitch: number) {
    const had = this.strings.get(pitch); if (had) return had; const c = this.c!, r = c.sampleRate, f = 440 * 2 ** ((pitch - 69) / 12), n = Math.max(2, Math.round(r / f)), len = Math.floor(r * 1.5), b = c.createBuffer(1, len, r), x = b.getChannelData(0), w = this.noise.getChannelData(0);
    for (let i = 0; i < n; i++) x[i] = (w[(i * 3 + pitch * 101) % w.length] + w[(i * 3 + 3 + pitch * 101) % w.length]) / 2; for (let i = n; i < len; i++) x[i] = 0.4975 * (x[i - n] + x[Math.max(0, i - n - 1)]); for (let i = 1; i <= 400; i++) x[len - i] *= i / 400; this.strings.set(pitch, b); return b;
  }
  note(v: Voice, t: number, len: number, pitch: number, loud: number) {
    const c = this.c!, f = 440 * 2 ** ((pitch - 69) / 12), wet = (g: AudioNode) => { g.connect(this.music); g.connect(this.room); };
    if (v === 'uke' || v === 'pluck' || v === 'bass') { const s = c.createBufferSource(), g = c.createGain(), l = c.createBiquadFilter(); s.buffer = this.string(pitch); l.type = 'lowpass'; l.frequency.value = v === 'bass' ? 700 : v === 'uke' ? 3400 : 4200; const hold = v === 'uke' ? 0.16 : Math.min(1.4, len + 0.35); g.gain.setValueAtTime(loud * (v === 'bass' ? 1.5 : 0.95), t); g.gain.setTargetAtTime(0, t + hold, 0.07); s.connect(l).connect(g); wet(g); s.start(t); s.stop(t + Math.min(1.5, hold + 0.5)); return; }
    const bus = c.createGain(); wet(bus);
    if (v === 'flute') { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud * 0.32, t + 0.07); g.gain.setValueAtTime(loud * 0.27, t + Math.max(0.08, len - 0.05)); g.gain.linearRampToValueAtTime(0, t + len + 0.09); g.connect(bus); const end = t + len + 0.1, a = this.osc('sine', f, t, end, g), h = c.createGain(); h.gain.value = 0.16; h.connect(g); this.osc('triangle', f * 2, t, end, h); if (len > 0.5) { const vib = c.createGain(); vib.gain.setValueAtTime(0, t); vib.gain.linearRampToValueAtTime(f * 0.007, t + 0.45); vib.connect(a.frequency); this.osc('sine', 5.2, t, end, vib); } const air = c.createGain(); air.gain.value = 0.05; air.connect(g); this.hiss(t, Math.min(len, 0.25), this.filter('bandpass', f * 2, 2, air)); return; }
    if (v === 'bell') { for (const [m, a, d] of [[1, 0.3, 1.3], [3.93, 0.08, 0.35], [9.2, 0.03, 0.12]]) this.osc('sine', f * m, t, t + d, this.env(t, 0.004, loud * a, d, bus)); return; }
    if (v === 'gong') { const long = len > 2; for (const [m, a, d] of [[1, 0.36, long ? 3.6 : 0.8], [1.51, 0.1, long ? 2.4 : 0.4], [2.02, 0.16, long ? 2 : 0.45], [2.74, 0.06, 0.25]]) this.osc('sine', f * m, t, t + d, this.env(t, long ? 0.03 : 0.004, loud * a, d, bus)); return; }
    if (v === 'pad') { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud * 0.22, t + len * 0.4); g.gain.linearRampToValueAtTime(0, t + len * 1.15); const l = this.filter('lowpass', 900, 0.4, g); g.connect(bus); for (const d of [0.997, 1.003]) this.osc('triangle', f * d, t, t + len * 1.15, l); return; }
    if (v === 'drum') { const g = this.env(t, 0.004, loud * 0.8, 0.28, bus), o = this.osc('sine', f * 1.6, t, t + 0.3, g); o.frequency.exponentialRampToValueAtTime(f * 0.9, t + 0.08); return; }
    this.hiss(t, 0.12, this.filter('bandpass', v === 'brush' ? 3600 : 7200, 0.9, this.env(t, 0.006, loud * 0.5, v === 'brush' ? 0.09 : 0.05, bus)));
  }

  // ---- effects ----
  /** Leaves out a sound that was played a moment ago. */
  private often(k: string, gap: number) { const t = this.c!.currentTime; if (this.lastAt[k] !== undefined && t - this.lastAt[k] < gap) return true; this.lastAt[k] = t; return false; }
  private ready() { return !!this.c && this.set.fx && (this.live ? this.live.state === 'running' : true); }
  private tone(f: number, t: number, len: number, loud: number, type: OscillatorType = 'sine') { this.osc(type, f, t, t + len, this.env(t, 0.005, loud, len, this.fx)); }
  play1(k: Fx, train: TrainKind = 'diesel') {
    if (!this.ready() || this.often(k, k === 'click' ? 0.03 : 0.25)) return; const t = this.c!.currentTime + 0.01, n = (p: number) => 440 * 2 ** ((p - 69) / 12);
    if (k === 'click') { this.tone(1500, t, 0.03, 0.16, 'triangle'); this.hiss(t, 0.02, this.filter('bandpass', 2600, 1.2, this.env(t, 0.002, 0.4, 0.02, this.fx))); }
    if (k === 'open') { this.tone(620, t, 0.07, 0.13, 'triangle'); this.tone(930, t + 0.035, 0.08, 0.11, 'triangle'); }
    if (k === 'no') { this.tone(200, t, 0.14, 0.16, 'triangle'); this.tone(160, t + 0.11, 0.2, 0.16, 'triangle'); }
    if (k === 'stamp') { this.thud(t, 0.5); this.hiss(t, 0.05, this.filter('lowpass', 1800, 0.5, this.env(t, 0.002, 0.3, 0.05, this.fx))); }
    if (k === 'spend') { for (const [i, p] of [88, 83].entries()) this.coin(t + i * 0.075, n(p)); this.hiss(t + 0.16, 0.09, this.filter('highpass', 5000, 0.6, this.env(t + 0.16, 0.01, 0.12, 0.09, this.fx))); }
    if (k === 'earn') for (const [i, p] of [83, 88, 95].entries()) this.coin(t + i * 0.07, n(p));
    if (k === 'good') for (const [i, p] of [67, 71, 74].entries()) this.tone(n(p), t + i * 0.09, 0.5, 0.13);
    if (k === 'bad') for (const [i, p] of [62, 58].entries()) this.tone(n(p), t + i * 0.16, 0.5, 0.16, 'triangle');
    if (k === 'alert') for (const [i, p] of [76, 76].entries()) this.tone(n(p), t + i * 0.16, 0.16, 0.12, 'triangle');
    if (k === 'level') for (const [i, p] of [67, 71, 74, 79, 83, 86].entries()) { this.tone(n(p), t + i * 0.085, 0.7, 0.13); this.tone(n(p) * 2, t + i * 0.085, 0.3, 0.04); }
    if (k === 'chime') for (const [i, p] of [79, 76, 72, 67].entries()) this.osc('sine', n(p), t + i * 0.34, t + i * 0.34 + 1.1, this.env(t + i * 0.34, 0.01, 0.14, 1.1, this.fx));
    if (k === 'ready') { for (const [i, p] of [60, 64, 67, 72, 76].entries()) this.tone(n(p), t + i * 0.1, 0.9, 0.13, 'triangle'); this.horn(t + 0.6, 0.5, 0.14); }
    if (k === 'build') this.site(t); if (k === 'depart') { this.whistle(t); this.horn(t + 0.55, 0.7, 0.2, train); this.train(t + 1.1, 3.4, train, 0.75); } if (k === 'pass') { this.train(t, 4.6, train, 0.7); if (train !== 'tram') this.horn(t + 0.9, 0.5, 0.11, train); }
  }
  private coin(t: number, f: number) { for (const [m, a, d] of [[1, 0.12, 0.32], [2.76, 0.07, 0.2], [5.4, 0.03, 0.09]]) this.osc('sine', f * m, t, t + d, this.env(t, 0.002, a, d, this.fx)); }
  private thud(t: number, loud: number) { const o = this.osc('sine', 130, t, t + 0.18, this.env(t, 0.003, loud, 0.15, this.fx)); o.frequency.exponentialRampToValueAtTime(52, t + 0.12); }
  private whistle(t: number) { const g = this.env(t, 0.02, 0.09, 0.34, this.fx), o = this.osc('sine', 2350, t, t + 0.4, g), v = this.c!.createGain(); v.gain.value = 130; v.connect(o.frequency); this.osc('square', 34, t, t + 0.4, v); }
  private horn(t: number, len: number, loud: number, kind: TrainKind = 'diesel') { const g = this.c!.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + 0.05); g.gain.setValueAtTime(loud, t + len); g.gain.linearRampToValueAtTime(0, t + len + 0.2); const l = this.filter('lowpass', kind === 'electric' ? 2200 : 1300, 0.7, g); g.connect(this.fx); for (const f of kind === 'electric' ? [440, 554] : kind === 'tram' ? [660] : [277, 330, 415]) this.osc('sawtooth', f, t, t + len + 0.2, l); }
  /** A train comes from one side and leaves on the other: motor, wheels on the rail joints, wind. */
  private train(t: number, len: number, kind: TrainKind, loud: number) {
    const c = this.c!, p = c.createStereoPanner(), g = c.createGain(); p.pan.setValueAtTime(-0.85, t); p.pan.linearRampToValueAtTime(0.85, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + len * 0.42); g.gain.exponentialRampToValueAtTime(0.0005, t + len); g.connect(p).connect(this.fx);
    const roll = c.createGain(); roll.gain.value = 0.36; roll.connect(g); this.hiss(t, len, this.filter('lowpass', kind === 'freight' ? 420 : 760, 0.6, roll), 0.7);
    const motor = c.createGain(); motor.gain.value = kind === 'electric' || kind === 'tram' ? 0.035 : 0.13; motor.connect(g); const l = this.filter('lowpass', kind === 'electric' || kind === 'tram' ? 1900 : 260, 1, motor), f0 = kind === 'electric' ? 310 : kind === 'tram' ? 420 : kind === 'freight' ? 44 : 58, o = this.osc('sawtooth', f0 * 0.93, t, t + len, l); o.frequency.linearRampToValueAtTime(f0 * 1.05, t + len * 0.45); o.frequency.linearRampToValueAtTime(f0 * 0.9, t + len);
    const gap = kind === 'freight' ? 0.62 : kind === 'tram' ? 0.5 : 0.46; for (let x = t + 0.1; x < t + len - 0.2; x += gap) for (const [d, a] of [[0, 1], [0.095, 0.75]]) { const e = this.env(x + d, 0.003, 0.5 * a, 0.055, g); this.hiss(x + d, 0.06, this.filter('bandpass', 1150, 2.2, e)); const b = this.env(x + d, 0.003, 0.34 * a, 0.08, g); this.osc('sine', 88, x + d, x + d + 0.09, b); }
  }
  /** A building site: two hammers, a drill, and a reversing lorry. */
  private site(t: number) {
    for (const [d, a] of [[0, 1], [0.34, 0.8], [0.68, 1], [1.02, 0.7]]) for (const [m, v, l] of [[1, 0.13, 0.13], [2.63, 0.09, 0.08], [4.1, 0.04, 0.05]]) this.osc('triangle', 820 * m, t + d, t + d + l, this.env(t + d, 0.002, v * a, l, this.fx));
    const g = this.c!.createGain(); g.gain.value = 0; g.connect(this.fx); for (let i = 0; i < 17; i++) { g.gain.setValueAtTime(0.16, t + 1.35 + i * 0.055); g.gain.setTargetAtTime(0, t + 1.36 + i * 0.055, 0.012); } this.hiss(t + 1.3, 1, this.filter('bandpass', 620, 1.1, g), 0.8);
    for (const d of [2.5, 2.95]) this.osc('sine', 1180, t + d, t + d + 0.2, this.env(t + d, 0.01, 0.05, 0.2, this.fx));
  }
  /** A person mumbles without words: their own pitch, and a tune that follows the mood. `size` is the length of the text. One breath, a round tone and a mouth that moves slowly, so that it does not buzz. */
  say(seed: string, mood: Mood = 'calm', high = false, size = 60) {
    if (!this.ready() || this.often('say', 0.5)) return; const c = this.c!; let s = [...seed].reduce((a, x) => (a * 31 + x.charCodeAt(0)) % 2147483647, 11); const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const base = (high ? 215 : 122) * (0.9 + r() * 0.24), n = Math.max(3, Math.min(8, Math.round(size / 14))), pace = { glad: 0.15, calm: 0.18, unsure: 0.2, worried: 0.19, cross: 0.155 }[mood], tilt = { glad: 0.2, calm: -0.1, unsure: 0.14, worried: -0.16, cross: -0.08 }[mood], mouth = high ? 1.15 : 1;
    // Strong low overtones and hardly any high ones, as in a voice behind a scarf.
    const wave = c.createPeriodicWave(new Float32Array(13), Float32Array.from({ length: 13 }, (_, k) => (k ? k ** -1.45 : 0))), o = c.createOscillator(), out = c.createGain(), soft = this.filter('lowpass', high ? 1900 : 1500, 0.5, out), VOWELS = [[640, 1150], [480, 1550], [360, 1750], [520, 900], [380, 850]];
    const start = c.currentTime + 0.05, body = c.createGain(), low = this.filter('lowpass', base * 2.2, 0.5, soft), lips = [0, 1].map((k) => { const g = c.createGain(); g.gain.value = k ? 2.6 : 2.4; g.connect(soft); return this.filter('bandpass', 500 + k * 700, 2.2 + k, g); });
    o.setPeriodicWave(wave); o.connect(body); const chest = c.createGain(); chest.gain.value = 0.3; body.connect(chest).connect(low); for (const x of lips) body.connect(x); out.gain.value = 0; out.connect(this.fx); let t = start; const loud = mood === 'cross' ? 0.16 : 0.125;
    const sway = c.createOscillator(), depth = c.createGain(); sway.frequency.value = 5.1; depth.gain.value = base * 0.012; sway.connect(depth).connect(o.frequency); o.frequency.setValueAtTime(base, start);
    for (let i = 0; i < n; i++) {
      const len = pace * (0.8 + r() * 0.5) * (i === n - 1 ? 1.6 : 1), v = VOWELS[Math.floor(r() * 5)], f = base * (1 + tilt * (i / n) + (r() - 0.5) * (mood === 'glad' || mood === 'cross' ? 0.2 : 0.11)); o.frequency.setTargetAtTime(f, t, 0.045);
      lips.forEach((x, k) => x.frequency.setTargetAtTime(v[k] * mouth, t, 0.05)); out.gain.setTargetAtTime(loud * (0.85 + r() * 0.3), t, 0.03); const rest = i === n - 1 ? 0 : r() < 0.25 ? 0.03 : 0.38; t += len; out.gain.setTargetAtTime(loud * rest, t - 0.05, i === n - 1 ? 0.06 : 0.025); if (rest < 0.1) t += 0.07;
    }
    for (const x of [o, sway]) { x.start(start); x.stop(t + 0.35); }
  }
}
