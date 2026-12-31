import {describe,it,expect} from 'vitest';
import {DiscoveryState} from '../../domain/discovery/discovery-state';
import {GeneratorVersion} from '../../domain/generation/generator-version';
import {BodyLocator,SystemLocator} from '../../domain/generation/procedural-locator';
import {UniverseGenerationKey} from '../../domain/generation/universe-generation-key';
import {UniverseSeed} from '../../domain/universe/universe-seed';
import {PlanetScientificTargetResolver} from '../../simulation/planetary/planet-scientific-target-resolver';
import {StellarMultihostFormation} from '../../simulation/stellar/stellar-multihost-formation';
import {StellarMultihostScientificTargetResolver} from '../../simulation/stellar/stellar-multihost-scientific-target-resolver';
import {skySolarCycle401} from '../../simulation/astronomy/sky-model-401';
import {ArchiveV2StellarSystemCardAssembler} from '../genesis-archive/archive-v2-stellar-system-card';
import {ScientificBodyPreviewAssembler} from '../scientific/scientific-body-preview';
import {SystemSceneMultihostComposition} from '../system/system-scene-multihost-composition';
import {SystemSceneMultihostMaterializedSources} from '../system/system-scene-multihost-materialized-sources';
import {SystemSceneSnapshotBuilder,type SystemSceneSnapshot,type SystemSceneSnapshotSource} from '../system/system-scene-snapshot';
import {surfaceCoordinateFromDirection39} from '../surface-scene/surface-coordinates-39';
import {sceneSnowStarDirectionHF4} from './environment-facts-396';
import {environmentRows396,mapGrid396,mapPixels396} from './environment-map-396';
import {annualExposure396,exposure396,sampleEnvironment396,type EnvironmentFacts396,type RegionalGeography396} from './regional-environment-396';

const facts:EnvironmentFacts396={temperatureK:288,referenceInsolationEarth:1,tiltDegrees:0,pressurePa:101325,gravity:9.80665,radiusEarth:1,redistribution01:.65,eccentricity:0,spinHours:240,seasonalK:8,diurnalK:90,heatCapacity:1005,waterVapor01:.025,persistentWater:true,liquidCoverage01:.7,tidalHeating01:0,tides:[],rotation:'STAR_LOCKED',fixedStarDirection:[-1,0,0],sourceCount:1,biology:[{habitat:'SURFACE_CANOPY',group:'PLANTS_TREES',nutrition:'PHOTOSYNTHETIC'}],surfaceLife:true,subsurfacePotential:null,pressureBasis:'MODELED'};
const land:RegionalGeography396={waterKind:'LAND',elevationMeters:1000,slope01:.1,crater01:0,volcanic01:0,liquid01:0,ice01:0,desert01:0,vegetation01:.9,coast01:.8,inlandWater01:0,river01:.5};
const sample=(f:EnvironmentFacts396,longitude:number,latitude=0)=>sampleEnvironment396(f,{latitude,longitude},land,1000)!;
const key=new UniverseGenerationKey(UniverseSeed.parse('7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5'),GeneratorVersion.V3);
function metadata(locator:SystemLocator):SystemSceneSnapshotSource{
 return {universeSeed:key.universeSeed.serialize(),generatorVersionCode:key.generatorVersionCode,locator,proceduralIdentity:`G${locator.galaxyIndex}/S${locator.sectorKey}/O${locator.galacticObjectIndex}`,discoveryState:DiscoveryState.CONFIRMED,discoveryStateLabel:DiscoveryState.CONFIRMED.name,stellarSystemCard:ArchiveV2StellarSystemCardAssembler.build(key,locator,DiscoveryState.CONFIRMED)};
}
function single(g:bigint,sector:bigint,index:bigint){
 const loc=new SystemLocator(g,sector,0n),b=new BodyLocator(g,sector,0n,index),host=StellarMultihostFormation.generateSingleOrNull(key,loc)!;
 const i=Number(index),system=host.planetarySystem!,target=PlanetScientificTargetResolver.projectGenerated({locator:b,planetOrdinal:i+1,designation:system.planetDesignations[i]!.name,hostSystemDesignation:host.stellarSystem.designation.name,orbitTopology:system.architecture.orbitTopology,hostPlanetCount:host.planets.length},host.planets[i]!,host.atmospheres[i]!,host.moonSystems[i]!,{physical:host.physical,lifetime:host.lifetime},undefined,3)!;
 const scene=SystemSceneSnapshotBuilder.buildFromGeneratedSingle(metadata(loc),host),preview=ScientificBodyPreviewAssembler.planet(target,scene);
 if(preview.kind!=='PLANET')throw new Error('Se esperaba un planeta');
 const body=scene.planets.find(p=>p.id===preview.primary.planetId)!;
 return {target,scene,preview,body};
}
function multiple(sector:bigint){
 const loc=new SystemLocator(0n,sector,0n),formation=StellarMultihostFormation.generateOrNull(key,loc)!,resolver=new StellarMultihostScientificTargetResolver(formation),composed=SystemSceneMultihostComposition.build(formation,SystemSceneMultihostMaterializedSources.build(formation,metadata(loc)));
 const at=(index:bigint)=>{const b=new BodyLocator(0n,sector,0n,index),target=resolver.resolveDetailed(key,b)!,binding=composed.planetBindings.find(x=>x.publicLocator.bodyIndex===index)!,body=composed.snapshot.planets.find(p=>p.id===binding.sceneBodyId)!,preview=ScientificBodyPreviewAssembler.planet(target,composed.snapshot,body.id);if(preview.kind!=='PLANET')throw new Error('Se esperaba un planeta');return {b,target,body,preview};};
 return {resolver,scene:composed.snapshot,at};
}

