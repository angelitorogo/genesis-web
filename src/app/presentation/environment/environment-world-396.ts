import {volsurf1Province,volsurf1Heat,volsurf1TerrainProvince,volsurf1Atlas} from '../infrastructure/surface-volcanism-volsurf1';
import type {SystemScenePlanetSurfacePresentationSnapshot} from '../system/system-scene-planet-surface-presentation';
import type {SystemSceneMoonPresentationV1} from '../system/system-scene-moon-presentation';
import {createLunarOrbitalSampler39} from '../scientific-body-preview/surface-lunar-orbital-39';
import {surfaceGeologyProfile39,sampleSurfaceGeology39,createSurfaceMineralSampler39,surfaceAtlasStride39,type SurfaceMineralAtlas39,type SurfaceGeologyProfile39} from '../infrastructure/surface-global-geology-39';
import {elevationAtlasHF3,geographicElevationHF3,type LocalWaterContact396} from './environment-elevation-hf3-396';
import {riverDirectionSample395,type RiverNetwork395} from '../infrastructure/surface-rivers-39-5';
import {surfaceCoordinate39,surfaceDirection39,type SurfaceCoordinate39} from '../surface-scene/surface-coordinates-39';
import {sampleEnvironment396,type RegionalGeography396,type RegionalSample396,type Direction396,type EnvironmentFacts396} from './regional-environment-396';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
/** Read-only structural projection also allows headless species queries. */
export interface EnvironmentAtlasSource396 {readonly userData:Readonly<Record<string,unknown>>;readonly image?:unknown;readonly flipY?:boolean}

/** The unchanged 39.2/MOONRELIEF constructor is shared by terrain and map.
 * Pressure in the legacy geometric erosion model is deliberately unchanged. */
