import * as THREE from 'three';
import { createDysonDesign, DYSON_BASE_RADIUS, type DysonLayer } from '../laboratory/dyson/dyson-laboratory-design';
import { createDysonDesignVisual } from '../laboratory/dyson/dyson-laboratory-design-visual';
import { disposeDysonLabObject } from '../laboratory/dyson/dyson-laboratory-visual';
import { dysonSceneLayerScales, type DysonScaleScene, type SystemSceneDysonPlan } from './system-scene-dyson';
import type { SystemSceneSnapshot } from './system-scene-snapshot';

/** Read-only attachment to a real installed cell, in rotor-local coordinates. */
export interface SystemSceneDysonDock {
  readonly plan: SystemSceneDysonPlan;
  readonly rotor: THREE.Group;
  readonly points: readonly THREE.Vector3[];
  readonly envelopeRadius: number;
}
export interface SystemSceneDysonVisual {
  readonly root: THREE.Group;
  readonly docks: readonly SystemSceneDysonDock[];
  update(simulationDay: number): void;
  dispose(): void;
}

/** Resolve a real outward-facing surface of an installed module. The visual
 * group is still detached, so world coordinates here are rotor-local units.
 * Reticular cells may have no central panel: try their beams and nodes too.
 * One-time picking at creation, never a per-frame mesh intersection. */
export function dysonDockSurfacePoints(layer: DysonLayer, visual: THREE.Group): readonly THREE.Vector3[] {
  visual.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  const installed = layer.layout.installed;
  const count = Math.min(installed.length, 32);
  const classic = layer.variant === 'CLASSIC' && layer.style === 'HUMANOID';
  const results: THREE.Vector3[] = [];
  const find = (cell: typeof installed[number]): THREE.Vector3 | undefined => {
    const candidates = [cell.center, ...cell.vertices];
    for (const [x,y,z] of candidates) {
      const target = new THREE.Vector3(x,y*layer.width,z);
      if (!classic) target.normalize();
      const expected = target.length()*layer.radius;
      if (expected <= 0) continue;
      const outward = target.normalize();
      const outside = Math.max(layer.radius*1.6+1,expected+1);
      ray.set(outward.clone().multiplyScalar(outside),outward.clone().negate());
      ray.near=0; ray.far=outside-expected*.75;
      const hit = ray.intersectObject(visual,true)[0];
      if (hit) return hit.point.clone();
    }
    return undefined;
  };
  for (let i=0;i<count;i++) {
    const point=find(installed[Math.floor(i*installed.length/count)]!);
    if(point) results.push(point);
  }
  // Extremely sparse builds can have sampled only gaps. Never invent a dock.
  if(!results.length) for(const cell of installed){const point=find(cell);if(point){results.push(point);break;}}
  return results;
}

/** No extra lights, textures, materials shared with other bodies, or per-frame geometry.
 * Follow the existing animated stellar group, never its spin pivot. */
export function createSystemSceneDysonVisual(snapshot: DysonScaleScene & Pick<SystemSceneSnapshot, 'visualDysonPlans' | 'simulation'>, hostId: string): SystemSceneDysonVisual | null {
  const plans = snapshot.visualDysonPlans?.filter(p => p.hostStarId === hostId) ?? [];
  if (!plans.length) return null;
  const layers: DysonLayer[] = [];
  const owners: SystemSceneDysonPlan[] = [];
  let offset = 0;
  for (const plan of plans) {
    const design = createDysonDesign(plan.design);
    for (const layer of design) {layers.push({...layer, radius: layer.radius + offset}); owners.push(plan);}
    const last = layers.at(-1);
    if (last) offset = last.radius + Math.max(1.5, last.radius * .22) - DYSON_BASE_RADIUS;
  }
  if (!layers.length) return null;
  const scales = dysonSceneLayerScales(snapshot, hostId, layers.map(layer => layer.radius));
  if (scales === null) return null;
  const root = new THREE.Group();
  root.name = `Dyson · ${hostId}`;
  const rotors: Array<{root: THREE.Group; speed: number}> = [];
  const docks = new Map<SystemSceneDysonPlan, SystemSceneDysonDock>();
  const envelopeRadius = Math.max(...layers.map((layer,index) => layer.radius * scales[index]! * 1.12));
  const epoch = snapshot.simulation.epochSimulationDay;
  const playback = Math.max(.001, snapshot.simulation.playbackDaysPerRealSecond);
  let disposed = false;
  const lastInstalled = new Map<SystemSceneDysonPlan,number>();
  layers.forEach((layer,index)=>{if(layer.layout.installed.length)lastInstalled.set(owners[index]!,index);});
  try {
    for (const [index, layer] of layers.entries()) {
      if (!layer.layout.installed.length) continue;
      const plane = new THREE.Group();
      plane.rotation.y = layer.node;
      root.add(plane);
      const tilt = new THREE.Group();
      tilt.rotation.z = layer.tilt;
      plane.add(tilt);
      const rotor = new THREE.Group();
      tilt.add(rotor);
      rotor.scale.setScalar(scales[index]!);
      const geometry = createDysonDesignVisual(layer);
      const plan = owners[index]!;
      // Pick the actual rendered surface, before parenting/scaling the rotor.
      const points = plan.design.state === 'BUILDING' && lastInstalled.get(plan)===index
        ? dysonDockSurfacePoints(layer,geometry) : [];
      rotor.add(geometry);
      rotors.push({root: rotor, speed: layer.speed});
      if (points.length) docks.set(plan,{plan,rotor,points,envelopeRadius});
    }
  } catch (error) {
    disposeDysonLabObject(root);
    throw error;
  }
  return {root, docks: [...docks.values()], update(day) {
    if (disposed || !Number.isFinite(day)) return;
    const seconds = (day - epoch) / playback;
    for (const rotor of rotors) rotor.root.rotation.y = (seconds * rotor.speed) % (2 * Math.PI);
  }, dispose() {
    if (disposed) return;
    disposed = true;
    disposeDysonLabObject(root);
    rotors.length = 0;
  }};
}
