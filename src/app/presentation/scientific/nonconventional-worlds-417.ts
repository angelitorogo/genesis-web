import type { CompactHostRadiationScenario, CompactHostPlanetEnvironment } from '../../domain/planetary/compact-host-planetary-environment';
import type { CapturedExtrasolarObjectCompositionRegime } from '../../domain/planetary/captured-extrasolar-object-composition-regime';
import type { CapturedExtrasolarObjectCaptureRegime } from '../../domain/planetary/captured-extrasolar-object-capture-regime';
import type { RelevantInterstellarObject } from '../../domain/planetary/relevant-interstellar-object';
import type { CompactHostActivityRegime } from '../../domain/stellar/compact-planetary-host';
import { MinorBodyKind, type MinorBodyKindValue } from '../../domain/planetary/minor-body-kind';

const format = (n: number) => n.toLocaleString('es-ES', { maximumSignificantDigits: 6 });
export const modeledValue417 = (n: number | null, unit: string): string => n === null ? 'No determinado' : `${format(n)} ${unit}`;
export const capturedComposition417 = (value: CapturedExtrasolarObjectCompositionRegime): string => ({
  ROCK_DOMINATED: 'Dominado por roca', MIXED: 'Mixto', VOLATILE_RICH: 'Rico en volátiles',
})[value];
export const captureMechanism417 = (value: CapturedExtrasolarObjectCaptureRegime): string => ({
  PLANETARY_SCATTERING: 'Dispersión planetaria', BINARY_EXCHANGE: 'Intercambio binario', COMBINED_MULTIBODY: 'Interacción multicuerpo',
})[value];
export const compactActivity417 = (value: CompactHostActivityRegime): string => ({
  QUIESCENT: 'Quiescente', PULSED: 'Pulsado', MAGNETICALLY_ACTIVE: 'Magnéticamente activo', ACCRETING: 'En acreción', UNRESOLVED: 'No resuelto',
})[value];
export function compactMinorLabel417(kind: MinorBodyKindValue): string {
  switch (kind) {
    case MinorBodyKind.ASTEROID: return 'Asteroide';
    case MinorBodyKind.COMET: return 'Cometa';
    case MinorBodyKind.TRANS_NEPTUNIAN_OBJECT: return 'Objeto distante (análogo TNO)';
    case MinorBodyKind.CAPTURED_EXTRASOLAR_OBJECT: return 'Candidato capturado';
    default: return 'Objeto interestelar';
  }
}
export function capturedDesignation417(system: string, host: string, local: string): string {
  return `${system} ${host} ${local}`;
}
export function compactMinorDesignation417(system: string, kind: MinorBodyKindValue, ordinal: number): string {
  return `${system} · ${compactMinorLabel417(kind)} ${ordinal}`;
}
/** The legacy compact catalogue assigned ROCK_DOMINATED to all capture candidates.
 * Their ice fraction is modeled, but the normal extrasolar composition regime and capture mechanism are not. */
export const COMPACT_CAPTURE_CANDIDATE_417 = 'COMPACT_CAPTURE_CANDIDATE';
export function radiationBasis417(r: CompactHostRadiationScenario): string {
  const thermal = r.thermalBasis === 'HOST_STATE' ? 'estado del anfitrión' : r.thermalBasis === 'FIDUCIAL_NEUTRON_SURFACE'
    ? `superficie de referencia (${modeledValue417(r.fiducialTemperatureK, 'K')})` : 'no determinada';
  const energetic = r.energeticBasis === 'HOST_STATE' ? 'estado del anfitrión' : r.energeticBasis === 'DIPOLE_REFERENCE_ASSUMPTION'
    ? 'estimación dipolar con fracción radiativa supuesta' : 'no determinada';
  return `Emisión térmica: ${thermal}. Emisión energética: ${energetic}. Acreción bolométrica: ${modeledValue417(r.accretionBolometricLuminositySolar, 'L☉')}. ${r.magneticActivityEmissionUnresolved ? 'Actividad magnética no cuantificada. ' : ''}Presupuesto incompleto; no equivale a luminosidad visible.`;
}
export function compactFluxNote417(env: CompactHostPlanetEnvironment): string {
  return `Flujos medios de referencia: térmico ${modeledValue417(env.modeledThermalFluxWm2, 'W/m²')}; energético ${modeledValue417(env.modeledEnergeticFluxWm2, 'W/m²')}; acreción bolométrica ${modeledValue417(env.modeledAccretionBolometricFluxWm2, 'W/m²')}. Suma de canales incluidos: ${modeledValue417(env.modeledIncludedFluxWm2, 'W/m²')}. No es el flujo total real ni luminosidad visible. Acoplamientos supuestos: 30 %, 5 % y 15 %, respectivamente. La luz de inspección 3D no interviene en el clima.`;
}
export function compactParticles417(env: CompactHostPlanetEnvironment): string {
  switch (env.particleEnvironment) {
    case 'PULSAR_WIND_UNQUANTIFIED': return 'Viento del púlsar no cuantificado';
    case 'MAGNETAR_PARTICLES_UNQUANTIFIED': return 'Partículas del magnetar no cuantificadas';
    default: return 'Entorno de partículas no determinado';
  }
}
/** No epoch is available for the open trajectory. Never assign a current position or period. */
export function interstellarFact417(system: string, host: string, object: RelevantInterstellarObject): Readonly<{ label: string; value: string }> {
  const t = object.trajectory;
  return Object.freeze({label: `${capturedDesignation417(system, host, object.localDesignation)} · visitante interestelar`,
    value: `Diámetro ${modeledValue417(object.diameterKilometers, 'km')}; trayectoria hiperbólica no ligada; e = ${format(t.eccentricity)}; periastro ${modeledValue417(t.periapsisAu, 'UA')}; velocidad de exceso hiperbólico ${modeledValue417(t.hyperbolicExcessVelocityKmPerSecond, 'km/s')}. Sin periodo ni posición CT-0 resuelta; no se representa en órbita.`});
}

/** Read migration for old derived archive rows. No persisted identity changes. */
export function legacyCompactCaptureProjection417(row: Readonly<{ kind: string; designation: string; systemDesignation: string; incomingVelocityKmPerSecond: number | null; secondarySubtype: string | null }>): Readonly<{designation: string; subtype: string}> | undefined {
  const prefix = `${row.systemDesignation} CAPTURED `;
  if (row.kind !== 'CAPTURED' || row.incomingVelocityKmPerSecond !== null || row.secondarySubtype !== null || !row.designation.startsWith(prefix)) return undefined;
  const suffix = row.designation.slice(prefix.length);
  if (!/^[1-9]\d*$/.test(suffix) || !Number.isSafeInteger(Number(suffix))) return undefined;
  return Object.freeze({designation: compactMinorDesignation417(row.systemDesignation, MinorBodyKind.CAPTURED_EXTRASOLAR_OBJECT, Number(suffix)), subtype: COMPACT_CAPTURE_CANDIDATE_417});
}
