import * as THREE from 'three';
import { resolveDysonShipDesign, dysonShipDesignKey, type DysonShipDesign } from './system-scene-dyson-ship-design';
import { createDysonShipParts, dysonShipPartTint, dysonShipExhaustTransform } from './system-scene-dyson-ship-model';
import { DysonShipMarkerOverlay, pickDysonShipMarker, type DysonShipMarker } from './system-scene-dyson-ship-markers';
import { disposeDysonLabObject } from '../laboratory/dyson/dyson-laboratory-visual';
import { buildDysonShipPhysicalMetrics, type DysonShipPhysicalMetrics } from './system-scene-dyson-ship-physics';
import { v2PhysicalPositionAu } from './system-scene-v2-comet-stellar-flux';
import type { SystemSceneDysonVisual } from './system-scene-dyson-visual';
import { dysonFlightSeconds, dysonTrafficOrigins, dysonTrafficCycleSeconds, dysonDockShipCenter, dysonOriginDockCenter,
  createDysonFlightCursor, advanceDysonFlightCursor, dysonTrafficPropulsionLevel, type DysonTrafficObstacle, type DysonTrafficOrigin, type DysonTrafficSourceScene } from './system-scene-dyson-traffic';
import type { SystemSceneSnapshot, SystemSceneBodySnapshot, SystemSceneMoonSnapshot } from './system-scene-snapshot';
import { dysonHash } from './system-scene-dyson';
import type { SystemSceneColonialHubDockVISCIV7, SystemSceneColonialHubPlanVISCIV7 } from './system-scene-colonial-hub-visciv7';

export interface DysonShipInspection {
  readonly id: string;
  readonly title: string;
  readonly originTitle: string;
  readonly hostTitle: string;
  readonly originKind: 'NATIVE'|'PLANET'|'MOON';
  readonly lineage: 'HUMANOID'|'REPTILIAN'|'INSECTOID';
  readonly tier: 'ADVANCED'|'VERY_ADVANCED';
  readonly structure: 'SPHERE'|'RING';
  readonly service?: 'DYSON_CONSTRUCTION'|'COLONIAL_COMMERCIAL';
  readonly destinationKind?: 'DYSON'|'MEGASTATION';
  readonly construction: number;
  readonly flightSeconds: number;
  readonly physical: DysonShipPhysicalMetrics;
  readonly phase: 'OUTBOUND'|'DOCKED'|'RETURNING'|'AT_ORIGIN';
  readonly visible: boolean;
  readonly waiting?: boolean;
}
export interface SystemSceneDysonTrafficVisual {
  readonly root: THREE.Group;
  readonly routeCount: number;
  update(day: number, camera: THREE.PerspectiveCamera, viewportHeight: number, onlyId?:string, continuous?:boolean, deferPresentation?:boolean): void;
  /** Commit cached route poses against the camera that will actually render. */
  present(camera: THREE.PerspectiveCamera, viewportHeight:number):void;
  drawMarkers(canvas: HTMLCanvasElement, camera: THREE.PerspectiveCamera, selectedId?:string|null, all?:boolean): void;
  readShip(id:string): DysonShipInspection|null;
  readShipPosition(id:string,out:THREE.Vector3): boolean;
  shipRadius(id:string): number;
  pickMarker(x:number,y:number,width:number,height:number,camera:THREE.PerspectiveCamera,onlyId?:string,selectedId?:string):string|null;
  pickMesh(raycaster:THREE.Raycaster): {id:string;distance:number}|null;
  clearMarkers(): void;
  setRemainingRoute(id:string|null):void;
  countHubRoutes(anchor:THREE.Object3D):number;
  dispose(): void;
}

function resolveDysonShipPhysicalDistanceAu(origin: Pick<Solid,'motionContributions'>, host: Pick<Solid,'motionContributions'>, motions: SystemSceneSnapshot['motions']): number {
  const a = v2PhysicalPositionAu(origin.motionContributions, motions, 0);
  const b = v2PhysicalPositionAu(host.motionContributions, motions, 0);
  return Math.max(0.01, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]));
}

