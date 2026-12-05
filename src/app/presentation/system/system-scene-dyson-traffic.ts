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

/** HF7: trim the same polyline used for flight by arc length. Never draw
 * the leg already travelled, nor replace a curved approach by a chord. */
export function remainingDysonTrafficPath(path: readonly V[], fraction: number, direction: 1|-1): readonly V[] {
  if(path.length<2||!Number.isFinite(fraction))return [];
  const f=Math.max(0,Math.min(1,fraction));
  if((direction===1&&f===1)||(direction===-1&&f===0))return [];
  const lengths=path.slice(1).map((p,i)=>norm(sub(p,path[i]!)));
  let distance=lengths.reduce((sum,n)=>sum+n,0)*f;
  for(let i=0;i<lengths.length;i++){
    const length=lengths[i]!;
    if(distance<=length||i===lengths.length-1){
      const position=sampleDysonTrafficPath(path,f,direction).position;
      const tail=direction===1?path.slice(i+1):path.slice(0,i+1).reverse();
      const result=[position,...tail];
      return result.filter((p,j)=>j===0||norm(sub(p,result[j-1]!))>1e-12);
    }
    distance-=length;
  }
  return [];
}

/** HF8: retain the alternate corridor while it is still geometrically safe.
 * All coordinates are presentation units; no persistent scientific orbit changes. */
export interface DysonTrafficCorridorState {
  alternate: readonly V[] | null;
  host: V | null;
  dockDirection: V | null;
  retaining: boolean;
}
export function createDysonTrafficCorridorState(): DysonTrafficCorridorState {
  return {alternate:null,host:null,dockDirection:null,retaining:false};
}
const routeClear=(points:readonly V[],obstacles:readonly DysonTrafficObstacle[]):boolean=>
  points.length>=2&&points.every((p,i)=>i===0||clear(points[i-1]!,p,obstacles));
const unitDirections:readonly V[]=Array.from({length:27},(_,i)=>({x:i%3-1,y:Math.floor(i/3)%3-1,z:Math.floor(i/9)-1}))
  .filter(p=>norm(p)>0).map(unit);

/** Bounded visibility graph, used only when the usual polar approach fails.
 * Unlike the old single midpoint detour, it can move the approach entry and
 * pass several independent obstacles. Every accepted edge is checked against
 * ALL solids, not just the objects used to generate waypoints. */
function alternateTransfer(start:V, end:V, obstacles:readonly DysonTrafficObstacle[], hostGuard:DysonTrafficObstacle):V[]|null {
  const guards=[...obstacles,hostGuard];
  if(guards.some(o=>norm(sub(start,o.center))<o.radius||norm(sub(end,o.center))<o.radius))return null;
  if(clear(start,end,guards))return [start,end];
  const quick=transfer(start,end,guards);if(quick)return quick;
  const relevant=obstacles.filter(o=>dysonSegmentClearance(start,end,o.center)<o.radius*2.5)
    .sort((a,b)=>dysonSegmentClearance(start,end,a.center)/a.radius-dysonSegmentClearance(start,end,b.center)/b.radius).slice(0,8);
  const nodes=[start,end];
  for(const o of [hostGuard,...relevant])for(const direction of unitDirections){
    const p=add(o.center,mul(direction,o.radius*1.65));
    if(guards.every(g=>norm(sub(p,g.center))>=g.radius))nodes.push(p);
  }
  const distance=nodes.map(()=>Infinity), previous=nodes.map(()=>-1), visited=nodes.map(()=>false);
  distance[0]=0;
  for(let n=0;n<nodes.length;n++){
    let i=-1;for(let j=0;j<nodes.length;j++)if(!visited[j]&&(i<0||distance[j]!<distance[i]!))i=j;
    if(i<0||!Number.isFinite(distance[i]!))break;
    if(i===1){const result:V[]=[];for(let k=1;k>=0;k=previous[k]!)result.push(nodes[k]!);return result.reverse();}
    visited[i]=true;
    for(let j=0;j<nodes.length;j++)if(!visited[j]){
      const cost=distance[i]!+norm(sub(nodes[j]!,nodes[i]!));
      if(cost<distance[j]!&&clear(nodes[i]!,nodes[j]!,guards)){distance[j]=cost;previous[j]=i;}
    }
  }
  return null;
}

