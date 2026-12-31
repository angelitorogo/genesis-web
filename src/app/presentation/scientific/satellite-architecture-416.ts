/** CT-0 read-only diagnostics: no orbital integration, new bodies or new ring authority. */
import type { SystemScenePlanetRingPresentationV1 } from '../system/system-scene-planet-special-presentation';
import { buildSystemSceneRingBandSpecsV1 } from '../system/system-scene-ring-bands-ringvis1-hf2';

export interface SatelliteDiagnosticField416 { readonly label: string; readonly value: string; readonly note: string | null; }
export interface SatelliteOrbit416 {
  readonly semiMajorAxisPlanetRadii: number;
  readonly eccentricity: number;
  readonly rocheLimitPlanetRadii: number;
  readonly hillSphereRadiusPlanetRadii: number;
}
export interface SatelliteSample416 extends SatelliteOrbit416 {
  readonly designation: string;
  readonly massEarth: number;
  readonly radiusEarth: number;
  readonly orbitalPeriodDays: number;
  readonly isLargeGiantMoon?: boolean;
  readonly giantMoonOrbitalFamily?: string;
  readonly giantHostSpecialization?: boolean;
}
const positive = (v: number): boolean => Number.isFinite(v) && v > 0;
const fmt = (v: number, digits = 3): string => new Intl.NumberFormat('es-ES', { maximumFractionDigits: digits }).format(v);
const pct = (v: number): string => v > 0 && v < .00001 ? '<0,001 %' : `${fmt(v*100)} %`;
const field = (label: string, value: string, note: string | null = null): SatelliteDiagnosticField416 => Object.freeze({label,value,note});
export const HALF_HILL_416 = .5; // MoonOrbitalElements domain contract; generator uses .45 for placement.
export const RESONANCE_RELATIVE_TOLERANCE_416 = .01;
export const EARTH_MOON_RADIUS_KM_416 = 1737.4;
const compactMass = (v:number):string => v < .000001 ? new Intl.NumberFormat('es-ES',{notation:'scientific',maximumSignificantDigits:4}).format(v) : fmt(v,7);
const RATIOS = [[5,4],[4,3],[3,2],[5,3],[2,1],[5,2],[3,1],[4,1]] as const;

