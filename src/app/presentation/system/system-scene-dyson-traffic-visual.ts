import * as THREE from 'three';
import { resolveDysonShipDesign, dysonShipDesignKey, type DysonShipDesign } from './system-scene-dyson-ship-design';
import { createDysonShipParts, dysonShipPartTint, dysonShipExhaustTransform } from './system-scene-dyson-ship-model';
import { DysonShipMarkerOverlay, pickDysonShipMarker, type DysonShipMarker } from './system-scene-dyson-ship-markers';
import { disposeDysonLabObject } from '../laboratory/dyson/dyson-laboratory-visual';
import { buildDysonShipPhysicalMetrics, type DysonShipPhysicalMetrics } from './system-scene-dyson-ship-physics';
import { v2PhysicalPositionAu } from './system-scene-v2-comet-stellar-flux';
import type { SystemSceneDysonVisual, SystemSceneDysonDock } from './system-scene-dyson-visual';
import { dysonFlightSeconds, dysonTrafficOrigins, dysonTrafficPath, dysonTrafficPhase, dysonTrafficCycleSeconds, dysonDockShipCenter, dysonOriginDockCenter,
  sampleDysonTrafficPath, dysonTrafficPropulsionLevel, type DysonTrafficObstacle, type DysonTrafficSourceScene } from './system-scene-dyson-traffic';
import type { SystemSceneSnapshot, SystemSceneBodySnapshot, SystemSceneMoonSnapshot } from './system-scene-snapshot';

export interface DysonShipInspection {
  readonly id: string;
  readonly title: string;
  readonly originTitle: string;
  readonly hostTitle: string;
  readonly originKind: 'NATIVE'|'PLANET'|'MOON';
  readonly lineage: SystemSceneDysonDock['plan']['design']['style'];
  readonly tier: SystemSceneDysonDock['plan']['tier'];
  readonly structure: SystemSceneDysonDock['plan']['design']['structure'];
  readonly construction: number;
  readonly flightSeconds: number;
  readonly physical: DysonShipPhysicalMetrics;
  readonly phase: 'OUTBOUND'|'DOCKED'|'RETURNING'|'AT_ORIGIN';
  readonly visible: boolean;
}
export interface SystemSceneDysonTrafficVisual {
  readonly root: THREE.Group;
  readonly routeCount: number;
  update(day: number, camera: THREE.PerspectiveCamera, viewportHeight: number, onlyId?:string): void;
  drawMarkers(canvas: HTMLCanvasElement, camera: THREE.PerspectiveCamera, selectedId?:string|null, all?:boolean): void;
  readShip(id:string): DysonShipInspection|null;
  readShipPosition(id:string,out:THREE.Vector3): boolean;
  shipRadius(id:string): number;
  pickMarker(x:number,y:number,width:number,height:number,camera:THREE.PerspectiveCamera,onlyId?:string,selectedId?:string):string|null;
  pickMesh(raycaster:THREE.Raycaster): {id:string;distance:number}|null;
  clearMarkers(): void;
  dispose(): void;
}

function resolveDysonShipPhysicalDistanceAu(origin: Pick<Solid,'motionContributions'>, host: Pick<Solid,'motionContributions'>, motions: SystemSceneSnapshot['motions']): number {
  const a = v2PhysicalPositionAu(origin.motionContributions, motions, 0);
  const b = v2PhysicalPositionAu(host.motionContributions, motions, 0);
  return Math.max(0.01, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]));
}

interface Route {
  readonly originId: string;
  readonly inspection: Omit<DysonShipInspection,'phase'|'visible'>;
  readonly dock: SystemSceneDysonDock;
  readonly point: THREE.Vector3;
  readonly flight: number;
  readonly offset: number;
  readonly size: number;
  readonly approachPole: Readonly<{x:number;y:number;z:number}>;
}

/** Shared instanced model parts for all cargo vessels. No extra light sources, orbital
 * objects, persisted discoveries, selectable proxies or changes to body renderers. */
