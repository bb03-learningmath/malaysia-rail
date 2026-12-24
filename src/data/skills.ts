/** One skill per level from 2 to 50, then fewer; the ones marked * are major unlocks and are free. Names and texts are in src/i18n under "sk.". All effects are invented for play. */
import { BIG_SKILLS } from '../config/m5';
export type Branch = 'operations' | 'engineering' | 'finance' | 'community' | 'manufacturing' | 'major';
export interface Skill { level: number; id: string; branch: Branch }
const S = (list: string) => list.trim().split(/\s+/).map((x) => { const [level, b, id] = x.split(':'); return { level: +level, id, branch: ({ o: 'operations', e: 'engineering', f: 'finance', c: 'community', m: 'manufacturing', '*': 'major' } as const)[b as 'o'] } as Skill; });
export const SKILLS: Skill[] = S(`
2:o:turnround 3:e:trackWalk 4:c:openDoor 5:f:costSheet 6:o:notice 7:e:drains 8:m:partsShelf 9:c:siteWalk 10:*:connection
11:o:boarding 12:e:ultrasonic 13:f:fuel 14:c:school 15:m:nightShop 16:o:priority 17:e:tamping 18:f:offPeak 19:c:noiseSurvey 20:*:joint
21:o:spareRota 22:e:culvert 23:f:councilShare 24:c:evening 25:m:faultLog 26:o:gentle 27:e:clearing 28:f:staged 29:c:relocation 30:*:rapid
31:o:singleLine 32:e:weather 33:f:pass 34:c:promises 35:m:strip 36:o:follow 37:e:signalSpares 38:f:reserve 39:c:neighbour 40:*:loop
41:o:peak 42:e:bridgeWatch 43:f:refinance 44:c:layout 45:m:apprentices 46:o:delayReview 47:e:ballast 48:f:grantCase 49:c:haltHosts 50:*:partnership
55:o:clockface 60:*:transit 62:c:depotManager 65:f:advocate 70:*:districts 75:f:landTrust 80:*:trams 85:e:earthworks 90:c:networkTargets 100:*:quad`).concat(BIG_SKILLS);
/** Skills can be bought this many levels early, so there is always a choice of what to take next. */
export const LOOK_AHEAD = 5;
