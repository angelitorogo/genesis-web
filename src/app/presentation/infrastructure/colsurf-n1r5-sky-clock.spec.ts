import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {
  colsurfN1R3CreateSkyCadence,
  colsurfN1R3SkySpinRadians,
  colsurfN1R5SimulationDayAtElapsed,
} from './colsurf-n1r3-sky-cadence';
import {colsurfN1EvaluateDaylight} from './colsurf-n1-local-night';

const TAU=Math.PI*2;
const sun=[{x:1,y:0,z:0,weight01:1,physicallyResolved:true}];
const make=(hours:number,epoch=180)=>colsurfN1R3CreateSkyCadence(
  {rotationPeriodHours:hours},epoch,.1)!;
const angleAt=(cadence:ReturnType<typeof make>,seconds:number)=>
  colsurfN1R3SkySpinRadians(cadence,colsurfN1R5SimulationDayAtElapsed(cadence,seconds));
const wrappedDiff=(a:number,b:number)=>((b-a)%TAU+TAU)%TAU;

describe('GENESIS COLSURF.N1R5 · reloj colonial de 30 segundos',()=>{
  it.each([4,24,318.913,2400])('día físico de %s h: en 30 s completa 360º de presentación',hours=>{
    const cadence=make(hours);
    expect(wrappedDiff(angleAt(cadence,0),angleAt(cadence,7.5))).toBeCloseTo(TAU/4,8);
    expect(wrappedDiff(angleAt(cadence,0),angleAt(cadence,15))).toBeCloseTo(Math.PI,8);
    expect(angleAt(cadence,30)).toBeCloseTo(angleAt(cadence,0),7);
    expect(colsurfN1R5SimulationDayAtElapsed(cadence,30)-cadence.epochSimulationDay)
      .toBeCloseTo(hours/24,7);
  });
  it('el paso temporal del sol y la luna es idéntico en el mismo reloj físico',()=>{
    const cadence=make(318.913);
    const midpoint=colsurfN1R5SimulationDayAtElapsed(cadence,15);
    const elapsedDays=midpoint-cadence.epochSimulationDay;
    expect(elapsedDays).toBeCloseTo(318.913/48,9);
    expect(wrappedDiff(angleAt(cadence,0),angleAt(cadence,15)))
      .toBeCloseTo(Math.PI,8);
  });
  it('tiene velocidad observable aunque WebGL vaya a 2 fotogramas por segundo',()=>{
    const cadence=make(24);
    let elapsed=0;
    for(let i=0;i<60;i++)elapsed+=.5; // sesenta fotogramas, 30 s reales
    expect(angleAt(cadence,elapsed)).toBeCloseTo(angleAt(cadence,0),8);
    expect(wrappedDiff(angleAt(cadence,0),angleAt(cadence,10)))
      .toBeCloseTo(TAU/3,8);
  });
  it('al oscurecer la normal, desaparece el día y se vuelven visibles las estrellas',()=>{
    const cadence=make(24);
    const at=(seconds:number)=>{
      const angle=angleAt(cadence,seconds)-.1;
      return colsurfN1EvaluateDaylight(new THREE.Vector3(Math.cos(angle),0,Math.sin(angle)),sun,0,101325);
    };
    expect(at(0).state).toBe('DAY');
    expect(at(15).state).toBe('NIGHT');
    expect(at(15).starVisibility01).toBeGreaterThan(0);
    expect(at(30).state).toBe('DAY');
  });
  it('rechaza tiempos imposibles y no inventa giro sin período disponible',()=>{
    const c=make(24);
    expect(()=>colsurfN1R5SimulationDayAtElapsed(c,Number.NaN)).toThrow(RangeError);
    expect(colsurfN1R5SimulationDayAtElapsed(c,-1)).toBeCloseTo(c.epochSimulationDay-c.daysPerRealSecond,12);
    expect(colsurfN1R3CreateSkyCadence({rotationPeriodHours:null},10,0)).toBeNull();
  });
});
