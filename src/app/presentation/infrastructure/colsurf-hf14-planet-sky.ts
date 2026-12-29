/** DYSON.6-HF14 — physical ephemerides and reflected-light point sources.
 * Read-only reconstruction; no visual orbital scale, persistence or light bindings. */
import {skyFlux403,type SkyStellarGeometry403} from '../../simulation/astronomy/sky-stellar-403';
import {physicalLuminosityORBVIS1R7} from '../system/system-scene-multistellar-light-orbvis1r7';
import {skyRelative402} from '../../simulation/astronomy/sky-geometry-402';
import {SystemOrbitalMotionEngine} from '../../simulation/orbital/system-orbital-motion-engine';
import type {SystemSceneSnapshot,SystemSceneBodySnapshot} from '../system/system-scene-snapshot';

export interface PlanetSkyVector {readonly x:number;readonly y:number;readonly z:number}
export interface PlanetSkyPoint {
  readonly id:string;readonly label:string;readonly direction:PlanetSkyVector;
  readonly magnitude:number;readonly colorHex:string;readonly angularRadius:number;
  readonly distanceAu:number;readonly occulted:boolean;
  readonly reflectedFluxEarth4011?:number;readonly parallaxRadians402?:number|null;
}
export interface StellarSkyPoint402 extends SkyStellarGeometry403 {
  readonly id:string;readonly label:string;readonly compactKind?:SystemSceneBodySnapshot['compactHostKind'];
  readonly direction:PlanetSkyVector;readonly distanceAu:number;readonly angularRadius:number|null;readonly parallaxRadians:number|null;
  /** 40.6: centre-relative direction before the sky anchor rotation. */
  readonly hostOrbitalDirection406?:PlanetSkyVector;
}
export interface PlanetSkyReference extends PlanetSkyVector {
  readonly sourceStarId?:string;readonly weight01:number;readonly physicallyResolved?:boolean;
}
export const EARTH_RADIUS_AU_HF14=6371/149597870.7;
const SOLAR_RADIUS_AU=.00465047;
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
const add=(a:PlanetSkyVector,b:PlanetSkyVector):PlanetSkyVector=>({x:a.x+b.x,y:a.y+b.y,z:a.z+b.z});
const sub=(a:PlanetSkyVector,b:PlanetSkyVector):PlanetSkyVector=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const mul=(a:PlanetSkyVector,s:number):PlanetSkyVector=>({x:a.x*s,y:a.y*s,z:a.z*s});
const dot=(a:PlanetSkyVector,b:PlanetSkyVector)=>a.x*b.x+a.y*b.y+a.z*b.z;
const cross=(a:PlanetSkyVector,b:PlanetSkyVector):PlanetSkyVector=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
const length=(a:PlanetSkyVector)=>Math.hypot(a.x,a.y,a.z);
const unit=(a:PlanetSkyVector):PlanetSkyVector|null=>{const n=length(a);return n>1e-14&&Number.isFinite(n)?mul(a,1/n):null;};
const ZERO={x:0,y:0,z:0};

/** A Lambertian phase law. Full=1, quarter=.318..., new=0. */
export function planetSkyPhaseHF14(cosine:number):number {
  if(!Number.isFinite(cosine)||cosine<=-1+1e-12)return 0;
  const a=Math.acos(clamp(cosine,-1,1));
  return clamp((Math.sin(a)+(Math.PI-a)*Math.cos(a))/Math.PI,0,1);
}
/** Flux relative to the Sun seen from 1 AU. Geometric albedo is estimated,
 * never promoted into the scientific catalogue. */
