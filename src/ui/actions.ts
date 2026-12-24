/** What each data-do button does to the game. Returns the text to show, or null when there is nothing to say. */
import { bookWork, cancelWork, orderParts } from '../sim/care';
import { FAULTS } from '../config/works';
import type { Game, Result } from '../sim/game';
import { learn } from '../sim/progress';
import { signSupply } from '../sim/building';
import { askFund } from '../sim/finance';
import { hireDrivers, setCare, setOperator } from '../sim/city';
import { develop } from '../sim/develop';
import { answerEcon, setCalmEcon } from '../sim/economy';
import { buildWalls, setPath } from '../sim/homes';
import { recruit, release, setHomes, setRule, takeApprentices } from '../sim/workers';
import { buildLoops, setWinter, firstService, reserveLine, setHub, studyLine } from '../sim/lines';
import { askSupport } from '../sim/support';
import { answer, offer, propose, setMethod, skipTalks, survey } from '../sim/projects';
import { accept, cancelStanding, choose, decline } from '../sim/quests';
import { answerEvent, setRush } from '../sim/season';
import { master, setPaint } from '../sim/mastery';
import { brief } from '../sim/gov';
import { careFor, claim, signDeal } from '../sim/borneo';
import { signFreight } from '../sim/freight';
import { patternOf, setLast, setLive, setTicket } from '../sim/last';
import { runThrough, startFinal, stopFinal } from '../sim/final';
import { worksAct, type WorksPlan } from './factory';
import { fleetAct, type FleetPlan } from './fleet';
import { cableGear, setBorder } from '../sim/cable';
import { answerOutage } from '../sim/volt';
import type { CareId, Deal, LineId, MeasureId, RegionId, UpgradeId } from '../sim/types';

const OK: Result = { ok: true };
export function act(g: Game, region: RegionId, [what, a = '', b = '', c = '', d = '']: string[], terms?: Deal, plan?: FleetPlan, works?: WorksPlan): Result {
  const st = g.state;
  switch (what) {
    case 'accept': return accept(g, a);
    case 'decline': decline(g, a); return OK;
    case 'choose': return choose(g, a, b);
    case 'standing': cancelStanding(g, a); return OK;
    case 'propose': return propose(g, a as 'halt', b.split(','));
    case 'upgrade': return propose(g, 'upgrade', [a], b as UpgradeId, { slot: c === '' ? undefined : +c, method: d === 'close' ? 'close' : 'night' });
    case 'study': return studyLine(g, a as LineId);
    case 'reserve': return reserveLine(g, a as LineId, b as 'new');
    case 'line': return propose(g, 'line', [a], undefined, { route: b as 'new', tracks: c === '2' ? 2 : 1 });
    case 'fl': return plan ? fleetAct(g, region, [a, b, c, d], plan) : g.no('gone');
    case 'wk': return works ? worksAct(g, region, [a, b, c], works) : g.no('gone');
    case 'through': return runThrough(g, a, b);
    case 'final': return a === 'start' ? startFinal(g) : stopFinal(g);
    case 'rush': return setRush(g, +a as 0);
    case 'outage': return answerOutage(g, a, b as 'feed');
    case 'calm': st.fleet.volt.calm = a === '1'; g.choice(); return OK;
    case 'event': return answerEvent(g, a);
    case 'master': return master(g, a);
    case 'paint': return setPaint(g, +a);
    case 'before': return careFor(g, a, b as CareId);
    case 'claim': return claim(g, a, b, c as 'fair');
    case 'signDeal': return terms ? signDeal(g, a, terms) : g.no('gone');
    case 'brief': return brief(g, a);
    case 'goods': return signFreight(g, a, +b);
    case 'last': return setLast(g, a, b as 'vans', +c);
    case 'ticket': return setTicket(g, +a as 0);
    case 'live': return setLive(g, a === '1');
    case 'pattern': return g.editService(a, patternOf(+b as 60));
    case 'econ': return answerEcon(g, a); case 'econCalm': return setCalmEcon(g, a === '1');
    case 'gpath': return setPath(g, a, b as 'night'); case 'walls': return buildWalls(g, a);
    case 'labour': return a === 'rule' ? setRule(g, b as 'check') : a === 'homes' ? setHomes(g, b as 'good') : a === 'recruit' ? recruit(g, b as 'fair') : a === 'learn' ? takeApprentices(g) : release(g);
    case 'winter': return setWinter(g, a as LineId, b === '1');
    case 'loops': return buildLoops(g, a);
    case 'cableGear': return cableGear(g, a as LineId); case 'border': return setBorder(g, a === '1');
    case 'coach': return propose(g, 'coach', [a], undefined, { lanes: b === '1' });
    case 'lineRun': { const s = firstService(g, a as LineId, b as 'rail'); return g.addService({ region: s.region, stock: s.stock, stops: s.stops, tripsPerDay: s.tripsPerDay, base: 1.5, perKm: 0.11 }); }
    case 'hub': return setHub(g, a, b === '1');
    case 'develop': return develop(g, a, b as 'compact');
    case 'support': return askSupport(g, a);
    case 'concession': st.concession = a === '1'; g.bump(); g.choice(); return OK;
    case 'drivers': return hireDrivers(g, +a);
    case 'care': return setCare(g, +a as 0);
    case 'operator': return setOperator(g, a, b);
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