export interface EnvironmentPlanetVisual396 {
 readonly planetId:string;readonly surfaceVisualVariantUint32:number;readonly radiusEarth:number;
 readonly opticalSurfaceGravityMetersPerSecondSquared?:number|null;
 readonly surface:Pick<SystemScenePlanetSurfacePresentationSnapshot,'solidSurfaceAvailable'|'geologicalActivityIndex01'|'volcanismIndex01'|'surfaceIceCoverageFraction01'|'surfaceLiquidWaterCoverageFraction01'|'retainedSurfacePressurePascal'|'meanSurfaceTemperatureKelvin'>|null;
 readonly giantAtmosphere:unknown;readonly surfaceStyle:string;
}
export interface EnvironmentMoonVisual396 {
 readonly sourceMoonPresentation?:Omit<SystemSceneMoonPresentationV1,'presentationSeedUint32'>;
 readonly visualVariantUint32:number;readonly radiusEarth:number;readonly presentationVolcanicCoverage01:number;
 readonly presentationIceCoverage01:number;readonly presentationLiquidCoverage01:number;readonly presentationAtmospherePresent:boolean;readonly surfaceStyle:string;
}
const origins398=new WeakMap<SurfaceGeologyProfile39,{planet?:EnvironmentPlanetVisual396;moon?:EnvironmentMoonVisual396}>();
function rememberProfile398(profile:SurfaceGeologyProfile39|null,planet?:EnvironmentPlanetVisual396,moon?:EnvironmentMoonVisual396){
 if(profile)origins398.set(profile,{planet,moon});return profile;
}
const worldSources398=new WeakMap<object,EnvironmentAtlasSource396|null>();
export function environmentOrigin398(world:EnvironmentWorld396){
 const origin=origins398.get(world.profile);return origin&&worldSources398.has(world)?{...origin,source:worldSources398.get(world)??null}:null;
}
export function canonicalSurfaceGeology396(p:EnvironmentPlanetVisual396|undefined,m:EnvironmentMoonVisual396|undefined,map:EnvironmentAtlasSource396|null):SurfaceGeologyProfile39|null{
 const mp=m?.sourceMoonPresentation,ps=p?.surface;
 if(p&&ps?.solidSurfaceAvailable&&p.giantAtmosphere===null)return rememberProfile398(surfaceGeologyProfile39({identity:p.planetId,variant:p.surfaceVisualVariantUint32,
  radiusEarth:p.radiusEarth,gravityMps2:p.opticalSurfaceGravityMetersPerSecondSquared,activity01:ps.geologicalActivityIndex01,volcanism01:ps.volcanismIndex01,
  ice01:ps.surfaceIceCoverageFraction01,liquid01:ps.surfaceLiquidWaterCoverageFraction01,pressurePa:ps.retainedSurfacePressurePascal,temperatureK:ps.meanSurfaceTemperatureKelvin,style:p.surfaceStyle,moon:false}),p);
 if(!m||mp?.version!==1||!mp.sourceMoonIdentity||!Number.isFinite(mp.sourceMassEarth)||mp.sourceMassEarth<=0||!Number.isFinite(mp.sourceEstimatedSurfaceTemperatureKelvin)||mp.sourceEstimatedSurfaceTemperatureKelvin<=0||!mp.sourceGeologyRegime)return null;
 const image=map?.image as {width?:number;height?:number}|undefined;
 const w=image?.width&&image.width>=2?image.width:Number.NaN,h=image?.height&&image.height>=2?image.height:Number.NaN;
 const lunarOrbitalSampler39=createLunarOrbitalSampler39({...mp,presentationSeedUint32:m.visualVariantUint32},w,h,map?.flipY??true);
 return rememberProfile398(surfaceGeologyProfile39({identity:mp.sourceMoonIdentity,variant:m.visualVariantUint32,radiusEarth:m.radiusEarth,gravityMps2:mp.sourceSurfaceGravityEarth*9.80665,
  activity01:mp.sourceGeologicalActivityIndex01,volcanism01:m.presentationVolcanicCoverage01,ice01:m.presentationIceCoverage01,liquid01:m.presentationLiquidCoverage01,
  pressurePa:m.presentationAtmospherePresent?null:0,temperatureK:mp.sourceEstimatedSurfaceTemperatureKelvin,style:m.surfaceStyle,moon:true,lunarOrbitalSampler39}),undefined,m);
}
function readAtlas(map:EnvironmentAtlasSource396|null):SurfaceMineralAtlas39|null{
 const raw=map?.userData['genesisSolidSurfaceSourceVISSURF1'] as Partial<SurfaceMineralAtlas39>|undefined;
 if(!raw||typeof raw.width!=='number'||typeof raw.height!=='number'||!(raw.surfaceClassMask instanceof Uint8Array)||surfaceAtlasStride39(raw.width,raw.height,raw.surfaceClassMask.length)===null)return null;
 return {width:raw.width,height:raw.height,surfaceClassMask:raw.surfaceClassMask,reliefRgba:raw.reliefRgba};
}
/** Per active preview/world. No persistent cache, no access to private VIDA.
 * The atlas and D.3 sampler are the same ones already used for the surface. */
