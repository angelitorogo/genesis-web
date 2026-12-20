import {hf11r4Planetshine,type HF11R4ReflectingLight,type HF11R4Reflection,type HF11R4RGB,type HF11R4Vector} from './colsurf-n2-hf11r4-optics';
import type {HF14Disc} from './colsurf-n2-hf14-eclipses';
import type {HF16HorizonProfile} from './colsurf-n2-hf16-topographic-horizon';

const HALF_PI=Math.PI/2;
const clamp=(v:number,lo=0,hi=1)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):lo;
const dot=(a:HF11R4Vector,b:HF11R4Vector)=>a.x*b.x+a.y*b.y+a.z*b.z;
const unit=(v:HF11R4Vector):HF11R4Vector|null=>{
  const n=Math.hypot(v.x,v.y,v.z);
  return Number.isFinite(n)&&n>0?{x:v.x/n,y:v.y/n,z:v.z/n}:null;
};
type Interval=readonly [number,number];
function capInterval(d:HF11R4Vector,r:number,s:number,c:number):Interval|null{
  const a=d.x*s+d.z*c,b=d.y,m=Math.hypot(a,b),cr=Math.cos(r);
  if(m<cr||m<=0)return null;
  const centre=Math.atan2(b,a),half=Math.acos(clamp(cr/m,-1,1));
  const lo=Math.max(-HALF_PI,centre-half),hi=Math.min(HALF_PI,centre+half);
  return hi>lo?[lo,hi]:null;
}
// Gauss–Legendre nodes on [-1,1]. Intervals are clipped BEFORE integrating,
// so a completely hidden luminous region cannot leak through a sample cell.
const NODES=[-.9815606342467192,-.9041172563704749,-.7699026741943047,-.5873179542866175,-.3678314989981802,-.1252334085114689,.1252334085114689,.3678314989981802,.5873179542866175,.7699026741943047,.9041172563704749,.9815606342467192];
const WEIGHTS=[.0471753363865118,.1069393259953184,.1600783285433462,.2031674267230659,.2334925365383548,.2491470458134028,.2491470458134028,.2334925365383548,.2031674267230659,.1600783285433462,.1069393259953184,.0471753363865118];

/** Relative Lambert power above the actual silhouette, per illuminating star.
 * All directions are in the same site-local frame. The spherical photosphere
 * is intersected with observer rays (perspective, not an orthographic phase
 * fraction pasted onto the horizon). No camera aim, FOV or temporal history.
 * Only partial discs need this bounded quadrature. Physical and projected
 * spheres are evaluated separately; optical projection may only remove flux.
 * The solid inscribed sphere is a conservative approximation for oblateness.
 */
