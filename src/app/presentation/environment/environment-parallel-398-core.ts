import {buildSeasonalRaster4012} from './seasonal-raster-4012';
import {buildGasvisNativeAtlasHF3,type GasvisNativeRequestHF3} from '../system/system-scene-giant-atmosphere-native-gasvis1-hf3';
import type {SystemSceneGiantAtmosphereTextureData} from '../system/system-scene-giant-atmosphere-texture';
import {canonicalSurfaceGeology396,createEnvironmentWorld396,environmentOrigin398,type EnvironmentWorld396,type EnvironmentAtlasSource396,type EnvironmentPlanetVisual396,type EnvironmentMoonVisual396} from './environment-world-396';
import type {EnvironmentFacts396} from './regional-environment-396';
import {riverSampler398,type RiverNetwork395} from '../infrastructure/surface-rivers-39-5';
import {mapGrid396,mapPixels396,ENVIRONMENT_MAPS_396,type EnvironmentMap396} from './environment-map-396';
import {terrainPlan398,terrainTransfers398,type TerrainInput398,type TerrainPlan398} from '../infrastructure/surface-chunks-398';
import {runAtlasJobPERF1,type PerfAtlasJob39,type PerfAtlasResult39} from '../infrastructure/surface-perf1-atlas-39';
import {colvis3ColonyTerrainAtlasT7k} from '../infrastructure/colvis3-colony-terrain-atlas-t7k';
import {colsurf4r6MineralAtlas} from '../infrastructure/colsurf4r6-mineral-atlas';
import {buildSnowFieldHF4,snowRasterHF4} from './environment-snow-raster-hf4-396';
import {snowSurfaceOpacityHF6} from './environment-snow-morphology-hf6-396';
export interface EnvironmentInput398 {facts:EnvironmentFacts396;planet?:EnvironmentPlanetVisual396;moon?:EnvironmentMoonVisual396;source:EnvironmentAtlasSource396|null;river?:Pick<RiverNetwork395,'span'|'height'|'reaches'>}
export function environmentInput398(facts:EnvironmentFacts396,planet:EnvironmentPlanetVisual396|undefined,moon:EnvironmentMoonVisual396|undefined,map:EnvironmentAtlasSource396|null):EnvironmentInput398{
 const raw=map?.userData;const river=raw?.['genesisRiverNetwork395'] as RiverNetwork395|undefined;
 const semantic=raw?.['genesisSolidSurfaceSourceVISSURF1'] as {width?:number;height?:number;surfaceClassMask?:Uint8Array|null;reliefRgba?:Uint8Array|null}|undefined;
 const detail=raw?.['genesisAqua1ClassAtlas'] as {width?:number;height?:number;mask?:Uint8Array}|undefined;
 const source=map?{flipY:map.flipY,image:map.image?{width:(map.image as {width?:number}).width,height:(map.image as {height?:number}).height}:undefined,userData:{genesisSolidSurfaceSourceVISSURF1:semantic?{width:semantic.width,height:semantic.height,surfaceClassMask:semantic.surfaceClassMask,reliefRgba:semantic.reliefRgba}:undefined,genesisAqua1ClassAtlas:detail?{width:detail.width,height:detail.height,mask:detail.mask}:undefined,genesisRiverGroundRestore395:raw?.['genesisRiverGroundRestore395']}}:null;
 const p=planet?{planetId:planet.planetId,surfaceVisualVariantUint32:planet.surfaceVisualVariantUint32,radiusEarth:planet.radiusEarth,opticalSurfaceGravityMetersPerSecondSquared:planet.opticalSurfaceGravityMetersPerSecondSquared,surface:planet.surface,giantAtmosphere:planet.giantAtmosphere,surfaceStyle:planet.surfaceStyle}:undefined;
 const m=moon?{...(moon.compactSurface417HF5?{compactSurface417HF5:moon.compactSurface417HF5}:{}),sourceMoonPresentation:moon.sourceMoonPresentation,visualVariantUint32:moon.visualVariantUint32,radiusEarth:moon.radiusEarth,presentationVolcanicCoverage01:moon.presentationVolcanicCoverage01,presentationIceCoverage01:moon.presentationIceCoverage01,presentationLiquidCoverage01:moon.presentationLiquidCoverage01,presentationAtmospherePresent:moon.presentationAtmospherePresent,surfaceStyle:moon.surfaceStyle}:undefined;
 return {facts,planet:p,moon:m,source,river:river?{span:river.span,height:river.height,reaches:river.reaches}:undefined};
}
export function inputForWorld398(world:EnvironmentWorld396):EnvironmentInput398|null{
 const origin=environmentOrigin398(world);return origin?environmentInput398(world.facts,origin.planet,origin.moon,origin.source):null;
}
export function restoreEnvironment398(input:EnvironmentInput398){
 const source=input.source?{...input.source,userData:{...input.source.userData,genesisRiverNetwork395:input.river?{...input.river,...riverSampler398(input.river.span,input.river.height,input.river.reaches)}:undefined}}:null;
 const profile=canonicalSurfaceGeology396(input.planet,input.moon,source);
 return profile?createEnvironmentWorld396(input.facts,profile,source):null;
}
export type MapRasters398=Readonly<Record<EnvironmentMap396,ReturnType<typeof mapPixels396>>>;
export type Job398={kind:'gasvis';input:GasvisNativeRequestHF3}|{kind:'map'|'snow';input:EnvironmentInput398}|{kind:'seasonal';input:EnvironmentInput398;amplitude:number;confirmedVegetation:boolean}|{kind:'terrain';input:TerrainInput398}|{kind:'atlas';input:PerfAtlasJob39}|{kind:'material';seed:number;moon:boolean};
export type Result398={kind:'gasvis';atlas:SystemSceneGiantAtmosphereTextureData}|{kind:'map';rasters:MapRasters398}|{kind:'snow';pixels:Uint8Array}|{kind:'seasonal';pixels:Uint8Array}|{kind:'terrain';plan:TerrainPlan398}|{kind:'atlas';result:PerfAtlasResult39}|{kind:'material';terrain:Uint8Array;mineral:Uint8Array};
export async function executeEnvironment398(job:Job398):Promise<Result398>{
 if(job.kind==='gasvis')return {kind:'gasvis',atlas:buildGasvisNativeAtlasHF3(job.input)};
 if(job.kind==='terrain')return {kind:'terrain',plan:terrainPlan398(job.input)};
 if(job.kind==='atlas')return {kind:'atlas',result:runAtlasJobPERF1(job.input)};
 if(job.kind==='material')return {kind:'material',terrain:colvis3ColonyTerrainAtlasT7k(job.seed,job.moon,512),mineral:colsurf4r6MineralAtlas(job.seed,job.moon,256)};
 const world=restoreEnvironment398(job.input);if(!world)throw new Error('Contexto ambiental no disponible');
 if(job.kind==='seasonal'){const pixels=job.input.source?await buildSeasonalRaster4012(world,job.input.source,job.amplitude,job.confirmedVegetation,()=>false,()=>Promise.resolve()):null;if(!pixels)throw new Error('Máscara estacional no disponible');return {kind:'seasonal',pixels};}
 if(job.kind==='map'){const grid=mapGrid396(world);const rasters=Object.fromEntries(ENVIRONMENT_MAPS_396.map(m=>[m.id,mapPixels396(grid,m.id,world.facts.biology!==null)])) as Record<EnvironmentMap396,ReturnType<typeof mapPixels396>>;return {kind:'map',rasters};}
 const field=await buildSnowFieldHF4(world,()=>false,()=>Promise.resolve(),256,128,snowSurfaceOpacityHF6);
 if(!field)throw new Error('Cobertura nival no disponible');
 return {kind:'snow',pixels:snowRasterHF4(field,job.input.source,512,256)};
}

export function resultTransfers398(result:Result398):ArrayBuffer[]{
 switch(result.kind){case 'gasvis':return [result.atlas.albedoRgba.buffer as ArrayBuffer,...(result.atlas.upperHazeRgba?[result.atlas.upperHazeRgba.buffer as ArrayBuffer]:[])];case 'terrain':return terrainTransfers398(result.plan);case 'map':return Object.values(result.rasters).map(r=>r.rgba.buffer as ArrayBuffer);case 'seasonal':case 'snow':return [result.pixels.buffer as ArrayBuffer];case 'material':return [result.terrain.buffer as ArrayBuffer,result.mineral.buffer as ArrayBuffer];case 'atlas':return [...(result.result.shore?[result.result.shore.buffer as ArrayBuffer]:[]),...(result.result.albedo?[result.result.albedo.buffer as ArrayBuffer]:[])];}
}