export function createEnvironmentWorld396(facts:EnvironmentFacts396,profile:SurfaceGeologyProfile39,map:EnvironmentAtlasSource396|null){
 const atlas=readAtlas(map),minerals=atlas?createSurfaceMineralSampler39(atlas):null;
 const volcanicAtlas=profile.lunar39?null:volsurf1Atlas(map);
 const lunar=profile.lunar39?.orbital,river=map?.userData['genesisRiverNetwork395'] as Pick<RiverNetwork395,'sample'>|undefined;
 const hydro=elevationAtlasHF3(map?.userData['genesisAqua1ClassAtlas'],atlas?{width:atlas.width,height:atlas.height,mask:atlas.surfaceClassMask}:null,map?.flipY??false);
 const stride=atlas?surfaceAtlasStride39(atlas.width,atlas.height,atlas.surfaceClassMask.length):null;
 const uv=(d:Direction396):readonly [number,number]=>[((Math.atan2(d[2],-d[0])/(2*Math.PI)%1)+1)%1,.5+Math.asin(Math.max(-1,Math.min(1,d[1])))/Math.PI];
 // Same UV interpolation and polar convergence as the canonical mineral sampler.
 const vegetationAt=(u:number,v:number):number|null=>{
  if(!atlas||stride===null)return null;
  const span=atlas.width-1,h=atlas.height,at=(x:number,y:number)=>Number(atlas.surfaceClassMask[Math.min(h-1,Math.max(0,y))*stride+((x%span)+span)%span]===5);
  const tx=u*span,ty=Math.max(0,Math.min(h-1,v*h-.5)),ix=Math.floor(tx),iy=Math.floor(ty),fx=tx-ix,fy=ty-iy;
  const sample=(at(ix,iy)*(1-fx)+at(ix+1,iy)*fx)*(1-fy)+(at(ix,iy+1)*(1-fx)+at(ix+1,iy+1)*fx)*fy;
  const dist=Math.min(v,1-v)*h;if(dist>=1)return sample;
  let pole=0;for(let i=0;i<span;i++)pole+=at(i,v<.5?0:h-1);pole/=span;
  const t=dist*dist*(3-2*dist);return pole*(1-t)+sample*t;
 };
 function geography(c:SurfaceCoordinate39,full=true,contact?:LocalWaterContact396):RegionalGeography396{
  const d=surfaceDirection39(c),[x,y,z]=d,[u,v]=uv(d),a=minerals?.(x,y,z)??null;
  const l=lunar?.(x,y,z),g=sampleSurfaceGeology39(profile,x,y,z,a);
  let liquid=a?.liquid??(l?.liquidMask01!==undefined?clamp(l.liquidMask01):null);const ice=a?.ice??(l?clamp(l.iceMask01):null);
  let coast:number|null=null,inland:number|null=null,stream:number|null=null,vegetation:number|null=null,coastalBoundary:boolean|undefined;
  const hyd=hydro?.query(u,v),r=river?riverDirectionSample395(river,x,y,z,map?.flipY??false):null;
  let elevation=geographicElevationHF3(g?.elevationMeters??null,hyd?.shore??null,hyd?.hydrology??null,hydro?.hasOcean??null,
   facts.liquidCoverage01===0||(hydro?.hasWater===false&&hyd?.hydrology.kind!=='UNKNOWN'&&(facts.liquidCoverage01??0)===0),!!r&&r.distance<r.halfWidth,contact);
  if(!hydro?.hasWater&&!contact&&liquid!==null&&liquid>.5)elevation={elevationMeters:null,elevationReference:'UNKNOWN',waterKind:'UNRESOLVED'};
  if(hyd?.shore!=null||contact)liquid=elevation.waterKind==='LAND'?0:1;
  if(elevation.waterKind==='RIVER')liquid=1;
  if(atlas&&minerals){
   // Continuous weighted neighbourhood on the sphere, not longitude bands.
   // Sample only the existing mask; local lakes and coasts remain authoritative.
   if(full){
    let wet=0,total=0;const lat=c.latitude*Math.PI/180,lon=c.longitude*Math.PI/180;
    for(const angle of [.018,.065,.17])for(let i=0;i<8;i++){
     const bearing=i*Math.PI/4,phi=Math.asin(Math.sin(lat)*Math.cos(angle)+Math.cos(lat)*Math.sin(angle)*Math.cos(bearing));
     const lambda=lon+Math.atan2(Math.sin(bearing)*Math.sin(angle)*Math.cos(lat),Math.cos(angle)-Math.sin(lat)*Math.sin(phi));
     const weight=1/angle;const q=hydro?.wetAt(lambda/(2*Math.PI),.5+phi/Math.PI);wet+=weight*(q!=null?q:minerals(-Math.cos(phi)*Math.cos(lambda),Math.sin(phi),Math.cos(phi)*Math.sin(lambda))?.liquid??0);total+=weight;
    }
    coast=clamp(wet/total*2);
    const h=contact?.hydrology??hyd?.hydrology;
    coastalBoundary=h? (h.kind==='COAST'||h.kind==='ICE_COAST'||(hyd?.shore!=null&&Math.abs(hyd.shore)<.5)):undefined;
    const inlandBasin=elevation.waterKind==='LAKE'||(h?.waterAreaFraction01!=null&&h.waterAreaFraction01<.012);
    if(coastalBoundary)coast=Math.max(coast,.75);
    inland=inlandBasin?(elevation.waterKind==='LAKE'?1:coast):0;
    if(inlandBasin){coast=0;coastalBoundary=false;}
    else if(hydro?.hasOcean===false){inland=coast;coast=0;coastalBoundary=false;}
    stream=river?(r?clamp(1-r.distance/(r.halfWidth+1.2)):0):facts.persistentWater===false?0:null;
   }
   // class 5 is the existing selected vegetation, never new vegetation.
   vegetation=vegetationAt(u,v);
  }
  // Lunar D.3 water is an optical coverage proxy. No physical shoreline or
  // ocean depth can be inferred from it; those values remain unknown.
  // Same class-6 authority as VOLSURF.1; do not repurpose the existing
  // geothermal/biome proxy, temperature, snow or reference elevation.
  const volcanicMinerals=volcanicAtlas?.sample(x,y,z);
  const province=volsurf1Province(volcanicMinerals);
  const volcanicProvince01=province===null?null:liquid!==null&&liquid>.5?0:province;
  const volcanicTerrain01=volsurf1TerrainProvince(profile,volcanicMinerals);
  return {...elevation,volcanicTerrain01:liquid!==null&&liquid>.5?0:volcanicTerrain01,volcanicProvince01,lavaPotential01:volcanicProvince01===null||volcanicTerrain01===null?null:Math.min(volcanicProvince01,volcanicTerrain01)*volsurf1Heat(profile),slope01:g?.slope??null,crater01:g?.primaryCrater01??g?.crater??null,volcanic01:g?.volcanic??null,
   liquid01:liquid,ice01:ice,desert01:a?.desert??null,vegetation01:vegetation,coast01:coast,coastalBoundary,inlandWater01:inland,river01:stream};
 }
 // An equal-area latitude quadrature anchors the altitude anomaly to the
 // reconciled datum. Unresolved inland water/river elevations are excluded,
 // rather than treated as zero. Never mix optical scene heights with metres.
 let sum=0,count=0;for(let i=0;i<64;i++){
  const lat=Math.asin((i+.5)/32-1)*180/Math.PI,lon=(i*137.507764)%360-180;
  const e=geography(surfaceCoordinate39(lat,lon)!,false).elevationMeters;if(e!==null){sum+=e;count++;}
 }
 const meanElevation=count?sum/count:null;
 const sample=(latitude:number,longitude:number,contact?:LocalWaterContact396):RegionalSample396|null=>{
  const c=surfaceCoordinate39(latitude,longitude);return c?sampleEnvironment396(facts,c,geography(c,true,contact),meanElevation):null;
 };
 const world={facts,profile,sample,meanElevation};worldSources398.set(world,map);return world;
}
export type EnvironmentWorld396=ReturnType<typeof createEnvironmentWorld396>;

