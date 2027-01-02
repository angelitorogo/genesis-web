import {describe,it,expect} from 'vitest';
import type {Vida9BiologyRecord} from '../../domain/life/vida9-biology-exploration';
import {UniverseSeed} from '../../domain/universe/universe-seed';
import {UniverseGenerationKey} from '../../domain/generation/universe-generation-key';
import {GeneratorVersion} from '../../domain/generation/generator-version';
import {SystemLocator,BodyLocator} from '../../domain/generation/procedural-locator';
import {vida9V3ConfirmedPhysicalTargets} from '../runtime/vida9-v3-confirmed-physical-targets';
import {Vida2PhysicalInput} from '../../simulation/life/life-plausibility-physical-adapter-vida2';
import {Vida8LocalOriginDiscovery} from '../../simulation/life/vida8-local-origin-discovery';
import {ProceduralMicrobialLifeVIDA3} from '../../simulation/life/procedural-microbial-life-vida3';
import {ProceduralEcologyVIDA4} from '../../simulation/life/procedural-ecology-vida4';
import {Vida5aEcologyAtmosphere} from '../../simulation/life/vida5a-ecology-atmosphere';
import {Vida5bEcologicalMaturation} from '../../simulation/life/vida5b-ecological-maturation';
import {Vida5cAdvancedBiospheres} from '../../simulation/life/vida5c-advanced-biospheres';
import {Vida6EcosystemsSpecies} from '../../simulation/life/vida6-ecosystems-species';
import {Vida7IntelligenceCivilizations} from '../../simulation/life/vida7-intelligence-civilizations';
import {Vida8TechnologicalColonization} from '../../simulation/life/vida8-technological-colonization';
import {Vida9BiologyExploration} from '../../simulation/life/vida9-biology-exploration';
import {colonization4111} from './colonization-4111';
import {reconcileColonyOrigin38Bis} from '../genesis-archive/38-bis/genesis-universal-archive-38-bis-origin-reconciliation';
import {vida38InfrastructurePlansFromConfirmed386} from '../infrastructure/vida38-infrastructure-plan-38-6';
const seed='7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5';
describe('41.11 — reproducción dirigida de civilizaciones y destinos reales V3',()=>{
  it('conserva los registros VIDA y contrasta procedencia e infraestructura en Glavara, Gudia y Loris',()=>{
    const key=new UniverseGenerationKey(UniverseSeed.parse(seed),GeneratorVersion.V3);
    const cases=[{sector:17179869198n,body:14n,tier:'VERY_ADVANCED'},{sector:-30064771078n,body:4n,tier:'PRIMITIVE'},{sector:30064771107n,body:3n,tier:'ADVANCED'}] as const;
    let colonyCount=0,lunarCount=0,planetCount=0;
    for(const sample of cases){
      const sys=new SystemLocator(1n,sample.sector,0n),adapter=vida9V3ConfirmedPhysicalTargets(key,sys);
      if(!adapter)throw Error('Sistema del inventario no resuelto');
      const base={universeSeed:seed,generatorVersionCode:3,galaxyIndex:'1',sectorKey:String(sample.sector),galacticObjectIndex:'0'};
      const resolve=(i:bigint)=>adapter.resolvePlanet(new BodyLocator(1n,sample.sector,0n,i));
      const origins=Vida8LocalOriginDiscovery.findInSystem(base,adapter.planetCount,resolve);
      const build=(index:bigint)=>{
        const p=resolve(index);if(!p)throw Error('Planeta no resuelto');
        const assessment=Vida2PhysicalInput.planet(p),micro=ProceduralMicrobialLifeVIDA3.evaluate({...base,kind:'PLANET',bodyIndex:String(index),moonIndex:null},assessment),ecology=ProceduralEcologyVIDA4.evaluate(micro);
        const coupled=Array.isArray(p.detail.atmosphere.retainedGasComposition)?Vida5aEcologyAtmosphere.evaluate(ecology,p):null;
        const mature=coupled?Vida5bEcologicalMaturation.evaluate(coupled):null;
        const calibrated=mature?Vida5cAdvancedBiospheres.evaluate(micro,ecology,mature,p):undefined;
        const ecosystem=Vida6EcosystemsSpecies.evaluate(micro,ecology,calibrated),intelligence=Vida7IntelligenceCivilizations.evaluate(ecosystem,calibrated);
        const colonial=Vida8TechnologicalColonization.evaluate({ecosystem,nativeCivilization:intelligence,physical:assessment,solidSurface:p.detail.surface.hasDefinedSolidSurfaceBase},origins);
        return {record:Vida9BiologyExploration.evaluate(ecosystem,intelligence,colonial),assessment,p};
      };
      const native=build(sample.body);
      expect(native.record.intelligence.civilization?.tier).toBe(sample.tier);
      const snapshots=new Map<string,Vida9BiologyRecord>();
      for(const origin of origins){const body=build(BigInt(origin.ecosystem.identity.bodyIndex));snapshots.set(body.record.bodyStorageKey,body.record);}
      for(let index=0;index<adapter.planetCount;index++){
        const {record,assessment,p}=build(BigInt(index));planetCount++;
        const before=JSON.stringify(record),plans=vida38InfrastructurePlansFromConfirmed386(record);
        const pressure=p.detail.atmosphere.retainedSurfacePressurePascal;
        const result=colonization4111(record,assessment,{pressureBasis:p.detail.atmosphere.isVacuum?'VACUUM':pressure==null?'UNKNOWN':'MODELED',pressurePa:pressure,temperatureK:p.detail.climate.meanSurfaceTemperatureKelvin,gravity:p.detail.general.surfaceGravityMetersPerSecondSquared,persistentWater:p.detail.surface.hasPersistentSurfaceLiquidWater});
        expect(result.findings.some(f=>f.severity==='ERROR')).toBe(false);
        for(const colony of record.colonization.colonies){
          const source=snapshots.get(colony.origin.sourceBodyStorageKey)??null;
          expect(reconcileColonyOrigin38Bis(colony.origin,record,source,new Set([`1/${sample.sector}/0`]),colony,null).status).toBe('EXACT');
          expect(colony.introducedOrganisms.every(x=>source?.ecosystem.species.some(s=>s.id===x.originSpeciesId))).toBe(true);
          colonyCount++;
          console.log('41.11 caso V3',p.identity.designation,`/system/1/${sample.sector}/0/planet/${index}`,colony.settlement.habitatTechnology,colony.settlement.colonialPopulationRange,record.digest);
        }
        expect(JSON.stringify(record)).toBe(before);expect(vida38InfrastructurePlansFromConfirmed386(record)).toEqual(plans);
        if(sample.tier==='VERY_ADVANCED')for(const moon of p.detail.moons.relevantMoons.slice(0,2)){
          const m=adapter.resolveMoon(new BodyLocator(1n,sample.sector,0n,BigInt(index)),BigInt(moon.moonIndex));
          if(!m)throw Error('Luna relevante no resuelta');
          const ma=Vida2PhysicalInput.moon(m),micro=ProceduralMicrobialLifeVIDA3.evaluate({...base,kind:'MOON',bodyIndex:String(index),moonIndex:String(moon.moonIndex)},ma);
          const me=Vida6EcosystemsSpecies.evaluate(micro,ProceduralEcologyVIDA4.evaluate(micro)),mi=Vida7IntelligenceCivilizations.evaluate(me);
          const mc=Vida8TechnologicalColonization.evaluate({ecosystem:me,nativeCivilization:mi,physical:ma,solidSurface:true},origins);
          const mr=Vida9BiologyExploration.evaluate(me,mi,mc),saved=JSON.stringify(mr),mp=vida38InfrastructurePlansFromConfirmed386(mr);
          const report=colonization4111(mr,ma);
          expect(report.findings.some(f=>f.severity==='ERROR')).toBe(false);
          for(const colony of mc.colonies){
            const source=snapshots.get(colony.origin.sourceBodyStorageKey)??null;
            expect(reconcileColonyOrigin38Bis(colony.origin,mr,source,new Set([`1/${sample.sector}/0`]),colony,null).status).toBe('EXACT');
            expect(colony.introducedOrganisms.every(x=>source?.ecosystem.species.some(s=>s.id===x.originSpeciesId))).toBe(true);
            expect(colony.terraform).toBe(null);lunarCount++;
            console.log('41.11 luna V3',m.identity.designation,`/system/1/${sample.sector}/0/planet/${index}/moon/${moon.moonIndex}`,colony.settlement.habitatTechnology,colony.settlement.colonialPopulationRange,mr.digest);
          }
          expect(JSON.stringify(mr)).toBe(saved);expect(vida38InfrastructurePlansFromConfirmed386(mr)).toEqual(mp);
        }
      }
      expect(build(sample.body).record).toEqual(native.record);
    }
    expect(colonyCount).toBeGreaterThan(0);expect(lunarCount).toBeGreaterThan(0);
    console.log('41.11 recuento de muestra',{planetCount,colonyCount,lunarCount});
  },15000);
});
