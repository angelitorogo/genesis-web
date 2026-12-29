import {describe,it,expect} from 'vitest';
import {moonReflection4011,ringReflection4011,nightDiscVisibility4011,nightBudget4011,nightMoonAlbedo4011,nightShadowEligible4011,type NightReflector4011,type NightStar4011,type NightContribution4011} from './natural-night-lighting-4011';
const sun:NightStar4011={id:'A',centre:{x:0,y:-24000,z:0},radius:109,fluxEarth:1,colorHex:'#ffffff'};
const moon:NightReflector4011={id:'L1',label:'Luna I',centre:{x:0,y:60,z:0},radius:.27,albedo:.12,colorHex:'#bbbbbb'};
const calc=(body=moon,stars:readonly NightStar4011[]=[sun],solids:readonly NightReflector4011[]=[],visibility=1)=>moonReflection4011(body,stars,solids,1,()=>visibility);
describe('GENESIS 40.11 · reflexión natural multicuerpo',()=>{
 it('usa la distancia física y no un tamaño visual ni la dirección de cámara',()=>{
  const a=calc()!,b=calc({...moon,centre:{x:0,y:120,z:0}})!;
  expect(a.physical).toBeGreaterThan(0);expect(b.physical/a.physical).toBeCloseTo(.25,2);
  expect(calc({...moon,albedo:.24})!.physical/a.physical).toBeCloseTo(2,10);
  expect(calc(moon,[{...sun,centre:{x:0,y:24000,z:0}}])).toBeNull();
  expect(calc(moon,[sun],[],0)).toBeNull();
 });
 it('no renormaliza la luz restante después de un eclipse del reflector',()=>{
  const blocker={...moon,id:'ocultador',centre:{x:0,y:30,z:0},radius:1};
  expect(calc(moon,[sun],[blocker])).toBeNull(); // ocultación desde el ojo
  const shade={...moon,id:'sombra',centre:{x:0,y:-20,z:0},radius:5};
  expect(calc(moon,[sun],[shade])).toBeNull(); // eclipse sobre el reflector
  const secondary={...sun,id:'B',centre:{x:12000,y:-24000,z:0},fluxEarth:.3,colorHex:'#aaccee'};
  const both=calc(moon,[sun,secondary])!,rest=calc(moon,[sun,secondary],[shade])!;
  expect(rest.physical).toBeGreaterThan(0);expect(rest.physical).toBeLessThan(both.physical);
 });
 it('mantiene un presupuesto conjunto acotado y no duplica el mismo cuerpo',()=>{
  const a=calc()!,b={...a,id:'L2',physical:a.physical*.5,direction:{x:1,y:0,z:0}};
  const budget=nightBudget4011([a,b,a],1);
  expect(budget.physical).toBeCloseTo(a.physical*1.5,12);expect(budget.directional).toHaveLength(2);
  expect(budget.display).toBeGreaterThan(nightBudget4011([a],1).display);
  expect(nightBudget4011([a,b],1,.4).display).toBeLessThan(budget.display);
  expect(nightBudget4011([a,b],0).display).toBe(0);expect(nightBudget4011([],1).display).toBe(0);
  expect(budget.diffuse+budget.directional.reduce((n,x)=>n+x.gain,0)).toBeCloseTo(budget.display,12);
  const many=Array.from({length:200},(_,i):NightContribution4011=>({...a,id:String(i),physical:.1}));
  expect(nightBudget4011(many,1).display).toBeLessThanOrEqual(.075);
 });
 it('respeta el horizonte y el albedo estimado',()=>{
  expect(nightDiscVisibility4011(-.2,.01)).toBe(0);
  expect(nightDiscVisibility4011(.5,.01,.6)).toBe(0);
  expect(nightDiscVisibility4011(.5,.01)).toBe(1);
  expect(nightMoonAlbedo4011('ICY',1,0)).toBeGreaterThan(nightMoonAlbedo4011('VOLCANIC',0,0));
 });
 it('los anillos son reflectores distribuidos y no emisores',()=>{
  const ring={centre:{x:0,y:10,z:0},normal:{x:0,y:1,z:0},inner:2,outer:4,opacity:.5,albedo:.4,colorHex:'#ddddee'};
  const samples=ringReflection4011(ring,[sun],[],1,()=>1);
  expect(samples.length).toBeGreaterThan(0);expect(samples.length).toBeLessThanOrEqual(32);
  expect(nightBudget4011(samples,1).ring).toBeGreaterThan(0);expect(nightBudget4011(samples,1).directional).toHaveLength(0);
  expect(ringReflection4011(ring,[],[],1,()=>1)).toEqual([]);
  expect(ringReflection4011(ring,[sun],[],1,()=>0)).toEqual([]);
  expect(ringReflection4011({...ring,opacity:0},[sun],[],1,()=>1)).toEqual([]);
  expect(ringReflection4011({...ring,normal:{x:1,y:0,z:0}},[sun],[],1,()=>1)).toEqual([]);
 });
 it('solo permite sombras locales de una fuente suficientemente dominante',()=>{
  expect(nightShadowEligible4011(1,.08,.03,.05,.01)).toBe(true);
  expect(nightShadowEligible4011(.5,.08,.03,.05,.01)).toBe(false);
  expect(nightShadowEligible4011(1,.08,.03,1,.01)).toBe(false);
  expect(nightShadowEligible4011(1,.01,0,.05,.01)).toBe(false);
  expect(nightShadowEligible4011(1,.08,.2,.05,.01)).toBe(false);
 });
});
