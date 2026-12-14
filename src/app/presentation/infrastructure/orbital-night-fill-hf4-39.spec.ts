import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {orbitalNightFillHF4,orbitalRingSamplePointsHF4a,orbitalReflectingSampleHF4a,
  ORBITAL_NIGHT_DIRECTIONAL_MAX_HF4a,ORBITAL_NIGHT_HEMISPHERE_MAX_HF4a,patchTerrainOrbitalBounceHF4b} from './orbital-night-fill-hf4-39';
import {attachColsurfN1LocalNight} from './colsurf-n1-local-night';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const up=new THREE.Vector3(0,1,0);
const source={direction:up.clone(),brightness01:1,angularRadiusRadians:.3};

describe('39.4-HF4a orbital night fill',()=>{
  it('remains disabled in daylight, without sources or below the horizon',()=>{
    for(const result of [orbitalNightFillHF4(up,0,[source]),orbitalNightFillHF4(up,1,[]),
      orbitalNightFillHF4(up,1,[{...source,direction:new THREE.Vector3(0,-1,0)}]),
      orbitalNightFillHF4(up,1,[{...source,visibility01:0}])]){
      expect(result.intensity).toBe(0);expect(result.hemisphereIntensity).toBe(0);
    }
  });
  it('uses the rendered instance transform including orbital radius, translation and scale',()=>{
    const geometry=new THREE.BoxGeometry(.02,.02,.02),material=new THREE.MeshBasicMaterial();
    const mesh=new THREE.InstancedMesh(geometry,material,2),parent=new THREE.Group();
    parent.position.set(3,0,0);parent.scale.setScalar(2);parent.add(mesh);
    mesh.setMatrixAt(0,new THREE.Matrix4().makeTranslation(0,1.8,0));
    mesh.setMatrixAt(1,new THREE.Matrix4().makeTranslation(0,-1.8,0));
    try{
      const points=orbitalRingSamplePointsHF4a(mesh);
      expect(points).toHaveLength(2);expect(points[0]!.x).toBeCloseTo(3);expect(points[0]!.y).toBeCloseTo(3.6);
      expect(points[1]!.y).toBeCloseTo(-3.6);
      const observer=new THREE.Vector3(3,2,0);
      const sample=orbitalReflectingSampleHF4a(points[0]!,observer,.25,[],[],.27,0xffffff)!;
      expect(sample.direction.y).toBeCloseTo(1);
      // HF4c reduces the gain for this exact geometry from the previous >.02.
      expect(orbitalNightFillHF4(up,1,[sample]).intensity).toBeCloseTo(.0158314653,6);
    }finally{mesh.dispose();geometry.dispose();material.dispose();}
  });
  it('separates reflected light in a planetary eclipse from permanent emitted light',()=>{
    const point=new THREE.Vector3(0,2,0),observer=up.clone();
    const star={direction:new THREE.Vector3(0,-1,0),weight:1};
    const host={centre:new THREE.Vector3(),radius:1};
    const blocked=orbitalReflectingSampleHF4a(point,observer,.1,[star],[host],0,0xffffff);
    const clear=orbitalReflectingSampleHF4a(point,observer,.1,[star],[],0,0xffffff);
    const lamps=orbitalReflectingSampleHF4a(point,observer,.1,[star],[host],.27,0xffffff);
    expect(blocked).toBeNull();expect(clear!.brightness01).toBeGreaterThan(0);
    expect(lamps!.brightness01).toBeCloseTo(.27);
  });
  it('gives a perceptible but capped lift, and fades for distant objects',()=>{
    const fill=orbitalNightFillHF4(up,1,[source]);
    const tiny=orbitalNightFillHF4(up,1,[{...source,angularRadiusRadians:.001}]);
    const many=orbitalNightFillHF4(up,1,Array(100).fill(source));
    expect(fill.intensity).toBeGreaterThan(.08);
    expect(tiny.intensity).toBeLessThan(.0001);
    expect(many.intensity).toBeLessThanOrEqual(ORBITAL_NIGHT_DIRECTIONAL_MAX_HF4a);
    expect(many.hemisphereIntensity).toBeLessThanOrEqual(ORBITAL_NIGHT_HEMISPHERE_MAX_HF4a);
  });
  it('HF4c-HF3 halves the HF2 terrain orbital bounce without changing scene light gains',()=>{
    const fragment='#include <common>\noutgoingLight *= genesisNightVisibility;\n#include <opaque_fragment>';
    const patched=patchTerrainOrbitalBounceHF4b(fragment);
    expect(patched).toContain('float orbitalEnergyHF4b=0.30*min(.18,.65*uOrbitalBounceGainsHF4b.x*orbitalIncidenceHF4b');
    expect(patched).toContain('+.75*uOrbitalBounceGainsHF4b.y*orbitalDiffuseHF4b');
    expect(patched.indexOf('outgoingLight+=diffuseColor.rgb*uOrbitalBounceColorHF4b')).toBeGreaterThan(patched.indexOf('outgoingLight *= genesisNightVisibility;'));
    expect(patchTerrainOrbitalBounceHF4b(patched)).toBe(patched);
    expect(ORBITAL_NIGHT_DIRECTIONAL_MAX_HF4a).toBe(.16);
    expect(ORBITAL_NIGHT_HEMISPHERE_MAX_HF4a).toBe(.07);
  });
  it('updates the actual local PBR lights, without changing the astronomical night or city lights',()=>{
    const env:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,baseColorHex:'#a47b5c',
      pressurePascal:0,temperatureKelvin:280,atmospherePresent:false,cloudCoverageFraction01:0,function:'HABITATION'};
    const scene=new THREE.Scene(),site=new THREE.Group();scene.add(site);
    const camera=new THREE.PerspectiveCamera();
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,env)!;
    const night=[{x:0,y:-1,z:0,weight01:1}],day=[{x:0,y:1,z:0,weight01:1}];
    try{
      const dir=scene.getObjectByName('COLSURF.HF4 relleno nocturno orbital');
      const hemi=scene.getObjectByName('COLSURF.HF4 relleno hemisférico orbital');
      if(!(dir instanceof THREE.DirectionalLight)||!(hemi instanceof THREE.HemisphereLight))throw new Error('Missing local orbital fill');
      binding.update(camera,night,[]);
      const nightBefore=binding.orbitalObserverHF1b?.()?.night01;
      const lightsBefore=site.children.filter(o=>o instanceof THREE.PointLight).map(o=>(o as THREE.PointLight).intensity);
      expect(dir.intensity).toBe(0);
      binding.update(camera,night,[],720,undefined,[],undefined,[source]);
      expect(dir.intensity).toBeGreaterThan(.07);expect(hemi.intensity).toBeGreaterThan(.03);
      expect(binding.orbitalObserverHF1b?.()?.night01).toBe(nightBefore);
      expect(site.children.filter(o=>o instanceof THREE.PointLight).map(o=>(o as THREE.PointLight).intensity)).toEqual(lightsBefore);
      binding.update(camera,night,[],720,undefined,[],undefined,[{...source,visibility01:0}]);
      expect(dir.intensity).toBe(0);
      binding.update(camera,day,[],720,undefined,[],undefined,[source]);
      expect(dir.intensity).toBe(0);expect(hemi.intensity).toBe(0);
    }finally{binding.dispose();}
    expect(scene.getObjectByName('COLSURF.HF4 relleno nocturno orbital')).toBeUndefined();
  });
});
