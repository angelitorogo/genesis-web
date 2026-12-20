import {hf11r4Planetshine,hf11r4VisibleFraction,type HF11R4Reflection,type HF11R4RGB,type HF11R4ReflectingLight} from './colsurf-n2-hf11r4-optics';
import {hf14Eclipse,type HF14Disc} from './colsurf-n2-hf14-eclipses';
import {hf16DiscVisibility,type HF16HorizonProfile} from './colsurf-n2-hf16-topographic-horizon';
import {hostLocalReflectionHF5R2} from './host-reflection-continuity-hf5r2';
import {hostLitFractionsHF5R4} from './host-lit-horizon-hf5r4';
const unit=(v:number)=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;

/** Presentation ONLY. The actual enlarged globe has a different horizon and
 * terminator from the small physical sphere. Intersect the ILLUMINATED
 * projected disk with the local silhouette, not the two independent masks.
 * The physical radius, albedo, stellar power, and existing exposure curve
 * still limit the budget. The scientific estimate is supplied independently
 * by the caller and is never replaced by this result. No camera aim/history.
 * A physical total foreground occultation remains a hard veto. */
export function hostProjectedReflectionHF5R5(physical:HF14Disc,projectedAngle:number,
  lights:readonly HF11R4ReflectingLight[],albedo:number,palette:HF11R4RGB,
  profile:HF16HorizonProfile|null|undefined,physicalOccultors:readonly HF14Disc[],
  projectedOccultors:readonly HF14Disc[]):Readonly<{
    visual01:number;color:HF11R4RGB;projected01:number;lightFactors:readonly number[]}> {
  const d=physical.direction,n=Math.hypot(d.x,d.y,d.z),angle=physical.angularRadius;
  const zero={visual01:0,color:{r:0,g:0,b:0},projected01:0,lightFactors:lights.map(()=>0)};
  if(![n,angle,projectedAngle].every(Number.isFinite)||n<=0||angle<=0||angle>=Math.PI/2||projectedAngle<=0||projectedAngle>=Math.PI/2)return zero;
  const observer={x:-d.x/n,y:-d.y/n,z:-d.z/n};
  const elevation=Math.asin(Math.max(-1,Math.min(1,d.y/n)));
  const full=hf11r4Planetshine(angle,Math.PI/2,observer,albedo,palette,lights);
  if(full.physical01<=0||hf14Eclipse(physical,physicalOccultors,{x:0,y:1,z:0}).transmission<=0)return zero;
  const projected={...physical,angularRadius:projectedAngle};
  const eclipse=hf14Eclipse(projected,projectedOccultors,{x:0,y:1,z:0});
  if(eclipse.transmission<=0)return zero;
  const coverage=profile?hf16DiscVisibility(projected,projectedOccultors,profile,eclipse.transmission):null;
  const visible=unit(coverage?coverage.available*coverage.conditional:hf11r4VisibleFraction(elevation,projectedAngle)*eclipse.transmission);
  if(visible<=0)return zero;
  // Preserve the approved grazing response for physically visible cases. For
  // an enlarged exposed limb, use the same physical-sized elevation band
  // rather than the old hard cutoff at physical last contact.
  const equivalentElevation=projectedAngle>angle&&elevation<0?elevation*angle/projectedAngle:elevation;
  const budget=hostLocalReflectionHF5R2(angle,equivalentElevation,observer,albedo,palette,lights,visible);
  if(budget.visual01<=0)return zero;
  // Even a full projected disc can be entirely dark at a very thin
  // crescent: the close visual sphere exposes fewer surface normals.
  const canLight=lights.map(l=>{
    const v=l.direction,len=Math.hypot(v.x,v.y,v.z);
    return l.gain>0&&Number.isFinite(len)&&len>0&&
      (observer.x*v.x+observer.y*v.y+observer.z*v.z)/len> -Math.cos(projectedAngle);
  });
  const fractions=visible>=1?canLight.map(v=>v?1:0):hostLitFractionsHF5R4(projected,lights,profile,false,projectedOccultors).map((f,i)=>canLight[i]?f:0);
  const lightFactors=fractions.map(f=>unit(f/visible));
  const clipped=hf11r4Planetshine(angle,Math.PI/2,observer,albedo,palette,
    lights.map((l,i)=>({...l,gain:l.gain*lightFactors[i]!})));
  const factor=unit(clipped.physical01/full.physical01);
  return {visual01:budget.visual01*factor,color:factor>0?clipped.color:budget.color,projected01:visible,lightFactors};
}