/** The last radial leg can enter the bounding envelope, but must never cross
 * a real solid. The rest of the corridor remains outside the envelope. */
export function stableDysonTrafficPath(state:DysonTrafficCorridorState,origin:V,originRadius:number,host:V,dock:V,
  envelopeRadius:number,obstacles:readonly DysonTrafficObstacle[]=[],approachPole?:V,fraction=.5):readonly V[]|null {
  const start=dysonOriginDockCenter(origin,originRadius,host),radial=sub(dock,host),dockDistance=norm(radial);
  const clearance=Math.max(envelopeRadius,dockDistance)*1.12;
  if(![originRadius,dockDistance,clearance,norm(sub(start,host))].every(Number.isFinite)||originRadius<=0||dockDistance<=0)return null;
  const solids=[...obstacles,{center:origin,radius:originRadius}];
  const guard={center:host,radius:Math.min(clearance*.99,norm(sub(start,host))*.995)};
  const dockDirection=unit(radial);
  const exit=add(host,mul(dockDirection,clearance));
  const valid=(path:readonly V[]):boolean=>routeClear(path,solids)&&
    routeClear(path.slice(0,-1),[guard])&&dysonSegmentClearance(path[path.length-2]!,dock,host)>=Math.min(dockDistance,guard.radius)-1e-8;
  const remember=(path:readonly V[],retaining:boolean):readonly V[]=>{
    state.alternate=path.map(p=>({...p}));state.host={...host};state.dockDirection=dockDirection;state.retaining=retaining;return path;
  };
  // Ordinary paths remain unchanged when they move continuously. If a valid
  // previous lane exists, do not jump to the opposite side of an obstruction
  // just because that side becomes marginally shorter on this frame.
  const normal=state.retaining?null:dysonTrafficPath(origin,originRadius,host,dock,envelopeRadius,obstacles,approachPole);
  if(guard.radius>=envelopeRadius&&state.alternate&&state.host){
    const shift=sub(host,state.host);
    // Rotate the previous staging direction with the berth, keeping the
    // selected side of the approach instead of switching on every frame.
    const oldDirection=state.dockDirection??dockDirection;
    const oldExit=unit(sub(state.alternate[state.alternate.length-2]!,state.host));
    const axis=cross(oldDirection,dockDirection),cosine=dot(oldDirection,dockDirection);
    const rotated=cosine>-.999999?add(add(oldExit,cross(axis,oldExit)),mul(cross(axis,cross(axis,oldExit)),1/(1+cosine))):dockDirection;
    const staging=add(host,mul(unit(rotated),clearance));
    const candidate=[start,...state.alternate.slice(1,-2).map(p=>add(p,shift)),staging,dock];
    if(valid(candidate)&&(!normal||norm(sub(sampleDysonTrafficPath(candidate,fraction,1).position,
      sampleDysonTrafficPath(normal,fraction,1).position))>Math.max(envelopeRadius*.08,norm(sub(start,dock))*.015)))
      return remember(candidate,true);
  }
  const primary=normal??(state.retaining?dysonTrafficPath(origin,originRadius,host,dock,envelopeRadius,obstacles,approachPole):null);
  state.alternate=null;state.host=null;state.dockDirection=null;state.retaining=false;
  if(primary)return remember(primary,false);
  // The conservative 12% staging margin is not a solid. Allow a nearby
  // departure outside the actual envelope even if it is inside that margin.
  if(guard.radius<envelopeRadius)return null;
  const side=unit(cross(dockDirection,Math.abs(dockDirection.y)<.9?{x:0,y:1,z:0}:{x:1,y:0,z:0}));
  const up=unit(cross(side,dockDirection));
  const exits=[exit];
  for(const angle of [Math.PI/12,Math.PI/6,Math.PI/4])for(const axis of [side,up,mul(side,-1),mul(up,-1)])
    exits.push(add(host,mul(add(mul(dockDirection,Math.cos(angle)),mul(axis,Math.sin(angle))),clearance)));
  for(const staging of exits){
    if(!clear(staging,dock,solids)||dysonSegmentClearance(staging,dock,host)<Math.min(dockDistance,guard.radius)-1e-8)continue;
    const alternate=alternateTransfer(start,staging,solids,guard);
    if(!alternate)continue;
    const result=[...alternate,dock];
    if(!valid(result))continue;
    return remember(result,true);
  }
  return null;
}

