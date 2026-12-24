/** Act 1, "Six Passengers". Steps can be finished in any order; only the last one ends the act. Texts are in src/i18n under "act.". */
export const ACT1_STEPS = [
  { id: 'restart', xp: 300 }, { id: 'trips', xp: 500 }, { id: 'bus', xp: 700 }, { id: 'halt', xp: 1000 }, { id: 'half', xp: 900 }, { id: 'target', xp: 3000 },
] as const;
export type Act1Step = (typeof ACT1_STEPS)[number]['id'];
