import { dysonHash, type SystemSceneDysonPlan } from './system-scene-dyson';
import type { SystemSceneBodySnapshot, SystemSceneMoonSnapshot, SystemSceneVector3 } from './system-scene-snapshot';

/** DYSON.2: visual logistics only. Sources are already disclosed by VIDA.9/8. */
export interface DysonTrafficOrigin {
  readonly bodyId: string;
  readonly siteId: string;
  readonly seed: number;
}
export interface DysonTrafficSourceScene {
  readonly planets: readonly Pick<SystemSceneBodySnapshot,'id'|'visualInfrastructurePlans'>[];
  readonly moons: readonly Pick<SystemSceneMoonSnapshot,'id'|'visualInfrastructurePlans'>[];
}
export function dysonTrafficOrigins(snapshot: DysonTrafficSourceScene,
  plan: SystemSceneDysonPlan): readonly DysonTrafficOrigin[] {
  if (plan.design.state !== 'BUILDING' || plan.design.progress >= 100 || plan.design.progress <= 0) return [];
  const natal = snapshot.planets.find(p => p.id === plan.natalPlanetId);
  if (!natal) return [];
  const homeKey = natal.visualInfrastructurePlans?.find(p => p.provenance === 'VIDA7_NATIVE_SETTLEMENT')?.bodyStorageKey;
  const make = (bodyId: string, siteId: string): DysonTrafficOrigin => ({bodyId, siteId,
    seed: dysonHash(`${plan.design.seed}|${plan.founderSpeciesId}|${bodyId}|${siteId}`, 'DYSON.2/traffic')});
  const result = [make(natal.id, 'NATIVE')];
  const seen = new Set<string>();
  for (const body of [...snapshot.planets, ...snapshot.moons]) {
    for (const site of body.visualInfrastructurePlans ?? []) {
      const owner = site.colonyArchitectureCOLVIS1;
      if (site.provenance !== 'VIDA8_COLONIAL_SETTLEMENT' || site.locationStatus !== 'RECONSTRUCTED_NOT_OBSERVED' ||
          !owner || owner.founderSpeciesId !== plan.founderSpeciesId ||
          (homeKey !== undefined && owner.founderSourceBodyStorageKey !== homeKey) ||
          !site.id || seen.has(site.id)) continue;
      seen.add(site.id);
      result.push(make(body.id, site.id));
    }
  }
  return result;
}

export const DYSON_DOCK_SECONDS = 2;
export const DYSON_ORIGIN_DOCK_SECONDS = 2;
export const DYSON_CRUISE_SPEED_FACTOR = 0.4;
// Integral of the piecewise-linear relative velocity: launch, cruise,
// braking and fine manoeuvre. Extend the leg, never accelerate the cruise.
export const DYSON_MANEUVER_DISTANCE_FACTOR = .75875;
export function dysonFlightSeconds(distance: number, referenceRadius: number): number {
  const cruiseOnly = Math.min(42, Math.max(7, 6 + 2.4 * Math.sqrt(Math.max(0, distance) / Math.max(referenceRadius, 1e-6)))) / DYSON_CRUISE_SPEED_FACTOR;
  return cruiseOnly / DYSON_MANEUVER_DISTANCE_FACTOR;
}
export function dysonTrafficCycleSeconds(flight: number): number {
  return 2 * flight + (DYSON_DOCK_SECONDS + DYSON_ORIGIN_DOCK_SECONDS);
}
/** Continuous velocity, zero at both endpoints. Final 10% of leg time
 * is fine manoeuvring, at <=25% of cruise speed. */
export function dysonManeuverProgress(timeFraction: number): number {
  const t = Math.max(0, Math.min(1, timeFraction));
  if (t === 0 || t === 1) return t;
  let distance: number;
  if (t < .12) distance = t*t/.24;
  else if (t < .65) distance = .06 + t - .12;
  else if (t < .90) { const u=t-.65; distance=.59+u-1.5*u*u; }
  else { const u=t-.90; distance=.74625+.25*u-1.25*u*u; }
  return distance / DYSON_MANEUVER_DISTANCE_FACTOR;
}
export function dysonTrafficPhase(seconds: number, flight: number, offset = 0): Readonly<{
  fraction: number; direction: 1 | -1; docked: boolean; atOrigin: boolean; originHoldProgress: number;
}> {
  const cycle = dysonTrafficCycleSeconds(flight);
  let t = (seconds + offset) % cycle;
  if(t<0)t+=cycle;
  if (t < flight) return {fraction: dysonManeuverProgress(t / flight), direction: 1, docked: false, atOrigin: false, originHoldProgress: 0};
  if (t < flight + DYSON_DOCK_SECONDS) return {fraction: 1, direction: 1, docked: true, atOrigin: false, originHoldProgress: 0};
  if (t < 2*flight + DYSON_DOCK_SECONDS) return {fraction: 1-dysonManeuverProgress((t-flight-DYSON_DOCK_SECONDS)/flight), direction: -1, docked: false, atOrigin: false, originHoldProgress: 0};
  return {fraction: 0, direction: 1, docked: false, atOrigin: true, originHoldProgress: (t-2*flight-DYSON_DOCK_SECONDS)/DYSON_ORIGIN_DOCK_SECONDS};
}

