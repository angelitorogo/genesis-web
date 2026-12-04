import type { StarvisFamily, StarvisSpectralFamily, StarvisGiantStage, StarvisEvolutionState } from '../../system/system-scene-star-visual-profile-starvis1';
import type { ExtremeType } from '../../../domain/galactic-object/extreme-object-type';

// Same evolutionary filter codes and labels as the Archive, except both BH types.
export const DYSON_STAR_CATEGORIES = [
  {id:'MAIN_SEQUENCE',label:'Secuencia principal'},
  {id:'BROWN_DWARF',label:'Enanas marrones'},
  {id:'WHITE_DWARF',label:'Enanas blancas'},
  {id:'GIANT',label:'Gigantes (RGB y AGB)'},
  {id:'SUPERGIANT',label:'Supergigantes'},
  {id:'NEUTRON_STAR',label:'Estrellas de neutrones'},
  {id:'PULSAR',label:'Púlsares'},
  {id:'MILLISECOND_PULSAR',label:'Púlsares de milisegundos'},
  {id:'MAGNETAR',label:'Magnetares'},
] as const;
export type DysonStarCategory=typeof DYSON_STAR_CATEGORIES[number]['id'];
export const DYSON_MAIN_SEQUENCE = [
  {id:'O',temperature:35000,color:'#a8c8ff',radius:8},
  {id:'B',temperature:18000,color:'#b7d1ff',radius:4},
  {id:'A',temperature:8500,color:'#dce8ff',radius:1.9},
  {id:'F',temperature:6700,color:'#fff5e6',radius:1.3},
  {id:'G',temperature:5772,color:'#ffdb9c',radius:1},
  {id:'K',temperature:4400,color:'#ffae68',radius:.75},
  {id:'M',temperature:3200,color:'#ff7953',radius:.3},
] as const;
export type DysonMainSequence=typeof DYSON_MAIN_SEQUENCE[number]['id'];
export type DysonGiantStage='RGB'|'AGB';
export interface DysonStarSample {
  readonly category:DysonStarCategory;
  readonly family?:StarvisFamily;
  readonly evolution:StarvisEvolutionState;
  readonly spectral:StarvisSpectralFamily;
  readonly stage?:StarvisGiantStage;
  readonly compact?:Extract<ExtremeType,'NEUTRON_STAR'|'PULSAR'|'MILLISECOND_PULSAR'|'MAGNETAR'>;
  readonly color:string;
  readonly temperature:number;
  readonly radiusSolar:number;
}
/** Illustrative samples, not newly generated or persisted stars. */
export function dysonStarSample(category:DysonStarCategory,spectral:DysonMainSequence='G',giant:DysonGiantStage='RGB'):DysonStarSample {
  switch(category){
    case 'MAIN_SEQUENCE':{const s=DYSON_MAIN_SEQUENCE.find(v=>v.id===spectral)??DYSON_MAIN_SEQUENCE[4];return {category,evolution:category,family:s.id,spectral:s.id,color:s.color,temperature:s.temperature,radiusSolar:s.radius};}
    case 'BROWN_DWARF':return {category,evolution:category,family:category,spectral:'L',color:'#a86143',temperature:1700,radiusSolar:.10};
    case 'WHITE_DWARF':return {category,evolution:category,family:category,spectral:'A',color:'#e4eeff',temperature:11000,radiusSolar:.012};
    case 'GIANT':return {category,evolution:category,family:giant,spectral:'M',stage:giant==='AGB'?'ASYMPTOTIC_GIANT_BRANCH':'RED_GIANT_BRANCH',color:'#e56e48',temperature:giant==='AGB'?3200:3900,radiusSolar:giant==='AGB'?170:45};
    case 'SUPERGIANT':return {category,evolution:category,family:category,spectral:'M',stage:'SUPERGIANT',color:'#f67c4e',temperature:3600,radiusSolar:500};
    default:return {category,evolution:'NEUTRON_STAR',spectral:'B',compact:category,color:'#bcdfff',temperature:0,radiusSolar:.00002};
  }
}
