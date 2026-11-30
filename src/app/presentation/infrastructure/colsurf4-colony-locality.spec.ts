import {describe,expect,it} from 'vitest';
import {colsurf4LocalityContextFromSources} from './colsurf4-colony-locality';
import {colsurf3Craters,colsurf3LocalityProfile,colsurf3Sample} from './colsurf3-colonial-geology';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const base:Colsurf3Environment={moon:true,surfaceStyle:'rocky',iceCoverage01:0,
 baseColorHex:'#aaaaaa',pressurePascal:0,temperatureKelvin:92,function:'HABITATION'};

describe('GENESIS COLSURF.4R1 · coherencia local de la colonia',()=>{
 it('lee el contexto local explícito desde varias fuentes',()=>{
  const ctx=colsurf4LocalityContextFromSources(
    {siteDescription:'Colonia situada en la costa del mar interior',nearWater01:.9},
    {userData:'ignored'},
    {craterProximity01:.2});
  expect(ctx.localityKind).toBe('COAST');
  expect(ctx.waterPresence01).toBe(.9);
  expect(ctx.craterProximity01).toBe(.2);
 });
 it('clasifica llanura, costa y cráter de forma determinista',()=>{
  expect(colsurf3LocalityProfile({...base,localityDescriptor:'llanura basáltica'}).kind).toBe('PLAIN');
  expect(colsurf3LocalityProfile({...base,localityDescriptor:'borde de crater principal'}).kind).toBe('CRATER_RIM');
  expect(colsurf3LocalityProfile({...base,localityDescriptor:'costa rocosa'}).kind).toBe('COAST');
 });
 it('el relieve local responde al contexto declarado',()=>{
  const seed=915;
  const sampleAt=(env:Colsurf3Environment,x:number,z:number)=>
    colsurf3Sample(x,z,seed,'REGOLITH',colsurf3Craters(seed,'REGOLITH',env),108,env);
  const plain=sampleAt({...base,localityDescriptor:'llanura abierta',plainness01:1},18,0);
  const crater=sampleAt({...base,localityDescriptor:'borde de crater',craterProximity01:1},36,0);
  const coast=sampleAt({...base,localityDescriptor:'costa',coastProximity01:1,waterPresence01:1},12,0);
  expect(crater.relief01).toBeGreaterThan(plain.relief01);
  expect(coast.deposit01).toBeGreaterThan(plain.deposit01);
 });
});