/** Keep a safe last pose without a wall-clock expiry/recovery blink. A genuine
 * geometric obstruction is not permission to draw through a body. */
export function dysonTrafficDisplay(valid:boolean,safeHold:boolean):'LIVE'|'HOLD'|'HIDDEN' {
  return valid?'LIVE':safeHold?'HOLD':'HIDDEN';
}

/** During a real hold, keep only a verified remainder with live endpoint.
 * Never retain an obsolete green line through a moving solid. */
export function revalidateDysonHeldRoute(previous:readonly V[]|null,position:V,destination:V,
  obstacles:readonly DysonTrafficObstacle[],host:V,envelopeRadius:number,direction:1|-1):readonly V[] {
  if(!previous||previous.length<2)return [];
  const path=[{...position},...previous.slice(1,-1),{...destination}];
  if(!routeClear(path,obstacles))return [];
  // The final (outbound) or initial (return) radial docking segment may be
  // inside the structure's bounding envelope, as in the original planner.
  const outer=direction===1?path.slice(0,-1):path.slice(1);
  if(outer.length>=2&&!routeClear(outer,[{center:host,radius:envelopeRadius}]))return [];
  return path;
}

/** HF9: persistent cursor on the actual corridor. A route change may change
 * the remaining waypoints, but never resample the already travelled distance. */
export interface DysonFlightCursor {
  position: V | null;
  towardOrigin: readonly V[];
  towardDock: readonly V[];
  rawSeconds: number | null;
  clock: number;
  referenceLength: number;
  heading: V;
  previousStart: V | null;
  previousDock: V | null;
  previousHost: V | null;
  previousSolids: readonly DysonTrafficObstacle[] | null;
}
export function createDysonFlightCursor(): DysonFlightCursor {
  return {position:null,towardOrigin:[],towardDock:[],rawSeconds:null,clock:0,referenceLength:0,heading:{x:1,y:0,z:0},previousStart:null,previousDock:null,previousHost:null,previousSolids:null};
}
const polylineLength=(p:readonly V[]):number=>p.slice(1).reduce((sum,v,i)=>sum+norm(sub(v,p[i]!)),0);
const samePoint=(a:V,b:V):boolean=>norm(sub(a,b))<=1e-10;
function withoutDuplicates(p:readonly V[]):V[]{return p.filter((v,i)=>i===0||!samePoint(v,p[i-1]!));}

/** Connect from the real ship, not the original launch point. The outer
 * envelope guards transfer segments; only radial docking/undocking is exempt. */
