import * as THREE from 'three';
import { createSystemSceneColonialHubVisualVISCIV7, type SystemSceneColonialHubPlanVISCIV7 } from './system-scene-colonial-hub-visciv7';
import { createDysonShipInspectionModel, createDysonShipParts, dysonShipPartTint } from './system-scene-dyson-ship-model';
import { resolveDysonShipDesign } from './system-scene-dyson-ship-design';
import { disposeDysonLabObject } from '../laboratory/dyson/dyson-laboratory-visual';
import { dysonDockShipCenter, dysonTrafficPath } from './system-scene-dyson-traffic';
import { dysonHash } from './system-scene-dyson';

describe('DYSON.6-HF6b — distinct passenger fleet and orbital terminal',()=>{
  it('uses independent passenger hulls and preserves construction designs and fiche parity',()=>{
    const signatures=new Set<string>();
    for(const lineage of ['HUMANOID','REPTILIAN','INSECTOID'] as const)for(const variant of [0,1,2] as const){
      const design={lineage,variant,refined:true,mission:'PASSENGER' as const};
      const fleet=createDysonShipParts(true,design), model=createDysonShipInspectionModel(design);
      try{
        expect(fleet.some(p=>p.name==='cargo')).toBe(false);
        expect(fleet.some(p=>p.name==='passenger-liner'||p.name==='passenger-citadel'||p.name==='passenger-spindle')).toBe(true);
        expect(model.children.map(o=>o.name)).toEqual(fleet.filter(p=>!p.propulsion).map(p=>p.name));
        for(const part of fleet.filter(p=>!p.propulsion)){
          const solid=model.getObjectByName(part.name) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
          expect(solid.geometry.getAttribute('position').array).toEqual(part.geometry.getAttribute('position').array);
          expect(solid.material.color.toArray()).toEqual(part.material.color.clone().multiply(dysonShipPartTint(part,lineage)).toArray());
        }
        const box=new THREE.Box3().setFromObject(model);
        expect(box.max.y).toBeCloseTo(.675,5);
        expect(box.min.y).toBeCloseTo(-.98*.675/1.15,5);
        const signature=fleet.filter(p=>!p.propulsion).map(p=>Array.from(p.geometry.getAttribute('position').array).join(',')).join('|');
        expect(signatures.has(signature)).toBe(false);signatures.add(signature);
        const input={id:`test:${lineage}:${variant}`,lineage,tier:'VERY_ADVANCED' as const,structure:'RING' as const};
        expect(resolveDysonShipDesign(input).variant).toBe(dysonHash(input.id,'DYSON.6-HF3/RING/hull')%3);
      }finally{disposeDysonLabObject(model);for(const p of fleet){p.geometry.dispose();p.material.dispose();}}
    }
    expect(signatures.size).toBe(9);
  });
  it('builds a terminal with actual docking faces, no ship geometry and bounded relative scale',()=>{
    for(const lineage of ['HUMANOID','REPTILIAN','INSECTOID'] as const){
      const plan:SystemSceneColonialHubPlanVISCIV7={id:'hub',natalPlanetId:'home',founderSpeciesId:'species',lineage,structure:'RING',orbitRadiusPlanetRadii:40,inclinationRadians:0,ascendingNodeRadians:0,phaseRadians:0,angularSpeedRadiansPerDay:.01,stationScaleScene:.024,hullColorHex:'#b7c8d6',lineColorHex:'#a3ddff',lineOpacity01:.4};
      const visual=createSystemSceneColonialHubVisualVISCIV7(plan,42);
      try{
        visual.group.position.set(4,1,-2);visual.group.updateMatrixWorld(true);
        expect(visual.group.getObjectByName('Núcleo de terminal')).toBeDefined();
        expect(visual.group.getObjectByName('Anillo habitable')).toBeDefined();
        expect(visual.group.getObjectByName('engine')).toBeUndefined();
        expect(visual.group.getObjectByName('hull')).toBeUndefined();
        expect(visual.dock.points).toHaveLength(lineage==='INSECTOID'?8:6);
        expect(visual.dock.envelopeRadius).toBeLessThan(plan.stationScaleScene*2);
        for(const local of visual.dock.points){
          const center=visual.group.getWorldPosition(new THREE.Vector3());
          const surface=visual.group.localToWorld(local.clone());
          const radial=surface.clone().sub(center).normalize();
          const ray=new THREE.Raycaster(surface.clone().addScaledVector(radial,.1),radial.clone().negate());
          const hit=ray.intersectObject(visual.group,true)[0];
          expect(hit?.object.name).toBe('Muelle de acoplamiento');
          expect(hit!.point.distanceTo(surface)).toBeLessThan(1e-6);
          const shipSize=.001;
          const dock=dysonDockShipCenter(surface,center,shipSize);
          expect(new THREE.Vector3(dock.x,dock.y,dock.z).distanceTo(surface)).toBeCloseTo(.695*shipSize,9);
          const origin=center.clone().add(new THREE.Vector3(1,1,1));
          const path=dysonTrafficPath(origin,.01,center,dock,visual.dock.envelopeRadius);
          expect(path?.at(-1)).toEqual(dock);
        }
      }finally{visual.resources.forEach(r=>r.dispose());}
    }
  });
});
