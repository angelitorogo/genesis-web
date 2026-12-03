/** HF16 — fixed enclave horizon, sampled from the actual rendered triangle edges.
 * All coordinates are local to the colony. No camera, clock or renderer input. */
export interface HF16Vector {readonly x:number;readonly y:number;readonly z:number}
export interface HF16HorizonProfile {
  readonly elevations:Float64Array;
  readonly minimum:number;
  readonly maximum:number;
  elevationAt(azimuth:number):number;
  /** Optional lazy sector bounds; dense HF16 profiles keep their original path. */
  sectorBounds?(azimuth:number,span:number):{minimum:number;maximum:number};
}
const TAU=2*Math.PI, HALF_PI=Math.PI/2;
const clamp=(v:number,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const wrap=(v:number)=>((v%TAU)+TAU)%TAU;
const dot=(a:HF16Vector,b:HF16Vector)=>a.x*b.x+a.y*b.y+a.z*b.z;
const unit=(v:HF16Vector):HF16Vector|null=>{
  const n=Math.hypot(v.x,v.y,v.z);
  return n>0&&Number.isFinite(n)?{x:v.x/n,y:v.y/n,z:v.z/n}:null;
};

/** A planar triangle reaches its maximum elevation along the boundary of its
 * intersection with a vertical radial half-plane. Rasterizing its edges at
 * fixed azimuths therefore measures the actual mesh silhouette at each sample.
 * The origin is a fixed point above the site's sampled ground, not the camera. */
export function hf16CreateHorizonBuilder(eye:HF16Vector,bins=4096){
  if(!Number.isInteger(bins)||bins<32||bins>16384)throw new RangeError('Resolución de horizonte HF16 inválida');
  const step=TAU/bins, heights=new Float64Array(bins).fill(-HALF_PI);
  const hits=new Uint8Array(bins);
  const sin=new Float64Array(bins),cos=new Float64Array(bins);
  for(let i=0;i<bins;i++){sin[i]=Math.sin(i*step);cos[i]=Math.cos(i*step);}
  const edge=(a:HF16Vector,b:HF16Vector):void=>{
    const ax=a.x-eye.x,ay=a.y-eye.y,az=a.z-eye.z;
    const bx=b.x-eye.x,by=b.y-eye.y,bz=b.z-eye.z;
    if(![ax,ay,az,bx,by,bz].every(Number.isFinite))return;
    if(Math.hypot(ax,az)===0||Math.hypot(bx,bz)===0)return;
    const start=Math.atan2(ax,az), end=Math.atan2(bx,bz);
    const delta=Math.atan2(Math.sin(end-start),Math.cos(end-start));
    // An edge through the eye's vertical axis is radial, not a half-circle.
    if(Math.abs(Math.abs(delta)-Math.PI)<1e-12)return;
    const lo=Math.min(start,start+delta),hi=Math.max(start,start+delta);
    const dx=bx-ax,dy=by-ay,dz=bz-az;
    const scale=Math.max(Math.hypot(ax,az),Math.hypot(bx,bz));
    for(let k=Math.ceil(lo/step-1e-10);k<=Math.floor(hi/step+1e-10);k++){
      const i=((k%bins)+bins)%bins, s=sin[i]!,c=cos[i]!;
      const perpendicular=ax*c-az*s, denominator=dx*c-dz*s;
      const add=(t:number)=>{
        const distance=(ax+dx*t)*s+(az+dz*t)*c;
        if(distance<=scale*1e-12)return;
        heights[i]=Math.max(heights[i]!,Math.atan2(ay+dy*t,distance));hits[i]=1;
      };
      if(Math.abs(denominator)<=scale*1e-14){if(Math.abs(perpendicular)<=scale*1e-14){add(0);add(1);}continue;}
      const t=-perpendicular/denominator;
      if(t>=-1e-10&&t<=1+1e-10)add(clamp(t));
    }
  };
  return {edge,finish():HF16HorizonProfile|null{
    // A native closed body must supply all bearings. Do not invent a horizon
    // if the input is incomplete (e.g. a legacy isolated terrain fragment).
    if(hits.some(h=>h===0))return null;
    const elevations=heights.slice();
    let minimum=HALF_PI,maximum=-HALF_PI;
    for(const v of elevations){minimum=Math.min(minimum,v);maximum=Math.max(maximum,v);}
    return {elevations,minimum,maximum,elevationAt(azimuth:number){
      const sample=wrap(azimuth)/step,index=Math.floor(sample)%bins,t=sample-Math.floor(sample);
      return elevations[index]!*(1-t)+elevations[(index+1)%bins]!*t;
    }};
  }};
}

export interface HF16AngularDisc {readonly id:string;readonly direction:HF16Vector;readonly angularRadius:number;readonly distance:number}
export interface HF16DiscVisibility {readonly available:number;readonly conditional:number}
type Interval=[number,number];
/** At fixed azimuth, intersect the spherical cap with an elevation meridian. */
function interval(d:HF16Vector,r:number,s:number,c:number):Interval|null{
  const a=d.x*s+d.z*c,b=d.y,m=Math.hypot(a,b),cr=Math.cos(r);
  if(m<=0||m<cr)return null;
  const centre=Math.atan2(b,a),half=Math.acos(clamp(cr/m,-1,1));
  const lo=Math.max(-HALF_PI,centre-half),hi=Math.min(HALF_PI,centre+half);
  return hi>lo?[lo,hi]:null;
}
/** Projected photosphere area: ∫ (direction·ray) cos(elevation) de. */
function area(a:number,b:number,lo:number,hi:number):number{
  if(hi<=lo)return 0;
  const w=hi-lo,s=Math.sin(w),sum=hi+lo;
  return Math.max(0,.5*(a*(w+Math.cos(sum)*s)+b*Math.sin(sum)*s));
}

/** Integrate actual azimuth-dependent horizon and the union of foreground
 * stellar/planetary/lunar caps together. Only grazing discs need quadrature;
 * the clear/hidden fast paths have no per-column cost. Deterministic 96
 * columns; vertical intervals and their union are analytic at each column.
 * `opticalTransmission` is HF14's existing full-disc eclipse transmission. */
export function hf16DiscVisibility(star:HF16AngularDisc,occluders:readonly HF16AngularDisc[],
  profile:HF16HorizonProfile,opticalTransmission:number):HF16DiscVisibility{
  const d=unit(star.direction),r=star.angularRadius;
  if(!d||!Number.isFinite(r)||r<=0||r>=HALF_PI)return {available:0,conditional:0};
  const elevation=Math.asin(clamp(d.y,-1,1));
  if(elevation-r>=profile.maximum)return {available:1,conditional:clamp(opticalTransmission)};
  if(elevation+r<=profile.minimum)return {available:0,conditional:0};
  const azimuth=Math.atan2(d.x,d.z),horizontal=Math.hypot(d.x,d.z);
  const polar=Math.sin(r)>=horizontal;
  const span=polar?Math.PI:Math.asin(clamp(Math.sin(r)/horizontal));
  // Avoid integrating discs far from the local silhouette, even if a high
  // mountain somewhere else forced the global fast path to be inconclusive.
  let min:number,max:number;
  if(profile.sectorBounds){
    const bounds=profile.sectorBounds(azimuth,span);min=bounds.minimum;max=bounds.maximum;
  }else{
    const count=profile.elevations.length,step=TAU/count;
    min=Math.min(profile.elevationAt(azimuth-span),profile.elevationAt(azimuth+span));
    max=Math.max(profile.elevationAt(azimuth-span),profile.elevationAt(azimuth+span));
    for(let k=Math.ceil((azimuth-span)/step);k<=Math.floor((azimuth+span)/step);k++){
      const h=profile.elevations[((k%count)+count)%count]!;min=Math.min(min,h);max=Math.max(max,h);
    }
  }
  if(elevation-r>=max)return {available:1,conditional:clamp(opticalTransmission)};
  if(elevation+r<=min)return {available:0,conditional:0};
  const caps=opticalTransmission>0&&opticalTransmission<1?occluders.flatMap(o=>{
    if(o.id===star.id||!(o.distance>0&&o.distance<star.distance)||!(o.angularRadius>0&&o.angularRadius<HALF_PI))return [];
    const u=unit(o.direction);
    return u&&dot(d,u)>Math.cos(r+o.angularRadius)?[{d:u,r:o.angularRadius}]:[];
  }):[];
  let total=0,visible=0,remaining=0;
  const N=96;
  for(let i=0;i<N;i++){
    const t=-HALF_PI+Math.PI*(i+.5)/N;
    const angle=polar?azimuth+Math.PI*(2*(i+.5)/N-1):azimuth+span*Math.sin(t);
    const weight=polar?1:Math.cos(t),s=Math.sin(angle),c=Math.cos(angle);
    const stellar=interval(d,r,s,c);if(!stellar)continue;
    const a=d.x*s+d.z*c,b=d.y,[lo,hi]=stellar;
    total+=weight*area(a,b,lo,hi);
    const bottom=Math.max(lo,profile.elevationAt(angle));if(bottom>=hi)continue;
    const lit=area(a,b,bottom,hi);visible+=weight*lit;
    if(opticalTransmission<=0)continue;
    if(!caps.length){remaining+=weight*lit;continue;}
    const blocked:Interval[]=[];
    for(const cap of caps){const x=interval(cap.d,cap.r,s,c);if(x){const l=Math.max(bottom,x[0]),h=Math.min(hi,x[1]);if(h>l)blocked.push([l,h]);}}
    blocked.sort((x,y)=>x[0]-y[0]);
    let end=bottom,uncovered=0;
    for(const [l,h] of blocked){if(l>end)uncovered+=area(a,b,end,l);end=Math.max(end,h);}
    uncovered+=area(a,b,end,hi);remaining+=weight*uncovered;
  }
  const available=total>0?clamp(visible/total):0;
  if(available<=1e-12)return {available:0,conditional:0};
  if(available>=1-1e-12)return {available:1,conditional:clamp(opticalTransmission)};
  return {available,conditional:clamp(remaining/visible)};
}
