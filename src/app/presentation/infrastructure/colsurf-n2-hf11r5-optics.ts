import {hf11r4Planetshine,hf11r4VisibleFraction,type HF11R4ReflectingLight,type HF11R4Reflection,type HF11R4RGB,type HF11R4Vector} from './colsurf-n2-hf11r4-optics';

/** HF11R5: display exposure, not a physical irradiance correction. The soft
 * knee reveals weak reflected flux without a nonzero floor at zero flux.
 * Visibility is still evaluated with the PHYSICAL disc by HF11R4. */
export function hf11r5Reflection(angle:number,elevation:number,observer:HF11R4Vector,
  albedo:number,palette:HF11R4RGB,lights:readonly HF11R4ReflectingLight[]):HF11R4Reflection {
  const physical=hf11r4Planetshine(angle,elevation,observer,albedo,palette,lights);
  if(physical.physical01<=0)return physical;
  const gain=.16*(-Math.expm1(-Math.pow(physical.physical01/.00012,.23)));
  // Fade the aesthetic lift smoothly at physical contact. No light from a
  // magnified limb which is visible only in the reconstruction.
  const visual01=Math.min(.16,Math.max(physical.visual01,gain*Math.sqrt(physical.horizon01)));
  return {...physical,visual01};
}

/** The actual terrain receives two lights, never the isolated sky pass. */
export function hf11r5ReflectionLights(visual01:number):Readonly<{directional:number;hemisphere:number}>{
  const gain=Number.isFinite(visual01)?Math.max(0,Math.min(.16,visual01)):0;
  return {directional:2.35*gain,hemisphere:1.75*gain};
}

/** Magnified optical first/last contact. Physical contact remains authoritative
 * for irradiance and scientific diagnostics, not for abruptly hiding pixels. */
export function hf11r5OpticalHorizon(elevation:number,extent:number):boolean{
  return Number.isFinite(elevation)&&Number.isFinite(extent)&&extent>0&&extent<Math.PI/2&&elevation> -extent;
}
export function hf11r5OpticalVisibleFraction(elevation:number,extent:number):number{
  return hf11r4VisibleFraction(elevation,extent);
}

/** A dedicated sky depth buffer can use tighter near/far bounds. A visible
 * pixel ray makes at least minRayCos with the camera forward vector. The
 * enclosing radial bounds therefore also conservatively bound its view Z. */
export function hf11r5DepthRange(near:number,far:number,minRayCos:number,
  envelopes:readonly {distance:number;radius:number}[]):Readonly<{near:number;far:number}>|null{
  if(![near,far,minRayCos].every(Number.isFinite)||near<=0||far<=near||minRayCos<=0||minRayCos>1||!envelopes.length)return null;
  if(envelopes.some(e=>!Number.isFinite(e.distance)||!Number.isFinite(e.radius)||e.radius<=0||e.distance<=e.radius))return null;
  const front=Math.min(...envelopes.map(e=>e.distance-e.radius));
  const back=Math.max(...envelopes.map(e=>e.distance+e.radius));
  const n=Math.max(near,front*minRayCos*.9),f=Math.min(far,back*1.05);
  return f>n?{near:n,far:f}:null;
}
