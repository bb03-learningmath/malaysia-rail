/** Places on the Pasir Gudang line where a halt can be proposed. Positions are estimates: no exact sites have been published. */
import type { Label } from '../sim/types';
export interface Site { id: string; name: string; lon: number; lat: number; src: Label; /** On the Pasir Gudang line. */ branch?: true }
/** The first three have been reported as planned, but the reports themselves have not been read yet. The rest are the agency's own ideas.
 * `src` says whether the plan for a halt there is real. All positions are estimated. Sources are in DATA.md. */
export const SITES: Site[] = [
  { id: 'h-daya', name: 'Taman Daya', lon: 103.7645, lat: 1.5427, src: 'unverified', branch: true },
  { id: 'h-alam', name: 'Bandar Baru Seri Alam', lon: 103.8752, lat: 1.4995, src: 'unverified', branch: true },
  { id: 'h-putih', name: 'Pasir Putih', lon: 103.9288, lat: 1.4802, src: 'unverified', branch: true },
  { id: 'h-abad', name: 'Taman Abad', lon: 103.7665, lat: 1.4790, src: 'invented' },
  { id: 'h-melayu', name: 'Kampung Melayu Majidee', lon: 103.7640, lat: 1.4960, src: 'invented' },
  { id: 'h-larkin', name: 'Larkin', lon: 103.7440, lat: 1.4966, src: 'invented' },
];
