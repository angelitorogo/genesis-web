import type {PlanetScientificResolvedTarget} from '../../simulation/planetary/planet-scientific-target-resolver';
import type {MoonScientificResolvedTarget} from '../../simulation/planetary/moon-scientific-target-resolver';
import type {Vida9BiologyRecord} from '../../domain/life/vida9-biology-exploration';
import type {ScientificPlanetPreviewVisual,ScientificMoonPreviewVisual} from '../scientific/scientific-body-preview';
import {systemSceneBodyAxialTiltRadians,systemSceneBodyDisplaySpinRadians,type SystemSceneBodySpinSnapshot} from '../system/system-scene-body-render-state';
import {finite396,type Direction396,type EnvironmentFacts396} from './regional-environment-396';
import {resolveOrbitalHomeStarIdsVISCIV6d} from '../system/system-scene-civilization-host-light-visciv6d';
const number=(v:unknown)=>finite396(v)?v:null;
// Approximate ideal-gas cp at moderate temperatures, J kg^-1 K^-1.
// Mixture uses mass fractions derived from mole fractions. Unknown species
// leave lapse rate unresolved instead of defaulting to Earth's atmosphere.
const gases:Readonly<Record<string,readonly [number,number]>>={HYDROGEN:[2.016,14300],HELIUM:[4.003,5190],NITROGEN:[28.014,1040],OXYGEN:[31.998,918],CARBON_DIOXIDE:[44.01,844],WATER_VAPOR:[18.015,1860],METHANE:[16.04,2220],ARGON:[39.948,520],SULFUR_DIOXIDE:[64.066,640],CARBON_MONOXIDE:[28.01,1040],AMMONIA:[17.03,2060]};
function heatCapacity(composition:readonly {gas:string;moleFraction01:number}[]):number|null{
 let mass=0,cp=0;for(const {gas,moleFraction01:f} of composition){if(!finite396(f)||f<0)return null;if(!f)continue;const item=gases[gas];if(!item)return null;mass+=f*item[0];cp+=f*item[0]*item[1];}return mass>0?cp/mass:null;
}
function biology(b:Vida9BiologyRecord|null){
 const ecosystem=b?.ecosystem;
 return {biology:ecosystem?.species?Object.freeze(ecosystem.species.map(s=>Object.freeze({habitat:s.habitat,nutrition:s.nutrition,group:s.group}))):null,
  surfaceLife:ecosystem?ecosystem.biospherePresent&&(ecosystem.regime==='SURFACE_LIMITED'||ecosystem.regime==='SURFACE_DIVERSE'):null};
}
function realSources(v:ScientificPlanetPreviewVisual|ScientificMoonPreviewVisual){
 const seen=new Set<string>();return (v.stellarLightSources??[]).filter(s=>{if(s.physicallyResolved!==true||s.presentationOnlyORBVIS3||!s.sourceStarId||!finite396(s.sourceLuminositySolar)||s.sourceLuminositySolar<=0||seen.has(s.sourceStarId))return false;seen.add(s.sourceStarId);return true;});
}
/** Same epoch transform for the fiche and the scene. The host direction is
 * reconstructed; no inspection weight is interpreted as physical flux. */
