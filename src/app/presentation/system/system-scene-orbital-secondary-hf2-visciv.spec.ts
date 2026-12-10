import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import {
  buildSystemSceneArtificialSatellitePlansV1, buildSystemSceneOrbitalRingPlansV1,
  createSystemSceneArtificialSatelliteVisualV1, createSystemSceneOrbitalStationVisualV1,
  createSystemSceneOrbitalRingVisualV1, ORBITAL_SECONDARY_VISUAL_SCALE,
  type SystemSceneOrbitalStationPlanV1, type SystemSceneArtificialSatelliteVisualV1,
  type SystemSceneOrbitalRingPlanV1,
} from './system-scene-artificial-satellites-visciv2';
import { createOrbitalTrafficVisualVISCIV6k, updateOrbitalTrafficVISCIV6k,
  ORBITAL_RING_TRAFFIC_VISUAL_SCALE } from './system-scene-orbital-traffic-visciv6k';
import { createSurfaceOrbitalProfile39, enhanceSurfaceOrbitalLights39, restoreSurfaceOrbitalLights39,
  orbitalOpticalBlendsHF1j } from '../infrastructure/surface-orbital-light-39';

const seed = 145872;
const station = (installationKind: SystemSceneOrbitalStationPlanV1['installationKind']): SystemSceneOrbitalStationPlanV1 => ({
  installationKind, orbitRadiusPlanetRadii: 2.45, inclinationRadians: .17,
  ascendingNodeRadians: .23, phaseRadians: .44, angularSpeedRadiansPerDay: .1,
  hullColorHex: '#a3b5c1', lineColorHex: '#87aac3', stationScaleScene: .14, lineOpacity01: .27,
});
function ringPlan(kind: SystemSceneOrbitalRingPlanV1['ringKind']): SystemSceneOrbitalRingPlanV1 {
  for (let i=0; i<512; i++) {
    const p=buildSystemSceneOrbitalRingPlansV1(i*7919,'VERY_ADVANCED').find(r=>r.ringKind===kind);
    if(p) return p;
  }
  throw new Error('Missing fixture: '+kind);
}
function secondaryVisuals(): SystemSceneArtificialSatelliteVisualV1[] {
  return [
    ...(['ADVANCED','VERY_ADVANCED'] as const).map(t=>createSystemSceneArtificialSatelliteVisualV1(buildSystemSceneArtificialSatellitePlansV1(seed,t,1)[0]!,seed)),
    ...(['INDUSTRIAL','HABITAT','PLATFORM'] as const).map(k=>createSystemSceneOrbitalStationVisualV1(station(k),seed)),
  ];
}
function nearMatrix(a:THREE.Matrix4,b:THREE.Matrix4):void {
  a.elements.forEach((v,i)=>expect(v).toBeCloseTo(b.elements[i]!,5));
}
function serviceLights(root:THREE.Group):THREE.InstancedMesh {
  const light=root.children.find(c=>c.name.startsWith('HF2 secondary service lights'));
  expect(light).toBeInstanceOf(THREE.InstancedMesh);
  return light as THREE.InstancedMesh;
}

