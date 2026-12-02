import { projectSystemSceneMotionContributions } from './system-scene-motion-projection';
import { SystemSceneProjectionSpace, systemSceneProjectedRadiusAuInSpace } from './system-scene-scale-projection';
import type { SystemSceneSnapshot, SystemSceneOrbitSnapshot, SystemSceneMotionContributionSnapshot,
  SystemSceneOrbitalMotionSnapshot, SystemSceneHabitableZoneSnapshot, SystemSceneAsteroidBeltSnapshot } from './system-scene-snapshot';

/** ORBVIS.1: renderer-only distances; sizes, periods, epochs and identities are unchanged. */
export const ORBVIS1_EXPANSION = 2.2;
const MIN_EXPANSION = 1.25;
const PHYSICAL_GAP_WEIGHT = 0.72;
const MIN_AXIS_GAP = 0.18;

export interface Orbvis1AxisInput {
  readonly au: number;
  readonly previousScene: number;
  readonly eccentricity: number;
  readonly minimumScene: number;
  readonly bodyRadiusScene: number;
}
export interface Orbvis1Axis { readonly au: number; readonly scene: number; }

/** A shared, strictly increasing radial reference for each stellar host. A linear
 * AU term dominates, with a rank term for readability; no invented eccentricity.
 * Preserve safety of prior rendered periapses. Do not separate real crossings
 * by pretending they are physically forbidden. Equal physical axes share an anchor. */
export function orbvis1AxisAnchors(input: readonly Orbvis1AxisInput[]): readonly Orbvis1Axis[] {
  const sorted = [...input].filter(x => Number.isFinite(x.au) && x.au > 0)
    .sort((a,b) => a.au-b.au);
  const unique: Orbvis1AxisInput[] = [];
  for (const x of sorted) {
    const last = unique.at(-1);
    if (last && last.au === x.au) {
      unique[unique.length-1] = { au:x.au, previousScene:Math.max(last.previousScene,x.previousScene),
        eccentricity:Math.max(last.eccentricity,x.eccentricity), minimumScene:Math.max(last.minimumScene,x.minimumScene),
        bodyRadiusScene:Math.max(last.bodyRadiusScene,x.bodyRadiusScene) };
    } else unique.push(x);
  }
  if (!unique.length) return Object.freeze([]);
  const first = unique[0]!; const last = unique.at(-1)!;
  const start = Math.max(first.previousScene*1.8, first.minimumScene, MIN_AXIS_GAP);
  const end = Math.max(last.previousScene*ORBVIS1_EXPANSION, start+0.46*(unique.length-1));
  const result: Orbvis1Axis[] = [];
  for (let i=0;i<unique.length;i++) {
    const x=unique[i]!;
    const span=last.au-first.au;
    const rank=unique.length===1 ? 0 : i/(unique.length-1);
    const fraction=span>0 ? (x.au-first.au)/span : 0;
    let target=Math.max(start+(end-start)*(PHYSICAL_GAP_WEIGHT*fraction+(1-PHYSICAL_GAP_WEIGHT)*rank),
      x.minimumScene, x.previousScene*MIN_EXPANSION);
    const before=result.at(-1); const previous=unique[i-1];
    if (before && previous) {
      target=Math.max(target,before.scene+MIN_AXIS_GAP);
      // Only protect radially separated physical orbital bands. True radial
      // crossings remain possible, including genuine high-eccentricity systems.
      if (previous.au*(1+previous.eccentricity) < x.au*(1-x.eccentricity)) {
        const gap=previous.bodyRadiusScene+x.bodyRadiusScene+0.10;
        target=Math.max(target,(before.scene*(1+previous.eccentricity)+gap)/(1-x.eccentricity));
      }
    }
    result.push(Object.freeze({au:x.au,scene:target}));
  }
  return Object.freeze(result);
}

/** Same AU reference for planets, minor bodies and scientific annuli. Outside
 * the last planet, use a smooth bounded tail: very remote minor objects remain
 * navigable without dictating the overview of the planetary system. */
export function orbvis1RadiusAtAu(au:number, anchors:readonly Orbvis1Axis[]):number {
  if (!Number.isFinite(au) || au<=0 || !anchors.length) return 0;
  const first=anchors[0]!;
  if (au<=first.au) return first.scene*au/first.au;
  for(let i=1;i<anchors.length;i++) {
    const b=anchors[i]!; const a=anchors[i-1]!;
    if (au<=b.au) return a.scene+(b.scene-a.scene)*(au-a.au)/(b.au-a.au);
  }
  const last=anchors.at(-1)!;
  const previous=anchors.at(-2);
  const slope=previous ? (last.scene-previous.scene)/(last.au-previous.au) : last.scene/last.au;
  const cap=Math.max(last.scene,0.5);
  const t=(au-last.au)*slope/cap;
  return last.scene+cap*(Number.isFinite(t) ? t/(1+t) : 1);
}