function lockedDirection412(dir:Direction396,spinState:SystemSceneBodySpinSnapshot,epoch:number,cadence:number):Direction396|undefined{
 const length=Math.hypot(...dir);if(!Number.isFinite(length)||length<=0||!Number.isFinite(epoch)||!Number.isFinite(cadence)||cadence<=0)return undefined;
 const [dx,dy,dz]=dir,tilt=systemSceneBodyAxialTiltRadians(spinState),spin=systemSceneBodyDisplaySpinRadians(spinState,epoch,{epochSimulationDay:epoch,playbackDaysPerRealSecond:cadence});
 const x=(dx*Math.cos(tilt)+dy*Math.sin(tilt))/length,y=(-dx*Math.sin(tilt)+dy*Math.cos(tilt))/length,z=dz/length;
 return [x*Math.cos(spin)-z*Math.sin(spin),y,x*Math.sin(spin)+z*Math.cos(spin)];
}
export function planetEnvironmentFacts396(target:PlanetScientificResolvedTarget,v:ScientificPlanetPreviewVisual,b:Vida9BiologyRecord|null,epoch:number,cadence:number):EnvironmentFacts396|undefined{
 const d=target.detail;
 if(!d?.general||!d.orbit||!d.atmosphere||!d.climate||!d.geology||!d.surface||!d.moons||!v.surface?.solidSurfaceAvailable||v.giantAtmosphere!==null)return undefined;
 const stars=realSources(v),hosts=stars.filter(s=>s.isOrbitalHost);
 const hostSource=hosts.length===1?hosts[0]:undefined;
 // Real previews already carry the scene's epoch reconstruction, which
 // knows the complete host identities (including non-luminous companions).
 const sceneFacts=v.snowEnvironmentHF4;
 const sceneLocked=sceneFacts?.rotation==='STAR_LOCKED'||sceneFacts?.rotation==='LOCK_UNRESOLVED';
 const hostDirection=d.general.isTidallySynchronized?(sceneLocked?
  sceneFacts.fixedStarDirection??sceneFacts.lockedHostDirection412:
  hostSource&&!hostSource.sourceCompactKind?lockedDirection412([hostSource.x,hostSource.y,hostSource.z],v.spin,epoch,cadence):undefined):undefined;
 // A unique host in a multiple system gives only the host's geometric
 // terminator. The mean flux of the companions is not resolved here.
 const fixedStarDirection=stars.length===1&&(!sceneLocked||sceneFacts.rotation==='STAR_LOCKED')?hostDirection:undefined;
 const p=d.atmosphere.isVacuum?0:number(v.surface.retainedSurfacePressurePascal??d.atmosphere.retainedSurfacePressurePascal);
 const tides=(d.moons.relevantMoons??[]).map(m=>({id:`moon-${m.moonOrdinal}`,massEarth:m.massEarth,distanceKm:m.semiMajorAxisKilometers,eccentricity:m.eccentricity}));
 // Kepler two-body central mass is available from the physical orbit for a
 // unique orbital host. Do not assign a circumbinary barycentre to one star.
 const host=stars.filter(s=>s.isOrbitalHost);
 const a=d.orbit.semiMajorAxisAu*149597870700,t=d.orbit.periodDays*86400;
 const inferredMass=4*Math.PI*Math.PI*a*a*a/(6.67430e-11*t*t*5.9722e24)-d.general.massEarth;
 const stellarTide=stars.length===1&&host.length===1&&a>0&&t>0&&finite396(inferredMass)&&inferredMass>0?{id:`star-${host[0]!.sourceStarId}`,massEarth:inferredMass,distanceKm:a/1000,eccentricity:d.orbit.eccentricity,...(fixedStarDirection?{fixedDirection:fixedStarDirection}:{})}:null;
 return Object.freeze({temperatureK:number(v.surface?.meanSurfaceTemperatureKelvin??d.climate.meanSurfaceTemperatureKelvin),referenceInsolationEarth:number(d.orbit.referenceMeanInsolationEarth),tiltDegrees:number(d.general.axialTiltDegrees),pressurePa:p,
  pressureBasis:d.atmosphere.isVacuum?'VACUUM':p!==null?'MODELED':'UNKNOWN',gravity:number(d.general.surfaceGravityMetersPerSecondSquared),radiusEarth:d.general.radiusEarth,
  redistribution01:number(d.climate.heatRedistributionEfficiency01),eccentricity:number(d.orbit.eccentricity),spinHours:number(d.general.rotationPeriodHours),seasonalK:number(d.climate.seasonalTemperatureAmplitudeKelvin),diurnalK:number(d.climate.diurnalTemperatureRangeKelvin),
  heatCapacity:heatCapacity(v.surface?.retainedGasComposition??d.atmosphere.retainedGasComposition??[]),waterVapor01:number(v.surface?.retainedAtmosphericWaterVaporMoleFraction01),persistentWater:d.surface.hasPersistentSurfaceLiquidWater,liquidCoverage01:number(d.surface.surfaceLiquidWaterCoverageFraction01),
  tidalHeating01:number(d.geology.tidalHeatingIndex01),tides:Object.freeze([...tides,...(stellarTide?[stellarTide]:[])]),
  rotation:d.general.isTidallySynchronized?(fixedStarDirection?'STAR_LOCKED':'LOCK_UNRESOLVED'):'FREE',...(fixedStarDirection?{fixedStarDirection}:hostDirection?{lockedHostDirection412:hostDirection}:{}),sourceCount:stars.length,...biology(b),subsurfacePotential:null});
}
export function moonEnvironmentFacts396(target:MoonScientificResolvedTarget,host:PlanetScientificResolvedTarget|null,v:ScientificMoonPreviewVisual,b:Vida9BiologyRecord|null,hostDirection?:Direction396):EnvironmentFacts396|undefined{
 const d=target.detail;if(!d?.general||!d.orbit||!d.tides||!d.environment)return undefined;
 const e=d.environment,assessment=e.atmosphereAssessment,balance=e.atmosphereBalancePRE3306;
 // Never use a conditional gas-column scenario as physical pressure.
 const independent=assessment?.physicalBalance32F1;
 const physical=number(balance?.physicalSurfacePressurePascal)??(independent?.sourceKind==='INDEPENDENT_MASS_AND_FLUXES'?number(independent.surfacePressurePascal):null);
 const vacuum=e.atmosphereRegime==='NONE'&&!e.hasAtmosphere&&physical===null;
 const p=vacuum?0:physical;
 const partials=balance?.physicalPartialPressuresPascal??[];
 const gas=physical!==null&&physical>0?(partials.length?partials.map(s=>({gas:s.gas,moleFraction01:s.pressurePascal/physical})):independent?.sourceKind==='INDEPENDENT_MASS_AND_FLUXES'?independent.gasResults.map(s=>({gas:s.gas,moleFraction01:s.partialPressurePascal/physical})):[]):[];
 return Object.freeze({...(physical!==null&&physical>=100&&gas.length&&independent?.regime!=='EXOSPHERE'?{lunarMolecularGases419:Object.freeze(gas)}:{}),temperatureK:number(e.estimatedSurfaceTemperatureKelvin),referenceInsolationEarth:number(e.referenceMeanInsolationEarth),tiltDegrees:number(v.spin.axialTiltDegrees),pressurePa:p,
  pressureBasis:vacuum?'VACUUM':p!==null?'MODELED':'UNKNOWN',gravity:number(d.general.surfaceGravityEarth*9.80665),radiusEarth:d.general.radiusEarth,
  redistribution01:vacuum?0:p!==null?p/(p+25000):null,eccentricity:null,spinHours:number(d.tides.rotationPeriodHours),seasonalK:null,diurnalK:null,heatCapacity:heatCapacity(gas),
  waterVapor01:gas.length?gas.find(s=>s.gas==='WATER_VAPOR')?.moleFraction01??0:null,persistentWater:null,liquidCoverage01:number(v.presentationLiquidCoverage01),tidalHeating01:number(d.tides.tidalHeatingIndex01),
  tides:host?.detail?.general?[{id:'host',massEarth:host.detail.general.massEarth,distanceKm:d.orbit.semiMajorAxisKilometers,eccentricity:d.orbit.eccentricity,...(d.tides.isTidallyLocked&&hostDirection?{fixedDirection:hostDirection}:{})}]:[],rotation:d.tides.isTidallyLocked?'PLANET_LOCKED':'FREE',sourceCount:realSources(v).length,...biology(b),subsurfacePotential:e.hasSubsurfaceOcean?true:e.subsurfaceOceanPotentialIndex01>0?true:null});
}

