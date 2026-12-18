import {sampleSurfaceGeology39,type SurfaceGeologyProfile39} from './surface-global-geology-39';
import {sampleVolsurf1,volsurf1Atlas,volsurf1Heat,type Volsurf1Sample} from './surface-volcanism-volsurf1';

// Orbital pixels represent many square kilometres. Integrate samples of the
// HF2 local thermal field rather than drawing a second arbitrary lava mask.
// This is an optical reconstruction, not resolved mapping of metre-scale lava.
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(a:number,b:number,v:number)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const fract=(x:number)=>x-Math.floor(x);
const f=Math.fround;
function hash(x:number,y:number,z:number):number{
 // Same highp hash as the local GLSL, with float32 rounding of its inputs.
 x=fract(f(f(x)*f(.1031)));y=fract(f(f(y)*f(.1030)));z=fract(f(f(z)*f(.0973)));
 const d=f(f(f(x*f(y+33.33))+f(y*f(z+33.33)))+f(z*f(x+33.33)));
 x=f(x+d);y=f(y+d);z=f(z+d);
 return fract(f(f(x+y)*z));
}
function noise(x:number,y:number,z:number):number{
 x=f(x);y=f(y);z=f(z);
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);
 const a=smooth(0,1,x-i),b=smooth(0,1,y-j),c=smooth(0,1,z-k);
 const plane=(n:number)=>mix(mix(hash(i,j,n),hash(i+1,j,n),a),mix(hash(i,j+1,n),hash(i+1,j+1,n),a),b);
 return mix(plane(k),plane(k+1),c);
}
export const VOLSURF_ORBITAL_RADIANCE_SCALE_HF3=3.2;
/** CPU counterpart of HF2's local material. Fine detail is sampled in the
 * same body-fixed kilometre domain and seed offset, not the camera frame.
 * The orbital AA footprint is represented by stratified samples; exact
 * subpixel coincidence with a GPU's derivative-based local shader is not
 * implied. Local material and geometry remain completely untouched. */
export function volsurfOrbitalRadianceHF3(s:Volsurf1Sample,seed:number):readonly [number,number,number]{
 if(!(s.province>0&&s.heat>0))return [0,0,0];
 const offset=(seed>>>0)%8191;
 const x=f(s.xKm+offset),y=f(s.yKm-offset*.73),z=f(s.zKm+offset*.41);
 const family=noise(x*.012+17,y*.012+17,z*.012+17);
 const warp=noise(x*.063+4,y*.063+4,z*.063+4);
 const broad=noise(x*.095+warp*2.7,y*.095-warp*1.6,z*.095+warp*.9);
 const channel=Math.abs(broad-(.44+.10*family));
 const aa=.003;
 const flow=1-smooth(.055-aa,.145+aa,channel);
 const fissure=1-smooth(.009,.038+aa,channel);
 const branchField=noise(x*.27+warp*2.4,y*.27-warp*1.7,z*.27+family);
 const branch=(1-smooth(.018,.064+aa,Math.abs(branchField-.5)))*smooth(.15,.55,flow);
 const lowland=1-smooth(.40,.85,s.slope);
 const field=smooth(.25,.68,noise(x*.026+29,y*.026+29,z*.026+29));
 const fine=noise(x*.78+warp*2,y*.78+warp*2,z*.78+warp*2);
 const channelHeat=Math.max(fissure*.98,branch*.86,flow*field*lowland*.91);
 const melt=smooth(.13,.74,Math.max(channelHeat*(.55+.45*smooth(.25,.65,warp)),s.vent*.99))*smooth(0,.24,s.heat);
 const cracks=1-smooth(.018,.075,Math.abs(fine-.49));
 const power=s.province*melt*(.42+.58*smooth(0,.55,s.heat));
 const hot=Math.max(cracks,melt*.72);
 return [power*mix(.65,3.2,hot),power*mix(.055,1.05,hot),power*mix(.002,.045,hot)];
}
export interface VolsurfOrbitalAtlasHF3 {readonly width:number;readonly height:number;readonly rgba:Uint8Array}
/** Use the displayed class atlas (HD when available) and its flipY contract.
 * Fixed bounded resolution, no work per frame or per zoom. Four samples in
 * each texel, evaluated only in eligible provinces. Linear radiance RGBA8. */
export function buildVolsurfOrbitalAtlasHF3(profile:SurfaceGeologyProfile39,source:Parameters<typeof volsurf1Atlas>[0],width=256):VolsurfOrbitalAtlasHF3|null{
 if(profile.lunar39||volsurf1Heat(profile)<=0||!Number.isInteger(width)||width<4||width>256||width%2!==0)return null;
 const atlas=volsurf1Atlas(source);
 if(!atlas?.mask.includes(6))return null;
 const height=width/2,rgba=new Uint8Array(width*height*4);
 let any=false;
 for(let row=0;row<height;row++){
  // CPU row order follows the actual native colour atlas (not geographic v).
  for(let col=0;col<width-1;col++){
   let r=0,g=0,b=0;
   for(const dy of [-.25,.25])for(const dx of [-.25,.25]){
    const u=(col+dx)/(width-1),v=(row+.5+dy)/height;
    const phi=(source?.flipY? .5-v:v-.5)*Math.PI,lambda=u*2*Math.PI;
    const cos=Math.cos(phi),x=-cos*Math.cos(lambda),y=Math.sin(phi),z=cos*Math.sin(lambda);
    const minerals=atlas.sample(x,y,z);
    if(!minerals||minerals.volcanic<=.18||minerals.ice>=.30||minerals.liquid>=.20)continue;
    const geo=sampleSurfaceGeology39(profile,x,y,z,minerals);
    const sample=sampleVolsurf1(profile,minerals,x,y,z,geo?.slope??0);
    if(!sample||sample.heat<=0)continue;
    const radiance=volsurfOrbitalRadianceHF3(sample,profile.seed);
    r+=radiance[0];g+=radiance[1];b+=radiance[2];
   }
   const i=(row*width+col)*4;
   const byte=(value:number)=>Math.round(255*clamp(value/(4*VOLSURF_ORBITAL_RADIANCE_SCALE_HF3)));
   rgba[i]=byte(r);rgba[i+1]=byte(g);rgba[i+2]=byte(b);rgba[i+3]=255;
   any||=rgba[i]!>0;
  }
  rgba.set(rgba.subarray(row*width*4,row*width*4+4),(row*width+width-1)*4);
 }
 return any?{width,height,rgba}:null;
}

