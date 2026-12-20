import {hf11r4VisibleFraction} from './colsurf-n2-hf11r4-optics';
import type {HF14Disc} from './colsurf-n2-hf14-eclipses';
import {hf16DiscVisibility,type HF16HorizonProfile} from './colsurf-n2-hf16-topographic-horizon';
import {hostVisibleFractionHF5R2} from './host-reflection-continuity-hf5r2';

const unit=(n:number)=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):0;

/** 40.1-HF5R3 — The effective display contribution must satisfy BOTH the
 * physical disk exposure and the actually projected solid-disk horizon.
 * The latter only removes power: optical magnification cannot create flux.
 * No camera direction, FOV, timing hysteresis, or previous frame is involved.
 * The two coverages cap the same contribution (min, not a second product).
 * Legacy sky materials additionally clip to the geometric tangent plane. */
export function hostHorizonSyncHF5R3(physical:HF14Disc,projectedAngle:number,
  occultors:readonly HF14Disc[],profile:HF16HorizonProfile|null|undefined,
  legacyTangentClip:boolean):Readonly<{physical01:number;projected01:number;effective01:number}>{
  const physical01=hostVisibleFractionHF5R2(physical,occultors,profile);
  const d=physical.direction,n=Math.hypot(d.x,d.y,d.z);
  if(!Number.isFinite(projectedAngle)||projectedAngle<=0||projectedAngle>=Math.PI/2||!Number.isFinite(n)||n<=0)
    return {physical01,projected01:0,effective01:0};
  const elevation=Math.asin(Math.max(-1,Math.min(1,d.y/n)));
  // HF16 integrates the same terrain profile for both disks; there is no
  // optical-occultor substitution into the physical eclipse calculation.
  const tangent=hf11r4VisibleFraction(elevation,projectedAngle);
  let projected01=profile?unit(hf16DiscVisibility({...physical,angularRadius:projectedAngle},[],profile,1).available):tangent;
  if(legacyTangentClip)projected01=Math.min(projected01,tangent);
  return {physical01,projected01,effective01:Math.min(physical01,projected01)};
}
