/** GENESIS LUNARVIS.1-HF3R1 — presentation only, no irradiance mutation. */
interface RemoteStarHF3 {
  readonly physicallyResolved?:boolean;
  readonly dynamicDirection403?:boolean;
  readonly sourceCompactKind?:unknown;
  readonly weight01:number;
  readonly geometry403?:{readonly distanceAu:number;readonly angularRadius:number|null};
}
const positive=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>0;
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
export function colsurfLunarvis1HF3NearestDistance(sources:readonly RemoteStarHF3[]):number|undefined {
  let nearest:number|undefined;
  for(const s of sources){
    const d=s.geometry403?.distanceAu;
    if(s.physicallyResolved===false||s.dynamicDirection403!==true||!positive(s.weight01)||!positive(d))continue;
    nearest=nearest===undefined?d:Math.min(nearest,d);
  }
  return nearest;
}
/** An unresolved or close companion retains exactly the old optics. The
 * distance is topocentric from 40.2/40.3, not an irradiance-derived proxy. */
export function colsurfLunarvis1HF3RemoteStarOptics(source:RemoteStarHF3,nearest:number|undefined,
  legacyFloorPx:number,legacyAngle:number):{angularRadius:number;floorPx:number;haloFloorFactor:number} {
  const original={angularRadius:legacyAngle,floorPx:legacyFloorPx,haloFloorFactor:1};
  const distance=source.geometry403?.distanceAu,angle=source.geometry403?.angularRadius;
  if(source.physicallyResolved===false||source.dynamicDirection403!==true||source.sourceCompactKind!==undefined||
    !positive(source.weight01)||!positive(distance)||!positive(nearest)||!positive(angle)||angle>=Math.PI/2||distance/nearest<=2.5)return original;
  const t=clamp01(Math.log(distance/nearest/2.5)/Math.log(8));
  const blend=t*t*(3-2*t);
  // Reduce only the excess over the physical disc; do not enlarge legacy optics.
  // The legacy point footprint is still bounded to remain detectable.
  const targetAngle=Math.min(legacyAngle,angle);
  const factor=1-.58*blend;
  return {angularRadius:legacyAngle+(targetAngle-legacyAngle)*blend,
    floorPx:Math.max(2.75,legacyFloorPx*factor),haloFloorFactor:factor};
}
