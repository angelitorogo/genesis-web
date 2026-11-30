import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {
  COLSURF_N1R5_SKY_CYCLE_SECONDS,
  COLSURF_N1R3_MAX_DAYS_PER_REAL_SECOND,
  colsurfN1R3CreateSkyCadence,
  colsurfN1R3SkySpinRadians,
  colsurfN1R3FallbackOrbitalRate,
  colsurfN1R5SimulationDayAtElapsed,
} from './colsurf-n1r3-sky-cadence';
import {colsurfN1EvaluateDaylight} from './colsurf-n1-local-night';

const TAU=Math.PI*2;
const sunlight=[{x:1,y:0,z:0,weight01:1,physicallyResolved:true}];
const atSeconds=(periodHours:number,seconds:number)=>{
  const cadence=colsurfN1R3CreateSkyCadence({rotationPeriodHours:periodHours},200,0)!;
  return colsurfN1R3SkySpinRadians(cadence,
    colsurfN1R5SimulationDayAtElapsed(cadence,seconds));
};
const daylight=(angle:number)=>colsurfN1EvaluateDaylight(
  new THREE.Vector3(Math.cos(angle),0,Math.sin(angle)),sunlight,0,100000);

describe('GENESIS COLSURF.N1R4/N1R5 · recuperación visible día/noche',()=>{
  it('un giro físico terrestre completo ocupa 30 segundos reales',()=>{
    expect(COLSURF_N1R5_SKY_CYCLE_SECONDS).toBe(30);
    expect(atSeconds(24,2.5)).toBeCloseTo(TAU/12,8);
    expect(atSeconds(24,7.5)).toBeCloseTo(TAU/4,8);
  });
  it('recupera la secuencia día → crepúsculo → estrellas nocturnas → día',()=>{
    const day=daylight(atSeconds(24,0));
    const dusk=daylight(atSeconds(24,7.5));
    const night=daylight(atSeconds(24,15));
    const returnDay=daylight(atSeconds(24,30));
    expect(day.state).toBe('DAY');
    expect(day.starVisibility01).toBe(0);
    expect(dusk.night01).toBeGreaterThan(day.night01);
    expect(night.state).toBe('NIGHT');
    expect(night.starVisibility01).toBeGreaterThan(.2);
    expect(returnDay.state).toBe('DAY');
  });
  it('rotadores lentos tienen idéntica duración visual de 30 segundos',()=>{
    const cadence=colsurfN1R3CreateSkyCadence({rotationPeriodHours:318.913},100,.7)!;
    const after=colsurfN1R3SkySpinRadians(cadence,
      colsurfN1R5SimulationDayAtElapsed(cadence,15));
    expect(after).toBeCloseTo((.7+Math.PI)%(TAU),8);
    expect(cadence.daysPerRealSecond).toBeGreaterThan(COLSURF_N1R3_MAX_DAYS_PER_REAL_SECOND);
  });
  it('la ausencia de período no produce días inventados ni tasa orbital cero',()=>{
    expect(colsurfN1R3CreateSkyCadence({rotationPeriodHours:null},100,0)).toBeNull();
    expect(colsurfN1R3FallbackOrbitalRate(0)).toBeGreaterThan(0);
    expect(colsurfN1R3FallbackOrbitalRate(1)).toBe(COLSURF_N1R3_MAX_DAYS_PER_REAL_SECOND);
    expect(colsurfN1R3FallbackOrbitalRate(.01)).toBe(.01);
  });
  it('el reloj no depende del tamaño de los fotogramas',()=>{
    const cadence=colsurfN1R3CreateSkyCadence({rotationPeriodHours:24},200,.5)!;
    const one=colsurfN1R3SkySpinRadians(cadence,
      colsurfN1R5SimulationDayAtElapsed(cadence,30));
    let elapsed=0;
    for(let i=0;i<15;i++)elapsed+=2;
    expect(colsurfN1R3SkySpinRadians(cadence,
      colsurfN1R5SimulationDayAtElapsed(cadence,elapsed))).toBeCloseTo(one,8);
  });
});
