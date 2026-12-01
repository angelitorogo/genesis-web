/** COLSURF.N2-HF11R4: physical observer geometry and bounded visual optics.
 * No Three.js or persistence dependency; angular magnification is never an
 * input to reflected irradiance. All RGB values here are linear. */
export interface HF11R4Vector {readonly x:number;readonly y:number;readonly z:number}
export interface HF11R4RGB {readonly r:number;readonly g:number;readonly b:number}
export interface HF11R4Body {
  readonly id:string;readonly direction:HF11R4Vector;
  readonly distancePlanetRadii:number;readonly physicalAngle:number;readonly visualAngle:number;
}
const clamp=(x:number,lo=0,hi=1)=>Number.isFinite(x)?Math.max(lo,Math.min(hi,x)):lo;
const norm=(v:HF11R4Vector)=>Math.hypot(v.x,v.y,v.z);
const cosine=(a:HF11R4Vector,b:HF11R4Vector)=>clamp((a.x*b.x+a.y*b.y+a.z*b.z)/(norm(a)*norm(b)),-1,1);
export function hf11r4LinearHex(hex:string|undefined):HF11R4RGB {
  const n=/^#[0-9a-f]{6}$/i.test(hex??'')?Number.parseInt(hex!.slice(1),16):0xffffff;
  const linear=(v:number)=>{const s=v/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4;};
  return {r:linear((n>>16)&255),g:linear((n>>8)&255),b:linear(n&255)};
}
/** Far to near, independently of sky mesh size, creation order or projection. */
export function hf11r4FarToNear<T extends Pick<HF11R4Body,'id'|'distancePlanetRadii'>>(bodies:readonly T[]):T[]{
  const distance=(b:T)=>Number.isFinite(b.distancePlanetRadii)&&b.distancePlanetRadii>0?b.distancePlanetRadii:Infinity;
  return [...bodies].sort((a,b)=>{const da=distance(a),db=distance(b);return da===db?a.id.localeCompare(b.id):da>db?-1:1;});
}
/** Only intersecting projected envelopes require a new depth pass. Disjoint
 * bodies can share a pass without losing their physical ordering. */
export function hf11r4SkyBatches<T extends Pick<HF11R4Body,'id'|'distancePlanetRadii'|'direction'|'visualAngle'>>(bodies:readonly T[]):T[][]{
  const batches:T[][]=[];let batch:T[]=[];
  for(const body of hf11r4FarToNear(bodies)){
    const conflict=batch.some(other=>Math.acos(cosine(body.direction,other.direction))<=body.visualAngle+other.visualAngle+1e-6);
    if(conflict){batches.push(batch);batch=[];}
    batch.push(body);
  }
  if(batch.length)batches.push(batch);
  return batches;
}
export function hf11r4Overlap(a:HF11R4Body,b:HF11R4Body):Readonly<{physical:boolean;visual:boolean;foreground:string;separation:number}>|null{
  if(![a.distancePlanetRadii,b.distancePlanetRadii,a.physicalAngle,b.physicalAngle,a.visualAngle,b.visualAngle,norm(a.direction),norm(b.direction)].every(v=>Number.isFinite(v)&&v>0))return null;
  const separation=Math.acos(cosine(a.direction,b.direction));
  return {physical:separation<a.physicalAngle+b.physicalAngle,visual:separation<a.visualAngle+b.visualAngle,
    foreground:hf11r4FarToNear([a,b])[1]!.id,separation};
}
/** Fraction of a circular disc above a straight tangent line, approximation
 * in angular coordinates; continuous at both contacts. */
export function hf11r4VisibleFraction(elevation:number,radius:number):number{
  if(!Number.isFinite(elevation)||!Number.isFinite(radius)||radius<=0)return 0;
  const x=clamp(elevation/radius,-1,1);
  return (Math.acos(-x)+x*Math.sqrt(Math.max(0,1-x*x)))/Math.PI;
}
/** Visual horizon constrained by physical first/last contact. In the partial
 * band, remap the exposed segment to the magnified disc, instead of hiding
 * the whole enlarged disc on the physical last-contact frame. The terrain
 * pass additionally occludes the true topographic silhouette. */
export function hf11r4HorizonCutoff(elevation:number,physical:number,visual:number):number{
  if(![elevation,physical,visual].every(Number.isFinite)||physical<=0||visual<=0)return Math.PI/2;
  if(elevation>=0)return 0;
  if(elevation<=-physical)return Math.max(0,Math.min(Math.PI/2,elevation+visual));
  return Math.max(0,elevation-visual*clamp(elevation/physical,-1,1));
}
export function hf11r4LambertPhase(cosPhase:number):number{
  if(!Number.isFinite(cosPhase)||cosPhase<=-1+1e-12)return 0;
  if(cosPhase>=1-1e-12)return 1;
  const angle=Math.acos(clamp(cosPhase,-1,1));
  return clamp((Math.sin(angle)+(Math.PI-angle)*Math.cos(angle))/Math.PI);
}
/** VISSURF weights are normalized sqrt(flux). Undo that compression for
 * reflected power; apply eclipses afterwards so no light is renormalized. */
