/** What each data-do button does to the game. Returns the text to show, or null when there is nothing to say. */
import { bookWork, cancelWork, orderParts } from '../sim/care';
import { FAULTS } from '../config/works';
import type { Game, Result } from '../sim/game';
import { learn } from '../sim/progress';
import { signSupply } from '../sim/building';
import { askFund } from '../sim/finance';
import { answer, offer, propose, setMethod, skipTalks, survey } from '../sim/projects';
import { accept, cancelStanding, choose, decline } from '../sim/quests';
import type { MeasureId, RegionId, UpgradeId } from '../sim/types';

const OK: Result = { ok: true };
export function act(g: Game, region: RegionId, [what, a = '', b = '', c = '', d = '']: string[]): Result {
  const st = g.state;
  switch (what) {
    case 'accept': return accept(g, a);
    case 'decline': decline(g, a); return OK;
    case 'choose': return choose(g, a, b);
    case 'standing': cancelStanding(g, a); return OK;
    case 'propose': return propose(g, a as 'halt', b.split(','));
    case 'upgrade': return propose(g, 'upgrade', [a], b as UpgradeId, { slot: c === '' ? undefined : +c, method: d === 'close' ? 'close' : 'night' });
    case 'crossing': return propose(g, 'crossing', [a], undefined, { guard: b as 'bridge' });
    case 'survey': return survey(g, a);
    case 'method': return setMethod(g, a, b as 'night');
    case 'fund': return askFund(g, region, a as 'track');
    case 'supply': return signSupply(g);
    case 'offer': return offer(g, a, b as MeasureId);
    case 'answer': return answer(g, a, b as 'retry');
    case 'skipTalks': return skipTalks(g, a);
    case 'learn': return learn(g, a);
    case 'tool': return g.useTool(a as 'fuel', b);
    case 'bus': { const idea = g.ideas(a)[+b]; return idea ? g.addBus(a, idea, +c, true) : g.no('gone'); }
    case 'busTime': return g.editBus(a, { timed: b === '1' });
    case 'busStop': return g.editBus(a, { status: st.buses.find((x) => x.id === a)?.status === 'running' ? 'paused' : 'running' });
    case 'busRemove': g.removeBus(a); return OK;
    case 'parts': g.choice(); return orderParts(g, region);
    case 'cancelWork': cancelWork(g, a); return OK;
    case 'faultBuses': { const f = st.faults.find((x) => x.id === a); if (f) f.buses = !f.buses; return OK; }
    case 'steady': { const f = st.faults.find((x) => x.id === a); if (f && !f.steady) { f.steady = true; g.pay(f.region, 'repairs', f.at, -f.cost * (1 - FAULTS.steady.cost)); } return OK; }
    case 'call': { const s = g.service(a); return s ? g.editService(a, { stops: withStop(g, s.stops, b) }) : g.no('gone'); }
    default: return g.no('gone');
  }
}
/** Adds a stop where the line passes it. */
export function withStop(g: Game, stops: string[], id: string): string[] {
  const node = g.graph.stations.get(id)!.node;
  for (let i = 1; i < stops.length; i++) if (g.graph.routeVia([stops[i - 1], stops[i]])?.steps.slice(0, -1).some((s) => (s.forward ? s.edge.b : s.edge.a) === node)) return [...stops.slice(0, i), id, ...stops.slice(i)];
  return stops;
}
/** Open stations along a service's route, in order: the ones it could stop at. */
export function possibleStops(g: Game, stops: string[]): string[] {
  const out = [stops[0]];
  for (const s of g.graph.routeVia(stops)?.steps ?? []) { const id = g.graph.stationAtNode.get(s.forward ? s.edge.b : s.edge.a), x = id && g.graph.stations.get(id); if (x && x.playable && x.status === 'open' && !out.includes(id)) out.push(id); }
  return out;
}
export { bookWork };
