import {snowCoverHF4} from './environment-snow-hf4-396';
/** GENESIS 39.6 · read-only regional reconstruction. No generator, persistence,
 * time-of-day, camera or render state is permitted to enter this contract. */
import type {Vida6HabitatKind,Vida6Species} from '../../domain/life/vida6-ecosystems-species';
import {surfaceCoordinate39,surfaceDirection39,type SurfaceCoordinate39} from '../surface-scene/surface-coordinates-39';
import type {ElevationReference396,WaterKind396} from './environment-elevation-hf3-396';
export const ENVIRONMENT_VERSION_396='39.6/v1' as const;
export type Direction396=readonly [number,number,number];
export type HabitatSpecies396=Pick<Vida6Species,'habitat'|'nutrition'|'group'>;
export interface TideSource396 {readonly id:string;readonly massEarth:number;readonly distanceKm:number;readonly eccentricity?:number;readonly fixedDirection?:Direction396}
export interface EnvironmentFacts396 {
 /** Independent lunar gas column only; never conditional candidate chemistry. */
 readonly lunarMolecularGases419?:readonly {readonly gas:string;readonly moleFraction01:number}[];
 readonly temperatureK:number|null;readonly referenceInsolationEarth:number|null;readonly tiltDegrees:number|null;
 readonly pressurePa:number|null;readonly gravity:number|null;readonly radiusEarth:number;
 readonly redistribution01:number|null;readonly eccentricity:number|null;readonly spinHours:number|null;
 readonly seasonalK:number|null;readonly diurnalK:number|null;readonly heatCapacity?:number|null;
 readonly waterVapor01:number|null;readonly persistentWater:boolean|null;readonly liquidCoverage01:number|null;
 readonly tidalHeating01:number|null;readonly tides:readonly TideSource396[];
 readonly rotation:'FREE'|'STAR_LOCKED'|'PLANET_LOCKED'|'LOCK_UNRESOLVED';
 /** Fixed reconstructed longitude of one dominant resolved stellar source. */
 readonly fixedStarDirection?:Direction396;readonly sourceCount:number;
 /** 41.2: unique orbital host at CT-0, only a geometric diagnostic in a
  * multiple system. Never use this as a total irradiance/climate source. */
 readonly lockedHostDirection412?:Direction396;
 readonly biology:readonly HabitatSpecies396[]|null;readonly surfaceLife:boolean|null;
 readonly subsurfacePotential:boolean|null;readonly pressureBasis:'MODELED'|'VACUUM'|'UNKNOWN';
}
export interface RegionalGeography396 {
 readonly elevationMeters:number|null;readonly elevationReference?:ElevationReference396;readonly waterKind?:WaterKind396;readonly slope01:number|null;readonly crater01:number|null;
 readonly volcanicProvince01?:number|null;readonly lavaPotential01?:number|null;readonly volcanicTerrain01?:number|null;
 readonly volcanic01:number|null;readonly liquid01:number|null;readonly ice01:number|null;readonly desert01:number|null;
 readonly vegetation01:number|null;readonly coast01:number|null;readonly coastalBoundary?:boolean;readonly inlandWater01:number|null;readonly river01:number|null;
}
export interface LockedExposure412 {
 readonly basis:'SINGLE_RECONSTRUCTION'|'HOST_ONLY'|'UNRESOLVED';
 readonly elevationDegrees:number|null;
 readonly zone:'ILLUMINATED'|'TERMINATOR'|'DARK'|'UNRESOLVED';
}
export interface RegionalSample396 extends SurfaceCoordinate39 {
 readonly elevationMeters:number|null;readonly elevationReference?:ElevationReference396;readonly waterKind?:WaterKind396;readonly temperatureK:number|null;readonly globalReferenceK:number|null;readonly localTemperatureResolved:boolean;readonly minimumK:number|null;readonly maximumK:number|null;
 readonly irradiationEarth:number|null;readonly exposureRelative:number|null;readonly lockedExposure412?:LockedExposure412;readonly humidity01:number|null;readonly aridity01:number|null;
 readonly waterInfluence01:number|null;readonly coast01:number|null;readonly river01:number|null;readonly continentality01:number|null;
 readonly tidalScaleMeters:number|null;readonly tidalPotentialM2S2:number|null;readonly intertidalPotential:boolean|null;
 readonly volcanicProvince01?:number|null;readonly lavaPotential01?:number|null;readonly volcanicTerrain01?:number|null;
 readonly geothermal01:number|null;readonly subsurfacePotential:boolean|null;readonly region:string;readonly weights:readonly {label:string;weight:number}[];
 readonly biome:string|null;readonly biomes:readonly {label:string;weight:number}[];
 readonly snow01?:number|null;readonly frost01?:number|null;readonly existingIce01?:number|null;
 readonly niches:readonly Vida6HabitatKind[];readonly reconstruction:typeof ENVIRONMENT_VERSION_396;
}
export const finite396=(x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x);
const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const unit=(x:number|null|undefined)=>finite396(x)?clamp(x):null;
const pos=(x:number|null|undefined)=>finite396(x)&&x>0?x:null;
const smooth=(a:number,b:number,x:number)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
const dot=(a:Direction396,b:Direction396)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function direction(a:Direction396|undefined):Direction396|null{if(!a)return null;const n=Math.hypot(...a);return n>0&&Number.isFinite(n)?[a[0]/n,a[1]/n,a[2]/n]:null;}
/** Daily average cosine, then orbital quadrature. Multiplication by four
 * normalizes to the global area mean; high obliquities need not have cold poles. */
