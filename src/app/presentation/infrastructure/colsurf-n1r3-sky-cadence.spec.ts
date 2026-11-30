import {describe,expect,it} from 'vitest';
import {
  colsurfN1R3CreateSkyCadence,colsurfN1R3SkySpinRadians,
  colsurfN1R5SimulationDayAtElapsed,COLSURF_N1R5_SKY_CYCLE_SECONDS,
  COLSURF_N1R3_MAX_DAYS_PER_REAL_SECOND,
} from './colsurf-n1r3-sky-cadence';

const TAU=Math.PI*2;
const angleDiff=(from:number,to:number)=>((to-from)%TAU+TAU)%TAU;

describe('GENESIS COLSURF.N1R3/N1R5 · reloj común de cielo y órbita',()=>{
  it('mantiene un ciclo observable de 30 s sin afectar la ficha orbital',()=>{
    const cadence=colsurfN1R3CreateSkyCadence({rotationPeriodHours:24},100,1.17)!;
    expect(COLSURF_N1R5_SKY_CYCLE_SECONDS).toBe(30);
    expect(cadence.rotationPeriodDays).toBe(1);
    expect(cadence.daysPerRealSecond).toBeCloseTo(1/30,12);
    const afterOneSecond=colsurfN1R3SkySpinRadians(cadence,
      colsurfN1R5SimulationDayAtElapsed(cadence,1));
    expect(angleDiff(1.17,afterOneSecond)).toBeCloseTo(TAU/30,9);
    expect(colsurfN1R3SkySpinRadians(cadence,100)).toBeCloseTo(1.17,12);
  });
  it('unifica tiempo físico para rotación y lunas sin aceleración separada',()=>{
    const cadence=colsurfN1R3CreateSkyCadence({rotationPeriodHours:12},73.25,2.1)!;
    const deltaSimulationDays=colsurfN1R5SimulationDayAtElapsed(cadence,7.5)-73.25;
    const angle=colsurfN1R3SkySpinRadians(cadence,73.25+deltaSimulationDays);
    expect(angleDiff(2.1,angle)).toBeCloseTo(TAU/4,8);
    expect(deltaSimulationDays).toBeCloseTo(.125,8);
  });
  it('un rotador lento también completa 360 grados a los 30 s',()=>{
    const cadence=colsurfN1R3CreateSkyCadence({rotationPeriodHours:240},0,.7)!;
    expect(cadence.daysPerRealSecond).toBeCloseTo(10/30,10);
    const angle=colsurfN1R3SkySpinRadians(cadence,colsurfN1R5SimulationDayAtElapsed(cadence,15));
    expect(angleDiff(.7,angle)).toBeCloseTo(Math.PI,8);
    // No introducir un cap orbital que congela el día de los rotadores lentos.
    expect(cadence.daysPerRealSecond).toBeGreaterThan(COLSURF_N1R3_MAX_DAYS_PER_REAL_SECOND);
  });
  it('no inventa un día físico sin período válido',()=>{
    expect(colsurfN1R3CreateSkyCadence({rotationPeriodHours:null},0,0)).toBeNull();
    expect(colsurfN1R3CreateSkyCadence({rotationPeriodHours:0},0,0)).toBeNull();
    expect(colsurfN1R3CreateSkyCadence({rotationPeriodHours:24},Number.NaN,0)).toBeNull();
    expect(colsurfN1R3CreateSkyCadence({rotationPeriodHours:24},0,Number.POSITIVE_INFINITY)).toBeNull();
  });
  it('produce el mismo resultado tras un solo paso o muchos fotogramas',()=>{
    const cadence=colsurfN1R3CreateSkyCadence({rotationPeriodHours:17},20,5.9)!;
    const direct=colsurfN1R3SkySpinRadians(cadence,
      colsurfN1R5SimulationDayAtElapsed(cadence,22));
    let elapsed=0;
    for(let i=0;i<44;i++)elapsed+=.5;
    const fragmented=colsurfN1R3SkySpinRadians(cadence,
      colsurfN1R5SimulationDayAtElapsed(cadence,elapsed));
    expect(fragmented).toBeCloseTo(direct,9);
  });
});