/** Visual exhaust intensity follows the existing manoeuvre speed envelope.
 * Same clock and cycle as the route: no independent animation or timing change. */
export function dysonTrafficPropulsionLevel(seconds:number,flight:number,offset=0):number {
  if(!Number.isFinite(seconds)||!Number.isFinite(offset)||!Number.isFinite(flight)||flight<=0)return 0;
  const cycle=dysonTrafficCycleSeconds(flight);
  let t=(seconds+offset)%cycle;if(t<0)t+=cycle;
  if(t>=flight){
    if(t<flight+DYSON_DOCK_SECONDS||t>=2*flight+DYSON_DOCK_SECONDS)return 0;
    t-=flight+DYSON_DOCK_SECONDS;
  }
  const u=t/flight;
  if(u<.12)return u/.12;
  if(u<.65)return 1;
  if(u<.90)return 1-3*(u-.65);
  return Math.max(0,.25-2.5*(u-.90));
}

type V = SystemSceneVector3;
const add = (a: V, b: V): V => ({x:a.x+b.x,y:a.y+b.y,z:a.z+b.z});
const sub = (a: V, b: V): V => ({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const mul = (a: V, k: number): V => ({x:a.x*k,y:a.y*k,z:a.z*k});
const dot = (a: V, b: V): number => a.x*b.x+a.y*b.y+a.z*b.z;
const norm = (a: V): number => Math.hypot(a.x,a.y,a.z);
const unit = (a: V): V => {const n=norm(a);return n>1e-12?mul(a,1/n):{x:1,y:0,z:0};};
const cross = (a: V,b: V): V => ({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
const lerp = (a: V,b: V,t: number): V => add(a,mul(sub(b,a),t));
/** The cylinder nose is +.675 * size on the local Y axis. Leave a tiny
 * positive clearance, rather than a percentage of the entire Dyson radius. */
export function dysonDockShipCenter(surface: V, host: V, size: number): V {
  return add(surface,mul(unit(sub(surface,host)),.695*Math.max(0,size)));
}
/** Stable rendezvous on the host-facing side of the source world. Both
 * directions and the origin dwell share exactly this moving endpoint. */
export function dysonOriginDockCenter(origin: V, originRadius: number, host: V): V {
  return add(origin,mul(unit(sub(host,origin)),originRadius*1.12));
}
export interface DysonTrafficObstacle { readonly center: V; readonly radius: number; }
export function dysonSegmentClearance(a: V,b: V,c: V): number {
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
  const x=c.x-a.x,y=c.y-a.y,z=c.z-a.z,n=dx*dx+dy*dy+dz*dz;
  const t=n>0?Math.max(0,Math.min(1,(x*dx+y*dy+z*dz)/n)):0;
  return Math.hypot(dx*t-x,dy*t-y,dz*t-z);
}
function clear(a: V,b: V,obstacles: readonly DysonTrafficObstacle[]): boolean {
  return obstacles.every(o=>dysonSegmentClearance(a,b,o.center)>=o.radius);
}
/** Find a short, bounded detour if the straight transfer intersects a solid body.
 * No claim of N-body flight dynamics; coordinates are renderer scene units. */
function transfer(a: V,b: V,obstacles: readonly DysonTrafficObstacle[]): V[] | null {
  if(clear(a,b,obstacles))return [a,b];
  const direction=unit(sub(b,a));
  const side=unit(cross(direction,Math.abs(direction.y)<.9?{x:0,y:1,z:0}:{x:1,y:0,z:0}));
  const up=unit(cross(side,direction));
  const blocked=obstacles.filter(o=>dysonSegmentClearance(a,b,o.center)<o.radius);
  // Try routes over, under and to either side of the blocked corridor.
  const span=Math.max(...blocked.map(o=>o.radius),1e-6);
  const center=lerp(a,b,.5);
  let best: V[] | null=null, length=Infinity;
  for(const axis of [up,side,mul(up,-1),mul(side,-1)])for(const factor of [2,4,8,16,32]){
    const waypoint=add(center,mul(axis,span*factor));
    if(!clear(a,waypoint,obstacles)||!clear(waypoint,b,obstacles))continue;
    const cost=norm(sub(waypoint,a))+norm(sub(b,waypoint));
    if(cost<length){best=[a,waypoint,b];length=cost;}
  }
  return best;
}

/** Approach outside the outermost layer, fly around it, then approach an installed module.
 * Re-evaluated in current visual coordinates so moving origins and rotating docks stay attached. */
export function dysonTrafficPath(origin: V, originRadius: number, host: V, dock: V,
  envelopeRadius: number, obstacles: readonly DysonTrafficObstacle[] = [], approachPole?: V): readonly V[] | null {
  const fromHost=sub(origin,host), fromDock=sub(dock,host);
  const fromDistance=norm(fromHost), dockDistance=norm(fromDock);
  const clearance=Math.max(envelopeRadius,dockDistance)*1.12;
  if(![originRadius,fromDistance,dockDistance,clearance].every(Number.isFinite)||originRadius<=0||dockDistance<=0||fromDistance<=clearance+originRadius*1.12)return null;
  const a=unit(fromHost), b=unit(fromDock);
  const entry=add(host,mul(a,clearance));
  const start=dysonOriginDockCenter(origin,originRadius,host);
  const route=transfer(start,entry,[...obstacles,{center:origin,radius:originRadius},{center:host,radius:clearance*.99}]);
  if(!route)return null;
  // Spherical approach, including a deterministic great circle for antipodal docks.
  const cosine=Math.max(-1,Math.min(1,dot(a,b))), angle=Math.acos(cosine);
  const orthogonal=sub(b,mul(a,cosine));
  const tangent=norm(orthogonal)>1e-8?unit(orthogonal):unit(cross(a,Math.abs(a.y)<.9?{x:0,y:1,z:0}:{x:1,y:0,z:0}));
  const allObstacles=[...obstacles,{center:origin,radius:originRadius}];
  // Only bodies that can reach the approach sphere need to be tested on its arcs.
  const localObstacles=allObstacles.filter(o=>norm(sub(o.center,host))<=clearance+o.radius);
  if(route.some((p,i)=>i>0&&!clear(route[i-1]!,p,allObstacles)))return null;
  const appendArc=(result:V[],startDirection:V,sweep:number,axis:V):void=>{
    const n=Math.max(1,Math.ceil(sweep/(Math.PI/18)));
    for(let i=1;i<=n;i++){
      const t=sweep*i/n;
      result.push(add(host,mul(add(mul(startDirection,Math.cos(t)),mul(axis,Math.sin(t))),clearance)));
    }
  };
  const finish=(result:V[]):V[]|null=>{
    result.push(dock);
    for(let i=route.length;i<result.length;i++)if(!clear(result[i-1]!,result[i]!,localObstacles))return null;
    return result;
  };
  // Stable polar staging lanes avoid shortest-arc flips when a rotating dock
  // passes behind the host. Fall back to the shorter/opposite arc if obstructed.
  if(approachPole){
    const pole=unit(approachPole);
    const first=dot(a,pole), second=dot(pole,b);
    if(first>-.98&&second>-.98){
      const result=[...route];
      const appendShort=(u:V,v:V)=>{
        const c=Math.max(-1,Math.min(1,dot(u,v))), sweep=Math.acos(c);
        if(sweep>1e-8)appendArc(result,u,sweep,unit(sub(v,mul(u,c))));
      };
      appendShort(a,pole);appendShort(pole,b);
      const staged=finish(result);if(staged)return staged;
    }
  }
  const approach=(sweep:number,axis:V):V[] | null=>{
    const result=[...route];appendArc(result,a,sweep,axis);return finish(result);
  };
  return approach(angle,tangent)??approach(2*Math.PI-angle,mul(tangent,-1));
}

/** Arc-length sampling prevents rushing through short approach segments. */
export function sampleDysonTrafficPath(path: readonly V[], fraction: number, direction: 1|-1): Readonly<{position:V; heading:V}> {
  const lengths=path.slice(1).map((p,i)=>norm(sub(p,path[i]!)));
  let distance=lengths.reduce((sum,n)=>sum+n,0)*Math.max(0,Math.min(1,fraction));
  for(let i=0;i<lengths.length;i++){
    const length=lengths[i]!;
    if(distance<=length||i===lengths.length-1){const a=path[i]!,b=path[i+1]!;
      return {position:lerp(a,b,length>0?Math.min(1,distance/length):0),heading:mul(unit(sub(b,a)),direction)};}
    distance-=length;
  }
  return {position:path[0]!,heading:{x:direction,y:0,z:0}};
}
