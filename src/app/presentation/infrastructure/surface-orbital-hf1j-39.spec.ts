import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {createSurfaceOrbitalProfile39,enhanceSurfaceOrbitalLights39,restoreSurfaceOrbitalLights39,
 orbitalOpticalBlendsHF1j,orbitalAtmosphereHF1j,orbitalHullPeakHF1j,orbitalTransmissionHF1b,orbitalArtificialGainHF1b,
 type SurfaceOrbitalObserver39} from './surface-orbital-light-39';

describe('GENESIS 39.4-HF1j — independent hull contrast and atmospheric veil',()=>{
 it('preserves the approved daylight transfer and removes the atmospheric veil in vacuum',()=>{
  for(const density of [0,.2,.6,1])for(const elevation of [0,.25,.7,1]){
   const day=orbitalAtmosphereHF1j(density,elevation,0,.4,true);
   expect(day.transmission).toBe(orbitalTransmissionHF1b(density,elevation));
   expect(day.airlightScale).toBeCloseTo(1-day.transmission,12);
   const night=orbitalAtmosphereHF1j(density,elevation,1,.4,true);
   if(density>0){expect(night.transmission).toBeGreaterThan(day.transmission);expect(night.transmission).toBeLessThan(1);}
   for(const n of [0,.25,.5,.75,1])expect(orbitalAtmosphereHF1j(0,elevation,n,.4,true)).toEqual({transmission:1,airlightScale:0});
  }
 });
 it('separates the curves and keeps weak reflections, hue and relative highlight ordering',()=>{
  const mid=orbitalOpticalBlendsHF1j(.5);expect(mid.orbitalMaterialNightBlend).toBeGreaterThan(mid.atmosphericHazeBlend);
  expect(orbitalOpticalBlendsHF1j(.68).orbitalMaterialNightBlend).toBe(1);
  expect(orbitalOpticalBlendsHF1j(.68).atmosphericHazeBlend).toBeLessThan(1);
  for(const peak of [0,.02,.055,.065,.09,.2,1,4]){
   expect(orbitalHullPeakHF1j(peak,0)).toBeCloseTo(peak,12);
   const night=orbitalHullPeakHF1j(peak,1);expect(night).toBeLessThanOrEqual(peak+1e-12);expect(night).toBeLessThan(.14);
   if(peak<=.065)expect(night).toBeCloseTo(peak,12);
   expect(orbitalHullPeakHF1j(peak,1)).toBeCloseTo(orbitalHullPeakHF1j(peak,.68),12);
  }
  expect(orbitalHullPeakHF1j(.2,1)).toBeGreaterThan(orbitalHullPeakHF1j(.09,1));
  for(const skyPeak of [.05,.4,1,3]){
   const a=orbitalAtmosphereHF1j(1,0,1,skyPeak,true);expect(skyPeak*a.airlightScale).toBeLessThanOrEqual(.012);
  }
 });
 it('updates both real material shader hooks without changing lights or retaining stale day/night values',()=>{
  const root=new THREE.Group(),pivot=new THREE.Group();root.add(pivot);
  const geo=new THREE.BoxGeometry(),hull=new THREE.MeshStandardMaterial({color:0x728294,metalness:.8,roughness:.3}),lamp=new THREE.MeshStandardMaterial({emissive:0xaaddff,emissiveIntensity:.1}),basicLamp=new THREE.MeshBasicMaterial({color:0xaaddff});
  const hook=hull.onBeforeCompile,key=hull.customProgramCacheKey;
  pivot.add(new THREE.Mesh(geo,hull),new THREE.Mesh(geo,lamp),new THREE.Mesh(geo,basicLamp));
  const bindings=[{material:hull,baseColor:hull.color.clone(),role:'body' as const},{material:lamp,baseColor:lamp.color.clone(),role:'window' as const}];
  const profile=createSurfaceOrbitalProfile39(),base={opticalDensity01:.8,up:new THREE.Vector3(0,1,0),sky:new THREE.Color(.4,.45,.5)};
  const update=(observer?:SurfaceOrbitalObserver39)=>enhanceSurfaceOrbitalLights39(bindings,undefined,profile,pivot,root,[],observer);
  const observation=(night01:number)=>({...base,night01});update(observation(0));
  const std={...THREE.ShaderLib.standard,uniforms:THREE.UniformsUtils.clone(THREE.ShaderLib.standard.uniforms)} as Parameters<THREE.MeshStandardMaterial['onBeforeCompile']>[0];
  const basic={...THREE.ShaderLib.basic,uniforms:THREE.UniformsUtils.clone(THREE.ShaderLib.basic.uniforms)} as Parameters<THREE.MeshBasicMaterial['onBeforeCompile']>[0];
  hull.onBeforeCompile(std,{} as THREE.WebGLRenderer);basicLamp.onBeforeCompile(basic,{} as THREE.WebGLRenderer);
  expect(std.fragmentShader.indexOf('hf1jTarget/hf1jPeak')).toBeLessThan(std.fragmentShader.indexOf('float hf1jDensity='));
  expect(std.fragmentShader).toContain('outgoingLight += hf1iNight*');expect(basic.fragmentShader).not.toContain('hf1jTarget/hf1jPeak');
  expect(basic.fragmentShader).toContain('float hf1jDensity=');
  const samples=new Map<number,number[]>();
  for(const n of [0,.25,.5,.75,1,.75,.5,.25,0,1,0,1]){
   update(observation(n));const u=profile.materials.get(hull)!.uniforms,blends=orbitalOpticalBlendsHF1j(n);
   expect(u.hf1jMetalBlend.value).toBe(blends.orbitalMaterialNightBlend);expect(u.hf1jHazeBlend.value).toBe(blends.atmosphericHazeBlend);
   expect(std.uniforms['hf1jMetalBlend']?.value).toBe(u.hf1jMetalBlend.value);
   expect(profile.materials.get(lamp)?.uniforms.hf1jMetalBlend.value).toBe(0);expect(profile.materials.get(basicLamp)?.uniforms.hf1jMetalBlend.value).toBe(0);
   // With no stars the existing segmentNight fallback is one.
   expect(lamp.emissiveIntensity).toBeCloseTo(orbitalArtificialGainHF1b(1,n)*1.55,12);
   expect(hull.color.equals(bindings[0]!.baseColor)).toBe(true);
   const sample=[u.hf1jMetalBlend.value,u.hf1jHazeBlend.value,u.hf1gDiffuse.value,u.hf1iNight.value,lamp.emissiveIntensity];
   if(samples.has(n))expect(sample).toEqual(samples.get(n));else samples.set(n,sample);
  }
  update();expect(profile.materials.get(hull)?.uniforms.hf1jMetalBlend.value).toBe(1);
  update({...observation(0),night01:NaN});expect(profile.materials.get(hull)?.uniforms.hf1jHazeBlend.value).toBe(1);
  update(observation(0));expect(profile.materials.get(hull)?.uniforms.hf1jMetalBlend.value).toBe(0);
  restoreSurfaceOrbitalLights39(profile);expect(hull.onBeforeCompile).toBe(hook);expect(hull.customProgramCacheKey).toBe(key);expect(profile.assets.size).toBe(0);
  geo.dispose();hull.dispose();lamp.dispose();basicLamp.dispose();
 });
});
