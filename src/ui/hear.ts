/** The places where the game will be heard. Silent for now. */
import type { Game } from '../sim/game';
import type { ServiceSpec } from '../sim/types';
export const sound = { play1(_what: string, _kind?: string) {}, go(_region: string) {} };
export const soundButtons = (_words = false) => '', soundPart = () => '', kindOf = (_s: ServiceSpec | undefined) => '';
export const deafen = () => {}, hear = (_g: Game, _own: boolean) => {}, greet = () => {}, startEars = (_state: unknown) => {};
