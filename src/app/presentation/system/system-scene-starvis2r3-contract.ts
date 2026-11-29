/** STARVIS.2R3 — Presentation only. Never alters scientific orbital elements or emitted flux. */
import { ExtremeType, type ExtremeType as ExtremeTypeValue } from '../../domain/galactic-object/extreme-object-type';
import type { StarvisFamily } from './system-scene-star-visual-profile-starvis1';
import { stellarPresentationColorSTARVIS2R1 } from './system-scene-stellar-calibration-starvis2r1';

export function stellarLightPresentationSTARVIS2R3(input: {
  readonly colorHex: string;
  readonly family?: StarvisFamily;
  readonly effectiveTemperatureKelvin?: number;
}): Readonly<{colorHex: string; intensityScale: number}> {
  const colorHex = stellarPresentationColorSTARVIS2R1(input.colorHex, input.family,
    input.effectiveTemperatureKelvin);
  // A brown dwarf remains an extremely weak emitter in the physical engine;
  // this scale only lowers its inspection light compared with STARVIS.2R2.
  return Object.freeze({colorHex, intensityScale: input.family === 'BROWN_DWARF' ? 0.68 : 1});
}

export interface CompactPresentationTierSTARVIS2R3 {
  readonly visualSecondsPerRealSecond: number;
  readonly glareOpacity: number;
  readonly glareDiameter: number;
  readonly coronaOpacity: number;
  readonly coronaDiameter: number;
}
export function compactPresentationTierSTARVIS2R3(kind: ExtremeTypeValue): CompactPresentationTierSTARVIS2R3 {
  switch(kind) {
    case ExtremeType.NEUTRON_STAR:
      return Object.freeze({visualSecondsPerRealSecond:2.2,glareOpacity:0.76,glareDiameter:8,
        coronaOpacity:0.62,coronaDiameter:5.8});
    case ExtremeType.PULSAR:
      return Object.freeze({visualSecondsPerRealSecond:4.4,glareOpacity:0.88,glareDiameter:11,
        coronaOpacity:0.74,coronaDiameter:7.4});
    case ExtremeType.MILLISECOND_PULSAR:
      return Object.freeze({visualSecondsPerRealSecond:10.5,glareOpacity:0.98,glareDiameter:14,
        coronaOpacity:0.85,coronaDiameter:9.6});
    case ExtremeType.MAGNETAR:
      return Object.freeze({visualSecondsPerRealSecond:15.5,glareOpacity:1,glareDiameter:17.5,
        coronaOpacity:0.98,coronaDiameter:12.0});
    default:
      return Object.freeze({visualSecondsPerRealSecond:0.08,glareOpacity:0,glareDiameter:0,
        coronaOpacity:0,coronaDiameter:0});
  }
}
export function compactAnimationTimeSTARVIS2R3(kind:ExtremeTypeValue,
  simulationDay:number, playbackDaysPerRealSecond:number):number {
  if(!Number.isFinite(simulationDay)||!Number.isFinite(playbackDaysPerRealSecond)||
     playbackDaysPerRealSecond<=0)return 0;
  return simulationDay/playbackDaysPerRealSecond *
    compactPresentationTierSTARVIS2R3(kind).visualSecondsPerRealSecond;
}

/** Radii represent the visible *orbit* and body, never a revised Keplerian semi-major axis.
 * Periapses remain outside the previous orbit's apoapsis and the apparent body envelopes. */
export function starvisDenseOrbitSceneRadiiSTARVIS2R3(bodies: readonly {
  readonly id:string; readonly semiMajorScene:number; readonly eccentricity:number;
  readonly radiusScene:number; readonly moonEnvelopeScene?:number;
}[], clearance=0.12): ReadonlyMap<string,number> {
  const sorted=[...bodies].sort((a,b)=>a.semiMajorScene-b.semiMajorScene);
  const result=new Map<string,number>();
  let previousApo=0;
  let previousEnvelope=0;
  for(const body of sorted){
    const e=Math.min(0.92,Math.max(0,Number.isFinite(body.eccentricity)?body.eccentricity:0));
    const envelope=Math.max(0,body.radiusScene)+Math.max(0,body.moonEnvelopeScene??0);
    const desired=Math.max(0.001,body.semiMajorScene);
    const minimum=(previousApo+previousEnvelope+envelope+clearance)/(1-e);
    const radius=Math.max(desired,minimum);
    result.set(body.id,radius);
    previousApo=radius*(1+e);
    previousEnvelope=envelope;
  }
  return result;
}

export function starvisMoonSemiMajorSTARVIS2R3(input:{
  readonly desiredScene:number;readonly eccentricity:number;
  readonly hostRadiusScene:number;readonly moonRadiusScene:number;
  /** Previous moon's presented semimajor radius, not its physical apoapsis. */
  readonly previousSemiMajorScene?:number;readonly previousMoonRadiusScene?:number;
}):number{
  const e=Math.max(0,Math.min(0.9,input.eccentricity));
  const hostClear=Math.max(0,input.hostRadiusScene)+Math.max(0,input.moonRadiusScene)+0.08;
  // Additive moon spacing remains bounded for hosts with tens of satellites.
  // Trying to separate every eccentric apoapsis/periapsis would grow
  // exponentially and create an uninspectable scene.
  const siblingClear=(input.previousSemiMajorScene??0)+(input.previousMoonRadiusScene??0)+
    Math.max(0,input.moonRadiusScene)+0.055;
  return Math.max(input.desiredScene,hostClear/(1-e),siblingClear);
}