function cursorConnection(position:V,end:V,host:V,envelope:number,solids:readonly DysonTrafficObstacle[],toDock:boolean):V[]|null {
  if(samePoint(position,end))return [{...position}];
  const clearance=Math.max(envelope,toDock?norm(sub(end,host)):0)*1.12;
  const guard={center:host,radius:Math.min(clearance*.99, Math.max(envelope,1e-8))};
  const aInside=norm(sub(position,host))<guard.radius, bInside=norm(sub(end,host))<guard.radius;
  if(clear(position,end,solids)&&(!aInside&&!bInside?clear(position,end,[guard]):
    dysonSegmentClearance(position,end,host)>=Math.min(norm(sub(position,host)),norm(sub(end,host)),guard.radius)-1e-8))return [position,end];
  const stage=(p:V):V=>add(host,mul(unit(sub(p,host)),clearance));
  const start=aInside?stage(position):position, finish=bInside?stage(end):end;
  if(!clear(position,start,solids)||!clear(finish,end,solids))return null;
  const middle=alternateTransfer(start,finish,solids,guard);
  return middle?withoutDuplicates([position,...middle,end]):null;
}
function retargetCursorPath(position:V,tail:readonly V[],end:V,host:V,envelope:number,
  solids:readonly DysonTrafficObstacle[],toDock:boolean):V[]|null {
  const candidate=withoutDuplicates([position,...tail.slice(0,-1),end]);
  if(candidate.length===1)return candidate;
  const guard={center:host,radius:envelope};
  // Allow the radial docking segment only, not a shortcut across the host.
  const outer=toDock?candidate.slice(0,-1):candidate.slice(1);
  const firstRadius=norm(sub(position,host)),lastRadius=norm(sub(end,host));
  const radialSafe=candidate.every((p,i)=>i===0||dysonSegmentClearance(candidate[i-1]!,p,host)>=
    Math.min(envelope,norm(sub(candidate[i-1]!,host)),norm(sub(p,host)))-1e-8);
  if(routeClear(candidate,solids)&&radialSafe&&(outer.length<2||routeClear(outer,[guard])||firstRadius<envelope||lastRadius<envelope))return candidate;
  return cursorConnection(position,end,host,envelope,solids,toDock);
}
export interface DysonFlightCursorFrame {
  readonly position: V;
  readonly heading: V;
  readonly remaining: readonly V[];
  readonly phase: ReturnType<typeof dysonTrafficPhase>;
  readonly seconds: number;
  readonly waiting: boolean;
}
/** An arbitrary explicit clock seek is reconstructed deterministically. During
 * consecutive frames the cursor consumes distance along a retained polyline.
 * If a safe corridor is temporarily unavailable the local flight clock waits;
 * no phase transition is allowed to teleport the ship to its next berth. */
