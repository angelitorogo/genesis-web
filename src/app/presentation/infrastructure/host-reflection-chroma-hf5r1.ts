import {hf11r4LambertPhase,hf11r4LinearHex,type HF11R4RGB,type HF11R4Vector,type HF11R4ReflectingLight} from './colsurf-n2-hf11r4-optics';

/** Display chroma only. Never participates in physical irradiance or HF5 gains. */
export const HOST_LUMA_HF5R1={r:.2126,g:.7152,b:.0722} as const;
export const hostLumaHF5R1=(c:HF11R4RGB)=>c.r*HOST_LUMA_HF5R1.r+c.g*HOST_LUMA_HF5R1.g+c.b*HOST_LUMA_HF5R1.b;
const dot=(a:HF11R4Vector,b:HF11R4Vector)=>a.x*b.x+a.y*b.y+a.z*b.z;
const unit=(v:HF11R4Vector):HF11R4Vector|null=>{const n=Math.hypot(v.x,v.y,v.z);return n>0&&Number.isFinite(n)?{x:v.x/n,y:v.y/n,z:v.z/n}:null;};
const linear=(b:number)=>{const s=b/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4;};
interface Sample {readonly normal:HF11R4Vector;readonly area:number;readonly color:HF11R4RGB}
export interface HostAtlasChromaHF5R1 {readonly samples:readonly Sample[];readonly mean:HF11R4RGB}
/** Fixed bounded sampling of the already generated base RGBA atlas. Three's
 * SphereGeometry UV convention; no GPU readback, regeneration or LOD dependence.
 * The baseline texture stays authoritative even when GASVIS installs a new LOD. */
export function sampleHostAtlasHF5R1(data:Uint8Array|Uint8ClampedArray,width:number,height:number,flipY:boolean):HostAtlasChromaHF5R1|null{
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||data.length!==width*height*4)return null;
  const columns=Math.min(24,width),rows=Math.min(12,height),samples:Sample[]=[];
  let r=0,g=0,b=0,total=0;
  for(let j=0;j<rows;j++){
    const v=(j+.5)/rows,theta=Math.PI*v,area=Math.sin(theta),y=Math.min(height-1,Math.floor((flipY?v:1-v)*height));
    for(let i=0;i<columns;i++){
      const u=(i+.5)/columns,phi=2*Math.PI*u,x=Math.min(width-1,Math.floor(u*width)),k=(y*width+x)*4;
      const color={r:linear(data[k]!),g:linear(data[k+1]!),b:linear(data[k+2]!)};
      samples.push({normal:{x:-Math.cos(phi)*area,y:Math.cos(theta),z:Math.sin(phi)*area},area,color});
      r+=area*color.r;g+=area*color.g;b+=area*color.b;total+=area;
    }
  }
  return total>0?{samples,mean:{r:r/total,g:g/total,b:b/total}}:null;
}
/** Approximate illuminated observable hemisphere in body-local coordinates.
 * Use the existing analytic Lambert phase to weight stars, not the sampled
 * brightness; small crescent weights fade to the atlas mean smoothly. */
export function hostIlluminatedTintHF5R1(atlas:HostAtlasChromaHF5R1,observer:HF11R4Vector,lights:readonly HF11R4ReflectingLight[]):HF11R4RGB|null{
  const eye=unit(observer);if(!eye)return null;
  let r=0,g=0,b=0;
  for(const light of lights){
    const sun=unit(light.direction);if(!sun||!Number.isFinite(light.gain)||light.gain<=0)continue;
    const gain=light.gain*hf11r4LambertPhase(dot(eye,sun));if(!(gain>0))continue;
    let sr=0,sg=0,sb=0,w=0;
    for(const sample of atlas.samples){
      const weight=sample.area*Math.max(0,dot(sample.normal,eye))*Math.max(0,dot(sample.normal,sun));
      sr+=weight*sample.color.r;sg+=weight*sample.color.g;sb+=weight*sample.color.b;w+=weight;
    }
    // Regularization below ~one quadrature sample avoids discontinuities at
    // first/last illuminated sliver; it does not create flux at zero phase.
    const prior=.12,denominator=w+prior,star=hf11r4LinearHex(light.colorHex);
    r+=gain*star.r*(sr+prior*atlas.mean.r)/denominator;
    g+=gain*star.g*(sg+prior*atlas.mean.g)/denominator;
    b+=gain*star.b*(sb+prior*atlas.mean.b)/denominator;
  }
  const peak=Math.max(r,g,b);
  return peak>1e-12&&Number.isFinite(peak)?{r:r/peak,g:g/peak,b:b/peak}:null;
}
/** Recolour existing reflected PBR lights without changing their scalar gain
 * or neutral-surface luminance. For an extreme spectrum, mix toward a neutral
 * of the same luminance to bound the RGB channels (linear HDR, max 3). */
export function hostLightChromaHF5R1(tint:HF11R4RGB,reference:HF11R4RGB):HF11R4RGB{
  const y=hostLumaHF5R1(reference),source=hostLumaHF5R1(tint);
  if(!(source>1e-12)||!(y>=0)||!Number.isFinite(y))return reference;
  const scale=y/source,peak=Math.max(tint.r,tint.g,tint.b)*scale;
  const blend=peak>3?Math.max(0,Math.min(1,(3-y)/(peak-y))):1;
  return {r:y+(tint.r*scale-y)*blend,g:y+(tint.g*scale-y)*blend,b:y+(tint.b*scale-y)*blend};
}
/** CPU reference of the GLSL chroma-only recovery. Strong incident chroma
 * dominates the display lift, but texture luminance, relief and part of the
 * original material chroma remain. The HF5 contribution's luminance is exact. */
export function hostTerrainChromaHF5R1(material:HF11R4RGB,tint:HF11R4RGB,reference:HF11R4RGB):HF11R4RGB{
  const peak=Math.max(tint.r,tint.g,tint.b),minimum=Math.min(tint.r,tint.g,tint.b);
  const mix=peak>1e-12?.85*(1-minimum/peak):0,y=hostLumaHF5R1(material);
  const response={r:(material.r*(1-mix)+y*mix)*tint.r,g:(material.g*(1-mix)+y*mix)*tint.g,b:(material.b*(1-mix)+y*mix)*tint.b};
  const target=hostLumaHF5R1({r:material.r*reference.r,g:material.g*reference.g,b:material.b*reference.b});
  const current=hostLumaHF5R1(response);
  if(!(current>1e-12))return {r:0,g:0,b:0};
  const s=target/current;return {r:response.r*s,g:response.g*s,b:response.b*s};
}