export function annualExposure396(latitude:number,tilt:number,eccentricity=0):number|null{
 if(!Number.isFinite(latitude)||Math.abs(latitude)>90||!Number.isFinite(tilt)||!Number.isFinite(eccentricity))return null;
 const phi=latitude*Math.PI/180,ob=Math.min(180,Math.abs(tilt))*Math.PI/180;
 // In true anomaly, Kepler's dt ∝ r² cancels the 1/r² irradiance.
 // The normalized angular distribution is therefore independent of e for
 // circular spin averaging; global reference already includes orbital flux.
 let sum=0;for(let i=0;i<24;i++){
  const dec=Math.asin(Math.sin(ob)*Math.sin(2*Math.PI*(i+.5)/24));
  const a=Math.sin(phi)*Math.sin(dec),b=Math.cos(phi)*Math.cos(dec);
  const h=b<1e-12?(a>0?Math.PI:0):Math.acos(clamp(-a/b,-1,1));
  sum+=Math.max(0,(a*h+b*Math.sin(h))/Math.PI);
 }
 return 4*sum/24;
}
/** Geometric incidence in the reconstructed CT-0 body frame, not a
 * claim of permanent illumination or an atmospheric/terrain horizon. */
export function lockedExposure412(f:EnvironmentFacts396,c:SurfaceCoordinate39):LockedExposure412|undefined{
 if(f.rotation!=='STAR_LOCKED'&&f.rotation!=='LOCK_UNRESOLVED')return undefined;
 const single=f.rotation==='STAR_LOCKED'&&f.sourceCount===1?direction(f.fixedStarDirection):null;
 const host=single??direction(f.lockedHostDirection412);
 if(!host)return {basis:'UNRESOLVED',elevationDegrees:null,zone:'UNRESOLVED'};
 const cosine=clamp(dot(surfaceDirection39(c),host),-1,1);
 const elevationDegrees=Math.abs(cosine)<=1e-12?0:Math.asin(cosine)*180/Math.PI;
 return {basis:single?'SINGLE_RECONSTRUCTION':'HOST_ONLY',elevationDegrees,zone:elevationDegrees===0?'TERMINATOR':elevationDegrees>0?'ILLUMINATED':'DARK'};
}
export function exposure396(f:EnvironmentFacts396,c:SurfaceCoordinate39):number|null{
 const dir=f.sourceCount===1?direction(f.fixedStarDirection):null;
 if(f.rotation==='STAR_LOCKED'&&dir){const cosine=dot(surfaceDirection39(c),dir);return cosine<=1e-12?0:4*Math.min(1,cosine);}
 if(f.rotation==='STAR_LOCKED'||f.rotation==='LOCK_UNRESOLVED')return null;
 return finite396(f.tiltDegrees)?annualExposure396(c.latitude,f.tiltDegrees,f.eccentricity??0):null;
}
export function lapseRate396(f:EnvironmentFacts396):number|null{
 if(f.pressureBasis==='VACUUM'||f.pressurePa===0)return 0;
 const p=pos(f.pressurePa),g=pos(f.gravity),cp=pos(f.heatCapacity);
 if(p===null||g===null||cp===null)return null;
 // Fraction of dry adiabatic gradient; approximate regional climatology,
 // not a resolved vertical sounding or an Earth-specific 6.5 K/km constant.
 return Math.min(.035,.65*g/cp*p/(p+1000));
}
export function tide396(f:EnvironmentFacts396,c:SurfaceCoordinate39){
 const r=pos(f.radiusEarth),g=pos(f.gravity);let sum=0,potential=0,count=0,directional=0;
 const ids=new Set<string>();if(r===null||g===null)return {scale:null,potential:null};
 for(const source of f.tides){
  const m=pos(source.massEarth),d=pos(source.distanceKm);if(m===null||d===null||!source.id||ids.has(source.id)||d<=r*6371)continue;
  ids.add(source.id);const u=6.67430e-11*m*5.9722e24*(r*6371000)**2/(d*1000)**3;
  if(!Number.isFinite(u))continue;count++;sum+=u/g;
  const dir=direction(source.fixedDirection);if(dir){const cos=dot(dir,surfaceDirection39(c));potential+=u*(3*cos*cos-1)/2;directional++;}
 }
 return {scale:count&&Number.isFinite(sum)?sum:null,potential:count&&directional===count&&Number.isFinite(potential)?potential:null};
}
function normalized396(rows:readonly {label:string;weight:number}[]){
 const valid=rows.filter(v=>Number.isFinite(v.weight)&&v.weight>1e-8),total=valid.reduce((a,b)=>a+b.weight,0);
 return valid.map(v=>({label:v.label,weight:v.weight/total})).sort((a,b)=>b.weight-a.weight||a.label.localeCompare(b.label));
}
export function compatibleHabitat396(h:Vida6HabitatKind,s:Pick<RegionalSample396,'region'|'waterInfluence01'|'biome'|'irradiationEarth'>,f:EnvironmentFacts396):boolean|null{
 if(h==='AQUIFER'||h==='SUBSURFACE_CAVERN'||h==='PROTECTED_SEEP')return null; // no local cave/aquifer map
 if(f.surfaceLife!==true)return f.surfaceLife===false?false:null;
 if(s.region==='Sin cartografía')return null;
 const water=s.region==='Océano o mar'||s.region==='Lago o mar interior'||s.region==='Río'||s.region==='Agua superficial sin clasificar',ice=s.region==='Hielo superficial';
 switch(h){
  case 'SURFACE_SOIL':return !water&&!ice;
  case 'SURFACE_WET_MARGIN':return s.waterInfluence01===null?null:!water&&s.waterInfluence01>.25;
  case 'SURFACE_CANOPY':return s.biome===null?null:s.biome.includes('bosque');
  case 'SURFACE_OPEN_TERRAIN':return !water&&!ice;
  case 'SURFACE_ROCK_SHELTER':return !water&&!ice;
  case 'SURFACE_AIR':return f.pressurePa===null?null:f.pressurePa>0;
 }
}
/** Species fiche: conditions from the actual habitat/nutrition, not invented
 * tolerance ranges or mapped observations. Same vocabulary as regional niches. */