export function satelliteRadialRange416(orbit: Pick<SatelliteOrbit416,'semiMajorAxisPlanetRadii'|'eccentricity'>) {
  const a=orbit.semiMajorAxisPlanetRadii,e=orbit.eccentricity;
  if (!positive(a)||!Number.isFinite(e)||e<0||e>=1) return null;
  return Object.freeze({periapsis:a*(1-e),apoapsis:a*(1+e)});
}
export function satelliteOrbitScreen416(orbit: SatelliteOrbit416, hillFraction = HALF_HILL_416) {
  const radial=satelliteRadialRange416(orbit);
  if (!radial || !positive(orbit.rocheLimitPlanetRadii) || !positive(orbit.hillSphereRadiusPlanetRadii) || !positive(hillFraction) || hillFraction>1) return null;
  const hillBoundary=orbit.hillSphereRadiusPlanetRadii*hillFraction;
  return Object.freeze({...radial,hillBoundary,
    rocheClear:radial.periapsis>orbit.rocheLimitPlanetRadii,
    hillClear:radial.apoapsis<hillBoundary,
  });
}
export function satelliteOrbitFields416(orbit: SatelliteOrbit416, hillFraction = HALF_HILL_416): readonly SatelliteDiagnosticField416[] {
  const radial=satelliteRadialRange416(orbit), screen=satelliteOrbitScreen416(orbit,hillFraction);
  return Object.freeze([
    field('Periapsis / apoapsis',radial?`${fmt(radial.periapsis)} / ${fmt(radial.apoapsis)} radios planetarios`:'No determinado','Extremos radiales de la órbita elíptica modelada.'),
    field('Cribado orbital radial',screen ? (screen.rocheClear&&screen.hillClear?'Dentro de los límites de referencia': [!screen.rocheClear?'Periapsis en el límite de Roche o por debajo':null,!screen.hillClear?`Apoapsis en el ${fmt(hillFraction*100)} % de Hill o por encima`:null].filter(Boolean).join(' · ')) : 'No determinado',
      `Compara toda la excursión radial con Roche y el ${fmt(hillFraction*100)} % de Hill. No certifica estabilidad gravitatoria ni evolución futura.`),
  ]);
}
export function periodCandidate416(innerPeriod: number, outerPeriod: number) {
  if (!positive(innerPeriod)||!positive(outerPeriod)||outerPeriod<=innerPeriod) return null;
  const ratio=outerPeriod/innerPeriod;
  if (!Number.isFinite(ratio)) return null;
  const candidates=RATIOS.map(([p,q])=>({p,q,ratio,relativeError:Math.abs(ratio/(p/q)-1)})).sort((a,b)=>a.relativeError-b.relativeError);
  const best=candidates[0]!;
  return best.relativeError<=RESONANCE_RELATIVE_TOLERANCE_416?Object.freeze(best):null;
}
export function satelliteArchitecture416(moons: readonly SatelliteSample416[], hostMassEarth: number, hillFraction=HALF_HILL_416) {
  const ordered=moons.filter(m=>positive(m.semiMajorAxisPlanetRadii)).slice().sort((a,b)=>a.semiMajorAxisPlanetRadii-b.semiMajorAxisPlanetRadii);
  const completeOrbits=ordered.length===moons.length;
  const completePeriods=completeOrbits&&ordered.every((m,i)=>positive(m.orbitalPeriodDays)&&(i===0||m.orbitalPeriodDays>ordered[i-1]!.orbitalPeriodDays));
  const pairs=ordered.slice(1).map((outer,i)=>{
    const inner=ordered[i]!, a=satelliteRadialRange416(inner),b=satelliteRadialRange416(outer);
    const masses=positive(inner.massEarth)&&positive(outer.massEarth)&&positive(hostMassEarth);
    const mutualHill=masses?((inner.massEarth+outer.massEarth)/(3*hostMassEarth))**(1/3)*(inner.semiMajorAxisPlanetRadii+outer.semiMajorAxisPlanetRadii)/2:null;
    return Object.freeze({inner:inner.designation,outer:outer.designation,
      radialGap:a&&b?b.periapsis-a.apoapsis:null,
      mutualHillSeparation:mutualHill&&positive(mutualHill)?(outer.semiMajorAxisPlanetRadii-inner.semiMajorAxisPlanetRadii)/mutualHill:null,
      candidate:periodCandidate416(inner.orbitalPeriodDays,outer.orbitalPeriodDays)});
  });
  const chains=pairs.slice(1).flatMap((second,i)=>{
    const first=pairs[i]!;
    return first.candidate?.p===2&&first.candidate.q===1&&second.candidate?.p===2&&second.candidate.q===1
      ? [Object.freeze([first.inner,first.outer,second.outer])] : [];
  });
  const screens=moons.map(m=>satelliteOrbitScreen416(m,hillFraction));
  const massComplete=moons.every(m=>positive(m.massEarth));
  const radiusComplete=moons.every(m=>positive(m.radiusEarth));
  const largest=radiusComplete?moons.slice().sort((a,b)=>b.radiusEarth-a.radiusEarth)[0]??null:null;
  const mostMassive=massComplete?moons.slice().sort((a,b)=>b.massEarth-a.massEarth)[0]??null:null;
  return Object.freeze({pairs:Object.freeze(pairs),chains:Object.freeze(chains),completeOrbits,completePeriods,screens:Object.freeze(screens),largest,mostMassive,
    characterizedMassFraction:massComplete&&positive(hostMassEarth)?moons.reduce((s,m)=>s+m.massEarth,0)/hostMassEarth:null,
    earthMoonSizeCount:radiusComplete?moons.filter(m=>m.radiusEarth*6371>=EARTH_MOON_RADIUS_KM_416).length:null,
    largeGiantCount:moons.every(m=>typeof m.isLargeGiantMoon==='boolean')?moons.filter(m=>m.isLargeGiantMoon).length:null});
}
export function satelliteSizeFields416(moon: Pick<SatelliteSample416,'massEarth'|'radiusEarth'>, hostMassEarth?:number):readonly SatelliteDiagnosticField416[] {
  const radiusKm=positive(moon.radiusEarth)?moon.radiusEarth*6371:null;
  return Object.freeze([
    field('Radio físico',radiusKm===null?'No determinado':`${fmt(radiusKm,2)} km`,'No equivale a la escala de representación 3D.'),
    field('Tamaño respecto a la Luna terrestre',radiusKm===null?'No determinado':`${fmt(radiusKm/EARTH_MOON_RADIUS_KM_416)} × su radio`),
    ...(hostMassEarth===undefined?[]:[field('Masa respecto al planeta',positive(hostMassEarth)&&positive(moon.massEarth)?pct(moon.massEarth/hostMassEarth):'No determinada')]),
  ]);
}
export function satellitePopulationFields416(moons: readonly SatelliteSample416[],hostMassEarth:number,minorCount:number,hillFraction=HALF_HILL_416): readonly SatelliteDiagnosticField416[] {
  if (!moons.length) return Object.freeze([]);
  const a=satelliteArchitecture416(moons,hostMassEarth,hillFraction);
  const scope='Solo lunas con caracterización individual; no se atribuyen masas, tamaños ni órbitas a las lunas menores.';
  const pairs=a.pairs, validGaps=pairs.filter(p=>p.radialGap!==null), candidates=pairs.filter(p=>p.candidate!==null);
  const minHill=pairs.reduce<number|null>((min,p)=>p.mutualHillSeparation===null?min:min===null?p.mutualHillSeparation:Math.min(min,p.mutualHillSeparation),null);
  const violations=a.screens.filter(s=>s!==null&&(!s.rocheClear||!s.hillClear)).length;
  const unresolved=a.screens.filter(s=>s===null).length;
  return Object.freeze([
    field('Mayor radio caracterizado',a.largest?`${a.largest.designation} · ${fmt(a.largest.radiusEarth*6371,1)} km`:'No determinado',scope),
    field('Mayor masa caracterizada',a.mostMassive?`${a.mostMassive.designation} · ${compactMass(a.mostMassive.massEarth)} M⊕`:'No determinado',scope),
    field('Masa lunar respecto al planeta',a.characterizedMassFraction===null?'No determinada':pct(a.characterizedMassFraction),scope+(minorCount>0?' No incluye las lunas menores.':'')),
    field('Lunas de tamaño lunar terrestre o superior',a.earthMoonSizeCount===null?'No determinado':String(a.earthMoonSizeCount),`Radio de referencia ${fmt(EARTH_MOON_RADIUS_KM_416,1)} km. ${scope}`),
    ...(!moons.some(m=>m.giantHostSpecialization===true)||a.largeGiantCount===null?[]:[field('Lunas grandes según su anfitrión',String(a.largeGiantCount),'Clasificación existente del modelo de gigantes; no equivale al tamaño de la Luna terrestre.')]),
    ...(moons.some(m=>m.giantHostSpecialization===true)?[field('Familias orbitales regulares',`${moons.filter(m=>m.giantMoonOrbitalFamily==='INNER_REGULAR').length} interiores · ${moons.filter(m=>m.giantMoonOrbitalFamily==='MAJOR_REGULAR').length} principales · ${moons.filter(m=>m.giantMoonOrbitalFamily==='OUTER_REGULAR').length} exteriores`,scope)]:[]),
    field('Cribado radial de satélites',`${violations} alertas · ${unresolved} no evaluables`,`Roche y ${fmt(hillFraction*100)} % de Hill; no certifica estabilidad multicuerpo. ${scope}`),
    field('Solapamientos radiales vecinos',moons.length<2?'No aplicable':a.completeOrbits&&validGaps.length===pairs.length?String(validGaps.filter(p=>p.radialGap!<=0).length):'No determinado','Intervalos periapsis–apoapsis de vecinas ordenadas por semieje. Solapamiento no demuestra colisión; las fases e inclinaciones no se integran.'),
    ...(pairs.length?[field('Separación mínima de Hill mutua',a.completeOrbits&&minHill!==null&&pairs.every(p=>p.mutualHillSeparation!==null)?`${fmt(minHill)} radios de Hill mutuos`:'No determinada','Indicador aproximado entre semiejes vecinos; no es una prueba de estabilidad.')]:[]),
    field('Posibles conmensurabilidades orbitales',moons.length<2?'No aplicable':!a.completePeriods?'Evaluación parcial':candidates.length?String(candidates.length):'Ninguna detectada',`${candidates.map(p=>`${p.inner} / ${p.outer}: ${p.candidate!.p}:${p.candidate!.q} (desviación ${pct(p.candidate!.relativeError)})`).join('; ')}${candidates.length?'. ':''}Periodos vecinos, tolerancia relativa del 1 %. No demuestra resonancia gravitatoria.`),
    ...(a.chains.length?[field('Posibles cadenas orbitales 4:2:1',String(a.chains.length),`${a.chains.map(c=>c.join(' / ')).join('; ')}. Solo relaciones de periodos; no se evalúan ángulos resonantes.`)]:[]),
  ]);
}