export function planetSkyReflectedFluxHF14(luminosity:number,albedo:number,radiusAu:number,
  observerDistanceAu:number,starDistanceAu:number,phaseCosine:number):number {
  if(![luminosity,albedo,radiusAu,observerDistanceAu,starDistanceAu,phaseCosine].every(Number.isFinite)||
    luminosity<=0||albedo<=0||radiusAu<=0||observerDistanceAu<=radiusAu||starDistanceAu<=radiusAu)return 0;
  return luminosity*albedo*(radiusAu/observerDistanceAu)**2/starDistanceAu**2*planetSkyPhaseHF14(phaseCosine);
}
export function planetSkyMagnitudeHF14(flux:number):number{return flux>0&&Number.isFinite(flux)?-26.74-2.5*Math.log10(flux):Infinity;}
/** A point is blocked only by an intervening solid, not one behind it. */
export function planetSkyBlockedHF14(observer:PlanetSkyVector,target:PlanetSkyVector,centre:PlanetSkyVector,radius:number):boolean {
  const delta=sub(target,observer),distance=length(delta),dir=unit(delta);
  if(!dir||!(radius>0)||!Number.isFinite(radius))return false;
  const relative=sub(centre,observer),projection=dot(relative,dir);
  if(projection<=0||projection>=distance)return false;
  return length(sub(relative,mul(dir,projection)))<radius;
}
/** Atmospheric contrast reduces the limiting magnitude; never create a point
 * just because the inspection zoom is high. A smooth fade avoids threshold flicker. */
export function planetSkyOpacityHF14(magnitude:number,contrast:number,elongationRadians:number):number {
  if(![magnitude,contrast,elongationRadians].every(Number.isFinite)||contrast<=0)return 0;
  const c=clamp(contrast,0,1),limit=6+2.5*Math.log10(Math.max(c,1e-8));
  const fade=clamp((limit-magnitude)/.65,0,1);
  const glare=clamp((elongationRadians-4*Math.PI/180)/(4*Math.PI/180),0,1);
  const brightness=clamp(.24+(5-magnitude)*.105,.18,.98);
  return fade*glare*brightness;
}

function position(body:Pick<SystemSceneBodySnapshot,'motionContributions'>,samples:ReadonlyMap<string,PlanetSkyVector|null>):PlanetSkyVector|null {
  if(!Array.isArray(body.motionContributions))return null;
  let result:PlanetSkyVector=ZERO;
  for(const part of body.motionContributions){
    const p=samples.get(part.motionId);
    if(!p||!Number.isFinite(part.scale))return null;
    result=add(result,mul(p,part.scale));
  }
  return Number.isFinite(length(result))?result:null;
}
function albedo(style:SystemSceneBodySnapshot['surfaceStyle']):number {
  switch(style){case 'icy':return .55;case 'gaseous':return .42;case 'oceanic':return .30;case 'volcanic':return .12;default:return .20;}
}
/** The established colonial sky holds its local sun direction fixed while the
 * observer rotates. Preserve that convention: orient the physical ephemeris
 * using the same dominant/host star, rather than moving the existing lighting.
 * A shared orthonormal basis preserves angles between new planet directions. */
function basis(direction:PlanetSkyVector){
  const up=Math.abs(direction.y)>.9999?{x:0,y:0,z:1}:{x:0,y:1,z:0};
  const x=unit(cross(up,direction))!,y=cross(direction,x);
  return {x,y,z:direction};
}
function transform(v:PlanetSkyVector,from:ReturnType<typeof basis>,to:ReturnType<typeof basis>):PlanetSkyVector {
  return add(add(mul(to.x,dot(v,from.x)),mul(to.y,dot(v,from.y))),mul(to.z,dot(v,from.z)));
}
/** Fixed orientation of the multi-star reference at entry. The spin clock
 * already advances the body, so do not rotate the inertial sky every frame
 * to keep the primary artificially fixed. The legacy call remains unchanged. */
