import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {createSurfaceOrbitalProfile39,enhanceSurfaceOrbitalLights39,restoreSurfaceOrbitalLights39,
 orbitalAtmosphereHF1j,orbitalDisplayVeilHF1m,orbitalOpticalBlendsHF1j,orbitalTransmissionHF1b} from './surface-orbital-light-39';

// A representative display response for comparing the complete transfer, not
// an assumption about the configured renderer's tone mapping mode.
const tone=(x:number)=>x/(1+x);
const previous=(d:number,el:number,n:number,sky:number,hull:boolean)=>{
 const h=orbitalOpticalBlendsHF1j(n).atmosphericHazeBlend,t=orbitalTransmissionHF1b(d*(1-.35*h),el);
 return {transmission:t,airlightScale:(1-t)*(1+(Math.min(.24,.018/Math.max(1e-6,sky))-1)*h)*(hull?1-.58*h:1)};
};

describe('GENESIS 39.4-HF1m — perceptible atmospheric contrast',()=>{
 it('increases actual extinction and sky integration without exceeding the daytime optical budget',()=>{
  for(const d of [0,.03,.2,.6,1])for(const el of [0,.3,.7,1])for(const n of [0,.1,.25,.5,.75,1])for(const hull of [false,true])for(const sky of [0,.00014,.02,.2,.4,1]){
   const old=previous(d,el,n,sky,hull),v=orbitalAtmosphereHF1j(d,el,n,sky,hull),w=orbitalDisplayVeilHF1m(d,el,n,hull);
   expect(v.transmission*(1-w)).toBeGreaterThanOrEqual(orbitalTransmissionHF1b(d,el)-1e-12);
   expect(v.airlightScale).toBeGreaterThanOrEqual(old.airlightScale-1e-12);
   if(n===0||d===0){expect(v).toEqual(old);expect(w).toBe(0);}
   else expect(v.transmission).toBeLessThan(old.transmission);
   if(hull)expect(w).toBe(0);
   if(n===1)expect(v.airlightScale*sky).toBeLessThanOrEqual(.012);
  }
 });
 it('retains dark hull readability and actually reduces displayed contrast of bright lights even under HDR compression',()=>{
  for(const n of [.5,.75,1])for(const el of [0,.4,1]){
   const sky=.4*(1-n+.00035*n);
   for(const hull of [true,false]){
    const old=previous(1,el,n,sky,hull),v=orbitalAtmosphereHF1j(1,el,n,sky,hull),w=orbitalDisplayVeilHF1m(1,el,n,hull);
    const apply=(x:number)=>tone(x*v.transmission+sky*v.airlightScale)*(1-w)+sky*w;
    const before=(x:number)=>tone(x*old.transmission+sky*old.airlightScale);
    const low=hull ? .035 : .4,high=hull ? .10 : 2;
    expect(apply(high)-apply(low)).toBeGreaterThan(0);
    expect(apply(high)-apply(low)).toBeLessThan(before(high)-before(low));
    if(hull)expect(apply(low)).toBeGreaterThan(.01);
    else expect(apply(2)).toBeGreaterThan(apply(.4));
   }
  }
 });
 it('binds the new optical step to the existing Standard and Basic hooks and keeps reentry restoration',()=>{
  const root=new THREE.Group(),pivot=new THREE.Group(),geo=new THREE.BoxGeometry();root.add(pivot);
  const hull=new THREE.MeshStandardMaterial({color:0x728294}),lamp=new THREE.MeshBasicMaterial({color:0xcceeff});
  pivot.add(new THREE.Mesh(geo,hull),new THREE.Mesh(geo,lamp));
  const profile=createSurfaceOrbitalProfile39(),original=hull.onBeforeCompile,key=hull.customProgramCacheKey;
  try{
   for(let visit=0;visit<3;visit++){
    const update=(night01:number)=>enhanceSurfaceOrbitalLights39([{material:hull,baseColor:hull.color.clone(),role:'body'}],undefined,profile,pivot,root,[],{night01,opticalDensity01:.8,up:new THREE.Vector3(0,1,0),sky:new THREE.Color(.15,.1,.05)});
    update(0);
    const std={...THREE.ShaderLib.standard,uniforms:THREE.UniformsUtils.clone(THREE.ShaderLib.standard.uniforms)} as Parameters<THREE.MeshStandardMaterial['onBeforeCompile']>[0];
    const basic={...THREE.ShaderLib.basic,uniforms:THREE.UniformsUtils.clone(THREE.ShaderLib.basic.uniforms)} as Parameters<THREE.MeshBasicMaterial['onBeforeCompile']>[0];
    hull.onBeforeCompile(std,{} as THREE.WebGLRenderer);lamp.onBeforeCompile(basic,{} as THREE.WebGLRenderer);
    for(const shader of [std,basic]){
     expect(shader.fragmentShader.indexOf('float hf1mVeil=')).toBeGreaterThan(shader.fragmentShader.indexOf('#include <tonemapping_fragment>'));
     expect(shader.fragmentShader).toContain('hf1mHullAirlight');
     expect(shader.fragmentShader).toContain('mix(1.0,0.840,hf1jHazeBlend)');
    }
    for(const n of [0,.5,1,.5,0,1]){
     update(n);
     expect(std.uniforms['hf1jHazeBlend']?.value).toBe(orbitalOpticalBlendsHF1j(n).atmosphericHazeBlend);
     expect(basic.uniforms['hf1jHazeBlend']?.value).toBe(std.uniforms['hf1jHazeBlend']?.value);
     expect(std.uniforms['hf1gHull']?.value).toBe(1);expect(basic.uniforms['hf1gHull']?.value).toBe(0);
    }
    restoreSurfaceOrbitalLights39(profile);expect(hull.onBeforeCompile).toBe(original);expect(hull.customProgramCacheKey).toBe(key);expect(profile.materials.size).toBe(0);
   }
  }finally{restoreSurfaceOrbitalLights39(profile);geo.dispose();hull.dispose();lamp.dispose();}
 });
});