interface Route {
  readonly originId: string;
  readonly destinationHostId: string;
  readonly inspection: Omit<DysonShipInspection,'phase'|'visible'>;
  readonly pointAnchor: THREE.Object3D;
  readonly point: THREE.Vector3;
  readonly envelopeRadius: number;
  readonly flight: number;
  readonly offset: number;
  readonly size: number;
  readonly approachPole: Readonly<{x:number;y:number;z:number}>;
  readonly mission: 'CONSTRUCTION'|'PASSENGER';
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

function colonialHubTrafficOrigins(snapshot: DysonTrafficSourceScene, plan: SystemSceneColonialHubPlanVISCIV7): readonly DysonTrafficOrigin[] {
  const natal = snapshot.planets.find(p => p.id === plan.natalPlanetId);
  if (!natal) return [];
  const homeKey = natal.visualInfrastructurePlans?.find(p => p.provenance === 'VIDA7_NATIVE_SETTLEMENT')?.bodyStorageKey;
  const make = (bodyId: string, siteId: string): DysonTrafficOrigin => ({bodyId, siteId,
    seed: dysonHash(`${plan.id}|${plan.founderSpeciesId}|${bodyId}|${siteId}`, 'COLHUB.1/traffic')});
  const result: DysonTrafficOrigin[] = [];
  const seen = new Set<string>();
  for (const body of [...snapshot.planets, ...snapshot.moons]) {
    if (body.id === plan.natalPlanetId) continue;
    for (const site of body.visualInfrastructurePlans ?? []) {
      const owner = site.colonyArchitectureCOLVIS1;
      if (site.provenance !== 'VIDA8_COLONIAL_SETTLEMENT' || site.locationStatus !== 'RECONSTRUCTED_NOT_OBSERVED' ||
          !owner || owner.founderSpeciesId !== plan.founderSpeciesId ||
          (homeKey !== undefined && owner.founderSourceBodyStorageKey !== homeKey) || !site.id || seen.has(site.id)) continue;
      seen.add(site.id);
      result.push(make(body.id, site.id));
    }
  }
  return result;
}

export function createSystemSceneDysonTrafficVisual(snapshot: DysonTrafficVisualScene,
  visuals: readonly SystemSceneDysonVisual[], parent: THREE.Group,
  bodies: ReadonlyMap<string, THREE.Group>, colonialHubs: readonly SystemSceneColonialHubDockVISCIV7[] = []): SystemSceneDysonTrafficVisual | null {
  const docks = visuals.flatMap(visual => visual.docks);
  if (!docks.length && !colonialHubs.length) return null;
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
        originTitle:body.title??body.id,hostTitle:host.title??host.id,originKind,destinationKind:'DYSON',service:'DYSON_CONSTRUCTION',
        lineage:plan.design.style,tier:plan.tier,structure:plan.design.structure,construction:plan.design.progress,flightSeconds:flight,physical};
      routes.push({originId:body.id,destinationHostId:plan.hostStarId,inspection,pointAnchor:dock.rotor,point:dock.points[origin.seed % dock.points.length]!,envelopeRadius:dock.envelopeRadius,flight,
        offset:(origin.seed / 4294967296)*dysonTrafficCycleSeconds(flight),approachPole:{x:0,y:origin.seed%2===0?1:-1,z:0},size:Math.min(host.radiusScene*.065, Math.max(host.radiusScene*.016,body.radiusScene*.12)),mission:'CONSTRUCTION'});
    }
  }
  let colonialIndex = 1;
  for (const hub of colonialHubs) {
    const host = byId.get(hub.plan.natalPlanetId);
    if (!host || !hub.points.length) continue;
    for (const origin of colonialHubTrafficOrigins(snapshot, hub.plan)) {
      const body = byId.get(origin.bodyId);
      if (!body || !bodies.has(body.id)) continue;
      const distance = Math.hypot(body.position.x-host.position.x,body.position.y-host.position.y,body.position.z-host.position.z);
      const flight = dysonFlightSeconds(distance, Math.max(host.radiusScene, hub.envelopeRadius * .45));
      const id='colonial-ship:'+JSON.stringify([hub.plan.id,origin.bodyId,origin.siteId]);
      const originKind = moonIds.has(body.id)?'MOON':'PLANET';
      const physicalDistanceAu = resolveDysonShipPhysicalDistanceAu(body, host, snapshot.motions);
      const physical = buildDysonShipPhysicalMetrics({id,tier:'VERY_ADVANCED',lineage:hub.plan.lineage,structure:hub.plan.structure,originKind,distanceAu:physicalDistanceAu});
      const inspection:Route['inspection']={id,title:'Transporte colonial '+(colonialIndex++).toString().padStart(3,'0'),
        originTitle:body.title??body.id,hostTitle:host.title??host.id,originKind,destinationKind:'MEGASTATION',service:'COLONIAL_COMMERCIAL',
        lineage:hub.plan.lineage,tier:'VERY_ADVANCED',structure:hub.plan.structure,construction:100,flightSeconds:flight,physical};
      routes.push({originId:body.id,destinationHostId:hub.plan.natalPlanetId,inspection,pointAnchor:hub.anchor,point:hub.points[origin.seed % hub.points.length]!,envelopeRadius:hub.envelopeRadius,flight,
        offset:(origin.seed / 4294967296)*dysonTrafficCycleSeconds(flight),approachPole:{x:0,y:origin.seed%2===0?1:-1,z:0},size:Math.min(host.radiusScene*.018, hub.envelopeRadius*.065, body.radiusScene*.08),mission:'PASSENGER'});
    }
  }
  if (!routes.length) return null;
  const root = new THREE.Group();
  root.name = colonialHubs.length ? 'DYSON.2 · tráfico y transporte colonial' : 'DYSON.2 · tráfico de construcción';
  const groups=new Map<string,{design:DysonShipDesign;indices:number[]}>();
  for(const [i,route] of routes.entries()){
    const design=resolveDysonShipDesign({...route.inspection,mission:route.mission}),key=dysonShipDesignKey(design);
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
  const hubCenter = new THREE.Vector3();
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
  const cursors=routes.map(()=>createDysonFlightCursor());
  const waiting=routes.map(()=>false);
  const recoveryFrames=routes.map(()=>0);
  // HF9 (40.7): flight/camera/render must consume one consistent pose.
  // Keep the double-precision route position for camera, markers and picking.
  // Only the GPU instance matrices are expressed relative to a nearby origin.
  const poses=routes.map(()=>({position:new THREE.Vector3(),orientation:new THREE.Quaternion(),
    originRadius:0,originDistance:0,originSize:0,dockDistance:0,thrust:0}));
  const presentationOrigin=new THREE.Vector3();
  const present=(camera:THREE.PerspectiveCamera,height:number,onlyIndex?:number):void=>{
    if(disposed)return;
    camera.getWorldPosition(cameraLocal);parent.worldToLocal(cameraLocal);
    // A partial diagnostic update must not translate unmodified instances.
    if(onlyIndex===undefined){
      presentationOrigin.copy(cameraLocal);
      for(const mesh of renderMeshes){mesh.position.copy(presentationOrigin);mesh.updateMatrix();}
    }
    for(const [i,route] of routes.entries()){
      if(onlyIndex!==undefined&&i!==onlyIndex)continue;
      if(!markers[i]!.visible){for(const {mesh,index} of routeBatches[i]!)mesh.setMatrixAt(index,hidden);continue;}
      const pose=poses[i]!;
      // Camera distance is evaluated AFTER tracking, not against yesterday's
      // camera. Keep the existing size and docking clearance policies.
      const distance=pose.position.distanceTo(cameraLocal);
      const pixelSize=height>0?distance*7/(height*Math.max(.01,camera.projectionMatrix.elements[5]!)):route.size;
      let size=Math.max(route.size*.6,Math.min(route.size*(route.mission==='PASSENGER'?1.5:4),Math.max(route.size,pixelSize)));
      if(pose.originDistance<pose.originRadius*4 && distance<pose.originRadius*35)size=Math.min(size,pose.originRadius*.24);
      const originBlend=Math.max(0,Math.min(1,(pose.originDistance/pose.originRadius-1.3)/1.2));
      size=pose.originSize+(size-pose.originSize)*originBlend;
      const blend=Math.max(0,Math.min(1,(pose.dockDistance-route.size*6)/(route.size*6)));
      size=route.size+(size-route.size)*blend;
      sizes[i]=size;
      // Three stores instanceMatrix in Float32. Subtract the origin on the
      // CPU before rounding, so close-ups retain the small local translation.
      dummy.position.copy(pose.position).sub(presentationOrigin);
      dummy.quaternion.copy(pose.orientation);dummy.scale.setScalar(size);dummy.updateMatrix();
      if(pose.thrust>0)exhaustMatrix.multiplyMatrices(dummy.matrix,dysonShipExhaustTransform(pose.thrust,exhaustLocal));
      for(const {mesh,index,propulsion} of routeBatches[i]!)mesh.setMatrixAt(index,propulsion?(pose.thrust>0?exhaustMatrix:hidden):dummy.matrix);
    }
    for(const mesh of renderMeshes)mesh.instanceMatrix.needsUpdate=true;
  };

  let routeIndex:number|undefined;
  let routeLine:THREE.Line<THREE.BufferGeometry,THREE.LineBasicMaterial>|null=null;
  const clearRouteLine=()=>{if(routeLine)routeLine.visible=false;};
  const drawRemainingRoute=(points:readonly {x:number;y:number;z:number}[])=>{
    if(points.length<2){clearRouteLine();return;}
    if(!routeLine){
      routeLine=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({
        color:0x42ff75,transparent:true,opacity:.96,depthTest:false,depthWrite:false,toneMapped:false,
      }));
      routeLine.name='HF7 · tramo pendiente de la nave seleccionada';routeLine.frustumCulled=false;
      routeLine.renderOrder=10;root.add(routeLine);
    }
    let positions=routeLine.geometry.getAttribute('position') as THREE.BufferAttribute|undefined;
    if(!positions||positions.count<points.length){
      if(positions){routeLine.geometry.dispose();routeLine.geometry=new THREE.BufferGeometry();}
      positions=new THREE.BufferAttribute(new Float32Array(Math.max(128,points.length)*3),3);
      positions.setUsage(THREE.DynamicDrawUsage);routeLine.geometry.setAttribute('position',positions);
    }
    points.forEach((point,i)=>positions!.setXYZ(i,point.x,point.y,point.z));
    positions.needsUpdate=true;routeLine.geometry.setDrawRange(0,points.length);routeLine.visible=true;
  };

  return {root,routeCount:routes.length,update(day,camera,height,onlyId,continuous=false,deferPresentation=false) {
    if(disposed||!Number.isFinite(day))return;
    const seconds=(day-epoch)/playback;
    const live = new Map<string,DysonTrafficObstacle>();
    for (const body of solids) {
      const object=bodies.get(body.id);
      if (!object) continue;
      const radius=body.radiusScene*Math.max(Math.abs(object.scale.x),Math.abs(object.scale.y),Math.abs(object.scale.z));
      if(radius>0&&Number.isFinite(radius)) live.set(body.id,{center:object.position,radius});
    }
    const onlyIndex=onlyId===undefined?undefined:indices.get(onlyId);
    if(onlyId!==undefined&&onlyIndex===undefined)return;
    let selectedRouteDrawn=false;
    for (const [i,route] of routes.entries()) {
      if(onlyIndex!==undefined&&i!==onlyIndex)continue;
      const origin=live.get(route.originId), host=live.get(route.destinationHostId);
      const marker=markers[i]!;
      marker.visible=false;
      if(origin&&host&&route.pointAnchor.parent) {
        surface.copy(route.point);route.pointAnchor.localToWorld(surface);parent.worldToLocal(surface);
        // The terminal orbits the homeworld; only construction docks are centered on the star.
        const center = route.mission==='PASSENGER'
          ? parent.worldToLocal(route.pointAnchor.getWorldPosition(hubCenter)) : host.center;
        const contact=dysonDockShipCenter(surface,center,route.size);
        destination.set(contact.x,contact.y,contact.z);
        dockHeading.set(center.x,center.y,center.z).sub(destination).normalize();
        const anchor=dysonOriginDockCenter(origin.center,origin.radius,center);
        originHeading.set(center.x-origin.center.x,center.y-origin.center.y,center.z-origin.center.z).normalize();
        const obstacles=[...live].filter(([id])=>id!==route.originId).map(([,value])=>value);
        const previousSeconds=cursors[i]!.rawSeconds;
        const frame=advanceDysonFlightCursor(cursors[i]!,seconds,route.flight,route.offset,
          origin.center,origin.radius,center,destination,route.envelopeRadius,obstacles,route.approachPole,continuous);
        const phase=frame.phase,stopped=phase.docked||phase.atOrigin;
        waiting[i]=frame.waiting;
        // If a genuinely impossible corridor has been encountered, wait for
        // consecutive valid frames before drawing the route again. The ship
        // and its locator stay visible throughout the hold.
        if(stopped)recoveryFrames[i]=0;
        else if(frame.remaining.length<2)recoveryFrames[i]=8;
        else if(previousSeconds!==seconds&&recoveryFrames[i]!>0)recoveryFrames[i]=recoveryFrames[i]!-1;
        phases[i]=phase.docked?'DOCKED':phase.atOrigin?'AT_ORIGIN':phase.direction===1?'OUTBOUND':'RETURNING';
        {
          dummy.position.set(frame.position.x,frame.position.y,frame.position.z);
          if(phase.docked)heading.copy(dockHeading);
          else if(phase.atOrigin)heading.copy(originHeading);
          else heading.set(frame.heading.x,frame.heading.y,frame.heading.z);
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
          const pose=poses[i]!;
          pose.position.copy(dummy.position);pose.orientation.copy(dummy.quaternion);
          pose.originRadius=origin.radius;pose.originSize=originSize;pose.dockDistance=dockDistance;
          pose.originDistance=Math.hypot(dummy.position.x-origin.center.x,dummy.position.y-origin.center.y,dummy.position.z-origin.center.z);
          pose.thrust=stopped||frame.waiting?0:dysonTrafficPropulsionLevel(frame.seconds,route.flight,route.offset);
          marker.x=pose.position.x;marker.y=pose.position.y;marker.z=pose.position.z;
          marker.docked=stopped;marker.visible=true;
          if(i===routeIndex&&frame.remaining.length>=2&&recoveryFrames[i]===0){drawRemainingRoute(frame.remaining);selectedRouteDrawn=true;}
        }
      }
    }
    if((onlyIndex===undefined||onlyIndex===routeIndex)&&!selectedRouteDrawn)clearRouteLine();
    if(!deferPresentation)present(camera,height,onlyIndex);
  },present(camera,height){present(camera,height);},drawMarkers(canvas,camera,selectedId=null,all=true){
    if(disposed||!root.visible){overlay?.clear();overlay=null;return;}
    overlay??=new DysonShipMarkerOverlay(canvas);
    overlay.draw(markers,root,camera,selectedId===null?-1:indices.get(selectedId)??-1,all);
  },readShip(id){
    const i=indices.get(id);if(disposed||i===undefined)return null;
    return {...routes[i]!.inspection,phase:phases[i]!,visible:markers[i]!.visible,waiting:waiting[i]};
  },readShipPosition(id,out){
    const i=indices.get(id);if(disposed||i===undefined||!markers[i]!.visible)return false;
    const m=markers[i]!;out.set(m.x,m.y,m.z);root.localToWorld(out);return true;
  },shipRadius(id){
    const i=indices.get(id);return disposed||i===undefined?0:Math.min(routes[i]!.size,sizes[i]!);
  },pickMarker(x,y,width,height,camera,onlyId,selectedId){
    if(disposed||!root.visible)return null;
    root.updateWorldMatrix(true,false);camera.updateMatrixWorld(true);
    const candidates=onlyId===undefined?markers:markers.map((m,i)=>indices.get(onlyId)===i?m:{...m,visible:false});
    const i=pickDysonShipMarker(candidates,root.matrixWorld.elements,camera.matrixWorldInverse.elements,camera.projectionMatrix.elements,width,height,x,y,selectedId===undefined?-1:indices.get(selectedId)??-1);
    return i===null?null:routes[i]!.inspection.id;
  },pickMesh(raycaster){
    if(disposed||!root.visible)return null;
    root.updateWorldMatrix(true,true);
    // Dynamic instances invalidate their cached aggregate bounding spheres.
    for(const mesh of solidMeshes)mesh.computeBoundingSphere();
    for(const hit of raycaster.intersectObjects(solidMeshes,false)){
      if(hit.instanceId===undefined)continue;
      const i=routeIndicesByMesh.get(hit.object)?.[hit.instanceId];
      if(i!==undefined&&markers[i]?.visible)return {id:routes[i]!.inspection.id,distance:hit.distance};
    }
    return null;
  },setRemainingRoute(id){const next=id===null?undefined:indices.get(id);if(next!==routeIndex){routeIndex=next;clearRouteLine();}},
  countHubRoutes(anchor){return routes.filter(route=>route.mission==='PASSENGER'&&route.pointAnchor===anchor).length;},
  clearMarkers(){overlay?.clear();overlay=null;},
  dispose(){if(disposed)return;disposed=true;overlay?.clear();overlay=null;disposeDysonLabObject(root);}};
}
