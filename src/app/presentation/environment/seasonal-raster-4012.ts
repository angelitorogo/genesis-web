/** Derived and disposable raster, never written to the scientific map cache.
 * RG: cold/warm snow optical deltas on land, B: existing vegetation mask.
 * Water uses A=1 and R=baseline temperature encoding; all other channels zero. */
import {seasonalSnowOptical4012} from './seasonal-local-snow-4012-hf1';
import {snowRasterHF4,snowAtUVHF4,type SnowFieldHF4} from './environment-snow-raster-hf4-396';
import {surfaceClassAtlases399,surfaceAtlasStride39} from '../infrastructure/surface-global-geology-39';
import type {EnvironmentWorld396,EnvironmentAtlasSource396} from './environment-world-396';
import {clamp4012,vegetationEligible4012,waterIce4012} from './seasonal-climate-4012';
export const SEASON_WIDTH_4012=512,SEASON_HEIGHT_4012=256;
export async function buildSeasonalRaster4012(world:EnvironmentWorld396,source:EnvironmentAtlasSource396,amplitude:number,confirmedVegetation:boolean,cancel:()=>boolean,
 yieldControl:()=>Promise<void>=()=>new Promise(resolve=>setTimeout(resolve,0)),width=128,height=64,outWidth=SEASON_WIDTH_4012,outHeight=SEASON_HEIGHT_4012):Promise<Uint8Array|null>{
 if(!Number.isFinite(amplitude)||amplitude<=0)return null;
 const {displayed:atlas,flipY}=surfaceClassAtlases399(source);if(!atlas)return null;
 const stride=surfaceAtlasStride39(atlas.width,atlas.height,atlas.surfaceClassMask.length);if(stride===null)return null;
 const field=():SnowFieldHF4=>({width,height,values:new Float32Array(width*height)});
 const base=field(),cold=field(),warm=field(),vegetation=field(),wet=field(),waterTemperature=field();
 let start=performance.now();
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  if(cancel())return null;
  const i=y*width+x,lat=-90+(y+.5)*180/height,lon=(x+.5)*360/width;
  const [b,c,w]=world.sampleSeasonal4012(lat,lon,[0,-amplitude,amplitude]);
  if(b&&c&&w&&b.localTemperatureResolved){
   base.values[i]=seasonalSnowOptical4012({snow01:b.snow01??null,frost01:b.frost01??null,existingIce01:b.existingIce01??null});
   // Unknown endpoint is neutral, never clears a known snow region.
   cold.values[i]=c.snow01==null?base.values[i]!:seasonalSnowOptical4012({snow01:c.snow01,frost01:c.frost01??null,existingIce01:c.existingIce01??null});
   warm.values[i]=w.snow01==null?base.values[i]!:seasonalSnowOptical4012({snow01:w.snow01,frost01:w.frost01??null,existingIce01:w.existingIce01??null});
   vegetation.values[i]=Number(b.waterKind==='LAND'&&(vegetationEligible4012(world.facts,b)||confirmedVegetation));
   const potential=waterIce4012(world.facts,b,-amplitude);
   if(potential!==null&&potential>0&&b.temperatureK!==null){wet.values[i]=1;waterTemperature.values[i]=clamp4012((b.temperatureK-258)/(10+amplitude));}
  }
  if(performance.now()-start>7){await yieldControl();start=performance.now();}
 }
 if(cancel())return null;
 // Same original class/river exclusions and spherical interpolation as HF6.
 const original=snowRasterHF4(base,source,outWidth,outHeight),winter=snowRasterHF4(cold,source,outWidth,outHeight),summer=snowRasterHF4(warm,source,outWidth,outHeight);
 const rgba=new Uint8Array(outWidth*outHeight*4);
 for(let y=0;y<outHeight;y++)for(let x=0;x<outWidth;x++){
  const u=(x+.5)/outWidth,v=(y+.5)/outHeight,i=y*outWidth+x,j=i*4;
  const sy=Math.min(atlas.height-1,Math.floor((flipY?1-v:v)*atlas.height)),sx=Math.floor(u*(atlas.width-1));
  const kind=atlas.surfaceClassMask[sy*stride+sx];
  if(kind===1){const eligible=snowAtUVHF4(wet,u,v);if(eligible>.95){rgba[j]=Math.round(255*clamp4012(snowAtUVHF4(waterTemperature,u,v)/eligible));rgba[j+3]=255;}continue;}
  if(kind===2||kind===6)continue;
  rgba[j]=Math.max(0,winter[i]!-original[i]!);rgba[j+1]=Math.max(0,original[i]!-summer[i]!);
  if(kind===5)rgba[j+2]=Math.round(255*snowAtUVHF4(vegetation,u,v));
 }
 return cancel()?null:rgba;
}
