/** STARVIS.2R1 — Pure, renderer-only color/glow/cadence policy.
 * Nothing here changes physical temperatures, luminosities, or the laboratory graph. */
import type {StarvisFamily} from './system-scene-star-visual-profile-starvis1';
import {ExtremeType,type ExtremeType as ExtremeTypeValue} from '../../domain/galactic-object/extreme-object-type';

const clamp01=(value:number)=>Math.max(0,Math.min(1,value));
function rgb(hex:string):readonly [number,number,number]|null {
  const match=/^#([\da-f]{6})$/i.exec(hex);
  if(!match)return null;
  const number=parseInt(match[1]!,16);
  return [(number>>16)&255,(number>>8)&255,number&255];
}
function mixHex(original:string,target:string,fraction:number):string {
  const a=rgb(original),b=rgb(target);
  if(!a||!b)return original;
  const t=clamp01(fraction);
  const value=a.map((v,i)=>Math.round(v*(1-t)+b[i]!*t));
  return '#'+value.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
}

/** Preserve the scientist's source color separately: only the optical presentation is tuned.
 * AGB/RGB are warm but never forced to the color of an O-type supergiant. */
export function stellarPresentationColorSTARVIS2R1(sourceHex:string,
  family:StarvisFamily|undefined,temperatureKelvin:number|null|undefined):string {
  switch(family){
    case 'BROWN_DWARF':return mixHex(sourceHex,'#A86143',0.985);
    case 'RGB':return mixHex(sourceHex,'#CE493C',0.82);
    case 'AGB':return mixHex(sourceHex,'#BD493A',0.85);
    case 'SUPERGIANT':return temperatureKelvin!==null && temperatureKelvin!==undefined &&
      temperatureKelvin<4600 ?mixHex(sourceHex,'#CE5645',0.68):sourceHex;
    default:return sourceHex;
  }
}

export interface StellarOpticsSTARVIS2R1 {
  readonly diameterMultiplier:number;
  readonly minCoronaOpacity:number;
  readonly minBloomOpacity:number;
  readonly minGlareOpacity:number;
}
export function stellarOpticsSTARVIS2R1(family:StarvisFamily|undefined):StellarOpticsSTARVIS2R1 {
  const compact=family==='WHITE_DWARF';
  const brown=family==='BROWN_DWARF';
  return Object.freeze({
    diameterMultiplier:compact?1.25:brown?1.18:1.28,
    minCoronaOpacity:brown?0.12:compact?0.20:0.24,
    minBloomOpacity:brown?0.19:compact?0.31:0.36,
    minGlareOpacity:brown?0.34:compact?0.55:0.61,
  });
}

/** One simulation day initially equalled one entire laboratory animation second.
 * The graph and its shader code remain CANONICAL; only their presentation clock
 * is slowed in SystemScene (not in the laboratory). */
export function compactVisualTimeSTARVIS2R1(
  kind:ExtremeTypeValue,simulationDay:number):number {
  if(!Number.isFinite(simulationDay))return 0;
  const speed=kind===ExtremeType.STELLAR_MASS_BLACK_HOLE?0.085:
    kind===ExtremeType.MILLISECOND_PULSAR?0.11:
    kind===ExtremeType.PULSAR?0.13:
    kind===ExtremeType.MAGNETAR?0.105:0.15;
  return simulationDay*speed;
}

/** Bounded, non-physical inspection illumination for compact systems.
 * Never writes into the scientific irradiation/environment model. */
export function compactInspectionLightingSTARVIS2R1(kind:ExtremeTypeValue,
  modeledPresentationFlux:number,physicallyResolvedAccretion:number|null):Readonly<{
    readonly inspectionFlux:number;readonly planetFill01:number;readonly isIllustrative:boolean;
  }> {
  const modeled=Number.isFinite(modeledPresentationFlux)?Math.max(0,modeledPresentationFlux):0;
  const accreting=kind===ExtremeType.STELLAR_MASS_BLACK_HOLE &&
    physicallyResolvedAccretion!==null && physicallyResolvedAccretion>0;
  const isIllustrative=modeled===0&&!accreting;
  return Object.freeze({
    inspectionFlux:isIllustrative?1.10:0,
    planetFill01:modeled>0?Math.min(0.82,0.34+0.1*Math.log1p(modeled)):
      accreting?0.72:kind===ExtremeType.STELLAR_MASS_BLACK_HOLE?0.68:0.44,
    isIllustrative,
  });
}
