import {visibleSnowHF4,type SnowCoverHF4} from './environment-snow-hf4-396';
import type {EnvironmentWorld396,EnvironmentAtlasSource396} from './environment-world-396';
import {surfaceAtlasStride39} from '../infrastructure/surface-global-geology-39';
export const SNOW_WIDTH_HF4=256,SNOW_HEIGHT_HF4=128;
export interface SnowFieldHF4 {readonly width:number;readonly height:number;readonly values:Float32Array}
/** Native spherical UV (u=longitude/360 modulo 1; v=northward).
 * Geographic sampling does not depend on texture LOD or the observer. */
export async function buildSnowFieldHF4(world:Pick<EnvironmentWorld396,'sample'>,cancel:()=>boolean,
 yieldControl:()=>Promise<void>=()=>new Promise(resolve=>setTimeout(resolve,0)),width=SNOW_WIDTH_HF4,height=SNOW_HEIGHT_HF4,project:(s:Pick<SnowCoverHF4,'snow01'|'frost01'>)=>number=visibleSnowHF4):Promise<SnowFieldHF4|null>{
 const values=new Float32Array(width*height);let start=performance.now();
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  if(cancel())return null;
  const s=world.sample(-90+(y+.5)*180/height,(x+.5)*360/width);
  values[y*width+x]=s?project({snow01:s.snow01??null,frost01:s.frost01??null}):0;
  if(performance.now()-start>=6){await yieldControl();start=performance.now();}
 }
 return cancel()?null:{width,height,values};
}
const clamp=(n:number,a=0,b=1)=>Math.max(a,Math.min(b,n));
export function snowAtUVHF4(field:SnowFieldHF4,u:number,v:number):number{
 if(!Number.isFinite(u)||!Number.isFinite(v))return 0;
 const {width:w,height:h,values}=field,x=((u%1+1)%1)*w-.5,y=clamp(v)*h-.5,i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j;
 const at=(a:number,b:number)=>values[clamp(b,0,h-1)*w+((a%w+w)%w)]??0;
 const value=(at(i,j)*(1-fx)+at(i+1,j)*fx)*(1-fy)+(at(i,j+1)*(1-fx)+at(i+1,j+1)*fx)*fy;
 // Longitude is undefined at a pole: blend continuously to its ring mean.
 const polar=clamp(Math.min(v,1-v)*h*2);if(polar>=1)return clamp(value);
 let mean=0;for(let a=0;a<w;a++)mean+=at(a,v<.5?0:h-1);return clamp(mean/w*(1-polar)+value*polar);
}
type Atlas={width:number;height:number;mask:Uint8Array};
function atlasHF4(source:EnvironmentAtlasSource396|null):Atlas|null{
 const detailed=source?.userData['genesisAqua1ClassAtlas'] as Partial<Atlas>|undefined;
 const raw=source?.userData['genesisSolidSurfaceSourceVISSURF1'] as {width?:number;height?:number;surfaceClassMask?:Uint8Array}|undefined;
 for(const a of [detailed,raw?{width:raw.width,height:raw.height,mask:raw.surfaceClassMask}:undefined]){
  if(a&&typeof a.width==='number'&&typeof a.height==='number'&&a.mask instanceof Uint8Array&&surfaceAtlasStride39(a.width,a.height,a.mask.length)!==null)return {width:a.width,height:a.height,mask:a.mask};
 }
 return null;
}
/** Colour-only mask; preserve wet, ice and molten source texels even where
 * the climate grid is coarser. No mutation of the original atlas or river data. */
export function snowRasterHF4(field:SnowFieldHF4,source:EnvironmentAtlasSource396|null,width=512,height=256):Uint8Array{
 const atlas=atlasHF4(source),stride=atlas?surfaceAtlasStride39(atlas.width,atlas.height,atlas.mask.length):null;
 const pixels=new Uint8Array(width*height);
 // Painted orbital rivers use pairs of original pixel index and packed RGB.
 // Project their footprint into the lower-resolution snow mask; leave a
 // conservative dry-albedo buffer instead of painting over a narrow river.
 const restore=source?.userData['genesisRiverGroundRestore395'],image=source?.image as {width?:number;height?:number}|undefined;
 const riverCells=new Set<number>();
 if(restore instanceof Uint32Array&&image&&typeof image.width==='number'&&typeof image.height==='number'&&image.width>1&&image.height>0){
  const iw=image.width,ih=image.height;
  for(let i=0;i+1<restore.length;i+=2){
   const index=restore[i]!;if(index>=iw*ih)continue;
   const u=(index%iw)/(iw-1),rawV=(Math.floor(index/iw)+.5)/ih,v=source?.flipY?1-rawV:rawV;
   const x=Math.floor(u*width)%width,y=clamp(Math.floor(v*height),0,height-1);
   riverCells.add(y*width+x);
  }
 }
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const u=(x+.5)/width,v=(y+.5)/height;
  if(riverCells.has(y*width+x))continue;
  if(atlas&&stride!==null){
   const yy=clamp(Math.floor((source?.flipY?1-v:v)*atlas.height),0,atlas.height-1),xx=Math.floor(u*(atlas.width-1));
   const kind=atlas.mask[yy*stride+xx];if(kind===1||kind===2||kind===6)continue;
  }
  pixels[y*width+x]=Math.round(255*snowAtUVHF4(field,u,v));
 }
 return pixels;
}
