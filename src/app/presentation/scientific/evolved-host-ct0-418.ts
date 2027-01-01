/** 41.8: read-only provenance and algebraic diagnostics of existing CT-0 sources.
 * No evolution, no new population, no replacement of the physical generator. */
import type {StellarPhysicalProperties} from '../../domain/stellar/stellar-physical-properties';
import type {StellarLifetimeProfile} from '../../domain/stellar/stellar-lifetime-profile';
import type {StellarActivityProfile} from '../../domain/stellar/stellar-activity-profile';
import {StellarBlackHole} from '../../domain/stellar/stellar-black-hole';
import type {CompactHostScientificState,CompactPlanetaryHostType} from '../../domain/stellar/compact-planetary-host';
export interface Fact418 {readonly label:string;readonly value:string}
const fact=(label:string,value:string):Fact418=>Object.freeze({label,value});
const fmt=(n:number)=>n.toLocaleString('es-ES',{maximumSignificantDigits:5});
const positive=(n:number)=>Number.isFinite(n)&&n>0;
const coreLabels:Readonly<Record<string,string>>={HELIUM_CORE:'Núcleo de helio',CARBON_OXYGEN_CORE:'Núcleo de carbono y oxígeno',OXYGEN_NEON_CORE:'Núcleo de oxígeno y neón'};
const regimes:Readonly<Record<string,string>>={QUIESCENT:'Quiescente',LOW:'Baja',MODERATE:'Moderada',HIGH:'Alta',EXTREME:'Extrema'};
export const terminal418=(state:string)=>state==='WHITE_DWARF'||state==='NEUTRON_STAR'||state==='STELLAR_BLACK_HOLE';
/** Stefan–Boltzmann relation in solar units, same reference constants as 15.1. */
export function referenceClosure418(p:Pick<StellarPhysicalProperties,'radiusSolar'|'luminositySolar'|'effectiveTemperatureKelvin'>):number|null{
  if(!positive(p.radiusSolar)||!positive(p.luminositySolar)||!positive(p.effectiveTemperatureKelvin))return null;
  const derived=p.radiusSolar**2*(p.effectiveTemperatureKelvin/5772)**4;
  return Number.isFinite(derived)?Math.abs(derived/p.luminositySolar-1):null;
}
export function referenceFacts418(p:StellarPhysicalProperties,l:StellarLifetimeProfile):readonly Fact418[]{
  const state=l.evolutionAssessment.evolutionState.name;
  const evolved=state==='GIANT'||state==='SUPERGIANT'||terminal418(state);
  const error=referenceClosure418(p);
  const facts:Fact418[]=[fact('Procedencia física',evolved?'Masa, radio, luminosidad y temperatura de referencia del modelo inicial; no constituyen una solución evolucionada CT-0.':'Magnitudes de referencia del modelo estelar; no observaciones ni mediciones independientes.'),
    fact('Balance radiativo de referencia',error===null?'No evaluable':error<=1e-8?'Coherente (relación de Stefan–Boltzmann; no certifica el estado actual)':`Desviación relativa ${fmt(100*error)} %; revisar las referencias`)];
  if(evolved)facts.push(fact('Solución física actual','Masa, radio, temperatura y luminosidad actuales no determinados por el modelo de referencia. Los perfiles específicos de remanentes, si existen, se indican por separado.'),
    fact('Origen de los cuerpos asociados','No determinado: una configuración actual no demuestra supervivencia, captura ni formación posterior.'));
  if(terminal418(state))facts.push(fact('Vida estelar restante de referencia','Finalizada en el modelo del progenitor; no implica desaparición del remanente.'));
  if(state==='BROWN_DWARF')facts.push(fact('Carácter subestelar','Enana marrón; no es un remanente estelar. El modelo no fija una vida terminal.'));
  const core=l.evolutionAssessment.whiteDwarfComposition?.name;
  if(state==='WHITE_DWARF'&&core)facts.push(fact('Composición interna de la enana blanca',coreLabels[core]??'No determinada'));
  return Object.freeze(facts);
}
export function activityFacts418(a:StellarActivityProfile):readonly Fact418[]{
  if(!a.ordinaryFlareModelApplicable)return Object.freeze([fact('Fulguraciones fotosféricas','Modelo ordinario no aplicable; no equivale a ausencia de actividad compacta.')]);
  const n=(v:number|null,unit:string)=>v===null?'No determinado':`${fmt(v)} ${unit}`;
  return Object.freeze([fact('Actividad magnética de referencia',a.regime===null?'No determinada':regimes[a.regime.name]??'No determinada'),
    fact('Frecuencia media de fulguraciones',n(a.flareRatePerDay,'por día')),
    fact('Energía típica / máxima de referencia',`${n(a.typicalFlareEnergyJoules,'J')} / ${n(a.maximumFlareEnergyJoules,'J')}`),
    fact('Fenómenos transitorios','Estadísticas del modelo, no detecciones ni acontecimientos fechados en CT-0.')]);
}
export function compactFacts418(type:CompactPlanetaryHostType,s:CompactHostScientificState):readonly Fact418[]{
  const hole=type==='STELLAR_MASS_BLACK_HOLE';
  const facts:Fact418[]=[fact('Procedencia de la masa','Masa del anfitrión compacto en el estado modelado actual; no masa inicial del progenitor.'),
    fact('Edad del remanente','No determinada por este contrato de anfitrión compacto.'),
    fact('Origen de los cuerpos asociados','No determinado: la órbita actual no demuestra supervivencia a un evento anterior.')];
  if(hole)facts.push(fact('Radio de Schwarzschild (referencia)',`${fmt(StellarBlackHole.schwarzschildRadiusFor(s.massSolar))} km · límite no rotante calculado, no radio visual`),
    fact('Disco de acreción','La reconstrucción visual no acredita emisión física ni spin; la luminosidad modelada se indica por separado.'));
  else facts.push(fact('Radio material y compacidad','No determinados por este contrato; no se deducen del tamaño visual.'));
  return Object.freeze(facts);
}