export function advanceDysonFlightCursor(state:DysonFlightCursor,raw:number,flight:number,offset:number,
  origin:V,originRadius:number,host:V,dock:V,envelope:number,obstacles:readonly DysonTrafficObstacle[],pole:V,
  continuous=false):DysonFlightCursorFrame {
  const start=dysonOriginDockCenter(origin,originRadius,host);
  const solids=[...obstacles,{center:origin,radius:originRadius}];
  const cycle=dysonTrafficCycleSeconds(flight);
  const at=(s:number)=>dysonTrafficPhase(s,flight,offset);
  const dt=state.rawSeconds===null?0:raw-state.rawSeconds;
  const initialize=state.position===null||(!continuous&&Math.abs(dt)>1);
  state.rawSeconds=raw;
  let waiting=false;
  if(initialize){
    state.clock=raw;
    const p=at(raw);
    const route=p.docked||p.atOrigin?null:stableDysonTrafficPath(createDysonTrafficCorridorState(),origin,originRadius,host,dock,envelope,obstacles,pole,p.fraction);
    if(p.docked||p.atOrigin){state.position={...(p.docked?dock:start)};state.towardOrigin=[];state.towardDock=[];}
    else if(route){
      const sample=sampleDysonTrafficPath(route,p.fraction,p.direction);
      state.position=sample.position;state.heading=sample.heading;
      state.towardOrigin=remainingDysonTrafficPath(route,p.fraction,-1).slice(1);
      state.towardDock=remainingDysonTrafficPath(route,p.fraction,1).slice(1);
      state.referenceLength=polylineLength(route);
    }else{
      // A blocked initial flight starts at its departure berth, not at an
      // invented point in a star. Keep its identity while awaiting a corridor.
      const base=Math.floor((raw+offset)/cycle)*cycle-offset;
      state.clock=base+(p.direction===1?0:flight+DYSON_DOCK_SECONDS);
      state.position={...(p.direction===1?start:dock)};state.towardOrigin=[];state.towardDock=[];waiting=true;
    }
    state.referenceLength=Math.max(state.referenceLength,norm(sub(start,dock)),1e-6);
  }else if(dt!==0){
    // HF10: transport the complete corridor in the moving reference frame
    // of its two berths. Orbital translation/rotation is not paid out of the
    // ship's relative cruise budget, otherwise a fast binary can outrun it.
    if(state.previousStart&&state.previousDock&&state.previousHost&&state.position){
      const p=state.position,oldStart=state.previousStart,oldDock=state.previousDock;
      const oldAxis=sub(oldDock,oldStart),newAxis=sub(dock,start);
      const oldLength=norm(oldAxis),newLength=norm(newAxis);
      const a=unit(oldAxis),b=unit(newAxis),axis=cross(a,b),cosine=dot(a,b);
      const rotate=(v:V):V=>{
        if(cosine>-.999999)return add(add(v,cross(axis,v)),mul(cross(axis,cross(axis,v)),1/(1+cosine)));
        const perpendicular=unit(cross(a,Math.abs(a.y)<.9?{x:0,y:1,z:0}:{x:1,y:0,z:0}));
        return sub(mul(perpendicular,2*dot(perpendicular,v)),v);
      };
      const mapPoint=(point:V):V=>{
        if(oldLength<1e-8||newLength<1e-8)return add(point,sub(dock,oldDock));
        const relative=sub(point,oldStart),along=dot(relative,a);
        return add(start,add(mul(b,along*newLength/oldLength),rotate(sub(relative,mul(a,along)))));
      };
      const moved=mapPoint(p);
      // Test the swept motion relative to each moving solid, rather than
      // testing yesterday's ship position against today's displaced star.
      // The list of solids is stable within a scene; when it changes, fall
      // back to the current geometry instead of assuming correspondence.
      const previousSolids=state.previousSolids;
      const transportedSafe=solids.every((solid,index)=>{
        const previous=previousSolids?.length===solids.length?previousSolids[index]:undefined;
        const oldCenter=previous?.center??solid.center;
        return dysonSegmentClearance(sub(p,oldCenter),sub(moved,solid.center),{x:0,y:0,z:0})>=solid.radius-1e-8;
      });
      if(transportedSafe){
        state.position=moved;
        state.heading=unit(rotate(state.heading));
        state.towardOrigin=state.towardOrigin.map(mapPoint);
        state.towardDock=state.towardDock.map(mapPoint);
      }
    }
    // Integrate at most one cycle per display frame at extreme clock rates;
    // avoid aliasing several complete flights into a single teleport.
    let left=Math.min(Math.abs(dt),cycle),sign=dt>0?1:-1;
    for(let n=0;n<8&&left>1e-9;n++){
      const epsilon=1e-8;
      const base=Math.floor((state.clock+offset+sign*epsilon)/cycle)*cycle-offset;
      const local=state.clock-base;
      const boundaries=[0,flight,flight+DYSON_DOCK_SECONDS,2*flight+DYSON_DOCK_SECONDS,cycle];
      let segment=0;
      while(segment<3&&local+sign*epsilon>=boundaries[segment+1]!)segment++;
      const edge=base+boundaries[segment+(sign>0?1:0)]!;
      const step=Math.min(left,Math.max(0,sign*(edge-state.clock)));
      if(step<=1e-10){state.clock=edge;break;}
      if(segment===1||segment===3){
        state.position={...(segment===1?dock:start)};
        state.towardOrigin=[];state.towardDock=[];state.clock+=sign*step;left-=step;continue;
      }
      const outbound=segment===0;
      const begin=base+boundaries[segment]!;
      const progress=(t:number)=>dysonManeuverProgress((t-begin)/flight);
      const p=progress(state.clock),q=progress(state.clock+sign*step);
      const toDock=outbound===(sign>0);
      const target=toDock?dock:start;
      const previous=state.position!;
      const tail=toDock?state.towardDock:state.towardOrigin;
      let corridor=retargetCursorPath(previous,tail,target,host,envelope,solids,toDock);
      if(!corridor){
        // Retry through the full safe approach only from the actual berth.
        // Never insert a new route's fractional position into the old flight.
        if(samePoint(previous,toDock?start:dock)){
          const full=stableDysonTrafficPath(createDysonTrafficCorridorState(),origin,originRadius,host,dock,envelope,obstacles,pole);
          if(full)corridor=toDock?[...full]:[...full].reverse();
        }
      }
      if(!corridor){waiting=true;break;}
      // A rotating berth can stretch a retained tail into an unnecessary
      // loop. Shorten it only when the replacement is substantially better;
      // the ship's current position remains the first vertex in either case.
      let length=polylineLength(corridor);
      if(length>Math.max(norm(sub(previous,target))*1.8,state.referenceLength*(sign>0?1-p:p)*1.3)){
        const shorter=cursorConnection(previous,target,host,envelope,solids,toDock);
        if(shorter&&polylineLength(shorter)<length*.7){corridor=shorter;length=polylineLength(shorter);}
      }
      const ratio=Math.min(1,Math.abs(q-p)/Math.max(1e-12,sign>0?1-p:p));
      const requested=length*ratio;
      // Bound motion even when a replan makes the remaining route much longer.
      // Small endpoint motion is accommodated by the same budget, not a snap.
      const expected=state.referenceLength*(sign>0?1-p:p);
      const recovery=length>Math.max(expected*1.25,state.referenceLength*.005)
        ? Math.min(1,Math.max(.15,length/(state.referenceLength*.15)))*state.referenceLength*step/(flight*DYSON_MANEUVER_DISTANCE_FACTOR):0;
      const budget=Math.max(state.referenceLength*2.5*Math.abs(q-p),state.referenceLength*.12*step/flight,recovery);
      const advance=Math.min(length,requested,budget);
      const sample=length<=1e-10?{position:target,heading:state.heading}:sampleDysonTrafficPath(corridor,advance/length,1);
      const remainder=length<=1e-10?[]:remainingDysonTrafficPath(corridor,advance/length,1).slice(1);
      const traversed=length<=1e-10?[]:remainingDysonTrafficPath(corridor,advance/length,-1).slice(1);
      const reverse=withoutDuplicates([...traversed,...(toDock?state.towardOrigin:state.towardDock)]);
      // Keep at most the geometric waypoints, not a breadcrumb every frame.
      const compact:V[]=[];
      for(const point of reverse){
        if(compact.length>=2&&dysonSegmentClearance(compact[compact.length-2]!,point,compact[compact.length-1]!)<state.referenceLength*.0005&&clear(compact[compact.length-2]!,point,solids))compact.pop();
        compact.push(point);
      }
      if(compact.length>64)compact.splice(63,compact.length-64);
      state.position=sample.position;state.heading=mul(sample.heading,sign);
      if(toDock){state.towardDock=remainder;state.towardOrigin=compact;}else{state.towardOrigin=remainder;state.towardDock=compact;}
      const consumed=requested>1e-12?step*Math.min(1,advance/requested):step;
      // A zero-length remainder has reached the endpoint. Otherwise never
      // advance into a dwell before the actual ship reaches it.
      if(Math.abs(step-Math.abs(edge-state.clock))<1e-8&&!samePoint(state.position,target)){
        state.clock+=sign*Math.min(consumed,Math.max(0,step-4*epsilon));waiting=advance<=1e-12;break;
      }
      state.clock+=sign*consumed;left-=consumed;
      if(consumed<step-1e-10){waiting=advance<=1e-12;break;}
    }
  }
  const phase=at(state.clock);
  // Docked models are rigidly attached to the live berth even while paused.
  if(phase.docked||phase.atOrigin)state.position={...(phase.docked?dock:start)};
  const position=state.position!;
  const target=phase.direction===1?dock:start;
  let remaining:readonly V[]=[];
  if(!phase.docked&&!phase.atOrigin){
    const tail=phase.direction===1?state.towardDock:state.towardOrigin;
    const path=retargetCursorPath(position,tail,target,host,envelope,solids,phase.direction===1);
    if(path){remaining=path;if(phase.direction===1)state.towardDock=path.slice(1);else state.towardOrigin=path.slice(1);}
    else waiting=true;
  }
  state.previousStart={...start};state.previousDock={...dock};state.previousHost={...host};state.previousSolids=solids.map(solid=>({center:{...solid.center},radius:solid.radius}));
  return {position,heading:state.heading,remaining,phase,seconds:state.clock,waiting};
}
