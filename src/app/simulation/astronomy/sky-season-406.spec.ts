import {describe,expect,it} from 'vitest';
import {skyOrbit406,skySeasonAxis406,skyDeclination406,skyLatitude406,skySeasonPhase406,skySeason406,type SkySeasonInput406} from './sky-season-406';
import {SystemOrbitalMotionEngine,type SystemOrbitalMotionDefinition} from '../orbital/system-orbital-motion-engine';
import {skyDot402,skyScale402,skyUnit402} from './sky-geometry-402';
const motion:SystemOrbitalMotionDefinition={id:'orbit',semiMajorAxisAu:1,eccentricity:.2,periodDays:365.25,rotationDegrees:21,inclinationDegrees:13,epochMeanAnomalyDegrees:17};
const spin={rotationPeriodHours:24,axialTiltDegrees:23.44,isRetrograde:false,isSynchronized:false};
const input=(day=0):SkySeasonInput406=>{
  const p=SystemOrbitalMotionEngine.positionAtSimulationDay(motion,day),d=Math.hypot(p.xAu,p.yAu,p.zAu);
  return {kind:'planet',spin,day,orbit:motion,latitude:45,longitude:0,referenceId:'star',simple:true,expectedIds:['star'],
    sources:[{id:'star',luminositySolar:1,distanceAu:d,hostDistanceAu:d,hostOrbitalDirection:skyUnit402({x:-p.xAu,y:-p.yAu,z:-p.zAu}),bodyDirection:{x:-1,y:0,z:0}}]};
};
describe('GENESIS 40.6 · forzamiento estacional',()=>{
  it('distinguishes mean orbital progress from true anomaly and uses the real Kepler projector',()=>{
    const t=-motion.epochMeanAnomalyDegrees/360*motion.periodDays+motion.periodDays/4;
    const o=skyOrbit406(motion,t)!;expect(o.progress01).toBeCloseTo(.25,10);expect(o.trueAnomalyDegrees).toBeGreaterThan(90);
    expect(o.fluxRatio).toBeCloseTo(2.25,10);
    expect(skyOrbit406(motion,t+motion.periodDays)!.trueAnomalyDegrees).toBeCloseTo(o.trueAnomalyDegrees,9);
    expect(skyOrbit406({...motion,periodDays:0},t)).toBeNull();
  });
  it('reconstructs the axis from the actual orbital plane and respects 0–180 degrees',()=>{
    for(const tilt of [0,23.44,90,120,180]){
      const a=skySeasonAxis406(skyOrbit406(motion,0),tilt)!;
      expect(skyDot402(a.axis,a.normal)).toBeCloseTo(Math.cos(tilt*Math.PI/180),10);
      expect(skyDeclination406(a,a.towardTilt)).toBeCloseTo(Math.min(tilt,180-tilt),8);
      expect(skyDeclination406(a,skyScale402(a.towardTilt,-1))).toBeCloseTo(-Math.min(tilt,180-tilt),8);
    }
    expect(skySeasonAxis406(skyOrbit406(motion,0),null)).toBeNull();
  });
  it('handles equinoxes, solstices and extreme polar geometry without inventing hours',()=>{
    const a=skySeasonAxis406(skyOrbit406(motion,0),23.44)!;
    expect(skySeasonPhase406(a,a.equinox)?.atBoundary).toBe('NORTH_EQUINOX');
    expect(skySeasonPhase406(a,a.towardTilt)?.atBoundary).toBe('NORTH_SOLSTICE');
    expect(skySeasonPhase406(a,skyScale402(a.equinox,-1))?.atBoundary).toBe('SOUTH_EQUINOX');
    expect(skySeasonPhase406(a,skyScale402(a.towardTilt,-1))?.atBoundary).toBe('SOUTH_SOLSTICE');
    expect(skyLatitude406(90,23.44)?.lightFraction).toBe(1);
    expect(skyLatitude406(-90,23.44)?.lightFraction).toBe(0);
    expect(skyLatitude406(90,0)?.lightFraction).toBeNull();
    expect(skyLatitude406(0,0)?.meanCosine).toBeCloseTo(1/Math.PI,12);
    expect(skyLatitude406(45,23.44)?.maximumDegrees).toBeCloseTo(68.44,10);
  });
  it('preserves independent physical fluxes and refuses an incomplete global budget',()=>{
    const a=input(),s=a.sources[0]!;
    const b={...s,id:'second',luminositySolar:2,distanceAu:2,hostDistanceAu:2,bodyDirection:{x:1,y:0,z:0}};
    const c={...s,id:'dark',luminositySolar:0,distanceAu:3,hostDistanceAu:3};
    const state=skySeason406({...a,simple:false,expectedIds:['star','second','dark'],sources:[s,b,c,b]});
    expect(state.fluxEarth).toBeCloseTo(1/s.distanceAu!**2+.5,10);expect(state.sources).toHaveLength(3);
    expect(state.sources[1]!.localEarth).toBe(0);expect(state.dailyMeanEarth).toBeNull();expect(state.regime).toBe('MULTIPLE');
    expect(skySeason406({...a,expectedIds:['star','missing']}).fluxEarth).toBeNull();
    expect(skySeason406({...a,sources:[{...s,luminositySolar:null}]}).fluxEarth).toBeNull();
    expect(skySeason406({...a,sources:[{...s,luminositySolar:0,distanceAu:null,hostDistanceAu:null,bodyDirection:null,hostOrbitalDirection:null}]}).regime).toBe('NO_EMISSION');
  });
  it('uses only calibrated full-disc eclipse transmission, and does not double-attenuate a horizon contact',()=>{
    const a=input(),s=a.sources[0]!;
    const fullyVisible=skySeason406({...a,sources:[{...s,angularRadiusRadians:.005,eclipseTransmission01:.25}]});
    expect(fullyVisible.eclipseEarth).toBeCloseTo(fullyVisible.localEarth!*.25,10);
    const tangent=skySeason406({...a,latitude:0,sources:[{...s,bodyDirection:{x:0,y:0,z:1},angularRadiusRadians:.005,eclipseTransmission01:.25}]});
    expect(tangent.eclipseEarth).toBeNull();
  });
  it('does not assign a physical seasonal axis to a moon without sufficient orientation',()=>{
    const a=input(),moon=skySeason406({...a,kind:'moon',spin:{...spin,axialTiltDegrees:null,isSynchronized:true,isRetrograde:null},lunarOrbit:{...motion,periodDays:7},lunarDay:2});
    expect(moon.orbit).not.toBeNull();expect(moon.lunarOrbit).not.toBeNull();expect(moon.axis).toBeNull();
    expect(moon.sources[0]!.declinationDegrees).toBeNull();expect(moon.sources[0]!.representedDeclinationDegrees).toBe(0);
    expect(moon.dailyMeanEarth).toBeNull();expect(moon.fluxEarth).not.toBeNull();
  });
  it('refuses day-length estimates for synchronous or slowly varying cycles and preserves determinism',()=>{
    const a=input();const state=skySeason406(a);expect(state.sources[0]!.daylight?.lightHours).not.toBeNull();
    expect(skySeason406({...a,spin:{...spin,rotationPeriodHours:motion.periodDays*24,isSynchronized:true}}).dailyMeanEarth).toBeNull();
    expect(skySeason406({...a,spin:{...spin,rotationPeriodHours:motion.periodDays*12}}).dailyMeanEarth).toBeNull();
    expect(skySeason406(a)).toEqual(state);
  });
});