describe('GENESIS 41.2 · sincronización y terminador CT-0',()=>{
 it('separa luz directa geométrica, terminador y oscuridad sin deducir una oscilación térmica temporal',()=>{
  const before=JSON.stringify(facts),day=sample(facts,0),edge=sample(facts,90),night=sample(facts,180);
  expect(day.lockedExposure412).toEqual({basis:'SINGLE_RECONSTRUCTION',elevationDegrees:90,zone:'ILLUMINATED'});
  expect(edge.lockedExposure412).toEqual({basis:'SINGLE_RECONSTRUCTION',elevationDegrees:0,zone:'TERMINATOR'});
  expect(night.lockedExposure412).toEqual({basis:'SINGLE_RECONSTRUCTION',elevationDegrees:-90,zone:'DARK'});
  expect(day.irradiationEarth).toBe(1);expect(edge.irradiationEarth).toBe(0);expect(night.irradiationEarth).toBe(0);
  expect(day.temperatureK!).toBeGreaterThan(edge.temperatureK!);expect(day.globalReferenceK).toBe(288);
  for(const s of [day,edge,night]){expect(s.minimumK).toBeNull();expect(s.maximumK).toBeNull();expect(s.elevationMeters).toBe(1000);}
  expect(day.biome).not.toBeNull();expect(day.niches).toEqual(['SURFACE_CANOPY']);expect(night.biome).toBeNull();expect(edge.biome).toBeNull();expect(night.niches).toEqual([]);
  expect(sample(facts,-180)).toEqual(sample(facts,180));expect(JSON.stringify(facts)).toBe(before);
  const grid=mapGrid396({sample:(latitude,longitude)=>sample(facts,longitude,latitude)},24,12);
  expect(mapPixels396(grid,'temperature').available).toBe(true);expect(mapPixels396(grid,'irradiation').available).toBe(true);expect(mapPixels396(grid,'variability').available).toBe(false);
  expect(environmentRows396(night).find(r=>r.label==='Exposición al anfitrión (CT-0)')?.value).toContain('Hemisferio oscuro');
 });
 it('no convierte el anfitrión de un sistema múltiple en una estimación de flujo total ni en vida',()=>{
  const f:EnvironmentFacts396={...facts,rotation:'LOCK_UNRESOLVED',fixedStarDirection:undefined,lockedHostDirection412:[-1,0,0],sourceCount:2};
  const day=sample(f,0),night=sample(f,180);
  expect(day.lockedExposure412?.basis).toBe('HOST_ONLY');expect(night.lockedExposure412?.zone).toBe('DARK');
  for(const s of [day,night]){expect(s.irradiationEarth).toBeNull();expect(s.biome).toBeNull();expect(s.niches).toEqual([]);expect(s.temperatureK).toBe(288);}
  expect(environmentRows396(night).find(r=>r.label==='Exposición al anfitrión (CT-0)')?.value).toContain('contribución de las demás no resuelta');
  expect(sample({...f,lockedHostDirection412:[0,0,0]},0).lockedExposure412?.basis).toBe('UNRESOLVED');
  expect(exposure396({...facts,sourceCount:2},{latitude:0,longitude:0})).toBeNull();
 });
 it('protege la climatología libre, retrógrada y lunar; la exposición anual no se convierte en un día fijo',()=>{
  const free:EnvironmentFacts396={...facts,rotation:'FREE',tiltDegrees:45,fixedStarDirection:undefined};
  const a=sample(free,0,35),b=sample({...free,rotation:'PLANET_LOCKED'},180,35);
  expect(a.irradiationEarth).toBe(b.irradiationEarth);expect(a.lockedExposure412).toBeUndefined();expect(b.lockedExposure412).toBeUndefined();expect(a.minimumK).not.toBeNull();
  for(const latitude of [-90,-45,0,45,90])expect(annualExposure396(latitude,135)).toBeCloseTo(annualExposure396(latitude,45)!,12);
  expect(annualExposure396(90,90)!).toBeGreaterThan(annualExposure396(0,90)!);
  const retro=skySolarCycle401({rotationPeriodHours:12,axialTiltDegrees:135,isRetrograde:true,isSynchronized:false},{stellarOrbitHours:120,uniformCycle:true});
  expect(retro.hours).toBeCloseTo(1/(1/12+1/120),12);expect(retro.relativeTurnsPerHour!).toBeLessThan(0);
 });
 it('Janurun d: la ficha y la escena usan la misma dirección reconstruida de una estrella',()=>{
  const {target,body,scene,preview}=single(0n,98784247832n,2n),f=preview.primary.environmentFacts396!;
  expect(target.identity.designation).toBe('Janurun d');expect(target.detail.general.isTidallySynchronized).toBe(true);expect(f.rotation).toBe('STAR_LOCKED');
  const sceneFacts=sceneSnowStarDirectionHF4(body.snowEnvironmentHF4!,body,scene);
  expect(f.fixedStarDirection).toEqual(sceneFacts.fixedStarDirection);expect(sceneFacts.sourceCount).toBe(1);
  const c=surfaceCoordinateFromDirection39(...f.fixedStarDirection!)!;
  const d=sample(f,c.longitude,c.latitude),n=sample(f,c.longitude+180,-c.latitude);
  expect(d.lockedExposure412?.zone).toBe('ILLUMINATED');expect(n.lockedExposure412?.zone).toBe('DARK');expect(n.irradiationEarth).toBe(0);
  expect(d.globalReferenceK).toBe(f.temperatureK);expect(d.minimumK).toBeNull();
 },15000);
 it('Baetia y Riakis: conserva geometría de anfitrión único y no promueve dos fuentes a una',()=>{
  for(const [sector,name,count] of [[-30064771048n,'Baetia A-1',2],[42949672974n,'Riakis B-1',3]] as const){
   const system=multiple(sector),{target,body,preview}=system.at(0n),f=preview.primary.environmentFacts396!;
   expect(target.identity.designation).toBe(name);expect(system.scene.stars.length).toBe(count);expect(f.rotation).toBe('LOCK_UNRESOLVED');expect(f.sourceCount).toBe(count);
   expect(f.fixedStarDirection).toBeUndefined();expect(f.lockedHostDirection412).toBeDefined();
   const sceneFacts=sceneSnowStarDirectionHF4(body.snowEnvironmentHF4!,body,system.scene);expect(f.lockedHostDirection412).toEqual(sceneFacts.lockedHostDirection412);
   const c=surfaceCoordinateFromDirection39(...f.lockedHostDirection412!)!,s=sample(f,c.longitude,c.latitude);expect(s.lockedExposure412?.basis).toBe('HOST_ONLY');expect(s.irradiationEarth).toBeNull();
   const absentCompanions={...system.scene,stars:system.scene.stars.map(star=>body.orbitalHomeStarIds?.includes(star.id)?star:{...star,sourceLuminositySolar:null})} as SystemSceneSnapshot;
   expect(sceneSnowStarDirectionHF4(body.snowEnvironmentHF4!,body,absentCompanions).rotation).toBe('LOCK_UNRESOLVED');
   if(count===3){
    const host=system.at(14n),moonTarget=system.resolver.resolveMoonDetailed(key,host.b,0n)!;
    const moon=ScientificBodyPreviewAssembler.moon(moonTarget,host.target,system.scene,host.body.id);if(moon.kind!=='MOON')throw new Error('Se esperaba una luna');
    const mf=moon.primary.environmentFacts396!;expect(moonTarget.identity.designation).toBe('Riakis AB-6 I');expect(mf.rotation).toBe('PLANET_LOCKED');expect(sample(mf,0).lockedExposure412).toBeUndefined();
    const hypothetical={...body.snowEnvironmentHF4!,rotation:'LOCK_UNRESOLVED' as const};
    expect(sceneSnowStarDirectionHF4(hypothetical,host.body,system.scene).fixedStarDirection).toBeUndefined();
    expect(sceneSnowStarDirectionHF4(hypothetical,host.body,system.scene).lockedHostDirection412).toBeUndefined();
   }
  }
 },15000);
 it('Karum f: rotación retrógrada V3 de Phaquium sin modificar su día físico ni inventar superficie',()=>{
  const {target,preview}=single(618136846955087647n,-214748364826n,4n),g=target.detail.general;
  expect(target.identity.designation).toBe('Karum f');expect(g.isRetrogradeRotation).toBe(true);expect(g.axialTiltDegrees).toBeGreaterThan(160);
  expect(preview.primary.spin.isRetrograde).toBe(true);expect(preview.primary.spin.rotationPeriodHours).toBe(g.rotationPeriodHours);
  expect(preview.primary.environmentFacts396).toBeUndefined();
  const c=skySolarCycle401(preview.primary.spin,{stellarOrbitHours:target.detail.orbit.periodDays*24,meanCycle:true});
  expect(c.hours).toBeCloseTo(g.dayLengthHours!,10);
 },15000);
});
