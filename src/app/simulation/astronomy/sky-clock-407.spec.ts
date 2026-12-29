import {describe,expect,it} from 'vitest';
import {SkyClock407,SKY_CLOCK_DEFAULT407,SKY_SPEEDS407,visualSkyClock407} from './sky-clock-407';
import {nextApsis407,nextSkyEvent407} from './sky-events-407';
import type {SystemOrbitalMotionDefinition} from '../orbital/system-orbital-motion-engine';

describe('GENESIS 40.7 — reloj astronómico visual',()=>{
  it('starts and resets at exploration pace, without overriding an explicit choice',()=>{
    const clock=new SkyClock407(0,.1);
    expect(clock.state).toEqual({mode:'INSPECTION',factor:1,direction:1,paused:false});
    expect(clock.read(0)).toBe(0);expect(clock.read(1000)).toBeCloseTo(.1,12);
    clock.configure({mode:'PHYSICAL',factor:5,direction:-1,paused:true},1000);
    expect(clock.read(2000)).toBeCloseTo(.1,12);
    clock.reset(2000);expect(clock.state).toEqual(SKY_CLOCK_DEFAULT407);
    expect(clock.state.mode).toBe('INSPECTION');expect(clock.read(2000)).toBe(0);
  });
  it('uses physical seconds and never advances twice for the same timestamp',()=>{
    const clock=new SkyClock407(0,.1);expect(clock.state).toEqual(SKY_CLOCK_DEFAULT407);
    clock.configure({mode:'PHYSICAL'},0);expect(clock.read(0)).toBe(0);expect(clock.read(1000)).toBeCloseTo(1/86400,12);
    expect(clock.read(1000)).toBe(clock.read(999));
    for(const factor of SKY_SPEEDS407){const c=new SkyClock407(0,.1);c.configure({factor,mode:'PHYSICAL'},0);expect(c.read(1000)).toBeCloseTo(factor/86400,12);}
  });
  it('retains the instant through pause, reverse, mode change and jumps',()=>{
    const clock=new SkyClock407(10,.2);clock.read(0);clock.configure({mode:'INSPECTION',factor:12},0);
    expect(clock.read(1000)).toBeCloseTo(12.4,10);
    clock.configure({paused:true},1000);expect(clock.read(2000)).toBeCloseTo(12.4,10);
    clock.configure({paused:false,direction:-1},2000);expect(clock.read(3000)).toBeCloseTo(10,10);
    clock.jump(-3,3000);expect(clock.state.paused).toBe(true);expect(clock.state.mode).toBe('PHYSICAL');expect(clock.read(4000)).toBe(-3);
    clock.reset(4000);expect(clock.state).toEqual(SKY_CLOCK_DEFAULT407);expect(clock.read(4000)).toBe(10);
  });
  it('shares a system clock without sharing another universe or system',()=>{
    const snapshot={universeSeed:'test-407',proceduralIdentity:'system',generatorVersionCode:3,simulation:{epochSimulationDay:0,playbackDaysPerRealSecond:1}};
    const a=visualSkyClock407(snapshot),b=visualSkyClock407({...snapshot});expect(a).toBe(b);
    a.jump(101,0);expect(b.read(1)).toBe(101);
    expect(visualSkyClock407({...snapshot,proceduralIdentity:'other'})).not.toBe(a);
    expect(visualSkyClock407({...snapshot,universeSeed:'other'})).not.toBe(a);
  });
});
describe('GENESIS 40.7 — búsqueda acotada de acontecimientos',()=>{
  it('finds directional crossings and extrema, never a tangent or a flat signal',()=>{
    const sample=(t:number)=>Math.sin(t*2*Math.PI);
    expect(nextSkyEvent407(sample,.1,2,1/64,'UP').day).toBeCloseTo(1,6);
    expect(nextSkyEvent407(sample,.1,2,1/64,'DOWN').day).toBeCloseTo(.5,6);
    expect(nextSkyEvent407(sample,.1,2,1/64,'MAX').day).toBeCloseTo(.25,6);
    expect(nextSkyEvent407(sample,.1,2,1/64,'MIN').day).toBeCloseTo(.75,6);
    expect(nextSkyEvent407(()=>0,0,1,.1,'MAX').day).toBeNull();
    expect(nextSkyEvent407(t=>-((t-1)**2),0,2,.25,'UP').day).toBeNull();
    expect(nextSkyEvent407(()=>null,0,1,.1,'UP').day).toBeNull();
  });
  it('refines short eclipse contacts and limits the interval examined',()=>{
    expect(nextSkyEvent407(t=>(t-1.032)**2-.000001,0,3,.1,'CONTACT').day).toBeCloseTo(1.031,6);
    const absent=nextSkyEvent407(()=>1,0,100,.1,'CONTACT',20);expect(absent.day).toBeNull();expect(absent.examinedDays).toBe(2);
  });
  it('computes apsides with epoch and eccentricity, including reverse epochs',()=>{
    const motion:SystemOrbitalMotionDefinition={id:'orbit',semiMajorAxisAu:1,eccentricity:.2,periodDays:10,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:90};
    expect(nextApsis407(motion,-1,false)).toBeCloseTo(7.5,10);expect(nextApsis407(motion,-1,true)).toBeCloseTo(2.5,10);
    expect(nextApsis407({...motion,eccentricity:0},0,false)).toBeNull();
  });
});