export function speciesHabitat396(s:HabitatSpecies396):readonly string[]{
 const habitat:Record<Vida6HabitatKind,readonly string[]>={
  AQUIFER:['Acuíferos potenciales (sin cartografía local)'],SUBSURFACE_CAVERN:['Cavidades internas potenciales (sin cartografía local)'],
  PROTECTED_SEEP:['Filtraciones protegidas (sin localización resuelta)'],SURFACE_SOIL:['Suelos emergidos compatibles'],
  SURFACE_WET_MARGIN:['Márgenes fluviales, lacustres o costeros potenciales'],SURFACE_CANOPY:['Dosel de formaciones vegetales existentes'],
  SURFACE_OPEN_TERRAIN:['Terreno abierto emergido'],SURFACE_ROCK_SHELTER:['Refugios minerales potenciales'],SURFACE_AIR:['Medio atmosférico compatible']};
 return [...habitat[s.habitat],...(s.nutrition==='PHOTOSYNTHETIC'?['Requiere energía lumínica; tolerancia específica no resuelta.']:s.nutrition==='CHEMOSYNTHETIC'?['Requiere recursos químicos; disponibilidad local no resuelta.']:[])];
}
export function sampleEnvironment396(f:EnvironmentFacts396,c:SurfaceCoordinate39,g:RegionalGeography396,meanElevation:number|null,temperatureOffsetK=0):RegionalSample396|null{
 const coord=surfaceCoordinate39(c.latitude,c.longitude);if(!coord)return null;
 const exposure=exposure396(f,coord),ref=finite396(f.referenceInsolationEarth)&&f.referenceInsolationEarth>=0?f.referenceInsolationEarth:null;
 const irr=ref===null||exposure===null?null:ref*exposure/4;
 const base=pos(f.temperatureK),redistribution=unit(f.redistribution01),elev=finite396(g.elevationMeters)?g.elevationMeters:null;
 const lapse=lapseRate396(f),liquid=unit(g.liquid01),ice=unit(g.ice01),desert=unit(g.desert01),coast=unit(g.coast01),river=unit(g.river01),inland=unit(g.inlandWater01);
 const water=liquid===null&&coast===null&&river===null&&inland===null?null:Math.max(liquid??0,coast??0,river??0,inland??0);
 const temperature=base===null?null:Math.max(1,base+(Number.isFinite(temperatureOffsetK)?temperatureOffsetK:0)+(exposure!==null&&redistribution!==null?base*.16*(1-redistribution)*(exposure-1):0)-(lapse!==null&&meanElevation!==null&&elev!==null?lapse*(elev-meanElevation):0));
 const legacyRange=finite396(f.seasonalK)&&finite396(f.diurnalK)?Math.max(0,f.seasonalK+f.diurnalK/2):null;
 const locked=f.rotation==='STAR_LOCKED'||f.rotation==='LOCK_UNRESOLVED';
 // The domain's synchronous diurnal value is a contrast proxy, not a
 // time cycle at one coordinate. No resolved local temporal extrema exist.
 const range=locked?null:legacyRange;
 const vapour=unit(f.waterVapor01),pressure=pos(f.pressurePa);
 const humidity=pressure===null||vapour===null||water===null||temperature===null?null:clamp((.55*Math.sqrt(vapour)+.45*(f.persistentWater===true?water:0))*(.2+.8*smooth(150,275,temperature))*(1-.45*(desert??0))*pressure/(pressure+1000));
 const heat=unit(g.volcanic01),geothermal=heat===null?null:clamp(heat*(.5+.5*(unit(f.tidalHeating01)??0)));
 const localResolved=base!==null&&(exposure!==null&&redistribution!==null||lapse!==null&&lapse>0&&meanElevation!==null&&elev!==null);
 const snow=snowCoverHF4(f,g,temperature,temperature!==null&&legacyRange!==null?temperature+legacyRange:null,humidity,irr,geothermal,localResolved); // preserve existing snow suitability proxy
 const tide=tide396(f,coord),intertidal=f.persistentWater===true&&g.coastalBoundary!==undefined&&tide.scale!==null&&finite396(g.slope01)?g.coastalBoundary&&(inland??0)<.5&&tide.scale>.05&&g.slope01<.5:null;
 let region='Sin cartografía';let weights:readonly {label:string;weight:number}[]=[];
 if(liquid!==null&&liquid>.5){region=g.waterKind==='RIVER'?'Río':g.waterKind==='UNRESOLVED'?'Agua superficial sin clasificar':g.waterKind==='LAKE'||(inland??0)>.5?'Lago o mar interior':'Océano o mar';weights=[{label:region,weight:1}];}
 else if(ice!==null&&ice>.5){region='Hielo superficial';weights=[{label:region,weight:1}];}
 else if(liquid!==null){
  const mountain=elev===null?0:smooth(900,2600,g.elevationReference==='BODY'?elev-(meanElevation??elev):elev),crater=finite396(g.crater01)?smooth(.12,.65,Math.abs(g.crater01)):0;
  const candidates=[{label:'Llanura mineral',weight:.25*(1-mountain)*(1-crater)}, {label:'Región elevada',weight:mountain},
   {label:'Cuenca de impacto',weight:crater},{label:'Región volcánica',weight:heat??0},{label:'Región árida',weight:desert??0},
   {label:'Costa',weight:coast??0},{label:'Margen fluvial',weight:river??0},{label:'Margen lacustre',weight:(inland??0)*(1-(liquid??0))}];
  const snowWeight=snow.snow01??0;
  weights=normalized396([...candidates.map(w=>({...w,weight:w.weight*(1-snowWeight)})),{label:mountain>.35?'Alta montaña nevada':'Terreno nevado',weight:snowWeight}]);region=weights[0]?.label??'Llanura mineral';
 }
 let biomes:RegionalSample396['biomes']=[];
 // Only the canonical vegetation class plus confirmed compatible producers can
 // authorize an analogue. Do not equate suitability with observed occupancy.
 if((!locked||(irr!==null&&irr>0))&&f.surfaceLife===true&&f.biology?.some(s=>s.group==='PLANTS_TREES'&&s.nutrition==='PHOTOSYNTHETIC'&&(s.habitat==='SURFACE_SOIL'||s.habitat==='SURFACE_CANOPY'||s.habitat==='SURFACE_OPEN_TERRAIN'||s.habitat==='SURFACE_WET_MARGIN'))&&g.vegetation01!==null&&g.vegetation01>.05&&liquid!==null&&liquid<.5&&(ice??0)<.5&&temperature!==null&&humidity!==null){
  const warm=smooth(270,305,temperature),cold=1-smooth(245,278,temperature),wet=smooth(.12,.48,humidity),cover=clamp(g.vegetation01);
  biomes=normalized396([{label:'Análogo de bosque cálido húmedo',weight:cover*warm*wet},
   {label:'Análogo de bosque templado',weight:cover*(1-warm)*(1-cold)*wet},{label:'Análogo de bosque frío',weight:cover*cold*wet},
   {label:'Análogo de formación vegetal abierta',weight:cover*(1-wet)*(1-cold)},{label:'Análogo de tundra',weight:cover*cold*(1-wet)}]);
 }
 const lockDiagnostic=lockedExposure412(f,coord);
 const result:RegionalSample396={...coord,...(lockDiagnostic?{lockedExposure412:lockDiagnostic}:{}),elevationMeters:elev,...(g.elevationReference?{elevationReference:g.elevationReference}:{}),...(g.waterKind?{waterKind:g.waterKind}:{}),temperatureK:temperature,globalReferenceK:base,localTemperatureResolved:localResolved,minimumK:temperature!==null&&range!==null?Math.max(1,temperature-range):null,maximumK:temperature!==null&&range!==null?temperature+range:null,
  irradiationEarth:irr,exposureRelative:exposure,humidity01:humidity,aridity01:humidity===null?null:1-humidity,waterInfluence01:water,coast01:coast,river01:river,
  continentality01:coast===null?null:1-coast,tidalScaleMeters:tide.scale,tidalPotentialM2S2:tide.potential,intertidalPotential:intertidal,geothermal01:geothermal,subsurfacePotential:f.subsurfacePotential,
  ...snow,...(g.volcanicProvince01===undefined?{}:{volcanicProvince01:unit(g.volcanicProvince01),lavaPotential01:unit(g.lavaPotential01)}),...(g.volcanicTerrain01===undefined?{}:{volcanicTerrain01:unit(g.volcanicTerrain01)}),region,weights,biome:biomes[0]?.label??null,biomes,niches:[],reconstruction:ENVIRONMENT_VERSION_396};
 const niches=[...new Set((f.biology??[]).filter(s=>compatibleHabitat396(s.habitat,result,f)===true&&(s.nutrition!=='PHOTOSYNTHETIC'||(irr!==null&&irr>0))).map(s=>s.habitat))];
 return {...result,niches};
}