describe('GENESIS 39.4-HF2 / HF2R1 — secondary scale and technology lights',()=>{
  it('scales the complete model once; world bounds shrink in every dimension and the plan remains unchanged',()=>{
    const visuals=secondaryVisuals();
    try {
      expect(ORBITAL_SECONDARY_VISUAL_SCALE).toBe(.15);
      expect(ORBITAL_SECONDARY_VISUAL_SCALE / .30).toBe(.5);
      for(const v of visuals){
        const g=v.group, light=serviceLights(g);
        expect(g.scale.toArray()).toEqual([.15,.15,.15]);
        expect(light.material).toBeInstanceOf(THREE.MeshBasicMaterial);
        expect(light.frustumCulled).toBe(false);
        expect(light.count).toBeGreaterThanOrEqual(6);
        expect(v.resources).toContain(light);
        expect(v.materials.every(b=>b.material instanceof THREE.MeshStandardMaterial)).toBe(true);
        // Measure the actual world hull, excluding the new attached lamps.
        g.remove(light);g.updateMatrixWorld(true);
        const reduced=new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());
        g.scale.setScalar(1);g.updateMatrixWorld(true);
        const original=new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());
        for (const axis of ['x','y','z'] as const) expect(reduced[axis]/original[axis]).toBeCloseTo(.15,8);
        g.scale.setScalar(.15);g.add(light);g.updateMatrixWorld(true);
        const attached=new THREE.Box3().setFromObject(light).getSize(new THREE.Vector3());
        expect(attached.length()).toBeLessThan(reduced.length()*1.02);
        expect(g.position.toArray()).toEqual([0,0,0]);
      }
      const plan=Object.freeze(station('INDUSTRIAL'));const before=JSON.stringify(plan);
      const v=createSystemSceneOrbitalStationVisualV1(plan,seed);
      try{expect(JSON.stringify(plan)).toBe(before);}finally{v.resources.forEach(r=>r.dispose());}
    } finally {visuals.forEach(v=>v.resources.forEach(r=>r.dispose()));}
  });

  it('reduces actual geometry of all three moving families, preserves absolute poses and moves every lamp with its own craft',()=>{
    expect(ORBITAL_RING_TRAFFIC_VISUAL_SCALE).toBe(.15);
    expect(ORBITAL_RING_TRAFFIC_VISUAL_SCALE / .30).toBe(.5);
    for(const kind of ['HABITAT','TRANSPORT','INDUSTRIAL'] as const){
      const p=ringPlan(kind),v=createOrbitalTrafficVisualVISCIV6k(p,1.7);
      const m=new THREE.Matrix4(),l=new THREE.Matrix4(),expected=new THREE.Matrix4();
      const oldDimensions={CONVOY:[.045,.024,.100],SHUTTLE:[.047,.022,.070],TERMINAL:[.030,.018,.050]} as const;
      try{
        expect(v.group.children).toHaveLength(6);
        for(const batch of v.batches){
          const [w,h,d]=oldDimensions[batch.role];
          const before=batch.role==='SHUTTLE'?new THREE.ConeGeometry(w*1.7*.60,d*1.7,6,1):new THREE.BoxGeometry(w*1.7,h*1.7,d*1.7);
          if(batch.role==='SHUTTLE')before.rotateX(Math.PI/2);
          try{
            before.computeBoundingBox();batch.mesh.geometry.computeBoundingBox();
            const a=before.boundingBox!.getSize(new THREE.Vector3()),b=batch.mesh.geometry.boundingBox!.getSize(new THREE.Vector3());
            for(const axis of ['x','y','z'] as const)expect(b[axis]/a[axis]).toBeCloseTo(.15,6);
          }finally{before.dispose();}
          expect(batch.lightsHF2!.count).toBe(batch.vehicles.length*4);
          expect(batch.lightsHF2!.material).toBeInstanceOf(THREE.MeshBasicMaterial);
          expect(batch.lightsHF2!.frustumCulled).toBe(false);
          expect(v.resources).toContain(batch.lightsHF2);
        }
        const snapshot=()=>v.batches.map(b=>[Array.from(b.mesh.instanceMatrix.array),Array.from(b.lightsHF2!.instanceMatrix.array),Array.from(b.lightsHF2!.instanceColor!.array)]);
        updateOrbitalTrafficVISCIV6k(v,12.5);const first=snapshot();
        for(const day of [0,1,-1,2880,-2880,12.5]){
          updateOrbitalTrafficVISCIV6k(v,day);
          for(const batch of v.batches)for(let i=0;i<batch.vehicles.length;i++){
            batch.mesh.getMatrixAt(i,m);
            expect(new THREE.Vector3().setFromMatrixScale(m).toArray().every(x=>Math.abs(x-1)<1e-6)).toBe(true);
            const local=batch.lightLocalMatricesHF2!;
            for(let j=0;j<local.length;j++){
              batch.lightsHF2!.getMatrixAt(i*local.length+j,l);
              nearMatrix(l,expected.multiplyMatrices(m,local[j]!));
            }
          }
        }
        expect(snapshot()).toEqual(first);
      }finally{v.resources.forEach(r=>r.dispose());}
    }
  });

  it('keeps ring scale, three-family traffic and architectural lights separate from the new emitters',()=>{
    for(const kind of ['HABITAT','TRANSPORT','INDUSTRIAL'] as const){
      const p=ringPlan(kind),v=createSystemSceneOrbitalRingVisualV1(p,1);
      try{
        expect(v.group.scale.toArray()).toEqual([1,1,1]);
        expect(v.rotationPivot.scale.toArray()).toEqual([1,1,1]);
        expect(v.rotationPivot.children.filter(c=>c instanceof THREE.InstancedMesh)).toHaveLength(2);
        expect(v.architecturalLightsVISCIV6j!.length).toBeGreaterThanOrEqual(2);
        expect(v.planetShadowVISCIV6m!.batches.every(b=>!b.mesh.name.startsWith('HF2'))).toBe(true);
        expect(v.orbitalTrafficVISCIV6k!.group.parent).toBe(v.rotationPivot);
      }finally{v.resources.forEach(r=>r.dispose());}
    }
  });

  it('binds real new Basic materials to HF1m, preserves colours and restores hooks on repeated entries',()=>{
    const v=createSystemSceneArtificialSatelliteVisualV1(buildSystemSceneArtificialSatellitePlansV1(seed,'ADVANCED',1)[0]!,seed);
    const root=new THREE.Group(),pivot=new THREE.Group();root.add(pivot);pivot.add(v.group);v.group.position.x=2;
    const lamps=serviceLights(v.group),material=lamps.material as THREE.MeshBasicMaterial;
    const originalHook=material.onBeforeCompile,originalKey=material.customProgramCacheKey;
    const color=Array.from(lamps.instanceColor!.array),profile=createSurfaceOrbitalProfile39();
    try{
      for(let visit=0;visit<3;visit++){
        for(const night01 of [0,.5,1,.5,0]){
          enhanceSurfaceOrbitalLights39(v.materials,undefined,profile,pivot,root,[],{night01,opticalDensity01:.8,up:new THREE.Vector3(0,1,0),sky:new THREE.Color(.15,.1,.05)});
          const u=profile.materials.get(material)!.uniforms;
          expect(u.hf1gHull.value).toBe(0);
          expect(u.hf1jHazeBlend.value).toBe(orbitalOpticalBlendsHF1j(night01).atmosphericHazeBlend);
          expect(Array.from(lamps.instanceColor!.array)).toEqual(color);
          expect(v.group.scale.toArray()).toEqual([.15,.15,.15]);
        }
        restoreSurfaceOrbitalLights39(profile);
        expect(material.onBeforeCompile).toBe(originalHook);expect(material.customProgramCacheKey).toBe(originalKey);
        expect(profile.materials.size).toBe(0);
      }
    }finally{restoreSurfaceOrbitalLights39(profile);v.resources.forEach(r=>r.dispose());}
  });
});
