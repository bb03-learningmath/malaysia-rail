/** The background music, written for this game. One piece for each region, built from short phrases. No sound here, only notes. */
import type { RegionId } from '../sim/types';
export type Voice = 'uke' | 'pluck' | 'bass' | 'flute' | 'bell' | 'gong' | 'pad' | 'brush' | 'shaker' | 'drum';
/** Start and length in beats, pitch as a MIDI number, loudness from 0 to 1. */
export interface Note { at: number; len: number; pitch: number; loud: number; voice: Voice }
/** One token for each eighth: a step of the scale, "-" holds, "." is silence. */
interface Piece { bpm: number; swing: number; root: number; scale: number[]; /** One chord a bar, as steps above the root in half tones. */ chords: number[][]; tunes: Record<string, string[]>; form: string[]; lead: Voice; answer: Voice }
const I = [0, 4, 7], vi = [-3, 0, 4], IV = [5, 9, 12], V = [-5, -1, 2, 5], ii = [2, 5, 9], iii = [4, 7, 11], sus = [0, 5, 7], low = [0, 7, 12];
export const PIECES: Record<RegionId, Piece> = {
  // A slow train through rubber estates: plucked off-beats in the manner of keroncong, with a flute.
  peninsula: { bpm: 92, swing: 0.14, root: 55, scale: [0, 2, 4, 5, 7, 9, 11], lead: 'flute', answer: 'bell', chords: [I, I, IV, I, vi, ii, V, V, I, iii, IV, I, ii, V, I, I],
    tunes: {
      A: ['. . 5 6 8 - 6 5', '3 - - 5 3 2 1 -', '. 4 6 8 9 - 8 6', '5 - - - . . . .', '. . 6 8 10 - 9 8', '6 - 4 - 2 - 4 6', '5 - - 4 2 - 3 4', '5 - - - - - . .', '. . 5 6 8 - 9 10', '9 - 7 - 5 - . .', '. 8 6 4 6 8 11 10', '8 - - - 5 - . .', '6 - 5 4 2 - 4 -', '7 - 9 8 7 - 5 -', '8 - - - - - . .', '. . . . . . . .'],
      B: ['8 - - - - 9 10 -', '12 - 10 - 8 - . .', '11 - - 10 8 - 6 -', '10 - - - - - . .', '8 - 6 5 6 - 8 -', '9 - - 8 6 - 4 -', '5 - 7 - 9 - 11 -', '12 - - - 9 - . .', '10 - 8 - 5 - 8 10', '9 - - 7 5 - . .', '6 - 8 - 11 - 10 8', '8 - - - - - 5 6', '4 - 6 - 9 - 8 6', '7 - 5 - 4 - 2 -', '1 - - - - - - -', '. . . . . . . .'],
      C: ['. . . . 5 - 3 -', '. . . . . . . .', '. . . . 8 - 6 -', '. . . . . . . .', '. . . . 8 - 10 -', '. . . . 6 - 4 -', '. . . . 5 - 7 -', '9 - - - . . . .', '. . . . 5 - 8 -', '. . . . 7 - 5 -', '. . . . 6 - 8 -', '. . . . 5 - 3 -', '. . . . 4 - 6 -', '. . 5 - 7 - 9 -', '8 - - - - - . .', '. . . . . . . .'],
    }, form: ['C', 'A', 'B', 'A', 'C'] },
  // Rows of small gongs over a slow large one, as heard along the west coast of Sabah. Five notes.
  sabah: { bpm: 100, swing: 0, root: 50, scale: [0, 2, 4, 7, 9], lead: 'gong', answer: 'flute', chords: [I, I, vi, vi, ii, ii, I, I, IV, IV, I, I, ii, V, I, I],
    tunes: {
      A: ['6 . 8 6 . 9 8 6', '5 . 6 8 . 6 5 3', '4 . 6 4 . 8 6 4', '5 . 4 3 . 4 5 6', '7 . 9 7 . 10 9 7', '6 . 7 9 . 7 6 4', '8 . 6 8 . 9 8 6', '5 . 3 5 . 6 . .', '9 . 8 9 . 11 9 8', '7 . 9 8 . 6 7 9', '8 . 6 5 . 6 8 6', '5 . 6 8 . 9 8 .', '7 . 6 4 . 6 7 9', '10 . 9 7 . 6 4 5', '6 . 5 3 . 5 6 .', '. . . . . . . .'],
      B: ['8 - - - 9 - 11 -', '13 - - 11 9 - - -', '. 11 9 8 9 - 6 -', '8 - - - - - . .', '7 - 9 - 12 - 11 9', '11 - - 9 7 - 6 -', '8 - 6 5 6 - 8 -', '6 - - - - - . .', '9 - 11 - 14 - 13 11', '13 - - - 11 - 9 -', '11 - 9 8 6 - 8 9', '8 - - - - - . .', '7 - 6 - 4 - 6 7', '9 - 7 - 10 - 9 7', '6 - - - - - - -', '. . . . . . . .'],
      C: ['1 . . . 6 . . .', '3 . . . 8 . . .', '1 . . . 6 . . .', '4 . . . 9 . . .', '2 . . . 7 . . .', '4 . . . 9 . . .', '1 . . . 8 . 6 .', '5 . 3 . 1 . . .', '4 . . . 9 . . .', '2 . . . 7 . . .', '3 . . . 8 . . .', '1 . . . 6 . . .', '2 . . . 7 . 9 .', '5 . . . 10 . 7 .', '6 . . . . . . .', '. . . . . . . .'],
    }, form: ['C', 'A', 'B', 'A', 'C'] },
  // A plucked lute over a held low note, as on the rivers of Sarawak. Five notes, long runs.
  sarawak: { bpm: 84, swing: 0.06, root: 48, scale: [0, 2, 4, 7, 9], lead: 'pluck', answer: 'bell', chords: [low, low, sus, low, vi, vi, sus, low, IV, IV, low, low, ii, sus, low, low],
    tunes: {
      A: ['6 - 8 9 8 6 5 6', '8 - - 9 11 - 9 8', '9 8 6 5 6 - - -', '. . 5 6 8 6 5 3', '4 - 6 8 9 8 6 4', '6 - - 8 6 5 4 -', '5 6 8 9 11 9 8 6', '8 - - - . . . .', '9 - 11 9 8 9 11 13', '11 - - 9 8 - 6 -', '8 6 5 6 8 9 8 6', '5 - - - . 5 6 8', '7 - 9 7 6 4 6 7', '9 8 6 5 6 8 5 3', '6 - - - - - . .', '. . . . . . . .'],
      B: ['11 - 13 - 14 13 11 9', '11 - - - 9 8 9 -', '13 - 11 9 11 - 8 -', '9 - - - - - . .', '9 11 9 8 6 - 9 -', '8 - 6 5 4 - 6 -', '8 9 11 13 11 - 9 8', '11 - - - - - . .', '14 - 13 11 14 - 16 -', '13 - 11 - 9 - 11 -', '11 9 8 6 8 - 9 11', '8 - - - - - . .', '7 9 12 - 11 9 7 6', '8 - 10 - 9 8 6 5', '6 - - - - - - -', '. . . . . . . .'],
      C: ['1 . 3 . 6 . 3 .', '1 . 3 . 8 . 6 .', '1 . 4 . 6 . 4 .', '1 . 3 . 6 . 5 .', '5 . 6 . 9 . 6 .', '5 . 6 . 8 . 6 .', '1 . 4 . 8 . 6 .', '1 . 3 . 6 . . .', '4 . 6 . 9 . 6 .', '4 . 6 . 11 . 9 .', '1 . 3 . 6 . 8 .', '1 . 3 . 5 . 3 .', '2 . 4 . 7 . 6 .', '1 . 4 . 8 . 6 .', '6 . . . . . . .', '. . . . . . . .'],
    }, form: ['C', 'A', 'B', 'A', 'C'] },
};
export const BARS = 16, BEATS = 4;
const pitchOf = (p: Piece, step: number) => p.root + 12 * Math.floor((step - 1) / p.scale.length) + p.scale[(step - 1) % p.scale.length];
/** All notes of one bar. `bar` counts on for ever; the piece starts again after its form, with small changes each time round. */
export function barOf(region: RegionId, bar: number): Note[] {
  const p = PIECES[region], part = Math.floor(bar / BARS) % p.form.length, round = Math.floor(bar / BARS / p.form.length), name = p.form[part], i = bar % BARS, out: Note[] = [], chord = p.chords[i], swing = (e: number) => e / 2 + (e % 2 ? p.swing / 2 : 0);
  const add = (voice: Voice, e: number, len: number, pitch: number, loud: number) => out.push({ voice, at: swing(e), len, pitch, loud });
  const tune = (voice: Voice, line: string, up: number, loud: number) => { const k = line.split(' '); k.forEach((c, e) => { if (c === '-' || c === '.') return; let n = 1; while (k[e + n] === '-') n++; add(voice, e, n / 2, pitchOf(p, +c) + up, loud * (e % 4 ? 0.82 : 1)); }); };
  const full = name !== 'C', busy = name === 'B';
  tune(name === 'C' ? p.answer : busy ? p.answer === 'bell' ? p.lead : p.answer : p.lead, p.tunes[name][i], region === 'peninsula' ? 12 : region === 'sabah' ? 12 : 12, busy ? 0.62 : full ? 0.7 : 0.5);
  // Bass on one and three, walking to the next chord at the end of each phrase.
  add('bass', 0, 1.6, p.root - 12 + chord[0], 0.8); if (full) add('bass', i % 4 === 3 ? 6 : 4, 1, p.root - 12 + chord[(i + round) % 2 ? 2 : 1] - (chord[1] > 6 ? 12 : 0), 0.55);
  if (region === 'peninsula') for (const e of full ? [1, 3, 5, 7] : [1, 5]) for (const [j, c] of chord.slice(0, 3).entries()) add('uke', e, 0.5, p.root + 12 + c, (e % 4 === 1 ? 0.34 : 0.26) - j * 0.03);
  if (region === 'sabah') { if (i % 2 === 0) add('gong', 0, 4, p.root - 12, 0.7); if (full) for (const e of [0, 3, 6]) add('drum', e, 0.4, 45 + (e === 3 ? 5 : 0), 0.42); }
  if (region === 'sarawak') { add('pad', 0, 4, p.root, 0.3); if (full) add('pluck', 4, 2, p.root + chord[1], 0.28); }
  if (region !== 'sarawak') add('pad', 0, 4, p.root + chord[1], 0.16);
  // The wheels: two short strokes and a rest, like rail joints.
  if (full || i % 2) for (const e of [0, 1, 4, 5]) add(region === 'sabah' ? 'shaker' : 'brush', e, 0.2, 60, e % 4 ? 0.16 : 0.26);
  return out;
}
export const beatSec = (r: RegionId) => 60 / PIECES[r].bpm;