export function hostLitFractionsHF5R4(disc:HF14Disc,lights:readonly HF11R4ReflectingLight[],
  profile?:HF16HorizonProfile|null,legacyTangentClip=false,occultors:readonly HF14Disc[]=[]):number[]{
  const d=unit(disc.direction),r=disc.angularRadius;
  const zero=lights.map(()=>0);
  if(!d||!Number.isFinite(r)||r<=0||r>=HALF_PI)return zero;
  const sources=lights.map(l=>l.gain>0&&Number.isFinite(l.gain)?unit(l.direction):null);
  if(!sources.some(Boolean))return zero;
  const elevation=Math.asin(clamp(d.y,-1,1)),azimuth=Math.atan2(d.x,d.z);
  const sinR=Math.sin(r),horizontal=Math.hypot(d.x,d.z),polar=sinR>=horizontal;
  const span=polar?Math.PI:Math.asin(clamp(sinR/horizontal));
  const caps=occultors.flatMap(o=>{
    const u=unit(o.direction);
    return o.id!==disc.id&&o.distance>0&&o.distance<disc.distance&&o.angularRadius>0&&o.angularRadius<HALF_PI&&u&&dot(d,u)>Math.cos(r+o.angularRadius)?[{d:u,r:o.angularRadius}]:[];
  });
  const min=profile?Math.max(profile.minimum,legacyTangentClip?0:-HALF_PI):0;
  const max=profile?Math.max(profile.maximum,legacyTangentClip?0:-HALF_PI):0;
  if(elevation+r<=min)return zero;
  if(elevation-r>=max&&!caps.length)return sources.map(s=>s?1:0);
  const full=lights.map(()=>0),exposed=lights.map(()=>0);
  const integrate=(lo:number,hi:number,s:number,c:number,w:number,out:number[])=>{
    if(hi<=lo)return;
    const half=(hi-lo)*.5,mid=(lo+hi)*.5;
    for(let j=0;j<NODES.length;j++){
      const e=mid+half*NODES[j]!,ce=Math.cos(e),ray={x:s*ce,y:Math.sin(e),z:c*ce};
      const along=clamp(dot(d,ray),-1,1);
      // Near intersection with a unit-radius sphere at distance 1/sinR.
      // Cross product avoids catastrophic cancellation for tiny discs.
      const cx=d.y*ray.z-d.z*ray.y,cy=d.z*ray.x-d.x*ray.z,cz=d.x*ray.y-d.y*ray.x;
      const rho2=clamp((cx*cx+cy*cy+cz*cz)/(sinR*sinR));
      const depth=Math.sqrt(1-rho2),radial=along-sinR*depth;
      const nx=(ray.x-d.x*along)/sinR*radial-d.x*(sinR*rho2+along*depth);
      const ny=(ray.y-d.y*along)/sinR*radial-d.y*(sinR*rho2+along*depth);
      const nz=(ray.z-d.z*along)/sinR*radial-d.z*(sinR*rho2+along*depth);
      const weight=w*half*WEIGHTS[j]!*ce*along;
      for(let k=0;k<sources.length;k++){
        const l=sources[k];if(l)out[k]=out[k]!+weight*Math.max(0,nx*l.x+ny*l.y+nz*l.z);
      }
    }
  };
  // Match HF16's bounded angular-column scheme. No per-frame allocations
  // proportional to terrain size; no work in the clear/hidden fast paths.
  const columns=48;
  for(let i=0;i<columns;i++){
    const t=-HALF_PI+Math.PI*(i+.5)/columns;
    const a=polar?azimuth+Math.PI*(2*(i+.5)/columns-1):azimuth+span*Math.sin(t);
    const w=polar?1:Math.cos(t),s=Math.sin(a),c=Math.cos(a),interval=capInterval(d,r,s,c);
    if(!interval)continue;
    const [lo,hi]=interval;
    integrate(lo,hi,s,c,w,full);
    const horizon=profile?Math.max(profile.elevationAt(a),legacyTangentClip?0:-HALF_PI):0;
    const bottom=Math.max(lo,horizon);
    if(bottom>=hi)continue;
    const blocked:Interval[]=[];
    for(const cap of caps){const part=capInterval(cap.d,cap.r,s,c);if(part){const l=Math.max(bottom,part[0]),h=Math.min(hi,part[1]);if(h>l)blocked.push([l,h]);}}
    blocked.sort((a,b)=>a[0]-b[0]);
    let end=bottom;
    for(const [l,h] of blocked){if(l>end)integrate(end,l,s,c,w,exposed);end=Math.max(end,h);}
    integrate(end,hi,s,c,w,exposed);
  }
  return full.map((f,i)=>f>0?clamp(exposed[i]!/f):0);
}

/** HF5R2/3 supply the maximum allowed local gain and the geometric coverage.
 * Replace the independent phase×coverage assumption by their intersection.
 * Each star loses only the extra fraction hidden by the terminator/horizon;
 * no gain can exceed HF5R3. Apply this loss AFTER the exposure knee, which
 * otherwise makes an arbitrarily small illuminated sliver disproportionately
 * bright. The canonical full-disc phase and eclipse calculation are untouched.
 */
export function hostLitReflectionHF5R4(base:HF11R4Reflection,physical:HF14Disc,projectedAngle:number,
  lights:readonly HF11R4ReflectingLight[],albedo:number,palette:HF11R4RGB,
  profile:HF16HorizonProfile|null|undefined,legacyTangentClip:boolean,occultors:readonly HF14Disc[]):Readonly<{
    reflection:HF11R4Reflection;lightFactors:readonly number[]}> {
  const visible=clamp(base.horizon01);
  if(visible>=1||base.visual01<=0||base.physical01<=0)return {reflection:base,lightFactors:lights.map(()=>1)};
  const physicalFractions=hostLitFractionsHF5R4(physical,lights,profile,false,occultors);
  const projectedFractions=hostLitFractionsHF5R4({...physical,angularRadius:projectedAngle},lights,profile,legacyTangentClip);
  const lightFactors=lights.map((_,i)=>clamp(Math.min(physicalFractions[i]!,projectedFractions[i]!)/visible));
  if(lightFactors.every(f=>f===1))return {reflection:base,lightFactors};
  const d=unit(physical.direction);
  if(!d)return {reflection:{...base,physical01:0,visual01:0},lightFactors:lights.map(()=>0)};
  const observer={x:-d.x,y:-d.y,z:-d.z};
  const full=hf11r4Planetshine(physical.angularRadius,HALF_PI,observer,albedo,palette,lights);
  const clipped=hf11r4Planetshine(physical.angularRadius,HALF_PI,observer,albedo,palette,
    lights.map((l,i)=>({...l,gain:l.gain*lightFactors[i]!})));
  const factor=full.physical01>0?clamp(clipped.physical01/full.physical01):0;
  return {reflection:{...base,physical01:base.physical01*factor,visual01:base.visual01*factor,
    color:factor>0?clipped.color:base.color},lightFactors};
}