/** Read-only climatic handoff for SystemScene's already disclosed bodies.
 * These are the same materialized physical inputs as the fiche, with no
 * biological data and no inferred conditional lunar gas column. */
export function scenePlanetSnowFactsHF4(planet:import('../../domain/planetary/planet').Planet,atmosphere:import('../../domain/planetary/atmosphere').Atmosphere|undefined):EnvironmentFacts396|undefined{
 if(!atmosphere)return undefined;
 const p=atmosphere.isVacuum?0:number(atmosphere.retentionState.retainedSurfacePressurePascal??atmosphere.retainedSurfacePressurePascal);
 const v=atmosphere.climateVariabilityState;
 return Object.freeze({temperatureK:number(atmosphere.climateState.meanSurfaceTemperatureKelvin),referenceInsolationEarth:number(planet.typeClassification.referenceMeanInsolationEarth),tiltDegrees:number(planet.axialTiltDegrees),pressurePa:p,
  pressureBasis:atmosphere.isVacuum?'VACUUM':p!==null?'MODELED':'UNKNOWN',gravity:number(planet.surfaceGravityMetersPerSecondSquared),radiusEarth:planet.radiusEarth,
  redistribution01:number(v.heatRedistributionEfficiency01),eccentricity:number(planet.orbit.eccentricity),spinHours:number(planet.rotationPeriodHours),seasonalK:number(v.seasonalTemperatureAmplitudeKelvin),diurnalK:number(v.diurnalTemperatureRangeKelvin),
  heatCapacity:heatCapacity(atmosphere.gasComposition.map(g=>({gas:g.gas,moleFraction01:g.moleFraction01}))),waterVapor01:number(atmosphere.waterInventory.sourceRetainedAtmosphericWaterVaporMoleFraction01),persistentWater:atmosphere.hasPersistentSurfaceLiquidWater,liquidCoverage01:number(atmosphere.surfaceLiquidWaterCoverageFraction01),
  tidalHeating01:number(atmosphere.tidalHeatingIndex01),tides:[],rotation:planet.isTidallySynchronized?'LOCK_UNRESOLVED':'FREE',sourceCount:0,biology:null,surfaceLife:null,subsurfacePotential:null});
}
export function sceneMoonSnowFactsHF4(moon:import('../../domain/planetary/relevant-moon').RelevantMoon,liquidCoverage01:number):EnvironmentFacts396{
 const e=moon.environmentState,independent=e.atmosphereAssessment?.physicalBalance32F1;
 const physical=independent?.sourceKind==='INDEPENDENT_MASS_AND_FLUXES'?number(independent.surfacePressurePascal):null;
 const vacuum=e.atmosphereRegime==='NONE'&&!e.hasAtmosphere&&physical===null,p=vacuum?0:physical;
 const gas=physical!==null&&physical>0&&independent?.sourceKind==='INDEPENDENT_MASS_AND_FLUXES'?independent.gasResults.map(s=>({gas:s.gas,moleFraction01:s.partialPressurePascal/physical})):[];
 return Object.freeze({...(physical!==null&&physical>=100&&gas.length&&independent?.regime!=='EXOSPHERE'?{lunarMolecularGases419:Object.freeze(gas)}:{}),temperatureK:number(e.estimatedSurfaceTemperatureKelvin),referenceInsolationEarth:number(e.sourceReferenceMeanInsolationEarth),tiltDegrees:null,pressurePa:p,
  pressureBasis:vacuum?'VACUUM':p!==null?'MODELED':'UNKNOWN',gravity:number(moon.physicalProperties.surfaceGravityEarth*9.80665),radiusEarth:moon.physicalProperties.radiusEarth,
  redistribution01:vacuum?0:p!==null?p/(p+25000):null,eccentricity:null,spinHours:number(moon.rotationPeriodHours),seasonalK:null,diurnalK:null,heatCapacity:heatCapacity(gas),
  waterVapor01:gas.length?gas.find(s=>s.gas==='WATER_VAPOR')?.moleFraction01??0:null,persistentWater:null,liquidCoverage01:number(liquidCoverage01),tidalHeating01:number(moon.tidalState.tidalHeatingIndex01),tides:[],rotation:moon.isTidallyLocked?'PLANET_LOCKED':'FREE',sourceCount:0,biology:null,surfaceLife:null,subsurfacePotential:null});
}
/** Use the same body-fixed epoch transform as planetEnvironmentFacts396.
 * Multiple systems may disclose host geometry only; never total climate. */
export function sceneSnowStarDirectionHF4(f:EnvironmentFacts396,body:import('../system/system-scene-snapshot').SystemSceneBodySnapshot,scene:import('../system/system-scene-snapshot').SystemSceneSnapshot):EnvironmentFacts396{
 if(f.rotation!=='LOCK_UNRESOLVED')return f;
 const stars=scene.stars.filter(s=>finite396(s.sourceLuminositySolar)&&s.sourceLuminositySolar>0);
 const hostIds=resolveOrbitalHomeStarIdsVISCIV6d(body,scene.stars);
 const s=hostIds.length===1?stars.find(star=>star.id===hostIds[0]):undefined;
 if(!s||s.compactHostKind)return f;
 const dir=lockedDirection412([s.position.x-body.position.x,s.position.y-body.position.y,s.position.z-body.position.z],body.spin,scene.simulation.epochSimulationDay,scene.simulation.playbackDaysPerRealSecond);
 if(!dir)return f;
 const single=scene.stars.length===1&&(scene.componentCount??1)===1&&stars.length===1;
 return single?{...f,rotation:'STAR_LOCKED',sourceCount:1,fixedStarDirection:dir}:{...f,sourceCount:stars.length,lockedHostDirection412:dir};
}
