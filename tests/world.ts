/** The real map and opening data, shared by tests that play the game. */
import { readFileSync } from 'node:fs';
import { Game, newGame } from '../src/sim/game';
const read = (f: string) => JSON.parse(readFileSync(`public/data/${f}.json`, 'utf8'));
const lines = read('lines');
export const net = { ...read('network'), lines: lines.lines }, cells = [...read('cells'), ...lines.cells], open = read('services');
export const places = read('places').features.map((f: any) => ({ n: f.properties.n, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] }));
export const detail = { crossings: read('crossings'), around: read('around') };
export const fresh = (seed = 1) => new Game(net, cells, newGame(seed, net, open), places, detail);
export const run = (g: Game, days: number) => { for (let i = 0; i < days; i++) g.endDay(false); return g; };
