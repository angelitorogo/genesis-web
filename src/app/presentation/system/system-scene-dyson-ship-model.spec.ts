import * as THREE from 'three';
import type { DysonShipDesign } from './system-scene-dyson-ship-design';
import { createDysonShipParts, createDysonShipInspectionModel, dysonShipPartTint, dysonShipExhaustTransform, DYSON_SHIP_EXHAUST_ANCHOR_Y } from './system-scene-dyson-ship-model';
import { disposeDysonLabObject } from '../laboratory/dyson/dyson-laboratory-visual';
import { DYSON_STYLES } from '../laboratory/dyson/dyson-laboratory-design';

describe('DYSON.6-HF1 — canonical ship geometry',()=>{
  it('uses identical geometry and effective material colours for every lineage without propulsion in the fiche',()=>{
    const signatures=new Set<string>();
    for(const {id:lineage} of DYSON_STYLES)for(const variant of [0,1,2] as const)for(const refined of [false,true]){
      const design:DysonShipDesign={lineage,variant,refined};
      const fleet=createDysonShipParts(true,design);
      const model=createDysonShipInspectionModel(design);
      try {
        expect(fleet.filter(p=>p.propulsion).map(p=>p.name)).toEqual(['engine','engine-plume','engine-halo']);
        expect(model.children.map(o=>o.name)).toEqual(fleet.filter(p=>!p.propulsion).map(p=>p.name));
        for(const part of fleet.filter(p=>!p.propulsion)){
          const solid=model.getObjectByName(part.name) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
          expect(solid.geometry.attributes['position']!.array).toEqual(part.geometry.attributes['position']!.array);
          expect(solid.geometry.attributes['normal']!.array).toEqual(part.geometry.attributes['normal']!.array);
          expect(solid.geometry.index?.array).toEqual(part.geometry.index?.array);
          const tint=dysonShipPartTint(part,lineage);
          const batch=new THREE.InstancedMesh(part.geometry,part.material,1);
          try {
            batch.setColorAt(0,tint);
            const stored=new THREE.Color();batch.getColorAt(0,stored);
            expect(stored.toArray()).toEqual(tint.toArray());
            expect(solid.material.color.toArray()).toEqual(part.material.color.clone().multiply(stored).toArray());
            expect(solid.material.metalness).toBe((part.material as THREE.MeshStandardMaterial).metalness);
            expect(solid.material.roughness).toBe((part.material as THREE.MeshStandardMaterial).roughness);
          }finally{batch.dispose();}
          const position=part.geometry.getAttribute('position');
          expect(Array.from(position.array).every(Number.isFinite)).toBe(true);
        }
        const bounds=new THREE.Box3().setFromObject(model);
        expect(bounds.max.y).toBeCloseTo(.675,6);
        expect(bounds.max.x).toBeCloseTo(-bounds.min.x,6);
        expect(bounds.min.y).toBeCloseTo(DYSON_SHIP_EXHAUST_ANCHOR_Y,6);
        expect(bounds.max.x).toBeLessThan(.675);
        // Actual vertex positions, not palettes, must distinguish the variants.
        const signature=fleet.filter(p=>!p.propulsion).map(p=>Array.from(p.geometry.getAttribute('position').array).join(',')).join('|');
        expect(signatures.has(signature)).toBe(false);signatures.add(signature);
      }finally{disposeDysonLabObject(model);for(const part of fleet){part.geometry.dispose();part.material.dispose();}}
    }
    expect(signatures.size).toBe(18);
  });
  it('keeps the nozzle solid and the tapered exhaust anchored, fading to black at its tail',()=>{
    const fleet=createDysonShipParts(true,{lineage:'HUMANOID',variant:0,refined:false});
    try{
      const nozzle=fleet.find(p=>p.name==='nozzle')!;
      expect(nozzle.propulsion).toBe(false);
      nozzle.geometry.computeBoundingBox();
      expect(nozzle.geometry.boundingBox!.min.y).toBeCloseTo(DYSON_SHIP_EXHAUST_ANCHOR_Y,6);
      for(const part of fleet.filter(p=>p.propulsion)){
        expect(part.material.transparent).toBe(true);
        expect(part.material.depthWrite).toBe(false);
        expect(part.material.depthTest).toBe(true);
        expect(part.material.blending).toBe(THREE.AdditiveBlending);
        expect(part.material.vertexColors).toBe(true);
        part.geometry.computeBoundingBox();
        const box=part.geometry.boundingBox!;
        expect(box.max.y).toBeCloseTo(DYSON_SHIP_EXHAUST_ANCHOR_Y,6);
        expect(box.max.y-box.min.y).toBeGreaterThan(box.max.x-box.min.x);
        const pos=part.geometry.getAttribute('position'),color=part.geometry.getAttribute('color');
        let peak=0;
        for(let i=0;i<pos.count;i++){
          peak=Math.max(peak,color.getX(i));
          if(Math.abs(pos.getY(i)-box.min.y)<1e-6)expect(color.getX(i)).toBeCloseTo(0,5);
        }
        expect(peak).toBeGreaterThan(0);
      }
      const anchor=new THREE.Vector3(0,DYSON_SHIP_EXHAUST_ANCHOR_Y,0);
      const tail=new THREE.Vector3(0,DYSON_SHIP_EXHAUST_ANCHOR_Y-1,0);
      const matrix=new THREE.Matrix4();
      for(const level of [0,.05,.25,.5,1]){
        dysonShipExhaustTransform(level,matrix);
        expect(anchor.clone().applyMatrix4(matrix).distanceTo(anchor)).toBeLessThan(1e-10);
        expect(tail.clone().applyMatrix4(matrix).distanceTo(anchor)).toBeCloseTo(.12*Math.sqrt(level)+.88*level,10);
      }
    }finally{for(const part of fleet){part.geometry.dispose();part.material.dispose();}}
  });
});