/** Exact optical annulus from the already-resolved SystemScene, not a physical ring system. */
export function ringDiagnosticFields416(ring: SystemScenePlanetRingPresentationV1|null|undefined, radiusEarth:number, tilt:number|null):readonly SatelliteDiagnosticField416[] {
  if (ring===undefined) return Object.freeze([]); // scene not supplied, no inference
  if (ring===null) return Object.freeze([field('Anillos naturales','Sin reconstrucción visual','La presencia física de anillos no está determinada por el modelo.')]);
  const bands=buildSystemSceneRingBandSpecsV1(ring), first=bands[0]!, last=bands[bands.length-1]!;
  const radius=positive(radiusEarth)?radiusEarth*6371:null;
  const edge=(r:number)=>`${fmt(r)} radios planetarios${radius===null?'':` · ${fmt(r*radius,0)} km equivalentes`}`;
  return Object.freeze([
    field('Anillos naturales','Reconstrucción visual','No se confirma presencia física; masa, espesor, densidad y lunas pastoras no determinados.'),
    field('Borde interior visual',edge(first.innerRadiusPlanetRadii),'Escala equivalente respecto al radio físico; no distancia medida ni tamaño de escena.'),
    field('Borde exterior visual',edge(last.outerRadiusPlanetRadii),'Borde efectivo de las bandas renderizadas, no límite físico.'),
    field('Bandas / divisiones visuales',`${bands.length} / ${ring.gapCount}`,'Divisiones principales del perfil visual, no resonancias confirmadas.'),
    field('Índice óptico visual',pct(ring.opticalDepth01),'Parámetro del material, no profundidad óptica física medida.'),
    field('Mezcla visual hielo / polvo',`${pct(ring.iceFraction01)} / ${pct(ring.dustFraction01)}`,'Parámetros cromáticos y ópticos, no fracciones de masa.'),
    field('Orientación de los anillos','Plano ecuatorial',tilt!==null&&Number.isFinite(tilt)?`Inclinación axial del anfitrión: ${fmt(tilt)}°. No se modela inclinación independiente de los anillos.`:'Inclinación axial no determinada.'),
  ]);
}