type Solid = Pick<SystemSceneBodySnapshot, 'id'|'position'|'radiusScene'|'visualInfrastructurePlans'|'motionContributions'> & Partial<Pick<SystemSceneBodySnapshot,'title'>>;
type LunarSolid = Pick<SystemSceneMoonSnapshot, 'id'|'position'|'radiusScene'|'visualInfrastructurePlans'|'motionContributions'> & Partial<Pick<SystemSceneMoonSnapshot,'title'>>;
export interface DysonTrafficVisualScene extends DysonTrafficSourceScene, Pick<SystemSceneSnapshot,'simulation'|'motions'> {
  readonly stars: readonly Solid[];
  readonly planets: readonly Solid[];
  readonly pulsarPlanetVisuals?: readonly Solid[];
  readonly moons: readonly LunarSolid[];
}
export function createSystemSceneDysonTrafficVisual(snapshot: DysonTrafficVisualScene,
  visuals: readonly SystemSceneDysonVisual[], parent: THREE.Group,
  bodies: ReadonlyMap<string, THREE.Group>): SystemSceneDysonTrafficVisual | null {
  const docks = visuals.flatMap(visual => visual.docks);
  if (!docks.length) return null;
  const solids = [...snapshot.stars, ...snapshot.planets, ...(snapshot.pulsarPlanetVisuals ?? []), ...snapshot.moons];
  const byId = new Map(solids.map(body => [body.id,body]));
  const routes: Route[] = [];
  const moonIds=new Set(snapshot.moons.map(m=>m.id));
  for (const dock of docks) {
    const host = byId.get(dock.plan.hostStarId);
    if (!host || !dock.points.length) continue;
    for (const origin of dysonTrafficOrigins(snapshot,dock.plan)) {
      const body = byId.get(origin.bodyId);
      if (!body || !bodies.has(body.id)) continue;
      const distance = Math.hypot(body.position.x-host.position.x,body.position.y-host.position.y,body.position.z-host.position.z);
      const flight = dysonFlightSeconds(distance,host.radiusScene);
      const plan=dock.plan;
      const id='dyson-ship:'+JSON.stringify([plan.hostStarId,plan.natalPlanetId,plan.founderSpeciesId,origin.bodyId,origin.siteId]);
      const originKind = origin.siteId==='NATIVE'?'NATIVE':moonIds.has(body.id)?'MOON':'PLANET';
      const physicalDistanceAu = resolveDysonShipPhysicalDistanceAu(body, host, snapshot.motions);
      const physical = buildDysonShipPhysicalMetrics({id,tier:plan.tier,lineage:plan.design.style,structure:plan.design.structure,originKind,distanceAu:physicalDistanceAu});
      const inspection:Route['inspection']={id,title:'Transporte Dyson '+(routes.length+1).toString().padStart(3,'0'),
        originTitle:body.title??body.id,hostTitle:host.title??host.id,originKind,
        lineage:plan.design.style,tier:plan.tier,structure:plan.design.structure,construction:plan.design.progress,flightSeconds:flight,physical};
      routes.push({originId:body.id,inspection,dock,point:dock.points[origin.seed % dock.points.length]!,flight,
        offset:(origin.seed / 4294967296)*dysonTrafficCycleSeconds(flight),approachPole:{x:0,y:origin.seed%2===0?1:-1,z:0},size:Math.min(host.radiusScene*.065, Math.max(host.radiusScene*.016,body.radiusScene*.12))});
    }
  }
  if (!routes.length) return null;
  const root = new THREE.Group();
  root.name = 'DYSON.2 · tráfico de construcción';
  // Batch by bounded morphology, not by ship. A local instance index is
  // mapped back to the original route for picking and tracking.
  const groups=new Map<string,{design:DysonShipDesign;indices:number[]}>();
  for(const [i,route] of routes.entries()){
    const design=resolveDysonShipDesign(route.inspection),key=dysonShipDesignKey(design);
    let group=groups.get(key);
    if(!group){group={design,indices:[]};groups.set(key,group);}
    group.indices.push(i);
  }
  const renderMeshes:THREE.InstancedMesh[]=[];
  const solidMeshes:THREE.InstancedMesh[]=[];
  const routeIndicesByMesh=new Map<THREE.Object3D,readonly number[]>();
  const routeBatches: {mesh:THREE.InstancedMesh;index:number;propulsion:boolean}[][]=routes.map(()=>[]);
  const hidden = new THREE.Matrix4().makeScale(0,0,0);
  for(const {design,indices} of groups.values()){
    for(const part of createDysonShipParts(true,design)){
      const mesh=new THREE.InstancedMesh(part.geometry,part.material,indices.length);
      mesh.name=part.name;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;
      indices.forEach((routeIndex,index)=>{
        mesh.setColorAt(index,dysonShipPartTint(part,design.lineage));
        mesh.setMatrixAt(index,hidden);
        routeBatches[routeIndex]!.push({mesh,index,propulsion:part.propulsion});
      });
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
      root.add(mesh);renderMeshes.push(mesh);
      if(!part.propulsion){solidMeshes.push(mesh);routeIndicesByMesh.set(mesh,indices);}
    }
  }
  const exhaustLocal=new THREE.Matrix4(),exhaustMatrix=new THREE.Matrix4();
  const dummy = new THREE.Object3D(), up = new THREE.Vector3(0,1,0);
  const surface = new THREE.Vector3(), destination = new THREE.Vector3(), cameraLocal = new THREE.Vector3(), heading = new THREE.Vector3();
  const dockHeading = new THREE.Vector3(), dockOrientation = new THREE.Quaternion();
  const originHeading = new THREE.Vector3(), originOrientation = new THREE.Quaternion(), departureOrientation = new THREE.Quaternion();
  parent.add(root);
  const epoch = snapshot.simulation.epochSimulationDay;
  const playback = Math.max(.001,snapshot.simulation.playbackDaysPerRealSecond);
  let disposed = false;
  // Reuse positions from the actual ship instances, never recompute the flight.
  const markers: DysonShipMarker[] = routes.map(() => ({x:0,y:0,z:0,visible:false,docked:false}));
  let overlay: DysonShipMarkerOverlay | null = null;
  const indices=new Map(routes.map((r,i)=>[r.inspection.id,i]));
  const phases:DysonShipInspection['phase'][]=routes.map(()=> 'OUTBOUND');
  const sizes=routes.map(r=>r.size);
  return {root,routeCount:routes.length,update(day,camera,height,onlyId) {
    if(disposed||!Number.isFinite(day))return;
    const seconds=(day-epoch)/playback;
    camera.getWorldPosition(cameraLocal);parent.worldToLocal(cameraLocal);
    const live = new Map<string,DysonTrafficObstacle>();
    for (const body of solids) {
      const object=bodies.get(body.id);
      if (!object) continue;
      const radius=body.radiusScene*Math.max(Math.abs(object.scale.x),Math.abs(object.scale.y),Math.abs(object.scale.z));
      if(radius>0&&Number.isFinite(radius)) live.set(body.id,{center:object.position,radius});
    }
    const onlyIndex=onlyId===undefined?undefined:indices.get(onlyId);
    if(onlyId!==undefined&&onlyIndex===undefined)return;
    for (const [i,route] of routes.entries()) {
      if(onlyIndex!==undefined&&i!==onlyIndex)continue;
      const origin=live.get(route.originId), host=live.get(route.dock.plan.hostStarId);
      let visible=false;
      const marker=markers[i]!;
      marker.visible=false;
      const phase=dysonTrafficPhase(seconds,route.flight,route.offset);
      const stopped=phase.docked||phase.atOrigin;
      phases[i]=phase.docked?'DOCKED':phase.atOrigin?'AT_ORIGIN':phase.direction===1?'OUTBOUND':'RETURNING';
      if(origin&&host&&route.dock.rotor.parent) {
        surface.copy(route.point);route.dock.rotor.localToWorld(surface);parent.worldToLocal(surface);
        const contact=dysonDockShipCenter(surface,host.center,route.size);
        destination.set(contact.x,contact.y,contact.z);
        dockHeading.set(host.center.x,host.center.y,host.center.z).sub(destination).normalize();
        const anchor=dysonOriginDockCenter(origin.center,origin.radius,host.center);
        originHeading.set(host.center.x-origin.center.x,host.center.y-origin.center.y,host.center.z-origin.center.z).normalize();
        const obstacles=[...live].filter(([id])=>id!==route.originId).map(([,value])=>value);
        const path=stopped?null:dysonTrafficPath(origin.center,origin.radius,host.center,destination,route.dock.envelopeRadius,obstacles,route.approachPole);
        if(path||stopped) {
          if(phase.docked){
            dummy.position.copy(destination);
            heading.copy(dockHeading);
          }else if(phase.atOrigin){
            dummy.position.set(anchor.x,anchor.y,anchor.z);
            heading.copy(originHeading);
          }else if(path){
            const sample=sampleDysonTrafficPath(path,phase.fraction,phase.direction);
            dummy.position.set(sample.position.x,sample.position.y,sample.position.z);
            heading.set(sample.heading.x,sample.heading.y,sample.heading.z);
          }
          dummy.quaternion.setFromUnitVectors(up,heading);
          const dockDistance=dummy.position.distanceTo(destination);
          const originSize=Math.min(route.size,origin.radius*.10);
          const originDockDistance=Math.hypot(dummy.position.x-anchor.x,dummy.position.y-anchor.y,dummy.position.z-anchor.z);
          // Turn at the rendezvous while stationary, not in an instantaneous
          // flip at arrival. Align the adjacent legs to the same endpoints.
          if(phase.atOrigin){
            departureOrientation.setFromUnitVectors(up,originHeading);
            originOrientation.setFromUnitVectors(up,originHeading.negate());
            const t=Math.max(0,Math.min(1,phase.originHoldProgress));
            dummy.quaternion.copy(originOrientation).slerp(departureOrientation,t*t*(3-2*t));
          }else if(!phase.docked && originDockDistance<originSize*4){
            originOrientation.setFromUnitVectors(up,originHeading.multiplyScalar(phase.direction));
            dummy.quaternion.slerp(originOrientation,1-Math.max(0,Math.min(1,(originDockDistance-originSize)/(originSize*3))));
          }
          // Back away nose-first while close to the module, then turn smoothly.
          // The tail must not swing into the surface on the first return frame.
          if(phase.direction===-1 && dockDistance<route.size*4){
            dockOrientation.setFromUnitVectors(up,dockHeading);
            dummy.quaternion.slerp(dockOrientation,1-Math.max(0,Math.min(1,(dockDistance-route.size*1.5)/(route.size*2.5))));
          }
          // Inspection-only size: keep ships legible at distance, without making
          // them as large as a moon when zooming into the origin or dock.
          const distance=dummy.position.distanceTo(cameraLocal);
          const pixelSize=height>0?distance*7/(height*Math.max(.01,camera.projectionMatrix.elements[5]!)):route.size;
          let size=Math.max(route.size*.6,Math.min(route.size*4,Math.max(route.size,pixelSize)));
          const originDistance=Math.hypot(dummy.position.x-origin.center.x,dummy.position.y-origin.center.y,dummy.position.z-origin.center.z);
          if(originDistance<origin.radius*4 && distance<origin.radius*35) size=Math.min(size,origin.radius*.24);
          // At the origin, the craft fits in the orbital rendezvous clearance
          // independently of camera distance. Blend away as it departs.
          const originBlend=Math.max(0,Math.min(1,(originDistance/origin.radius-1.3)/1.2));
          size=originSize+(size-originSize)*originBlend;
          // Do not oversize ships during final approach to the construction site.
          // Exact same scale while approaching, attached and backing away.
          // Blend out of the close-up size instead of popping at a threshold.
          const blend=Math.max(0,Math.min(1,(dockDistance-route.size*6)/(route.size*6)));
          size=route.size+(size-route.size)*blend;
          sizes[i]=size;
          dummy.scale.setScalar(size);
          dummy.updateMatrix();
          const thrust=stopped?0:dysonTrafficPropulsionLevel(seconds,route.flight,route.offset);
          if(thrust>0)exhaustMatrix.multiplyMatrices(dummy.matrix,dysonShipExhaustTransform(thrust,exhaustLocal));
          for(const {mesh,index,propulsion} of routeBatches[i]!)mesh.setMatrixAt(index,propulsion?(thrust>0?exhaustMatrix:hidden):dummy.matrix);
          visible=true;
          marker.x=dummy.position.x;marker.y=dummy.position.y;marker.z=dummy.position.z;
          marker.docked=stopped;marker.visible=true;
        }
      }
      if(!visible)for(const {mesh,index} of routeBatches[i]!)mesh.setMatrixAt(index,hidden);
    }
    for(const mesh of renderMeshes)mesh.instanceMatrix.needsUpdate=true;
  },drawMarkers(canvas,camera,selectedId=null,all=true){
    if(disposed)return;
    overlay??=new DysonShipMarkerOverlay(canvas);
    overlay.draw(markers,root,camera,selectedId===null?-1:indices.get(selectedId)??-1,all);
  },readShip(id){
    const i=indices.get(id);if(disposed||i===undefined)return null;
    return {...routes[i]!.inspection,phase:phases[i]!,visible:markers[i]!.visible};
  },readShipPosition(id,out){
    const i=indices.get(id);if(disposed||i===undefined||!markers[i]!.visible)return false;
    const m=markers[i]!;out.set(m.x,m.y,m.z);root.localToWorld(out);return true;
  },shipRadius(id){
    const i=indices.get(id);return disposed||i===undefined?0:Math.min(routes[i]!.size,sizes[i]!);
  },pickMarker(x,y,width,height,camera,onlyId,selectedId){
    if(disposed)return null;
    root.updateWorldMatrix(true,false);camera.updateMatrixWorld(true);
    const candidates=onlyId===undefined?markers:markers.map((m,i)=>indices.get(onlyId)===i?m:{...m,visible:false});
    const i=pickDysonShipMarker(candidates,root.matrixWorld.elements,camera.matrixWorldInverse.elements,camera.projectionMatrix.elements,width,height,x,y,selectedId===undefined?-1:indices.get(selectedId)??-1);
    return i===null?null:routes[i]!.inspection.id;
  },pickMesh(raycaster){
    if(disposed)return null;
    root.updateWorldMatrix(true,true);
    // Dynamic instances invalidate their cached aggregate bounding spheres.
    for(const mesh of solidMeshes)mesh.computeBoundingSphere();
    for(const hit of raycaster.intersectObjects(solidMeshes,false)){
      if(hit.instanceId===undefined)continue;
      const i=routeIndicesByMesh.get(hit.object)?.[hit.instanceId];
      if(i!==undefined&&markers[i]?.visible)return {id:routes[i]!.inspection.id,distance:hit.distance};
    }
    return null;
  },clearMarkers(){overlay?.clear();overlay=null;},
  dispose(){if(disposed)return;disposed=true;overlay?.clear();overlay=null;disposeDysonLabObject(root);}};
}
