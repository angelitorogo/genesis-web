import * as THREE from 'three';
import { createSystemSceneDysonVisual, dysonDockSurfacePoints } from './system-scene-dyson-visual';
import { createDysonDesign, type DysonDesignOptions } from '../laboratory/dyson/dyson-laboratory-design';
import { createDysonDesignVisual } from '../laboratory/dyson/dyson-laboratory-design-visual';
import { disposeDysonLabObject } from '../laboratory/dyson/dyson-laboratory-visual';
import type { SystemSceneDysonPlan } from './system-scene-dyson';

describe('DYSON.1 — render integration with LAB.3 geometry',()=>{
  it('renders independent rings on one host, follows reversible time and frees resources once',()=>{
    const plan:SystemSceneDysonPlan={hostStarId:'B',natalPlanetId:'planet-1',founderSpeciesId:'species',tier:'VERY_ADVANCED',
      design:{seed:3,state:'BUILDING',progress:30,structure:'RING',variant:'LATTICE',style:'REPTILIAN',ringCount:3,inclination:60,density:70,rotation:'ALTERNATING'}};
    const scene={visualDysonPlans:[plan],stars:[{id:'A',radiusScene:1,position:{x:100,y:0,z:0}},{id:'B',radiusScene:1,position:{x:0,y:0,z:0}}],planets:[],orbits:[],simulation:{epochSimulationDay:0,playbackDaysPerRealSecond:10}};
    expect(createSystemSceneDysonVisual(scene,'A')).toBeNull();
    const visual=createSystemSceneDysonVisual(scene,'B')!;
    const host=new THREE.Group();host.add(visual.root);
    try {
      expect(visual.root.children).toHaveLength(3);
      const rotors=visual.root.children.map((p:THREE.Object3D)=>p.children[0]!.children[0]!);
      expect(visual.docks).toHaveLength(1);
      expect(visual.docks[0]!.rotor).toBe(rotors[2]);
      expect(visual.docks[0]!.points.length).toBeGreaterThan(0);
      expect(visual.docks[0]!.plan).toBe(plan);
      visual.update(20);const angles=rotors.map((r:THREE.Object3D)=>r.rotation.y);
      expect(angles[0]).toBeGreaterThan(0);expect(angles[1]).toBeLessThan(0);
      visual.update(20);expect(rotors.map((r:THREE.Object3D)=>r.rotation.y)).toEqual(angles);
      visual.update(-20);expect(rotors.map((r:THREE.Object3D)=>r.rotation.y)).toEqual(angles.map((a:number)=>-a));
      const mesh=rotors[0]!.children[0]!.children[0] as THREE.InstancedMesh;
      expect(mesh.isInstancedMesh).toBe(true);
      const spy=vi.spyOn(mesh.geometry,'dispose');
      try{visual.dispose();visual.dispose();expect(spy).toHaveBeenCalledTimes(1);expect(host.children).toHaveLength(0);}finally{spy.mockRestore();}
    }finally{visual.dispose();}
  },15_000);
});


describe('DYSON.5 — real installed docking surfaces',()=>{
  it('picks actual outward mesh intersections across shells, rings and open lattices',()=>{
    const base:DysonDesignOptions={seed:22,state:'BUILDING',progress:12,structure:'SPHERE',variant:'CLASSIC',style:'HUMANOID',ringCount:1,inclination:55,density:70,rotation:'ALTERNATING'};
    const variants:Partial<DysonDesignOptions>[]=[{}, {structure:'RING',variant:'CLASSIC'},
      {variant:'ARMORED',style:'REPTILIAN'}, {variant:'SWARM',style:'INSECTOID'},
      {structure:'RING',variant:'LATTICE',style:'REPTILIAN'}, {structure:'RING',variant:'FINE',style:'HUMANOID'}];
    for(const variant of variants){
      const layer=createDysonDesign({...base,...variant})[0]!;
      const visual=createDysonDesignVisual(layer);
      try{
        const points=dysonDockSurfacePoints(layer,visual);
        expect(points.length).toBeGreaterThan(0);
        expect(points.length).toBeLessThanOrEqual(32);
        for(const point of points){
          const normal=point.clone().normalize();
          const ray=new THREE.Raycaster(normal.clone().multiplyScalar(layer.radius*2+2),normal.clone().negate());
          const hit=ray.intersectObject(visual,true)[0];
          expect(hit).toBeDefined();
          expect(hit!.point.distanceTo(point)).toBeLessThan(1e-5);
        }
      }finally{disposeDysonLabObject(visual);}
    }
  },15_000);
});
