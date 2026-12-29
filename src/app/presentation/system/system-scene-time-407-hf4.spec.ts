import { describe, expect, it } from 'vitest';
import { SkyClock407, SKY_SPEEDS407 } from '../../simulation/astronomy/sky-clock-407';
import { SystemSceneDecorativeClock407, SystemSceneInspectionScope407, systemSceneInspectionRate407 } from './system-scene-time-407';

const sample = (periodDays:number,eccentricity:number,kind:'stellar'|'planetary'|'moon'|'minor-body') => ({
  simulation:{playbackDaysPerRealSecond:100},
  motions:[{id:'motion',periodDays,eccentricity}],
  orbits:[{kind,motionId:'motion'}],
});

describe('GENESIS 40.7-HF4 — cadence of the scientific scene',()=>{
  it('limits even eccentric orbits without independent phase multipliers',()=>{
    for(const [kind,seconds] of [['planetary',200],['stellar',120],['moon',30]] as const){
      for(const period of [.02,1,100,10000])for(const e of [0,.3,.8,.99]){
        const rate=systemSceneInspectionRate407(sample(period,e,kind));
        const peak=Math.sqrt(1+e)/Math.pow(1-e,1.5);
        expect(rate*peak/period).toBeLessThanOrEqual(1/seconds+1e-12);
        expect(rate).toBeGreaterThan(0);
      }
    }
    expect(systemSceneInspectionRate407(sample(.001,.99,'minor-body'))).toBe(100);
  });
  it('restores a fiche cadence without resetting the shared day',()=>{
    const clock=new SkyClock407(20,3),scope=new SystemSceneInspectionScope407();
    clock.configure({mode:'INSPECTION'},0);
    scope.bind(clock,.2,1000);expect(clock.read(1000)).toBe(23);
    expect(clock.read(2000)).toBeCloseTo(23.2,10);
    scope.release(2000);expect(clock.inspectionRate).toBe(3);
    expect(clock.read(3000)).toBeCloseTo(26.2,10);
    scope.bind(clock,.1,3000);clock.setInspectionRate(.4,3000);
    scope.release(3000);expect(clock.inspectionRate).toBe(.4);
  });
  it('keeps visual traffic moving in physical and inspection modes, without advancing the shared day',()=>{
    const clock=new SkyClock407(4,.2),traffic=new SystemSceneDecorativeClock407(4,10);
    clock.configure({mode:'PHYSICAL'},0);traffic.read(0);
    expect(clock.read(1000)).toBeCloseTo(4+1/86400,10);
    expect(traffic.read(1000)).toBe(14);
    clock.configure({mode:'INSPECTION'},1000);traffic.setRate(1,1000);
    expect(traffic.read(1000)).toBe(14);expect(traffic.read(2000)).toBe(24);
    expect(clock.read(2000)).toBeCloseTo(4+1/86400+.2,10);
    traffic.setRate(0,2000);expect(traffic.read(3000)).toBe(24);
    traffic.setRate(-1,3000);expect(traffic.read(4000)).toBe(14);
    traffic.reset(4000);expect(traffic.read(4000)).toBe(4);
    expect(traffic.read(10000)).toBe(4);
  });
  it('preserves every signed control speed while capping decorative acceleration',()=>{
    for(const speed of SKY_SPEEDS407)for(const direction of [-1,1]){
      const traffic=new SystemSceneDecorativeClock407(0,1);
      traffic.setRate(speed*direction,0);
      expect(traffic.read(1000)).toBeCloseTo(Math.min(speed,10)*direction,10);
      const day=traffic.read(1000);expect(traffic.read(900)).toBe(day);
      traffic.setRate(0,1000);expect(traffic.read(2000)).toBe(day);
    }
  });
});