type Contribution=SystemSceneMotionContributionSnapshot;
type Orbit=SystemSceneOrbitSnapshot;
interface OrbitEntry { readonly orbit:Orbit; readonly motion:SystemSceneOrbitalMotionSnapshot;
  readonly oldAxis:number; readonly oldPeri:number; readonly oldApo:number; readonly minimumAxis:number; readonly e:number; readonly host:string; }
const signature=(parts:readonly Contribution[]):string => JSON.stringify(parts.map(p=>[p.motionId,p.scale]));
const positive=(n:number):boolean => Number.isFinite(n)&&n>0;

/** Only called by the scientific system page. Canonical snapshots, laboratory,
 * colonial views, disclosure, physical AU, routes and simulation remain intact. */
export function expandSystemSceneOrbitalSpacingORBVIS1(base:SystemSceneSnapshot):SystemSceneSnapshot {
  if(base.orbitalLayoutORBVIS1 || (!base.planets.length && !base.minorBodies.length && !base.pulsarPlanetVisuals?.length)) return base;
  const motionById=new Map(base.motions.map(m=>[m.id,m]));
  const localHosts=new Set(base.stars.map(s=>signature(s.motionContributions)));
  const bodyByOrbit=new Map([...base.planets,...(base.pulsarPlanetVisuals??[]),...base.minorBodies].map(b=>[b.orbitId,b]));
  const entries:OrbitEntry[]=[];
  for(const orbit of base.orbits) {
    const motion=orbit.motionId===null ? undefined : motionById.get(orbit.motionId);
    if(!motion || orbit.kind==='moon' || !positive(motion.semiMajorAxisAu) || !positive(Math.abs(orbit.motionScale))) continue;
    const e=orbit.presentationEccentricity??motion.eccentricity;
    if(!Number.isFinite(e)||e<0||e>=1) continue;
    const weight=Math.abs(orbit.motionScale); const post=orbit.postProjectionScale??1;
    const oldAxis=orbit.linearScenePerAu!==undefined && positive(orbit.linearScenePerAu)
      ? motion.semiMajorAxisAu*weight*orbit.linearScenePerAu*post : orbit.semiMajorScene;
    if(!positive(oldAxis)) continue;
    const space=orbit.projectionSpace??SystemSceneProjectionSpace.GLOBAL;
    const global=space===SystemSceneProjectionSpace.GLOBAL;
    const oldPeri=orbit.linearScenePerAu!==undefined ? oldAxis*(1-e) :
      systemSceneProjectedRadiusAuInSpace(motion.semiMajorAxisAu*(1-e)*(global?weight:1),base.scale,space)*(global?1:weight)*post;
    const oldApo=orbit.linearScenePerAu!==undefined ? oldAxis*(1+e) :
      systemSceneProjectedRadiusAuInSpace(motion.semiMajorAxisAu*(1+e)*(global?weight:1),base.scale,space)*(global?1:weight)*post;
    entries.push({orbit,motion,oldAxis,oldPeri,oldApo,minimumAxis:Math.max(oldAxis,oldPeri/(1-e)),e,host:signature(orbit.anchorMotionContributions)});
  }
  if (!entries.length) return base;
  const groups=new Map<string,OrbitEntry[]>();
  for(const entry of entries) if(entry.orbit.kind!=='stellar' && localHosts.has(entry.host)) {
    const group=groups.get(entry.host)??[]; group.push(entry); groups.set(entry.host,group);
  }
  const anchorsByHost=new Map<string,readonly Orbvis1Axis[]>();
  const axisById=new Map<string,number>();
  let hierarchyFactor=ORBVIS1_EXPANSION;
  for(const [host,group] of groups) {
    const planets=group.filter(x=>x.orbit.kind==='planetary');
    const anchors=orbvis1AxisAnchors(planets.map(x=>({au:x.motion.semiMajorAxisAu,
      previousScene:x.oldAxis, minimumScene:x.minimumAxis*MIN_EXPANSION,eccentricity:x.e,
      bodyRadiusScene:bodyByOrbit.get(x.orbit.id)?.radiusScene??0})));
    anchorsByHost.set(host,anchors);
    let oldExtent=0; let newExtent=0;
    for(const x of group) {
      const mapped=anchors.length ? orbvis1RadiusAtAu(x.motion.semiMajorAxisAu,anchors) : x.oldAxis*ORBVIS1_EXPANSION;
      const axis=Math.max(mapped,x.minimumAxis*MIN_EXPANSION);
      axisById.set(x.orbit.id,axis);
      // Use the entire disclosed local envelope, including distant minor bodies,
      // when determining separation between the actual stellar hosts.
      oldExtent=Math.max(oldExtent,x.oldAxis*(1+x.e));
      newExtent=Math.max(newExtent,axis*(1+x.e));
    }
    if(oldExtent>0) hierarchyFactor=Math.max(hierarchyFactor,newExtent/oldExtent);
  }
  // Circumbinary trajectories share the stellar hierarchy scale. Preserve
  // the existing conservative host clearance and never move them inward.
  for(const x of entries) if(!axisById.has(x.orbit.id)) {
    axisById.set(x.orbit.id,x.minimumAxis*hierarchyFactor);
  }
  // Multiple guides of the same relative motion (A/B barycentric pair) MUST
  // share exactly one linear coefficient, rather than distort their mass ratio.
  const linearByMotion=new Map<string,number>();
  for(const x of entries) {
    const linear=axisById.get(x.orbit.id)!/(x.motion.semiMajorAxisAu*Math.abs(x.orbit.motionScale));
    linearByMotion.set(x.motion.id,Math.max(linear,linearByMotion.get(x.motion.id)??0));
  }
  // Legacy non-linear stellar paths can change their apoapsis when made
  // elliptical. Preserve previously clear P-type corridors, not just their
  // original semimajor axes. Local S-type paths have their own moving focus.
  for (const x of entries) {
    if (x.orbit.kind!=='planetary' || localHosts.has(x.host)) continue;
    const stellar=entries.filter(y=>y.orbit.kind==='stellar' && y.host===x.host);
    if (!stellar.length) continue;
    const oldOuter=Math.max(...stellar.map(y=>y.oldApo));
    const gap=x.oldPeri-oldOuter;
    if(gap<=0) continue; // Do not conceal a physical/legacy crossing.
    const newOuter=Math.max(...stellar.map(y=>y.motion.semiMajorAxisAu*(1+y.e)*Math.abs(y.orbit.motionScale)*linearByMotion.get(y.motion.id)!));
    const minimum=(newOuter+gap*MIN_EXPANSION)/(x.motion.semiMajorAxisAu*(1-x.e)*Math.abs(x.orbit.motionScale));
    linearByMotion.set(x.motion.id,Math.max(linearByMotion.get(x.motion.id)!,minimum));
  }
  const parts=(values:readonly Contribution[]):readonly Contribution[] => Object.freeze(values.map(p=>{
    const linear=linearByMotion.get(p.motionId);
    return linear===undefined ? p : Object.freeze({...p,linearScenePerAu:linear,postProjectionScale:undefined});
  }));
  const position=(values:readonly Contribution[]) => projectSystemSceneMotionContributions(values,id=>motionById.get(id),base.simulation.epochSimulationDay,base.scale);
  const updateBody=<T extends (typeof base.stars)[number]|(typeof base.moons)[number]|(typeof base.minorBodies)[number]>(body:T):T => {
    const motionContributions=parts(body.motionContributions);
    const updated:T={...body,motionContributions,position:motionContributions.length ? position(motionContributions) : body.position};
    Object.freeze(updated);
    return updated;
  };
  const orbits=Object.freeze(base.orbits.map(orbit=>{
    const anchorMotionContributions=parts(orbit.anchorMotionContributions);
    const motion=orbit.motionId===null?undefined:motionById.get(orbit.motionId);
    const linear=orbit.motionId===null?undefined:linearByMotion.get(orbit.motionId);
    if(!motion||linear===undefined) return Object.freeze({...orbit,anchorMotionContributions});
    const axis=motion.semiMajorAxisAu*Math.abs(orbit.motionScale)*linear;
    const e=orbit.presentationEccentricity??motion.eccentricity;
    return Object.freeze({...orbit,semiMajorScene:axis,semiMinorScene:axis*Math.sqrt(1-e*e),focusOffsetScene:axis*e,
      linearScenePerAu:linear,postProjectionScale:undefined,anchorMotionContributions});
  }));
  const mappedRadius=(au:number,old:number,anchor:readonly Contribution[])=>{
    const refs=anchorsByHost.get(signature(anchor));
    return refs?.length ? orbvis1RadiusAtAu(au,refs) : old*hierarchyFactor;
  };
  const zone=(z:SystemSceneHabitableZoneSnapshot):SystemSceneHabitableZoneSnapshot=>{
    const radius=(au:number|null|undefined,old:number|null|undefined)=>au==null||old==null?null:mappedRadius(au,old,z.anchorMotionContributions);
    return Object.freeze({...z,anchorMotionContributions:parts(z.anchorMotionContributions),
      radiativeInnerRadiusScene:mappedRadius(z.radiativeInnerEdgeAu,z.radiativeInnerRadiusScene,z.anchorMotionContributions),
      radiativeOuterRadiusScene:mappedRadius(z.radiativeOuterEdgeAu,z.radiativeOuterRadiusScene,z.anchorMotionContributions),
      dynamicallyHabitableInnerRadiusScene:radius(z.dynamicallyHabitableInnerEdgeAu,z.dynamicallyHabitableInnerRadiusScene),
      dynamicallyHabitableOuterRadiusScene:radius(z.dynamicallyHabitableOuterEdgeAu,z.dynamicallyHabitableOuterRadiusScene),
      ...(z.circumbinaryStabilityInnerRadiusScene===undefined?{}:{circumbinaryStabilityInnerRadiusScene:radius(z.circumbinaryStabilityInnerEdgeAu,z.circumbinaryStabilityInnerRadiusScene)}),
      ...(z.circumbinaryStabilityOuterRadiusScene===undefined?{}:{circumbinaryStabilityOuterRadiusScene:radius(z.circumbinaryStabilityOuterEdgeAu,z.circumbinaryStabilityOuterRadiusScene)}),
      presentationAdjusted:true});
  };
  const belt=(b:SystemSceneAsteroidBeltSnapshot):SystemSceneAsteroidBeltSnapshot=>Object.freeze({...b,
    anchorMotionContributions:parts(b.anchorMotionContributions),
    innerRadiusScene:mappedRadius(b.innerEdgeAu,b.innerRadiusScene,b.anchorMotionContributions),
    outerRadiusScene:mappedRadius(b.outerEdgeAu,b.outerRadiusScene,b.anchorMotionContributions),
    peakRadiusScene:b.peakAu===null||b.peakRadiusScene===null?null:mappedRadius(b.peakAu,b.peakRadiusScene,b.anchorMotionContributions)});
  const stars=Object.freeze(base.stars.map(updateBody));
  const planets=Object.freeze(base.planets.map(updateBody));
  const moons=Object.freeze(base.moons.map(updateBody));
  const minorBodies=Object.freeze(base.minorBodies.map(updateBody));
  const pulsarPlanetVisuals=base.pulsarPlanetVisuals===undefined?undefined:Object.freeze(base.pulsarPlanetVisuals.map(updateBody));
  const habitableZones=base.habitableZones===undefined?undefined:Object.freeze(base.habitableZones.map(zone));
  const habitableZone=base.habitableZone===null?null:zone(base.habitableZone);
  const asteroidBelts=base.asteroidBelts===undefined?undefined:Object.freeze(base.asteroidBelts.map(belt));
  // Full phase-independent extent; avoid clipping moving guides or their hosts.
  const bound=(values:readonly Contribution[]):number=>values.reduce((sum,p)=>{
    const m=motionById.get(p.motionId);
    if(!m)return sum;
    const a=m.semiMajorAxisAu*(1+(p.presentationEccentricity??m.eccentricity));
    const post=p.postProjectionScale??1; const weight=Math.abs(p.scale);
    if(p.linearScenePerAu!==undefined)return sum+a*weight*p.linearScenePerAu*post;
    const space=p.projectionSpace??SystemSceneProjectionSpace.GLOBAL;
    return sum+systemSceneProjectedRadiusAuInSpace(a*(space===SystemSceneProjectionSpace.GLOBAL?weight:1),base.scale,space)*
      (space===SystemSceneProjectionSpace.GLOBAL?1:weight)*post;
  },0);
  const overviewRadiusScene=Math.max(0.6,...[...stars,...planets,...(pulsarPlanetVisuals??[]),...moons].map(b=>
    Math.max(bound(b.motionContributions),Math.hypot(b.position.x,b.position.y,b.position.z))+b.radiusScene));
  const navigationRadiusScene=Math.max(overviewRadiusScene,...orbits.map(o=>bound(o.anchorMotionContributions)+o.semiMajorScene+Math.abs(o.focusOffsetScene)),
    ...minorBodies.map(b=>bound(b.motionContributions)+b.radiusScene),
    ...(habitableZones??(habitableZone?[habitableZone]:[])).map(z=>bound(z.anchorMotionContributions)+Math.max(z.radiativeOuterRadiusScene,z.dynamicallyHabitableOuterRadiusScene??0,z.circumbinaryStabilityOuterRadiusScene??0)),
    ...(asteroidBelts??[]).map(b=>bound(b.anchorMotionContributions)+b.outerRadiusScene));
  // Do not change the legacy projection object: unmodified local moons and
  // consumers of its original physical references still need it.
  return Object.freeze({...base,stars,planets,moons,minorBodies,orbits,habitableZone,
    ...(habitableZones===undefined?{}:{habitableZones}),...(asteroidBelts===undefined?{}:{asteroidBelts}),
    ...(pulsarPlanetVisuals===undefined?{}:{pulsarPlanetVisuals}),
    orbitalLayoutORBVIS1:Object.freeze({overviewRadiusScene,navigationRadiusScene})});
}
