import {describe,it,expect} from 'vitest';
import { UniverseSeed } from '../../domain/universe/universe-seed';
import { UniverseGenerationKey } from '../../domain/generation/universe-generation-key';
import { GeneratorVersion } from '../../domain/generation/generator-version';
import { SystemLocator, BodyLocator } from '../../domain/generation/procedural-locator';
import { StellarMultihostFormation } from '../../simulation/stellar/stellar-multihost-formation';
import { StellarMultihostScientificTargetResolver } from '../../simulation/stellar/stellar-multihost-scientific-target-resolver';
import { Vida2PhysicalInput } from '../../simulation/life/life-plausibility-physical-adapter-vida2';
import { ProceduralMicrobialLifeVIDA3 } from '../../simulation/life/procedural-microbial-life-vida3';
import { ProceduralEcologyVIDA4 } from '../../simulation/life/procedural-ecology-vida4';
import { Vida6EcosystemsSpecies } from '../../simulation/life/vida6-ecosystems-species';
import { Vida7IntelligenceCivilizations } from '../../simulation/life/vida7-intelligence-civilizations';
import { Vida8TechnologicalColonization } from '../../simulation/life/vida8-technological-colonization';
import { Vida9BiologyExploration } from '../../simulation/life/vida9-biology-exploration';
import { moonVida9aAudit } from './vida9a-physical-biology-audit-adapter';
import { habitability4110 } from './habitability-4110';

const seed='7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5';
describe('41.10 — regresiones de nichos reales de Elixisis',()=>{
  it('conserva la biología nativa y la incertidumbre oceánica de Riakis y Baetia',()=>{
    const key=new UniverseGenerationKey(UniverseSeed.parse(seed),GeneratorVersion.V3);
    const cases=[
      {sector:42949672974n,body:14n,moon:0n,name:'Riakis AB-6 I',life:true,count:3,ocean:'UNRESOLVED_IN_SIMULATED_MODEL',digest:'12657BF5'},
      {sector:42949672974n,body:4n,moon:3n,name:'Riakis B-5 IV',life:false,count:0,ocean:'PRESENT_IN_SIMULATED_MODEL',digest:'6F203BF8'},
      {sector:42949672974n,body:4n,moon:6n,name:'Riakis B-5 VII',life:false,count:0,ocean:'PRESENT_IN_SIMULATED_MODEL',digest:'F049DBD9'},
      {sector:-30064771048n,body:15n,moon:1n,name:'Baetia B-8 II',life:true,count:3,ocean:'UNRESOLVED_IN_SIMULATED_MODEL',digest:'B80C0D16'},
    ] as const;
    for(const c of cases){
      const multi=StellarMultihostFormation.generateOrNull(key,new SystemLocator(0n,c.sector,0n));
      if(!multi)throw Error('Sistema de prueba no resuelto');
      const target=new StellarMultihostScientificTargetResolver(multi).resolveMoonDetailed(key,new BodyLocator(0n,c.sector,0n,c.body),c.moon);
      if(!target)throw Error('Luna de prueba no resuelta');
      const assessment=Vida2PhysicalInput.moon(target);
      const evaluate=()=>{
        const micro=ProceduralMicrobialLifeVIDA3.evaluate({universeSeed:seed,generatorVersionCode:3,kind:'MOON',galaxyIndex:'0',sectorKey:String(c.sector),galacticObjectIndex:'0',bodyIndex:String(c.body),moonIndex:String(c.moon)},assessment);
        const species=Vida6EcosystemsSpecies.evaluate(micro,ProceduralEcologyVIDA4.evaluate(micro));
        const intelligence=Vida7IntelligenceCivilizations.evaluate(species);
        // Native-chain fixture: no colonial origins supplied. Not a persisted colony census.
        const colony=Vida8TechnologicalColonization.evaluate({ecosystem:species,nativeCivilization:intelligence,physical:assessment,solidSurface:true},[]);
        return Vida9BiologyExploration.evaluate(species,intelligence,colony);
      };
      const record=evaluate(),snapshot=JSON.stringify(record);
      expect(target.identity.designation).toBe(c.name);
      expect(target.detail.environment.oceanReality32F2c?.state).toBe(c.ocean);
      expect(record.nativeLifePresent).toBe(c.life);
      expect(record.ecosystem.species.length).toBe(c.count);
      expect(record.digest).toBe(c.digest);
      const result=habitability4110(assessment,record,moonVida9aAudit(target,record),record.digest);
      expect(result.findings.some(f=>f.severity==='ERROR')).toBe(false);
      expect(result.status).toBe(c.life?'Coherencia condicionada':'Sin contradicciones directas detectadas');
      expect(JSON.stringify(record)).toBe(snapshot);
      expect(evaluate()).toEqual(record);
    }
  },15000);
});
