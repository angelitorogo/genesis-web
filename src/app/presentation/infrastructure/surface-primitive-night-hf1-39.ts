/** Optical LOD only; does not increase the physical energy of a hearth.
 * Distance is expressed in PRIM.1 construction units, not planetary units. */
export const PRIM_HF1_POINT_SIZE=22;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export function primitiveVillageNightGainHF1(night:number,distanceUnits:number,hasFire:boolean):number{
 if(!Number.isFinite(night)||!Number.isFinite(distanceUnits)||night<=0||distanceUnits<0)return 0;
 const t=clamp((distanceUnits-24)/96),lod=t*t*(3-2*t);
 // At close range the actual hearth supplies the light. An unresolved
 // warm interior source (no safe hearth location) remains more discreet.
 return clamp(night)*(hasFire?lod:.55*(.15+.85*lod));
}
