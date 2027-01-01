import { atmosphericPhenomena4013, type AtmospherePhenomena4013 } from './sky-phenomena-4013';
export interface HaloSource419 { readonly index:number; readonly elevation:number; readonly weight:number; readonly transmission:number; readonly eligible:boolean; }
/** Only visible, resolved stellar photospheres. Relative weights are display
 * weights, not a second radiative budget. Cap work at the three supported stars. */
export function multipleHalos419(input:AtmospherePhenomena4013,sources:readonly HaloSource419[]) {
  const valid=sources.filter(s=>s.eligible&&Number.isFinite(s.elevation)&&s.elevation>0&&Number.isFinite(s.weight)&&s.weight>0&&Number.isFinite(s.transmission)&&s.transmission>0);
  const sorted=valid.map(s=>({...s,score:s.weight*Math.sin(s.elevation)*Math.min(1,s.transmission)})).sort((a,b)=>b.score-a.score||a.index-b.index).slice(0,3);
  const reference=Math.max(0,...sorted.map(s=>s.weight));
  return sorted.map(s=>({index:s.index,gain:atmosphericPhenomena4013({...input,stellarElevation:s.elevation,stellarTransmission:s.transmission}).halo*Math.min(1,s.weight/reference)}));
}
