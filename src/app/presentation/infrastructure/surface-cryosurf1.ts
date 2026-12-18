import {surfaceClassAtlases399,surfaceAtlasStride39} from './surface-global-geology-39';

/** CRYOSURF.1 is an optical reconstruction, not new ice coverage or climate.
 * Class 2 is the real ice atlas. A classified icy world may also have cold
 * mineral land; give it a weaker optical correction, never label it ice. */
export interface CryosurfMask1 {
 readonly width:number;readonly height:number;readonly data:Uint8Array;
 readonly flipY:boolean;readonly icePixels:number;readonly coldMineralPixels:number;
}
type CryosurfEnvironment1=Readonly<{moon:boolean;surfaceStyle:string;iceCoverage01:number;temperatureKelvin:number|null}>;
type AtlasSource1={readonly userData:Readonly<Record<string,unknown>>;readonly flipY?:boolean};
export function buildCryosurfMask1(environment:CryosurfEnvironment1|undefined,source:AtlasSource1|null|undefined):CryosurfMask1|null{
 if(!environment||environment.moon||!source)return null;
 const style=environment.surfaceStyle.toLowerCase();
 const explicitIce=style==='icy';
 if(style==='gaseous'||style==='volcanic'||(!explicitIce&&!(environment.iceCoverage01>=.65)))return null;
 const coldMineral=explicitIce&&environment.temperatureKelvin!==null&&Number.isFinite(environment.temperatureKelvin)&&environment.temperatureKelvin<=180&&environment.temperatureKelvin>0;
 const {displayed,flipY}=surfaceClassAtlases399(source);
 if(!displayed)return null;
 const stride=surfaceAtlasStride39(displayed.width,displayed.height,displayed.surfaceClassMask.length)!;
 const a={width:displayed.width,height:displayed.height,mask:displayed.surfaceClassMask,stride};
 const data=new Uint8Array(a.width*a.height);
 let icePixels=0,coldMineralPixels=0;
 for(let y=0;y<a.height;y++){
  for(let x=0;x<a.width-1;x++){
   const k=a.mask[y*a.stride+x];
   if(k===2){data[y*a.width+x]=255;icePixels++;}
   else if(coldMineral&&(k===3||k===4)){data[y*a.width+x]=166;coldMineralPixels++;}
  }
  // Exact seam duplication, also for compact masks without the last column.
  data[(y+1)*a.width-1]=data[y*a.width]!;
 }
 return icePixels+coldMineralPixels?{width:a.width,height:a.height,data,flipY,icePixels,coldMineralPixels}:null;
}
