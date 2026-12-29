import { resolveDysonShipDesign, dysonShipDesignKey } from './system-scene-dyson-ship-design';
import { createDysonShipInspectionModel, DYSON_SHIP_EXHAUST_ANCHOR_Y } from './system-scene-dyson-ship-model';
import { disposeDysonLabObject } from '../laboratory/dyson/dyson-laboratory-visual';
import * as THREE from 'three';
import { createSystemSceneDysonTrafficVisual, type DysonTrafficVisualScene } from './system-scene-dyson-traffic-visual';
import { dysonFlightSeconds, dysonTrafficOrigins, dysonTrafficCycleSeconds } from './system-scene-dyson-traffic';
import type { SystemSceneDysonPlan } from './system-scene-dyson';
import type { SystemSceneDysonVisual } from './system-scene-dyson-visual';

describe('DYSON.2 — cargo vessel scene integration',()=>{
  it('keeps the docked vessel attached to the rotating and translating destination and disposes resources',()=>{
    const plan:SystemSceneDysonPlan={hostStarId:'B',natalPlanetId:'natal',founderSpeciesId:'founder',tier:'VERY_ADVANCED',
      design:{seed:3,state:'BUILDING',progress:40,structure:'RING',variant:'LATTICE',style:'REPTILIAN',ringCount:3,inclination:60,density:70,rotation:'ALTERNATING'}};
    const parent=new THREE.Group(),source=new THREE.Group(),host=new THREE.Group(),root=new THREE.Group(),rotor=new THREE.Group();
    source.position.set(30,0,0);host.position.set(0,0,0);parent.add(source,host);host.add(root);root.add(rotor);
    const point=new THREE.Vector3(4,0,0);
    const visual:SystemSceneDysonVisual={root,docks:[{plan,rotor,points:[point],envelopeRadius:4.2}],update:()=>{},dispose:()=>{}};
    const snapshot:DysonTrafficVisualScene={stars:[{id:'B',radiusScene:2,position:{x:0,y:0,z:0},motionContributions:[]}],planets:[{id:'natal',radiusScene:1,position:{x:30,y:0,z:0},motionContributions:[{motionId:'origin',scale:1}]}],moons:[],motions:[{id:'origin',semiMajorAxisAu:12,periodDays:100,eccentricity:0,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0}],simulation:{epochSimulationDay:0,playbackDaysPerRealSecond:10}};
    expect(createSystemSceneDysonTrafficVisual(snapshot,[],parent,new Map())).toBeNull();
    const fleet=createSystemSceneDysonTrafficVisual(snapshot,[visual],parent,new Map([['B',host],['natal',source]]))!;
    const hull=fleet.root.children[0] as THREE.InstancedMesh;
    const readRootMatrix=(mesh:THREE.InstancedMesh,out:THREE.Matrix4)=>{mesh.getMatrixAt(0,out);return out.premultiply(mesh.matrix);};
    const engines=['engine','engine-plume','engine-halo'].map(name=>fleet.root.getObjectByName(name) as THREE.InstancedMesh);
    const spy=vi.spyOn(hull.geometry,'dispose');
    try{
      expect(fleet.routeCount).toBe(1);expect(fleet.root.children).toHaveLength(13);
      const preview=createDysonShipInspectionModel(resolveDysonShipDesign({id:'dyson-ship:'+JSON.stringify(['B','natal','founder','natal','NATIVE']),lineage:plan.design.style,tier:plan.tier,structure:plan.design.structure}));
      try {
        expect(preview.children).toHaveLength(10);
        for(const engine of engines)expect(preview.getObjectByName(engine.name)).toBeUndefined();
        expect(preview.getObjectByName('nozzle')).toBeDefined();
        for(const child of preview.children){
          const solid=child as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
          const batch=fleet.root.getObjectByName(child.name) as THREE.InstancedMesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
          expect(solid.geometry.attributes['position']!.array).toEqual(batch.geometry.attributes['position']!.array);
          expect(solid.geometry.index?.array).toEqual(batch.geometry.index?.array);
          const tint=new THREE.Color();batch.getColorAt(0,tint);
          expect(solid.material.color.toArray()).toEqual(batch.material.color.clone().multiply(tint).toArray());
          expect(solid.material.metalness).toBe(batch.material.metalness);
          expect(solid.material.roughness).toBe(batch.material.roughness);
        }
        expect(new THREE.Box3().setFromObject(preview).max.y).toBeCloseTo(.675,6);
      } finally {disposeDysonLabObject(preview);}

      const seed=dysonTrafficOrigins(snapshot,plan)[0]!.seed,f=dysonFlightSeconds(30,2);
      const offset=seed/4294967296*dysonTrafficCycleSeconds(f),day=(f+1-offset)*10;
      const camera=new THREE.PerspectiveCamera(44,1,.01,1000);camera.position.set(0,12,25);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
      const matrix=new THREE.Matrix4(), position=new THREE.Vector3();
      const expectedCenter=()=>{
        const surface=parent.worldToLocal(rotor.localToWorld(point.clone()));
        const outward=surface.clone().sub(host.position).normalize();
        // For this fixture the route size is min(.13,max(.032,.12))=.12.
        return surface.addScaledVector(outward,.695*.12);
      };
      const verify=()=>{
        fleet.update(day,camera,900);readRootMatrix(hull,matrix);position.setFromMatrixPosition(matrix);
        const expected=expectedCenter();
        expect(position.distanceTo(expected)).toBeLessThan(1e-5);
        const nose=new THREE.Vector3(0,.675,0).applyMatrix4(matrix);
        expect(nose.distanceTo(parent.worldToLocal(rotor.localToWorld(point.clone())))).toBeCloseTo(.02*.12,5);
        for(const engine of engines){engine.getMatrixAt(0,matrix);expect(matrix.elements[0]).toBe(0);expect(matrix.elements[5]).toBe(0);expect(matrix.elements[10]).toBe(0);}
      };
      const id='dyson-ship:'+JSON.stringify(['B','natal','founder','natal','NATIVE']);
      const inspect=()=>{
        expect(fleet.readShip(id)?.phase).toBe('DOCKED');
        expect(fleet.readShip(id)?.originKind).toBe('NATIVE');
        expect(fleet.readShip(id)?.flightSeconds).toBe(f);
        expect(fleet.readShip(id)?.physical.distanceAu).toBeCloseTo(12,9);
        expect(fleet.readShip(id)?.construction).toBe(40);
        const world=new THREE.Vector3();expect(fleet.readShipPosition(id,world)).toBe(true);
        expect(world.distanceTo(parent.localToWorld(expectedCenter()))).toBeLessThan(1e-5);
        const projected=world.clone().project(camera);
        expect(fleet.pickMarker((projected.x+1)*450,(1-projected.y)*450,900,900,camera)).toBe(id);
        const ray=new THREE.Raycaster(camera.position.clone(),world.clone().sub(camera.position).normalize());
        expect(fleet.pickMesh(ray)?.id).toBe(id);
        fleet.root.visible=false;
        expect(fleet.pickMesh(ray)).toBeNull();
        expect(fleet.pickMarker((projected.x+1)*450,(1-projected.y)*450,900,900,camera)).toBeNull();
        expect(fleet.readShipPosition(id,new THREE.Vector3())).toBe(true);
        fleet.root.visible=true;
        expect(fleet.pickMesh(ray)?.id).toBe(id);
        expect(fleet.shipRadius(id)).toBeGreaterThan(0);
      };
      // Plume length is relative to the actual ship scale, not camera zoom.
      const exhaustRatio=(fraction:number)=>{
        fleet.update((f*fraction-offset)*10,camera,900);
        const hullMatrix=new THREE.Matrix4(),engineMatrix=new THREE.Matrix4();
        readRootMatrix(hull,hullMatrix);readRootMatrix(engines[1]!,engineMatrix);
        const anchor=new THREE.Vector3(0,DYSON_SHIP_EXHAUST_ANCHOR_Y,0);
        expect(anchor.clone().applyMatrix4(engineMatrix).distanceTo(anchor.clone().applyMatrix4(hullMatrix))).toBeLessThan(1e-5);
        const scale=(m:THREE.Matrix4)=>Math.hypot(m.elements[4]!,m.elements[5]!,m.elements[6]!);
        expect(scale(hullMatrix)).toBeGreaterThan(0);
        return scale(engineMatrix)/scale(hullMatrix);
      };
      expect(exhaustRatio(.4)).toBeCloseTo(1,5);
      expect(exhaustRatio(.9)).toBeCloseTo(.28,5);
      expect(exhaustRatio(.98)).toBeCloseTo(.12*Math.sqrt(.05)+.88*.05,5);
      // HF7: the same path begins at the actual vessel and ends at the active berth.
      fleet.setRemainingRoute(id);
      fleet.update((f*.4-offset)*10,camera,900);
      const routeLine=fleet.root.getObjectByName('HF7 · tramo pendiente de la nave seleccionada') as THREE.Line<THREE.BufferGeometry,THREE.LineBasicMaterial>;
      expect(routeLine.visible).toBe(true);
      expect(routeLine.material.color.getHex()).toBe(0x42ff75);
      const vertex=(index:number)=>new THREE.Vector3().fromBufferAttribute(routeLine.geometry.getAttribute('position'),index);
      const last=()=>vertex(routeLine.geometry.drawRange.count-1);
      const actual=new THREE.Vector3();expect(fleet.readShipPosition(id,actual)).toBe(true);
      expect(vertex(0).distanceTo(fleet.root.worldToLocal(actual))).toBeLessThan(1e-5);
      expect(last().distanceTo(expectedCenter())).toBeLessThan(1e-5);
      verify();inspect();expect(routeLine.visible).toBe(false);
      fleet.update((f+2+f*.4-offset)*10,camera,900);
      expect(routeLine.visible).toBe(true);
      expect(last().distanceTo(source.position)).toBeCloseTo(1.12,5);
      fleet.setRemainingRoute(null);expect(routeLine.visible).toBe(false);
      fleet.update((f*.4-offset)*10,camera,900);expect(routeLine.visible).toBe(false);
      verify();inspect();host.position.set(2,1,-1);rotor.rotation.y=.73;verify();inspect();
      fleet.update((f+3-offset)*10,camera,900);readRootMatrix(hull,matrix);position.setFromMatrixPosition(matrix);
      expect(position.distanceTo(expectedCenter())).toBeGreaterThan(0);
      expect(fleet.readShip(id)?.phase).toBe('RETURNING');
      const originDay=(2*f+3-offset)*10;
      fleet.update(originDay,camera,900);readRootMatrix(hull,matrix);position.setFromMatrixPosition(matrix);
      expect(fleet.readShip(id)?.phase).toBe('AT_ORIGIN');
      expect(position.distanceTo(source.position)).toBeCloseTo(1.12,5);
      for(const engine of engines){engine.getMatrixAt(0,matrix);expect(matrix.elements[0]).toBe(0);expect(matrix.elements[5]).toBe(0);expect(matrix.elements[10]).toBe(0);}
      source.position.set(31,2,1);fleet.update(originDay,camera,900);readRootMatrix(hull,matrix);position.setFromMatrixPosition(matrix);
      expect(position.distanceTo(source.position)).toBeCloseTo(1.12,5);
      fleet.update((dysonTrafficCycleSeconds(f)+.5-offset)*10,camera,900);
      expect(fleet.readShip(id)?.phase).toBe('OUTBOUND');
      fleet.dispose();fleet.dispose();expect(fleet.readShip(id)).toBeNull();expect(fleet.readShipPosition(id,position)).toBe(false);expect(spy).toHaveBeenCalledTimes(1);expect(parent.children.includes(fleet.root)).toBe(false);
    }finally{fleet.dispose();spy.mockRestore();}
  });
  it('40.7-HF9: commits the same flight pose using the final tracking camera without another flight update',()=>{
    const plan:SystemSceneDysonPlan={hostStarId:'B',natalPlanetId:'natal',founderSpeciesId:'founder',tier:'VERY_ADVANCED',
      design:{seed:3,state:'BUILDING',progress:40,structure:'RING',variant:'LATTICE',style:'REPTILIAN',ringCount:3,inclination:60,density:70,rotation:'ALTERNATING'}};
    const parent=new THREE.Group(),source=new THREE.Group(),host=new THREE.Group(),root=new THREE.Group(),rotor=new THREE.Group();
    source.position.set(30,0,0);parent.add(source,host);host.add(root);root.add(rotor);
    const visual:SystemSceneDysonVisual={root,docks:[{plan,rotor,points:[new THREE.Vector3(4,0,0)],envelopeRadius:4.2}],update:()=>{},dispose:()=>{}};
    const snapshot:DysonTrafficVisualScene={stars:[{id:'B',radiusScene:2,position:{x:0,y:0,z:0},motionContributions:[]}],planets:[{id:'natal',radiusScene:1,position:{x:30,y:0,z:0},motionContributions:[]}],moons:[],motions:[],simulation:{epochSimulationDay:0,playbackDaysPerRealSecond:10}};
    const fleet=createSystemSceneDysonTrafficVisual(snapshot,[visual],parent,new Map([['B',host],['natal',source]]))!;
    const id='dyson-ship:'+JSON.stringify(['B','natal','founder','natal','NATIVE']);
    const flight=dysonFlightSeconds(30,2),offset=dysonTrafficOrigins(snapshot,plan)[0]!.seed/4294967296*dysonTrafficCycleSeconds(flight);
    const camera=new THREE.PerspectiveCamera(44,1,.001,10000);
    const hull=fleet.root.getObjectByName('hull') as THREE.InstancedMesh;
    const matrix=new THREE.Matrix4(),world=new THREE.Vector3(),position=new THREE.Vector3();
    const scale=()=>{hull.getMatrixAt(0,matrix);return Math.hypot(matrix.elements[0]!,matrix.elements[1]!,matrix.elements[2]!);};
    const follow=()=>{camera.position.copy(world).add(new THREE.Vector3(0,0,.54));camera.lookAt(world);camera.updateMatrixWorld(true);};
    const day=(flight*.4-offset)*10;
    try{
      camera.position.set(0,0,1000);camera.updateMatrixWorld(true);
      fleet.update(day,camera,900);
      const farScale=scale();expect(farScale).toBeGreaterThan(.12);
      // The flight advances once; the mesh is not committed with the old camera.
      fleet.update(day+.16,camera,900,undefined,true,true);
      expect(scale()).toBe(farScale);
      expect(fleet.readShipPosition(id,world)).toBe(true);
      const phase=fleet.readShip(id)?.phase;
      follow();fleet.present(camera,900);
      expect(scale()).toBeCloseTo(.12,6);
      hull.getMatrixAt(0,matrix);position.setFromMatrixPosition(matrix.premultiply(hull.matrix));
      expect(position.distanceTo(parent.worldToLocal(world.clone()))).toBeLessThan(1e-7);
      const marker=new THREE.Vector3();expect(fleet.readShipPosition(id,marker)).toBe(true);expect(marker.distanceTo(world)).toBe(0);
      const ray=new THREE.Raycaster(camera.position.clone(),world.clone().sub(camera.position).normalize());
      expect(fleet.pickMesh(ray)?.id).toBe(id);
      for(let i=0;i<30;i++){
        camera.position.z=world.z+(i%2===0?.54:1000);camera.lookAt(world);camera.updateMatrixWorld(true);
        fleet.present(camera,900);
        expect(fleet.readShipPosition(id,marker)).toBe(true);expect(marker.distanceTo(world)).toBe(0);expect(fleet.readShip(id)?.phase).toBe(phase);
      }
      follow();fleet.present(camera,900);expect(scale()).toBeCloseTo(.12,6);
    }finally{fleet.dispose();}
  });
  it('maps local instance indices to the correct ship across shared and different morphologies',()=>{
    const parent=new THREE.Group(),source=new THREE.Group(),host=new THREE.Group(),root=new THREE.Group(),rotor=new THREE.Group();
    source.position.set(30,0,0);parent.add(source,host);host.add(root);root.add(rotor);
    const identity=(founder:string)=>'dyson-ship:'+JSON.stringify(['B','natal',founder,'natal','NATIVE']);
    const makePlan=(founder:string,style:SystemSceneDysonPlan['design']['style']):SystemSceneDysonPlan=>({hostStarId:'B',natalPlanetId:'natal',founderSpeciesId:founder,tier:'ADVANCED',design:{seed:3,state:'BUILDING',progress:40,structure:'RING',variant:'LATTICE',style,ringCount:3,inclination:60,density:70,rotation:'ALTERNATING'}});
    const first=makePlan('first','HUMANOID');
    const key=(plan:SystemSceneDysonPlan)=>dysonShipDesignKey(resolveDysonShipDesign({id:identity(plan.founderSpeciesId),lineage:plan.design.style,tier:plan.tier,structure:plan.design.structure}));
    const same=Array.from({length:100},(_,i)=>makePlan(`other-${i}`,'HUMANOID')).find(plan=>key(plan)===key(first))!;
    expect(same).toBeDefined();
    const plans=[first,makePlan('alien','INSECTOID'),same,makePlan('armored','REPTILIAN')];
    const points=[new THREE.Vector3(4,0,0),new THREE.Vector3(0,4,0),new THREE.Vector3(0,0,4),new THREE.Vector3(-4,0,0)];
    const visual:SystemSceneDysonVisual={root,docks:plans.map((plan,i)=>({plan,rotor,points:[points[i]!],envelopeRadius:4.2})),update:()=>{},dispose:()=>{}};
    const snapshot:DysonTrafficVisualScene={stars:[{id:'B',radiusScene:2,position:{x:0,y:0,z:0},motionContributions:[]}],planets:[{id:'natal',radiusScene:1,position:{x:30,y:0,z:0},motionContributions:[{motionId:'origin',scale:1}]}],moons:[],motions:[{id:'origin',semiMajorAxisAu:12,periodDays:100,eccentricity:0,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0}],simulation:{epochSimulationDay:0,playbackDaysPerRealSecond:10}};
    const fleet=createSystemSceneDysonTrafficVisual(snapshot,[visual],parent,new Map([['B',host],['natal',source]]))!;
    const camera=new THREE.PerspectiveCamera(44,1,.01,1000);camera.position.set(0,12,25);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
    try{
      expect(fleet.routeCount).toBe(4);
      const hulls=fleet.root.children.filter(o=>o.name==='hull') as THREE.InstancedMesh[];
      expect(hulls.map(h=>h.count)).toEqual([2,1,1]);
      const flight=dysonFlightSeconds(30,2);
      for(const [i,plan] of plans.entries()){
        const id=identity(plan.founderSpeciesId),seed=dysonTrafficOrigins(snapshot,plan)[0]!.seed;
        const offset=seed/4294967296*dysonTrafficCycleSeconds(flight);
        fleet.update((flight+1-offset)*10,camera,900,id);
        expect(fleet.readShip(id)?.phase).toBe('DOCKED');
        const position=new THREE.Vector3();expect(fleet.readShipPosition(id,position)).toBe(true);
        const expected=points[i]!.clone().multiplyScalar(1+.695*.12/4);
        expect(position.distanceTo(expected)).toBeLessThan(1e-5);
        const outward=position.clone().normalize();
        const ray=new THREE.Raycaster(position.clone().addScaledVector(outward,1),outward.negate());
        expect(fleet.pickMesh(ray)?.id).toBe(id);
      }
    }finally{fleet.dispose();}
  });
  it('HF8: renders a continuous marker and remaining line across consecutive obstructed frames',()=>{
    const plan:SystemSceneDysonPlan={hostStarId:'B',natalPlanetId:'natal',founderSpeciesId:'founder',tier:'ADVANCED',
      design:{seed:3,state:'BUILDING',progress:40,structure:'RING',variant:'LATTICE',style:'REPTILIAN',ringCount:3,inclination:60,density:70,rotation:'ALTERNATING'}};
    const parent=new THREE.Group(),source=new THREE.Group(),host=new THREE.Group(),blocker=new THREE.Group(),root=new THREE.Group(),rotor=new THREE.Group();
    source.position.set(30,0,0);blocker.position.set(4.704,0,0);parent.add(source,host,blocker);host.add(root);root.add(rotor);
    const point=new THREE.Vector3(0,4,0);
    const visual:SystemSceneDysonVisual={root,docks:[{plan,rotor,points:[point],envelopeRadius:4.2}],update:()=>{},dispose:()=>{}};
    const snapshot:DysonTrafficVisualScene={stars:[{id:'B',radiusScene:2,position:{x:0,y:0,z:0},motionContributions:[]}],
      planets:[{id:'natal',radiusScene:1,position:{x:30,y:0,z:0},motionContributions:[]},
        {id:'blocker',radiusScene:.5,position:{x:4.704,y:0,z:0},motionContributions:[]}],moons:[],motions:[],simulation:{epochSimulationDay:0,playbackDaysPerRealSecond:10}};
    const fleet=createSystemSceneDysonTrafficVisual(snapshot,[visual],parent,new Map([['B',host],['natal',source],['blocker',blocker]]))!;
    const id='dyson-ship:'+JSON.stringify(['B','natal','founder','natal','NATIVE']);
    const f=dysonFlightSeconds(30,2),seed=dysonTrafficOrigins(snapshot,plan)[0]!.seed,offset=seed/4294967296*dysonTrafficCycleSeconds(f);
    const camera=new THREE.PerspectiveCamera(60,1,.01,1000);camera.position.set(15,10,80);camera.lookAt(15,0,0);camera.updateMatrixWorld(true);
    fleet.setRemainingRoute(id);
    try{
      for(const leg of [0,f+2]){
        let previousPosition:THREE.Vector3|null=null;
        for(let i=0;i<180;i++){
        blocker.position.z=Math.sin(i*.05)*.3;rotor.rotation.z=i*.001;
        const day=(leg+f*.4+i/60-offset)*10;
        // Same frame is first sampled by tracking, then by the full render.
        fleet.update(day,camera,900,id);
        const firstPose=new THREE.Vector3();expect(fleet.readShipPosition(id,firstPose)).toBe(true);
        fleet.update(day,camera,900);
        expect(fleet.readShip(id)?.visible).toBe(true);
        const world=new THREE.Vector3();expect(fleet.readShipPosition(id,world)).toBe(true);
        expect(world.distanceTo(firstPose)).toBeLessThan(1e-10);
        if(previousPosition)expect(world.distanceTo(previousPosition)).toBeLessThan(.08);
        previousPosition=world.clone();
        const projected=world.clone().project(camera);
        expect(fleet.pickMarker((projected.x+1)*450,(1-projected.y)*450,900,900,camera)).toBe(id);
        const line=fleet.root.getObjectByName('HF7 · tramo pendiente de la nave seleccionada') as THREE.Line<THREE.BufferGeometry,THREE.LineBasicMaterial>;
        expect(line.visible).toBe(true);expect(line.material.depthTest).toBe(false);
        const first=new THREE.Vector3().fromBufferAttribute(line.geometry.getAttribute('position'),0);
        expect(first.distanceTo(fleet.root.worldToLocal(world))).toBeLessThan(1e-5);
        // Re-selecting the same route must not erase the current line.
        fleet.setRemainingRoute(id);expect(line.visible).toBe(true);
        }
      }
    }finally{fleet.dispose();}
  });

});
