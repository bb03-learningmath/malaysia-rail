/** Colours shared by the map and the panels. Each line status also has its own dash pattern. */
export const C = {
  sea: '#c9d8dc', land: '#eef0e8', urban: '#dcd8cf', road: '#ffffff', roadCase: '#cfcdc2', lake: '#b9cdd3', border: '#8d958f', ink: '#17262b',
  open: '#123b3a', freight: '#6d5a3c', disused: '#a34a1f', abandoned: '#7d6f66', construction: '#1f5fa8', proposed: '#6b4aa0', metro: '#8a9698', select: '#e0521b',
};
export const STATUS_TEXT: Record<string, string> = {
  open: 'Open', disused: 'Disused: track in place, no trains', abandoned: 'Abandoned: closed, track mostly gone', construction: 'Under construction', proposed: 'Proposed',
};
