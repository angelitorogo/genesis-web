import {describe,expect,it} from 'vitest';
import {UniverseSeed} from '../../domain/universe/universe-seed';
import {GeneratorVersion} from '../../domain/generation/generator-version';
import {UniverseGenerationKey} from '../../domain/generation/universe-generation-key';
import {SystemLocator} from '../../domain/generation/procedural-locator';
import {StellarDesignationGenerator} from '../stellar/stellar-designation-generator';
import {GalaxyDesignationGenerator} from '../universe/galaxy-designation-generator';
import {namegen1HistoricalPublicAlias} from './namegen1-hf1-alias';

describe('NAMEGEN.1-HF1 — alias astronómico sin registro mutable',()=>{
 const key=new UniverseGenerationKey(UniverseSeed.parse('7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5'),GeneratorVersion.V1);
 it('restaura los nombres históricos de las galaxias reales sin modificar el código procedural',()=>{
  const g=2207335489457098810n;
  const d=GalaxyDesignationGenerator.generate(key,g);
  expect(d.name).toBe('Thalvelea');expect(d.proceduralCode).toMatch(/^GEN-V1-G2207335489457098810-/u);
 });
 it('recupera la raíz de un sistema y conserva la designación del planeta y la luna',()=>{
  const loc=new SystemLocator((1n<<63n)-1n,-1n,7n);
  const d=StellarDesignationGenerator.generate(key,loc),root=StellarDesignationGenerator.historicalName(key,loc);
  expect(d.name).not.toContain('-');expect(namegen1HistoricalPublicAlias(key,d.name+' A-2 II')).toBe(root+' A-2 II');
  expect(namegen1HistoricalPublicAlias(key,'Gliaroria-Sababa b')).toBe('Gliaroria b');
 });
});
