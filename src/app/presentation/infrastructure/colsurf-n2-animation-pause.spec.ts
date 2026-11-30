import {describe,expect,it} from 'vitest';
import {colsurfN2AdvanceVisibleSeconds} from './colsurf-n2-animation-pause';
import {colsurfN1R3CreateSkyCadence,colsurfN1R5SimulationDayAtElapsed,
  colsurfN1R3SkySpinRadians} from './colsurf-n1r3-sky-cadence';

describe('GENESIS COLSURF.N2.P1 · pausar y reanudar reloj colonial',()=>{
  it('detiene el tiempo transcurrido, aunque lleguen fotogramas',()=>{
    let seconds=colsurfN2AdvanceVisibleSeconds(7,3,false);
    expect(seconds).toBe(10);
    seconds=colsurfN2AdvanceVisibleSeconds(seconds,5,true);
    seconds=colsurfN2AdvanceVisibleSeconds(seconds,18,true);
    expect(seconds).toBe(10);
    seconds=colsurfN2AdvanceVisibleSeconds(seconds,2,false);
    expect(seconds).toBe(12);
  });
  it('conserva exactamente la fase de giro y la simulación orbital',()=>{
    const cadence=colsurfN1R3CreateSkyCadence({rotationPeriodHours:24},42,.75)!;
    let seconds=colsurfN2AdvanceVisibleSeconds(0,7.5,false);
    const frozenDay=colsurfN1R5SimulationDayAtElapsed(cadence,seconds);
    const frozenAngle=colsurfN1R3SkySpinRadians(cadence,frozenDay);
    seconds=colsurfN2AdvanceVisibleSeconds(seconds,60,true);
    expect(colsurfN1R5SimulationDayAtElapsed(cadence,seconds)).toBe(frozenDay);
    expect(colsurfN1R3SkySpinRadians(cadence,
      colsurfN1R5SimulationDayAtElapsed(cadence,seconds))).toBe(frozenAngle);
    seconds=colsurfN2AdvanceVisibleSeconds(seconds,22.5,false);
    expect(colsurfN1R5SimulationDayAtElapsed(cadence,seconds)-cadence.epochSimulationDay)
      .toBeCloseTo(1,10);
    expect(colsurfN1R3SkySpinRadians(cadence,
      colsurfN1R5SimulationDayAtElapsed(cadence,seconds))).toBeCloseTo(.75,10);
  });
  it('rechaza duraciones no finitas y negativas',()=>{
    expect(()=>colsurfN2AdvanceVisibleSeconds(0,Number.NaN,false)).toThrow(RangeError);
    expect(()=>colsurfN2AdvanceVisibleSeconds(-1,1,true)).toThrow(RangeError);
  });
});