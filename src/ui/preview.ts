/** Map-only preview: real network and timetable, no ridership or money. Used for screenshots before the full game starts. */
import '@fontsource/barlow/400.css'; import '@fontsource/barlow-semi-condensed/400.css'; import '@fontsource/barlow-semi-condensed/600.css';
import { RailGraph } from '../sim/graph';
import { buildTimetable } from '../sim/timetable';
import type { ServiceSpec } from '../sim/types';
import { hhmm } from './dom';
import { GameMap } from './map';
const [net, services] = await Promise.all(['network', 'services'].map(async (f) => (await fetch(`./data/${f}.json`)).json()));
await Promise.all(['400 14px "Barlow Semi Condensed"', '600 14px "Barlow Semi Condensed"'].map((f) => document.fonts.load(f)));
const t0 = performance.now(), tt = buildTimetable(new RailGraph(net), services as ServiceSpec[], 78), ms = performance.now() - t0;
const map = new GameMap(document.querySelector('#map')!, net); await map.ready; map.trains.setTimetable(tt);
const show = (m: number) => { map.trains.minute = m; map.map.triggerRepaint(); requestAnimationFrame(() => { document.querySelector('#cap')!.textContent = `Map preview, ${hhmm(m)}: ${map.trains.live.length} trains out`; }); };
show(480); Object.assign(window, { __map: map, __show: show, __tt: tt, __ms: ms });
