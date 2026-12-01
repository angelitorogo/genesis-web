/**
 * GENESIS COLSURF.N1R3 — reloj local legible y físicamente acoplado.
 *
 * La ficha científica mantiene sus cadencias de inspección orbital y de giro.
 * Al entrar en una colonia, el reloj local parte de la fase que ya se estaba
 * mostrando y avanza UN ÚNICO instante físico para planeta y lunas.
 * No altera el período de rotación ni la órbita de los cuerpos del dominio.
 */

const TWO_PI=Math.PI*2;

/** N1R5: un ciclo día/noche de presentación cada 30 s reales, para cualquier
 * período de rotación FÍSICO disponible. No modifica el período del dominio. */
export const COLSURF_N1R5_SKY_CYCLE_SECONDS=30;
/** Alias conservado para los consumidores históricos N1R3/N1R4. */
export const COLSURF_N1R3_MIN_SKY_CYCLE_SECONDS=COLSURF_N1R5_SKY_CYCLE_SECONDS;
/** N1R4: conserva un tiempo físico común para la luna; evita órbitas de segundos sin detener el cielo. */
export const COLSURF_N1R3_MAX_DAYS_PER_REAL_SECOND=1/24;

export interface ColsurfN1R3SkyCadence {
  readonly epochSimulationDay:number;
  readonly epochDisplayedSpinRadians:number;
  readonly rotationPeriodDays:number;
  readonly daysPerRealSecond:number;
}

const wrapRadians=(angle:number):number=>((angle%TWO_PI)+TWO_PI)%TWO_PI;

export function colsurfN1R3CreateSkyCadence(
  spin:Readonly<{rotationPeriodHours:number|null}>,
  epochSimulationDay:number,
  epochDisplayedSpinRadians:number,
):ColsurfN1R3SkyCadence|null{
  if(spin.rotationPeriodHours===null||
    !Number.isFinite(spin.rotationPeriodHours)||spin.rotationPeriodHours<=0||
    !Number.isFinite(epochSimulationDay)||!Number.isFinite(epochDisplayedSpinRadians))return null;
  const rotationPeriodDays=spin.rotationPeriodHours/24;
  // Las órbitas y la rotación comparten la misma escala temporal: no aplicar
  // un límite en días/s que impida completar el ciclo de 30 s en rotadores lentos.
  const daysPerRealSecond=rotationPeriodDays/COLSURF_N1R5_SKY_CYCLE_SECONDS;
  if(!Number.isFinite(daysPerRealSecond)||daysPerRealSecond<=0)return null;
  return Object.freeze({
    epochSimulationDay,
    epochDisplayedSpinRadians:wrapRadians(epochDisplayedSpinRadians),
    rotationPeriodDays,
    daysPerRealSecond,
  });
}

/**
 * HF15: desplazamiento firmado respecto a la entrada (también antes de ella).
 * N1R5: proyección absoluta del tiempo de presentación. Evita integrar una tasa
 * por cada fotograma (y evita perder tiempo por el clamp de 100 ms del visor).
 * Es un reloj visual acelerado: el avance de DÍAS físicos se aplica idéntico a
 * la rotación y a los movimientos lunares, sin modificar sus períodos de dominio.
 */
export function colsurfN1R5SimulationDayAtElapsed(
  cadence:ColsurfN1R3SkyCadence,
  elapsedRealSeconds:number,
):number{
  if(!Number.isFinite(elapsedRealSeconds)){
    throw new RangeError('Desplazamiento temporal colonial inválido.');
  }
  return cadence.epochSimulationDay+
    elapsedRealSeconds*cadence.daysPerRealSecond;
}

/**
 * Fase física desde la entrada en la inspección: mismo día físico para las lunas.
 * Conservar la fase inicial evita saltos al entrar en COLONY/PANORAMA.
 */
export function colsurfN1R3SkySpinRadians(
  cadence:ColsurfN1R3SkyCadence,
  simulationDay:number,
):number{
  if(!Number.isFinite(simulationDay))throw new RangeError('simulationDay inválido.');
  return wrapRadians(cadence.epochDisplayedSpinRadians+
    TWO_PI*(simulationDay-cadence.epochSimulationDay)/cadence.rotationPeriodDays);
}

/**
 * N1R4: si un planeta carece de periodo de giro, no inmovilizar las lunas.
 * Sólo recupera el reloj orbital que ya existía en N1R2 y limita su ritmo.
 * No inventa rotación ni altera los datos físicos del planeta.
 */
export function colsurfN1R3FallbackOrbitalRate(existingRate:number):number{
  if(!Number.isFinite(existingRate)||existingRate<0){
    throw new RangeError('Cadencia orbital previa inválida.');
  }
  return Math.min(existingRate>0?existingRate:1,
    COLSURF_N1R3_MAX_DAYS_PER_REAL_SECOND);
}
