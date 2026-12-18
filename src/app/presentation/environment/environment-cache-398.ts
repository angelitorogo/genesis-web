import {environmentOrigin398,type EnvironmentWorld396} from './environment-world-396';
import {surfaceResourceCache398,resourceIdentity398} from '../infrastructure/surface-resource-cache-398';
import type {MapRasters398} from './environment-parallel-398-core';
import {ENVIRONMENT_MAPS_396,ENVIRONMENT_MAP_WIDTH_396,ENVIRONMENT_MAP_HEIGHT_396} from './environment-map-396';
/** Restrict reuse to the identical immutable atlas instance and exact scientific
 * and authorized biological context. No camera or astronomical time in key. */
export function environmentKey398(world:EnvironmentWorld396,kind:'map'|'snow',scope=''):string|null{
 const o=environmentOrigin398(world);if(!o?.source)return null;
 const source=o.source as typeof o.source&{version?:number};
 const profile=world.profile,raw=source.userData;
 return `39.8:${kind}:${scope}:${resourceIdentity398(source)}:${source.version??0}:${source.flipY===true?1:0}:${resourceIdentity398(raw['genesisSolidSurfaceSourceVISSURF1'] as object|undefined)}:${resourceIdentity398(raw['genesisAqua1ClassAtlas'] as object|undefined)}:${resourceIdentity398(raw['genesisRiverNetwork395'] as object|undefined)}:${resourceIdentity398(raw['genesisRiverGroundRestore395'] as object|undefined)}:${o.planet?.planetId??o.moon?.sourceMoonPresentation?.sourceMoonIdentity??''}:${JSON.stringify({...profile,lunar39:profile.lunar39?{style:profile.lunar39.style,surfaceLiquid01:profile.lunar39.surfaceLiquid01}:undefined})}:${JSON.stringify(world.facts)}`;
}
export function validRasters398(rasters:MapRasters398):boolean{
 return ENVIRONMENT_MAPS_396.every(({id})=>{const r=rasters[id];return r&&r.width===ENVIRONMENT_MAP_WIDTH_396&&r.height===ENVIRONMENT_MAP_HEIGHT_396&&r.rgba instanceof Uint8ClampedArray&&r.rgba.length===r.width*r.height*4;});
}
export function rememberRasters398(key:string|null,rasters:MapRasters398):void{
 if(key&&validRasters398(rasters))surfaceResourceCache398.put(key,rasters,Object.values(rasters).reduce((n,r)=>n+r.rgba.byteLength+JSON.stringify(r.legend).length*2+512,0)+key.length*2);
}
