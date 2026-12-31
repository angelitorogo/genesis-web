/** Auditoría externa de solo lectura: estado V3 actual, sin reloj ni historia. */
import { BodyLocator, type SystemLocator } from '../../src/app/domain/generation/procedural-locator';
import type { UniverseGenerationKey } from '../../src/app/domain/generation/universe-generation-key';
import { StellarMultihostFormation } from '../../src/app/simulation/stellar/stellar-multihost-formation';
import { StellarMultihostScientificTargetResolver } from '../../src/app/simulation/stellar/stellar-multihost-scientific-target-resolver';
import { StellarDesignationGenerator } from '../../src/app/simulation/stellar/stellar-designation-generator';
import { multihostPhysicalSourceKey } from '../../src/app/simulation/stellar/stellar-multihost-physical-source-key';
import { PlanetScientificTargetResolver, type PlanetScientificResolvedTarget } from '../../src/app/simulation/planetary/planet-scientific-target-resolver';
import { MoonScientificTargetResolver } from '../../src/app/simulation/planetary/moon-scientific-target-resolver';
import { CompactHostPlanetarySystemGenerator } from '../../src/app/simulation/planetary/compact-host-planetary-system-generator';
import type { CompactHostPlanetarySystem } from '../../src/app/domain/planetary/compact-host-planetary-system';
import { Vida2PhysicalInput } from '../../src/app/simulation/life/life-plausibility-physical-adapter-vida2';
import { ProceduralMicrobialLifeVIDA3, type Vida3BodyIdentity } from '../../src/app/simulation/life/procedural-microbial-life-vida3';
import { ProceduralEcologyVIDA4 } from '../../src/app/simulation/life/procedural-ecology-vida4';
import { Vida5aEcologyAtmosphere } from '../../src/app/simulation/life/vida5a-ecology-atmosphere';
import { Vida5bEcologicalMaturation } from '../../src/app/simulation/life/vida5b-ecological-maturation';
import { Vida5cAdvancedBiospheres } from '../../src/app/simulation/life/vida5c-advanced-biospheres';
import { Vida6EcosystemsSpecies } from '../../src/app/simulation/life/vida6-ecosystems-species';
import { Vida7IntelligenceCivilizations } from '../../src/app/simulation/life/vida7-intelligence-civilizations';
import { buildSystemScenePlanetSpecialPresentationV1 } from '../../src/app/presentation/system/system-scene-planet-special-presentation';
export interface Row { id:string; kind:'PLANET'|'MOON'|'MINOR_MOON'|'COMPACT_PLANET'|'COMPACT_MOON'; name:string; host:string; type:string|null; mass:number|null; radius:number|null; density:number|null; gravity:number|null; temperature:number|null; pressure:number|null; tilt:number|null; eccentricity:number|null; rotation:number|null; insolation:number|null; water:string|null; life:string; civilization:string|null; traits:string[]; resolution:string; ringProxy:boolean|null; }
export interface SystemAudit { id:string; architecture:string; rows:Row[]; issues:string[]; }
const num=(n:number|null|undefined):number|null=>typeof n==='number'&&Number.isFinite(n)?n:null;
const base=(id:string,kind:Row['kind'],name:string,host:string):Row=>({id,kind,name,host,type:null,mass:null,radius:null,density:null,gravity:null,temperature:null,pressure:null,tilt:null,eccentricity:null,rotation:null,insolation:null,water:null,life:'NO_EVALUADO',civilization:null,traits:[],resolution:'SIN_RESOLVER',ringProxy:null});
// Typed assignments prevent audit projections from accepting incompatible fields.
const assignRow=(row:Row,values:Partial<Row>):void=>{Object.assign(row,values);};
const systemId=(loc:SystemLocator)=>`${loc.galaxyIndex}/${loc.sectorKey}/${loc.galacticObjectIndex}`;
function bioId(key:UniverseGenerationKey,loc:BodyLocator,moon:number|null):Vida3BodyIdentity {return {universeSeed:key.universeSeed.toString(),generatorVersionCode:3,kind:moon===null?'PLANET':'MOON',galaxyIndex:String(loc.galaxyIndex),sectorKey:String(loc.sectorKey),galacticObjectIndex:String(loc.galacticObjectIndex),bodyIndex:String(loc.bodyIndex),moonIndex:moon===null?null:String(moon)};}
export function inspectCompact(loc:SystemLocator,c:CompactHostPlanetarySystem):SystemAudit {
 const id=systemId(loc),rows:Row[]=[],issues:string[]=[];
 for(const [i,p] of c.planets.entries()) {const env=c.environments[i],ch=c.characterizations[i];const r=base(`${id}/${p.locator.bodyIndex}`,'COMPACT_PLANET',`Planeta ${p.ordinal}`,c.host.type);assignRow(r,{type:p.bulkKind,mass:p.massEarth,radius:p.radiusEarth,density:p.meanDensityKgM3/1000,eccentricity:p.eccentricity,temperature:ch?.surfaceTemperatureScenarioK??null,pressure:ch?.atmosphericPressurePa??null,tilt:ch?.axialTiltDegrees??null,rotation:ch?.rotationPeriodHours??null,water:env?.waterInventory??null,resolution:'ESCENARIO_CONDICIONAL_COMPACTO',traits:['COMPACT_HOST']}); if(!env||!ch||env.planetOrdinal!==p.ordinal||ch.planetOrdinal!==p.ordinal)issues.push(`${r.id}: proyección compacta desalineada`); if(env&&(env.actualSurfaceTemperatureK!==null||env.surfacePressurePa!==null||env.waterInventory!=='UNRESOLVED'))issues.push(`${r.id}: contrato ambiental compacto contradicho`);rows.push(r);}
 for(const m of c.secondaries.moons){const r=base(`${id}/ordinal-${m.parentPlanetOrdinal}/M${m.ordinal}`,'COMPACT_MOON',`Luna ${m.ordinal}`,c.host.type);assignRow(r,{mass:m.massEarth,radius:m.radiusEarth,density:m.densityGramsCm3,eccentricity:m.eccentricity,temperature:m.temperatureScenarioK,resolution:'ESCENARIO_CONDICIONAL_COMPACTO',traits:['COMPACT_HOST']});rows.push(r);}
 if(new Set(rows.map(r=>r.id)).size!==rows.length)issues.push(`${id}: identificadores compactos duplicados`);
 return {id,architecture:'COMPACT',rows,issues};
}
export function inspectSystem(key:UniverseGenerationKey,loc:SystemLocator):SystemAudit {
 const id=systemId(loc),rows:Row[]=[],issues:string[]=[];
 const compact=CompactHostPlanetarySystemGenerator.generateOrNull(key,loc);if(compact)return inspectCompact(loc,compact);
 const multi=StellarMultihostFormation.generateOrNull(key,loc),single=multi?null:StellarMultihostFormation.generateSingleOrNull(key,loc);
 if(!multi&&!single)throw Error('Sistema sin fuente V3');
 const resolver=multi?new StellarMultihostScientificTargetResolver(multi):null;
 const architecture=multi?.multiplicity.name??'SINGLE';
 const raw=multi?multi.publicPlanets.map(p=>({planet:p.planet,moonSystem:p.moonSystem,host:p.host,loc:p.publicLocator})):single!.planets.map((planet,i)=>({planet,moonSystem:single!.moonSystems[i]!,host:'A',loc:new BodyLocator(loc.galaxyIndex,loc.sectorKey,loc.galacticObjectIndex,BigInt(i))}));
 const name=StellarDesignationGenerator.generate(multihostPhysicalSourceKey(key),loc).name;
 for(const [i,w] of raw.entries()) {
  const p=w.planet,ml=w.moonSystem,b=w.loc,bid=`${id}/${b.bodyIndex}`;
  const target:PlanetScientificResolvedTarget|null=resolver?resolver.resolveDetailed(key,b):PlanetScientificTargetResolver.projectGenerated({locator:b,planetOrdinal:i+1,designation:single!.planetarySystem!.planetDesignations[i]!.name,hostSystemDesignation:name,orbitTopology:single!.planetarySystem!.architecture.orbitTopology,hostPlanetCount:raw.length},p,single!.atmospheres[i]!,ml,{physical:single!.physical,lifetime:single!.lifetime},undefined,3);
  if(!target){issues.push(`${bid}: ficha no resuelta`);continue;}
  const d=target.detail,g=d.general, a=d.atmosphere, s=d.surface;
  const r=base(bid,'PLANET',target.identity.designation,w.host);
  const gp=ml.giantMoonProfile;
  const special=buildSystemScenePlanetSpecialPresentationV1({planetId:`${p.seed.normalizedValue}|planet-${p.planetOrdinal}`,planetType:p.planetType,radiusEarth:p.radiusEarth,densityGramsPerCubicCentimeter:p.densityGramsPerCubicCentimeter,envelopeMassFraction01:p.physicalProperties.envelopeMassFraction01,iceBearingFractionOfSolids01:p.internalComposition.iceBearingFractionOfSolids01,rotationPeriodHours:p.rotationPeriodHours,axialTiltDegrees:p.axialTiltDegrees,referenceBondAlbedo01:p.referenceBondAlbedo01,rarityTraits:p.rarities,giantMoonProfile:gp?{sourceMoonCount:gp.sourceMoonCount,sourceSatelliteCapacityIndex01:gp.sourceSatelliteCapacityIndex01,richnessIndex01:gp.richnessIndex01,architectureRegime:gp.architectureRegime}:null});
  const traits:string[]=[...p.rarities];if(g.isTidallySynchronized)traits.push('SYNCHRONIZED');if(g.isRetrogradeRotation)traits.push('RETROGRADE');if(multi)traits.push(w.host==='AB'?'P_TYPE':'S_TYPE_MULTIPLE');if(a.isVacuum)traits.push('VACUUM');if(a.isDeepEnvelope)traits.push('DEEP_ENVELOPE');if((a.retainedSurfacePressurePascal??0)>=1e6)traits.push('PRESSURE_GE_10_BAR');if(s.hasPersistentSurfaceLiquidWater)traits.push('MODELLED_SURFACE_WATER');if((s.h2oCT0Ledger?.forwardLiquidLayerThicknessMeters??0)>0&&s.h2oCT0Ledger?.forwardModelClosed)traits.push('CONDITIONAL_DEEP_LIQUID');if(d.geology.isGeologicallyActive)traits.push('GEO_ACTIVE');if(special.rings)traits.push('RING_VISUAL_PROXY');if(d.moons.unmaterializedMinorMoonCount>0)traits.push('MINOR_MOONS');
  const assessment=Vida2PhysicalInput.planet(target),micro=ProceduralMicrobialLifeVIDA3.evaluate(bioId(key,b,null),assessment),ecology=ProceduralEcologyVIDA4.evaluate(micro),coupled=Vida5aEcologyAtmosphere.evaluate(ecology,target),mature=Vida5bEcologicalMaturation.evaluate(coupled),advanced=Vida5cAdvancedBiospheres.evaluate(micro,ecology,mature,target),species=Vida6EcosystemsSpecies.evaluate(micro,ecology,advanced),intelligence=Vida7IntelligenceCivilizations.evaluate(species,advanced);
  assignRow(r,{type:g.planetType,mass:g.massEarth,radius:g.radiusEarth,density:g.densityGramsPerCubicCentimeter,gravity:g.surfaceGravityEarth,temperature:num(d.climate.meanSurfaceTemperatureKelvin),pressure:num(a.retainedSurfacePressurePascal),tilt:g.axialTiltDegrees,eccentricity:d.orbit.eccentricity,rotation:g.rotationPeriodHours,insolation:num(d.orbit.referenceMeanInsolationEarth),water:s.surfaceWaterRegime,life:advanced.effectiveMicrobialLifePresent?'VIDA_PRESENTE':micro.plausibility==='PLAUSIBLE'?'PLAUSIBLE_SIN_VIDA':micro.plausibility,civilization:intelligence.civilization?.tier??null,traits,resolution:'PROYECCION_V3_CT0',ringProxy:special.rings!==null});rows.push(r);
  if(g.massEarth!==p.massEarth||g.radiusEarth!==p.radiusEarth||g.rotationPeriodHours!==p.rotationPeriodHours||g.planetType!==p.planetType)issues.push(`${bid}: ficha no coincide con fuente física`);
  if(!g.isTypePhysicallyCoherent)issues.push(`${bid}: coherencia física de tipo negativa`);
  if(special.rings&&special.rings.presenceAuthoritative!==false)issues.push(`${bid}: anillo proxy promovido a físico`);
  if(micro.lifePresent&&assessment.classification!=='PLAUSIBLE')issues.push(`${bid}: VIDA.3 sin plausibilidad`);
  if(d.moons.moonCount!==ml.moonCount||d.moons.relevantMoons.length!==ml.relevantMoonCount||d.moons.relevantMoonCount+d.moons.unmaterializedMinorMoonCount!==d.moons.moonCount)issues.push(`${bid}: inventario lunar discordante`);
  for(const m of d.moons.relevantMoons){const mr=base(`${bid}/M${m.moonIndex}`,'MOON',m.designation,w.host);const mt=resolver?resolver.resolveMoonDetailed(key,b,BigInt(m.moonIndex)):MoonScientificTargetResolver.resolveDetailed(key,b,BigInt(m.moonIndex),{resolveDetailed:()=>target});if(!mt){issues.push(`${mr.id}: ficha lunar ausente`);continue;} const ma=Vida2PhysicalInput.moon(mt),mi=ProceduralMicrobialLifeVIDA3.evaluate(bioId(key,b,m.moonIndex),ma);const tags:string[]=[];if(m.isTidallyLocked)tags.push('SYNCHRONIZED');if(m.isLargeGiantMoon)tags.push('LARGE_GIANT_MOON');if(m.isTidallyActiveGiantMoon)tags.push('TIDALLY_ACTIVE_GIANT_MOON');if(m.inclinationDegrees>90)tags.push('RETROGRADE_ORBIT');if(m.oceanReality32F2c?.state==='PRESENT_IN_SIMULATED_MODEL')tags.push('MODELLED_INTERNAL_OCEAN');assignRow(mr,{type:m.giantMoonCompositionRegime,mass:m.massEarth,radius:m.radiusEarth,density:m.meanDensityGramsPerCubicCentimeter,gravity:m.surfaceGravityEarth,temperature:m.estimatedSurfaceTemperatureKelvin,pressure:m.atmosphereAssessment?.physicalBalance32F1?.sourceKind==='INDEPENDENT_MASS_AND_FLUXES'?m.atmosphereAssessment.physicalBalance32F1.surfacePressurePascal:null,eccentricity:m.eccentricity,rotation:m.rotationPeriodHours,insolation:m.referenceMeanInsolationEarth,water:m.oceanReality32F2c?.state??m.waterRegime,life:mi.lifePresent?'VIDA_PRESENTE':mi.plausibility==='PLAUSIBLE'?'PLAUSIBLE_SIN_VIDA':mi.plausibility,traits:tags,resolution:'PROYECCION_LUNAR_V3_CT0'});rows.push(mr);if(mt.identity.moonIndex!==m.moonIndex||mt.detail.general.massEarth!==m.massEarth||mt.detail.general.radiusEarth!==m.radiusEarth)issues.push(`${mr.id}: identidad o física lunar divergente`);if(mi.lifePresent&&ma.classification!=='PLAUSIBLE')issues.push(`${mr.id}: VIDA.3 sin plausibilidad`);}
  for(const m of d.moons.minorMoonIdentities??[]){const mr=base(`${bid}/M${m.moonIndex}`,'MINOR_MOON',m.designation,w.host);mr.resolution='SOLO_IDENTIDAD';rows.push(mr);}
  if((d.moons.minorMoonIdentities?.length??0)!==d.moons.unmaterializedMinorMoonCount)issues.push(`${bid}: identidades menores no coinciden con conteo`);
 }
 if(new Set(rows.map(r=>r.id)).size!==rows.length)issues.push(`${id}: identificadores duplicados`);
 return {id,architecture,rows,issues};
}
