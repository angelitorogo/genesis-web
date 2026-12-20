import {hf11r4Planetshine,hf11r4VisibleFraction,type HF11R4ReflectingLight,type HF11R4Reflection,type HF11R4RGB,type HF11R4Vector} from './colsurf-n2-hf11r4-optics';
import {hf11r5Reflection} from './colsurf-n2-hf11r5-optics';
import {hf14Eclipse,type HF14Disc} from './colsurf-n2-hf14-eclipses';
import {hf16DiscVisibility,type HF16HorizonProfile} from './colsurf-n2-hf16-topographic-horizon';

const unit=(v:number)=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;

/** Physical angular disc only, in the local observer frame. Terrain and
 * foreground occultors are integrated together, not applied as independent
 * losses to the same part of the disc. No camera FOV or optical enlargement. */
export function hostVisibleFractionHF5R2(disc:HF14Disc,occluders:readonly HF14Disc[],profile?:HF16HorizonProfile|null):number{
  const d=disc.direction,n=Math.hypot(d.x,d.y,d.z),radius=disc.angularRadius;
  if(!(n>0)||!Number.isFinite(n)||!Number.isFinite(radius)||radius<=0||radius>=Math.PI/2)return 0;
  const eclipse=hf14Eclipse(disc,occluders,{x:0,y:1,z:0});
  if(eclipse.transmission<=0)return 0;
  if(profile){
    const v=hf16DiscVisibility(disc,occluders,profile,eclipse.transmission);
    return unit(v.available*v.conditional);
  }
  return unit(hf11r4VisibleFraction(Math.asin(Math.max(-1,Math.min(1,d.y/n))),radius)*eclipse.directTransmission);
}

/** Local display estimate, independent of the canonical HF11R4/HF11R5
 * reference. Apply projected coverage once to energy, then a soft exposure
 * knee to the visible contribution. A terrain depression can expose rays
 * below the tangent plane: only a bounded grazing/slope contribution is
 * allowed there. Zero illumination, albedo or visibility always means zero.
 * Fully visible discs keep exactly the previous gain, and .16 remains the cap. */
export function hostLocalReflectionHF5R2(angle:number,elevation:number,observer:HF11R4Vector,
  albedo:number,palette:HF11R4RGB,lights:readonly HF11R4ReflectingLight[],visibleFraction:number):HF11R4Reflection{
  const full=hf11r4Planetshine(angle,Math.PI/2,observer,albedo,palette,lights);
  const visible=unit(visibleFraction);
  if(!Number.isFinite(elevation)||full.physical01<=0||visible<=0)return {...full,physical01:0,visual01:0,horizon01:visible};
  if(visible===1&&elevation>=angle)return hf11r5Reflection(angle,elevation,observer,albedo,palette,lights);
  const grazing=unit(Math.max(elevation+angle,angle*visible*.5)/(angle+.12));
  const unmasked=full.physical01*grazing;
  const physical01=unmasked*visible;
  const gain=.16*(-Math.expm1(-Math.pow(unmasked/.00012,.23)));
  return {...full,physical01,visual01:Math.min(.16,Math.max(physical01*18,gain*Math.sqrt(visible))),horizon01:visible};
}