/** Lightweight read-only colour field for the existing terrain vertices.
 * Sample once at low resolution, then interpolate continuously on the sphere.
 * Keep all mineral palettes and albedo, never add vegetation or geometry. */
export function regionalTone396(world:EnvironmentWorld396):((x:number,y:number,z:number)=>number)|null{
 if(world.profile.lunar39||world.facts.pressurePa===null||world.facts.pressurePa<=0||world.facts.waterVapor01===null)return null;
 const width=24,height=13,values=new Float32Array(width*height);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const s=world.sample(-90+y*180/(height-1),-180+x*360/width);
  values[y*width+x]=s?.humidity01===null||s?.humidity01===undefined?1:1+.065*(s.humidity01-.5);
 }
 return (x,y,z)=>{const l=Math.hypot(x,y,z);if(!l||!Number.isFinite(l))return 1;
  const u=((Math.atan2(z,-x)/(2*Math.PI)+.5)%1+1)%1*width,v=(.5+Math.asin(Math.max(-1,Math.min(1,y/l)))/Math.PI)*(height-1);
  const i=Math.floor(u)%width,j=Math.min(height-1,Math.floor(v)),fx=u-Math.floor(u),fy=v-j,j1=Math.min(height-1,j+1);
  const read=(a:number,b:number)=>values[b*width+(a%width)]??1;
  return (read(i,j)*(1-fx)+read(i+1,j)*fx)*(1-fy)+(read(i,j1)*(1-fx)+read(i+1,j1)*fx)*fy;
 };
}
