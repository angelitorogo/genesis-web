import {describe,it,expect} from 'vitest';
import {metroTemplateHF6f,type MetroShapeHF6f} from './surface-metropolis-hf6f-r1-39';
import type {UrbanCivilizationProfileHF6} from './surface-urban-network-hf5-39';
import {metroEmissionSeedHF6fR5,metroPulseCoverageHF6fR2,patchMetroEmissionVertexHF6fR2,patchMetroEmissionFragmentHF6fR2,HF6F_R2_EMISSION_GAIN,HF6F_R3_EMISSION_CAP,HF6F_R3_DUTY,metroRoleHF6fR7,metroCityPaletteHF6fR7,metroAccentColorHF6fR7,HF6F_R7_ACCENT_CAP,HF6F_R7_PALETTES} from './surface-metropolis-emission-hf6f-r2-39';
const profiles:UrbanCivilizationProfileHF6[]=['ADVANCED_HUMANOID','VERY_ADVANCED_HUMANOID','ADVANCED_REPTILIAN','VERY_ADVANCED_REPTILIAN','ADVANCED_INSECTOID','VERY_ADVANCED_INSECTOID'];
const shapes:MetroShapeHF6f[]=['NEEDLE','CROWN','ARCOLOGY','TERRACE','HIVE','PAVILION','GATE','PORT'];
describe('GENESIS HF6f-R7 · selective metropolitan integrated emission',()=>{
 it('covers facade facets and rooftops, but never building undersides',()=>{
  for(const profile of profiles)for(const shape of shapes){
   const t=metroTemplateHF6f(shape,profile);expect(t.emissionUV.length).toBe(t.positions.length);
   expect(t.emissionUV.every(Number.isFinite)).toBe(true);
   const counts=[0,0,0];
   for(let i=0;i<t.emissionUV.length;i+=9){
    const kind=t.emissionUV[i+2]!;expect([-1,0,1]).toContain(kind);
    expect(t.emissionUV[i+5]).toBe(kind);expect(t.emissionUV[i+8]).toBe(kind);
    counts[kind+1]!++;
   }
   expect(counts.every(n=>n>0)).toBe(true);expect(t.positions.length/9).toBeLessThanOrEqual(480);
  }
 });
 it('retains the fractional emitted area of subpixel facade windows at aerial distances',()=>{
  for(const duty of Object.values(HF6F_R3_DUTY))for(const w of [1,2,8,32])for(let i=-16;i<=16;i++){
   expect(metroPulseCoverageHF6fR2(i/7,duty,w)).toBeCloseTo(duty,10);
  }
  expect(metroPulseCoverageHF6fR2(.2,HF6F_R3_DUTY.columns,.01)).toBeCloseTo(1,10);
  expect(metroPulseCoverageHF6fR2(.9,HF6F_R3_DUTY.columns,.01)).toBeCloseTo(0,10);
 });
 it('injects one instanced night scalar and additive material emission, with distinct tech tiers',()=>{
  const vertex=patchMetroEmissionVertexHF6fR2('void main(){\n#include <begin_vertex>\n}');
  expect(vertex).toContain('attribute float hfMetroNight');expect(vertex).toContain('vHfMetroNight=hfMetroNight');
  const base='void main(){\n#include <emissivemap_fragment>\n}';
  const a=patchMetroEmissionFragmentHF6fR2(base,false),v=patchMetroEmissionFragmentHF6fR2(base,true);
  expect(a).toContain('totalEmissiveRadiance += hfMetroEmission()');expect(v).toContain('fwidth(x)');
  expect(v).toContain('clamp(vHfMetroNight,0.0,1.0)');expect(v).toContain('p.z>0.5');
  expect(v).not.toBe(a);expect(HF6F_R2_EMISSION_GAIN.VERY_ADVANCED).toBeGreaterThan(HF6F_R2_EMISSION_GAIN.ADVANCED);
 });
 it('uses stable diverse building seeds, independent of frame and view',()=>{
  const seeds=Array.from({length:1600},(_,i)=>metroEmissionSeedHF6fR5(123456^i));
  expect(seeds.every(v=>Number.isFinite(v)&&v>=0&&v<1)).toBe(true);
  expect(new Set(seeds).size).toBeGreaterThan(1500);
  expect(seeds).toEqual(Array.from({length:1600},(_,i)=>metroEmissionSeedHF6fR5(123456^i)));
  const vertex=patchMetroEmissionVertexHF6fR2('#include <begin_vertex>');
  expect(vertex).toContain('attribute float hfMetroSeed');expect(vertex).toContain('vHfMetroSeed=hfMetroSeed');
  const fragment=patchMetroEmissionFragmentHF6fR2('#include <emissivemap_fragment>',true);
  expect(fragment).toContain('hfMetroNeon(vHfMetroCity,seed)');expect(fragment).toContain('mix(0.69,lit*windowGain,detail)');
  expect(fragment).toContain('1.0-smoothstep(0.30,1.25,footprint)');
  expect(fragment).toContain('mix(0.25,1.5');expect(vertex).toContain('vHfMetroCity=hfMetroCity');
 });
 it('reduces emitted radiance without removing the facade grid or subpixel lights',()=>{
  const duty=HF6F_R3_DUTY;
  expect(duty.columns*duty.floors).toBeLessThan(.13);
  expect(duty.columns*duty.floors).toBeGreaterThan(.11);
  expect(HF6F_R2_EMISSION_GAIN.ADVANCED/.88).toBeCloseTo(.30,2);
  expect(HF6F_R2_EMISSION_GAIN.VERY_ADVANCED/1.24).toBeCloseTo(.29,2);
  expect(duty.belt).toBeLessThan(.05);expect(duty.crown).toBeLessThan(.15);
  for(const tier of ['ADVANCED','VERY_ADVANCED'] as const){
   const gain=HF6F_R2_EMISSION_GAIN[tier],cap=HF6F_R3_EMISSION_CAP[tier];
   const farWindow=metroPulseCoverageHF6fR2(.2,duty.columns,8)*metroPulseCoverageHF6fR2(.3,duty.floors,8)*gain;
   expect(farWindow).toBeGreaterThan(.025);expect(farWindow).toBeLessThan(.05);
   expect(cap).toBeLessThan(gain);
   const shader=patchMetroEmissionFragmentHF6fR2('#include <emissivemap_fragment>',tier==='VERY_ADVANCED');
   expect(shader).toContain(`base*=min(1.0,${cap.toFixed(2)}/max(peak,0.0001))`);
   expect(shader).toContain('return emission*clamp(vHfMetroNight,0.0,1.0)*step(-0.5,p.z)');
   expect(shader).toContain(tier==='VERY_ADVANCED'?'p.y*32.0':'p.y*24.0');
   expect(shader).toContain(tier==='VERY_ADVANCED'?'p.x*5.0':'p.x*4.0');
  }
 });
 it('keeps city palettes coherent and reserves high radiance for rare architectural features',()=>{
  const count=[0,0,0,0];
  for(let i=0;i<10000;i++){const seed=metroEmissionSeedHF6fR5(i);count[metroRoleHF6fR7(seed)]!++;
   const city=metroCityPaletteHF6fR7(i);expect(city).toBeGreaterThanOrEqual(0);expect(city).toBeLessThanOrEqual(2);
   expect(HF6F_R7_PALETTES[city]!.some(p=>p===metroAccentColorHF6fR7(city,seed))).toBe(true);
  }
  for(const [i,target] of [.55,.30,.12,.03].entries())expect(Math.abs(count[i]!/10000-target)).toBeLessThan(.02);
  expect(HF6F_R7_ACCENT_CAP[0]).toBe(0);expect(HF6F_R7_ACCENT_CAP[3]).toBeGreaterThan(1);
  const shader=patchMetroEmissionFragmentHF6fR2('#include <emissivemap_fragment>',true);
  expect(shader).toContain('base*(1.0-clamp(accent*1.35,0.0,1.0))+special');
  expect(shader).toContain('float tip=smoothstep(0.94,0.985,y)');
 });
});