export interface StellarFrame403 {
  readonly referenceDay:number;readonly anchorId:string;
  readonly sourceBasis:ReturnType<typeof basis>;readonly worldBasis:ReturnType<typeof basis>;
}
export interface StellarFrameOptions403 {
  readonly referenceDay:number;readonly previous?:StellarFrame403|null;
  readonly onFrame?:(frame:StellarFrame403)=>void;
  readonly physical407?:boolean;
  readonly orientation407?:ReturnType<typeof basis>;
  readonly starsOnly407?:boolean;
  readonly nightReflection4011?:boolean;
}
export function projectColsurfPlanetsHF14(snapshot:Pick<SystemSceneSnapshot,'planets'|'pulsarPlanetVisuals'|'stars'|'motions'>,
  hostId:string,day:number,references:readonly PlanetSkyReference[],observerOffsetWorldAu:PlanetSkyVector,
  onStars402?:(stars:readonly StellarSkyPoint402[])=>void,frameOptions403?:StellarFrameOptions403):readonly PlanetSkyPoint[] {
  if(!Array.isArray(snapshot.motions)||!Number.isFinite(day))return [];
  const planets=[...snapshot.planets,...(snapshot.pulsarPlanetVisuals??[])];
  // The host's barycentric motions are shared by all orbiting bodies.
  const needed=new Set([...planets,...snapshot.stars].flatMap(b=>(b.motionContributions??[]).map(m=>m.motionId)));
  const samples=new Map<string,PlanetSkyVector|null>();
  for(const motion of snapshot.motions){
    if(!needed.has(motion.id))continue;
    try{
      // Actual days/physical AU, NOT linearScenePerAu or presentationTimeScale.
      const p=SystemOrbitalMotionEngine.positionAtSimulationDay(motion,day);
      samples.set(motion.id,{x:p.xAu,y:p.yAu,z:p.zAu});
    }catch{samples.set(motion.id,null);}
  }
  const host=planets.find(p=>p.id===hostId),hostPosition=host&&position(host,samples);
  if(!host||!hostPosition)return [];
  const stars=snapshot.stars.flatMap(body=>{
    const p=position(body,samples);
    if(!p)return [];
    const luminosity=physicalLuminosityORBVIS1R7(body);
    const resolvedLuminosity=body.compactHostKind==='STELLAR_MASS_BLACK_HOLE'?body.compactHostAccretionLuminositySolar:body.sourceLuminositySolar;
    const luminosityKnown=luminosity>0||resolvedLuminosity===0;
    return [{body,p,luminosity:Number.isFinite(luminosity)?Math.max(0,luminosity):0,luminosityKnown,radius:(body.sourceRadiusSolar??0)*SOLAR_RADIUS_AU}];
  });
  const ref=references.filter(s=>s.physicallyResolved!==false&&s.weight01>0&&s.sourceStarId&&unit(s))
    .sort((a,b)=>Number(host.orbitalHomeStarIds?.includes(b.sourceStarId!)??false)-Number(host.orbitalHomeStarIds?.includes(a.sourceStarId!)??false)||b.weight01-a.weight01)
    .find(s=>stars.some(star=>star.body.id===s.sourceStarId));
  const anchor=ref&&stars.find(star=>star.body.id===ref.sourceStarId);
  const from=anchor&&unit(sub(anchor.p,hostPosition)),to=ref&&unit(ref);
  // In an unresolved system do not invent a sky catalogue or a reference frame.
  if(!from||!to)return [];
  let sourceBasis=basis(from),worldBasis=basis(to);
  // 40.3: physical and inspection clocks retain their existing day samples.
  // Anchor the reference orientation once, at the explicit inspection epoch,
  // not at the last frame. This prevents drift and basis flips near the poles.
  if(frameOptions403?.orientation407){
    sourceBasis={x:{x:1,y:0,z:0},y:{x:0,y:1,z:0},z:{x:0,y:0,z:1}};
    worldBasis=frameOptions403.orientation407;
  }else if(frameOptions403&&(stars.length>1||frameOptions403.physical407)&&stars.length===snapshot.stars.length&&anchor&&Number.isFinite(frameOptions403.referenceDay)){
    const previous=frameOptions403.previous;
    if(previous&&previous.referenceDay===frameOptions403.referenceDay&&previous.anchorId===anchor.body.id){
      sourceBasis=previous.sourceBasis;worldBasis=previous.worldBasis;
    }else{
      const referenceSamples=new Map<string,PlanetSkyVector|null>();
      const required=new Set([...host.motionContributions,...anchor.body.motionContributions].map(part=>part.motionId));
      for(const motion of snapshot.motions){
        if(!required.has(motion.id))continue;
        if(day===frameOptions403.referenceDay){referenceSamples.set(motion.id,samples.get(motion.id)??null);continue;}
        try{const p=SystemOrbitalMotionEngine.positionAtSimulationDay(motion,frameOptions403.referenceDay);
          referenceSamples.set(motion.id,{x:p.xAu,y:p.yAu,z:p.zAu});}catch{referenceSamples.set(motion.id,null);}
      }
      const h=position(host,referenceSamples),a=position(anchor.body,referenceSamples);
      const reference=h&&a?unit(sub(a,h)):null;
      if(reference){sourceBasis=basis(reference);worldBasis=basis(to);
        frameOptions403.onFrame?.({referenceDay:frameOptions403.referenceDay,anchorId:anchor.body.id,sourceBasis,worldBasis});}
    }
  }
  const observer=add(hostPosition,transform(observerOffsetWorldAu,worldBasis,sourceBasis));
  // One sample for planets, physical stellar geometry and the dynamic sky.
  // The existing host-relative reference frame preserves the solar-cycle convention.
  if(onStars402)onStars402(stars.flatMap(star=>{
    const geometry=skyRelative402(star.p,observer,star.radius>0?star.radius:null,hostPosition);
    const hostGeometry=skyRelative402(star.p,hostPosition,star.radius>0?star.radius:null);
    return geometry&&hostGeometry?[{id:star.body.id,label:star.body.title,compactKind:star.body.compactHostKind,
      direction:transform(geometry.direction,sourceBasis,worldBasis),distanceAu:geometry.distance,
      angularRadius:geometry.angularRadiusRadians,parallaxRadians:geometry.parallaxRadians,
      hostDirection:transform(hostGeometry.direction,sourceBasis,worldBasis),hostDistanceAu:hostGeometry.distance,hostAngularRadius:hostGeometry.angularRadiusRadians,
      hostOrbitalDirection406:hostGeometry.direction,
      luminositySolar:star.luminosityKnown?star.luminosity:null,fluxEarth:skyFlux403(star.luminosityKnown?star.luminosity:null,geometry.distance)}]:[];
  }));
  if(frameOptions403?.starsOnly407)return [];
  const bodies=planets.flatMap(body=>{
    const p=position(body,samples),radius=(body.physicalRadiusEarthCOLVIS1??0)*EARTH_RADIUS_AU_HF14;
    return p&&radius>0&&Number.isFinite(radius)?[{body,p,radius}]:[];
  });
  const solids=[...bodies,...stars];
  return bodies.flatMap(target=>{
    if(target.body.id===hostId)return [];
    const geometry=skyRelative402(target.p,observer,target.radius,hostPosition);
    if(!geometry||geometry.angularRadiusRadians===null)return [];
    const {distance,direction}=geometry;
    const occulted=solids.some(blocker=>blocker.body.id!==target.body.id&&planetSkyBlockedHF14(observer,target.p,blocker.p,blocker.radius));
    let flux=0,reflection4011=0;
    for(const star of stars){
      if(star.luminosity<=0)continue;
      const toward=sub(star.p,target.p),starDirection=unit(toward);
      if(!starDirection)continue;
      const contribution=planetSkyReflectedFluxHF14(star.luminosity,albedo(target.body.surfaceStyle),target.radius,distance,length(toward),-dot(direction,starDirection));
      flux+=contribution;
      if(frameOptions403?.nightReflection4011&&!occulted&&!solids.some(blocker=>blocker.body.id!==target.body.id&&blocker.body.id!==star.body.id&&planetSkyBlockedHF14(target.p,star.p,blocker.p,blocker.radius)))reflection4011+=contribution;
    }
    const worldDirection=transform(direction,sourceBasis,worldBasis);
    // Suppress a physical conjunction even when the legacy companion star
    // uses its original visual direction (binary/triple sky convention).
    const conjunction=stars.some(star=>star.luminosity>0&&Math.acos(clamp(dot(direction,unit(sub(star.p,observer))??ZERO),-1,1))<4*Math.PI/180);
    return [{id:target.body.id,label:target.body.title,direction:worldDirection,magnitude:planetSkyMagnitudeHF14(flux),
      colorHex:target.body.colorHex,...(frameOptions403?.nightReflection4011?{reflectedFluxEarth4011:reflection4011}:{}),angularRadius:geometry.angularRadiusRadians,distanceAu:distance,parallaxRadians402:geometry.parallaxRadians,occulted:occulted||conjunction}];
  });
}
