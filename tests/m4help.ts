import type { Game } from '../src/sim/game';
export const timetableOf = (g: Game, id: string) => g.forecast('peninsula').timetable.trains.filter((t) => t.service === id);