export function hf11r4PhysicalWeights(weights:readonly number[]):number[]{
  const powers=weights.map(w=>Number.isFinite(w)&&w>0?w*w:0);
  const sum=powers.reduce((a,b)=>a+b,0);
  return powers.map(p=>sum>0?p/sum:0);
}
export interface HF11R4ReflectingLight {readonly direction:HF11R4Vector;readonly gain:number;readonly colorHex:string}
export interface HF11R4Reflection {
  readonly color:HF11R4RGB;readonly physical01:number;readonly visual01:number;readonly phase01:number;readonly horizon01:number;
}
/** Disk-integrated Lambert approximation. Gain is relative to the reference
 * stellar field of the preview, not W/m². Albedo can be a visual proxy. */
export function hf11r4Planetshine(physicalAngle:number,elevation:number,observerDirection:HF11R4Vector,
  albedo:number,reflectance:HF11R4RGB,lights:readonly HF11R4ReflectingLight[]):HF11R4Reflection{
  const zero={color:{r:0,g:0,b:0},physical01:0,visual01:0,phase01:0,horizon01:0};
  if(![physicalAngle,elevation,albedo,norm(observerDirection)].every(Number.isFinite)||physicalAngle<=0||physicalAngle>=Math.PI/2||norm(observerDirection)<=0)return zero;
  const horizon01=hf11r4VisibleFraction(elevation,physicalAngle);
  let r=0,g=0,b=0,phaseSum=0,weight=0;
  for(const light of lights){
    if(!Number.isFinite(light.gain)||light.gain<=0||!Number.isFinite(norm(light.direction))||norm(light.direction)<=0)continue;
    const phase=hf11r4LambertPhase(cosine(observerDirection,light.direction));
    const gain=light.gain*phase,star=hf11r4LinearHex(light.colorHex);
    phaseSum+=gain;weight+=light.gain;
    r+=gain*star.r;g+=gain*star.g;b+=gain*star.b;
  }
  // Preserve hue but avoid counting the palette's darkness twice with albedo.
  const peak=Math.max(clamp(reflectance.r),clamp(reflectance.g),clamp(reflectance.b),1e-8);
  r*=clamp(reflectance.r)/peak;g*=clamp(reflectance.g)/peak;b*=clamp(reflectance.b)/peak;
  const max=Math.max(r,g,b);
  // Surface incidence is provided by the actual directional light normals.
  // Visibility & grazing attenuation are continuous even for a partial disk.
  const grazing=clamp((elevation+physicalAngle)/(physicalAngle+.12));
  const physical01=clamp(clamp(albedo)*Math.sin(physicalAngle)**2*max*horizon01*grazing);
  return {color:max>1e-12?{r:r/max,g:g/max,b:b/max}:zero.color,physical01,
    visual01:Math.min(.16,physical01*18),phase01:weight>0?clamp(phaseSum/weight):0,horizon01};
}
/** Approximate projected fractional shadow on the host from an intervening
 * moon; use a continuous circular-overlap estimate, not a binary whole-host
 * eclipse. The input and result are physical, independent of presentation. */
export function hf11r4HostShadow(separation:number,radius:number,starAngle:number,distance:number):number{
  if(![separation,radius,starAngle,distance].every(Number.isFinite)||radius<=0||distance<=0||separation<0)return 1;
  const penumbra=Math.max(0,distance*Math.tan(clamp(starAngle,0,.2)));
  const overlap=(a:number)=>{
    if(a<=0||separation>=1+a)return 0;
    if(separation<=Math.abs(1-a))return Math.min(1,a*a);
    const d=separation;
    return clamp((a*a*Math.acos(clamp((d*d+a*a-1)/(2*d*a),-1,1))+
      Math.acos(clamp((d*d+1-a*a)/(2*d),-1,1))-.5*Math.sqrt(Math.max(0,(-d+a+1)*(d+a-1)*(d-a+1)*(d+a+1))))/Math.PI);
  };
  // Penumbral area weighted conservatively; total removed power cannot exceed
  // the projected solid cross-section under uniform parallel irradiation.
  return 1-Math.min(radius*radius, .5*(overlap(Math.max(0,radius-penumbra))+overlap(radius+penumbra)));
}
