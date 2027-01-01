import { AtmosphereGas } from '../../domain/planetary/atmosphere-gas';
import { buildAtmosphereOpticalScienceV1 } from '../system/system-scene-atmosphere-optical-science';

export interface AtmosphericColumn419 {
  readonly pressure: number | null;
  readonly temperature: number | null;
  readonly gravity: number | null;
  readonly gases: readonly { readonly gas: string; readonly moleFraction01: number }[] | null;
  readonly deep?: boolean;
  readonly conditional?: boolean;
}
const positive = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0;
const fmt = (v: number) => v !== 0 && Math.abs(v) < .001 ? v.toExponential(3).replace('.', ',') : v.toLocaleString('es-ES', { maximumSignificantDigits: 4 });
const field = (label: string, value: string, note: string) => ({label,value,note});
const names: Record<AtmosphereGas,string> = {HYDROGEN:'H₂',HELIUM:'He',NITROGEN:'N₂',OXYGEN:'O₂',CARBON_DIOXIDE:'CO₂',WATER_VAPOR:'H₂O',METHANE:'CH₄',ARGON:'Ar',SULFUR_DIOXIDE:'SO₂',CARBON_MONOXIDE:'CO',AMMONIA:'NH₃'};
/** Same molecular optics as the surface sky; no new atmospheric generator. */
export function normalizedGases419(gases: AtmosphericColumn419['gases']) {
  if (!gases?.length || new Set(gases.map(g=>g.gas)).size !== gases.length ||
    gases.some(g=>!Object.values(AtmosphereGas).includes(g.gas as AtmosphereGas)||!Number.isFinite(g.moleFraction01)||g.moleFraction01<0||g.moleFraction01>1)) return null;
  const total=gases.reduce((s,g)=>s+g.moleFraction01,0);
  return Math.abs(total-1)<=.001 ? gases.map(g=>({gas:g.gas as AtmosphereGas,moleFraction01:g.moleFraction01/total})) : null;
}
export function atmosphericFields419(input: AtmosphericColumn419) {
  const p=input.pressure===0?0:positive(input.pressure)?input.pressure:null;
  const g=positive(input.gravity)?input.gravity:null;
  const gases=normalizedGases419(input.gases);
  const state=buildAtmosphereOpticalScienceV1({columnKind:input.deep?'DEEP_ENVELOPE':'SOLID_SURFACE',retainedGasComposition:gases,retainedSurfacePressurePascal:p,meanSurfaceTemperatureKelvin:positive(input.temperature)?input.temperature:null,surfaceGravityMetersPerSecondSquared:g,referenceBolometricFluxEarth:null,stellarEffectiveTemperatureKelvin:null});
  const status=input.deep?'Sin superficie sólida de referencia':p===null?'No determinado':p===0?'Vacío':p<100?'Residual':p<10000?'Muy tenue':p>=1000000?'Presión extrema':p>=200000?'Presión elevada':'Columna gaseosa';
  const prefix=input.conditional?'Escenario condicionado. ':'';
  const tau=state.estimatedRayleighOpticalDepth;
  const bands=tau?[tau.at450Nm,tau.at550Nm,tau.at650Nm]:p===0&&!input.deep?[0,0,0]:null;
  const column=input.deep||p===null?null:p===0?0:g!==null?p/g:null;
  return [field('Régimen de columna atmosférica',status,prefix+'Clasificación por presión, no por opacidad.'),
    field('Altura de escala isotérmica',state.approximateScaleHeightKilometers===null?'No determinada':`${fmt(state.approximateScaleHeightKilometers)} km`,prefix+'Gas ideal, gravedad y temperatura constantes; no es la altura total de la atmósfera.'),
    field('Masa de columna atmosférica',column===null?'No determinada':`${fmt(column)} kg/m²`,prefix+'Equivalente hidrostático P/g; no es una dosis ni un inventario global.'),
    field('Presiones parciales gaseosas',input.deep||p===null||p>0&&!gases?'No determinadas':p===0?'Sin columna gaseosa':gases!.filter(x=>x.moleFraction01>0).map(x=>`${names[x.gas]} ${fmt(p*x.moleFraction01)} Pa`).join(' · '),prefix+'Fracciones molares de la columna suministrada, sin inferir especies adicionales.'),
    field('Profundidad óptica molecular (450 / 550 / 650 nm)',bands?bands.map(fmt).join(' / '):'No determinada',prefix+'Dispersión molecular aproximada; absorción, aerosoles y nubes no cuantificados aquí.'),
    field('Transmisión molecular cenital (450 / 550 / 650 nm)',bands?bands.map(x=>`${fmt(100*Math.exp(-x))} %`).join(' / '):'No determinada',prefix+'Componente directa de Rayleigh solamente; no representa transparencia total.')];
}
export const ATMOSPHERIC_LABELS419 = ['Régimen de columna atmosférica','Altura de escala isotérmica','Masa de columna atmosférica','Presiones parciales gaseosas','Profundidad óptica molecular (450 / 550 / 650 nm)','Transmisión molecular cenital (450 / 550 / 650 nm)'] as const;
export const MAGNETIC_LABELS419 = ['Potencial de dínamo (índice)','Campo intrínseco (índice)','Protección magnetosférica (índice)','Magnitudes magnéticas físicas'] as const;
export function magneticFields419(input:{dynamoPotentialIndex01:number;intrinsicMagneticFieldIndex01:number;magnetosphericProtectionIndex01:number|null}) {
  const index=(v:number|null)=>v!==null&&Number.isFinite(v)&&v>=0&&v<=1?`${fmt(v*100)} %`:'No determinado';
  return [field(MAGNETIC_LABELS419[0],index(input.dynamoPotentialIndex01),'Indicador adimensional; no es probabilidad ni intensidad de campo.'),field(MAGNETIC_LABELS419[1],index(input.intrinsicMagneticFieldIndex01),'No equivale a teslas.'),field(MAGNETIC_LABELS419[2],index(input.magnetosphericProtectionIndex01),'No equivale a fracción de dosis bloqueada.'),field(MAGNETIC_LABELS419[3],'No determinadas','Intensidad en teslas, magnetopausa y transporte de partículas no resueltos.')];
}
