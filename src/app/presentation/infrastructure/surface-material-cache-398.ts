import {colvis3ColonyTerrainAtlasT7k} from './colvis3-colony-terrain-atlas-t7k';
import {colsurf4r6MineralAtlas} from './colsurf4r6-mineral-atlas';
import {surfaceResourceCache398} from './surface-resource-cache-398';
export type MaterialKind398='terrain'|'mineral';
export const materialKey398=(kind:MaterialKind398,seed:number,moon:boolean,size:number)=>`39.8:material:${kind}:${seed}:${moon}:${size}`;
export function materialBytes398(kind:MaterialKind398,seed:number,moon:boolean,size:number):Uint8Array{
 return kind==='terrain'?colvis3ColonyTerrainAtlasT7k(seed,moon,size):colsurf4r6MineralAtlas(seed,moon,size);
}
export function cachedMaterial398(kind:MaterialKind398,seed:number,moon:boolean,size:number):Uint8Array{
 const key=materialKey398(kind,seed,moon,size),cached=surfaceResourceCache398.get<Uint8Array>(key);
 if(cached)return cached;
 const bytes=materialBytes398(kind,seed,moon,size);surfaceResourceCache398.put(key,bytes,bytes.byteLength);return bytes;
}

import {runEnvironment398} from '../environment/environment-parallel-398';
/** The selected body's deterministic local material atlases can be prepared
 * before entering the surface. Existing synchronous callers remain valid. */
export function prewarmMaterial398(seed:number,moon:boolean,cancelled:()=>boolean):void{
 const terrain=materialKey398('terrain',seed,moon,512),mineral=materialKey398('mineral',seed,moon,256);
 if(surfaceResourceCache398.get<Uint8Array>(terrain)&&surfaceResourceCache398.get<Uint8Array>(mineral))return;
 void runEnvironment398({kind:'material',seed,moon},cancelled,5).then(r=>{
  if(cancelled()||r?.kind!=='material')return;
  if(r.terrain instanceof Uint8Array&&r.terrain.length===512*512*4)surfaceResourceCache398.put(terrain,r.terrain,r.terrain.byteLength);
  if(r.mineral instanceof Uint8Array&&r.mineral.length===256*256*4)surfaceResourceCache398.put(mineral,r.mineral,r.mineral.byteLength);
 });
}
