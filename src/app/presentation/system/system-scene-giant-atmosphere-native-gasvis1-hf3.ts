import type { SystemSceneGiantAtmospherePresentationSnapshot } from './system-scene-giant-atmosphere-presentation';
import {buildSystemSceneGiantAtmosphereTextureV1, type SystemSceneGiantAtmosphereTextureData} from './system-scene-giant-atmosphere-texture';

export type GasvisHighWidthHF3 = 1024 | 2048;
export interface GasvisNativeRequestHF3 {
  readonly seed: number;
  readonly atmosphere: SystemSceneGiantAtmospherePresentationSnapshot;
  readonly width: GasvisHighWidthHF3;
}
export function gasvisHighWidthHF3(pixels:number,previous:GasvisHighWidthHF3|0,maxTextureSize=2048):GasvisHighWidthHF3|0 {
  if(!Number.isFinite(pixels)||pixels<0||!Number.isFinite(maxTextureSize)||maxTextureSize<1024)return 0;
  // Projected disc diameter in CSS pixels. Hysteresis prevents churn while
  // orbiting, resizing, or travelling through a small zoom interval.
  if(maxTextureSize>=2048&&pixels>=(previous===2048?640:800))return 2048;
  if(pixels>=(previous!==0?270:380))return 1024;
  return 0;
}
export function gasvisNativeKeyHF3(input:GasvisNativeRequestHF3):string {
  // The actual canonical visual seed is shared by fiche/system/host. All
  // snapshot fields participate, so incompatible reconstructions never alias.
  const a=input.atmosphere;
  return `GASVIS.HF3|${input.seed>>>0}|${input.width}|${JSON.stringify(Object.entries(a).sort(([x],[y])=>x.localeCompare(y)))}`;
}
export function gasvisNativeBytesHF3(data:SystemSceneGiantAtmosphereTextureData):number {
  return data.albedoRgba.byteLength+(data.upperHazeRgba?.byteLength??0);
}
export function validGasvisNativeHF3(input:GasvisNativeRequestHF3,data:SystemSceneGiantAtmosphereTextureData):boolean {
  const bytes=input.width*input.width*2;
  return data.version===1&&data.seedUint32===input.seed&&data.width===input.width&&data.height===input.width/2&&
    data.albedoRgba instanceof Uint8Array&&data.albedoRgba.byteLength===bytes&&
    (input.atmosphere.presentationUpperHaze01>0.06
      ? data.upperHazeRgba instanceof Uint8Array&&data.upperHazeRgba.byteLength===bytes
      : data.upperHazeRgba===null);
}
export function buildGasvisNativeAtlasHF3(input:GasvisNativeRequestHF3):SystemSceneGiantAtmosphereTextureData {
  if((input.width!==1024&&input.width!==2048)||!Number.isInteger(input.seed)||input.seed<0||input.seed>0xffffffff)
    throw new RangeError('GASVIS.HF3 requires a valid canonical seed and 1024/2048 atlas.');
  // Direct evaluation of exactly the HF2 palette, family, band boundaries,
  // cloud/spiral shapes and continuous flow at each target texel. No new noise,
  // new storms, or changes to the old initial atlas/refiner contracts.
  return buildSystemSceneGiantAtmosphereTextureV1({systemIdentity:'GASVIS.HF3',planetId:'native-atlas',
    visualSeedUint32:input.seed,atmosphere:input.atmosphere,width:input.width,height:input.width/2,nativeSamplingHF3:true});
}
