import {describe,it,expect} from 'vitest';
import {skyModel4014,skyOpticalChannels4014,skyReference401,type SkyReferenceSnapshot401} from './sky-model-4014';
import {skyComposePosition4014,skyMotionFrame4014,skyPhaseCosine4014,skyPhaseFraction4014,skyObserverHorizon4014} from './sky-ephemeris-4014';
import {SystemOrbitalMotionEngine} from '../orbital/system-orbital-motion-engine';
import {bindVisualSkyClock407,releaseVisualSkyClock407,visualSkyClock407,visualSkyClockStats4014} from './sky-clock-407';
import {atmosphericPhenomena4013,auroraProfile4013,type AtmospherePhenomena4013} from './sky-phenomena-4013';
import type {SkyInput401} from './sky-model-401';
const motion=Object.freeze({id:'m',semiMajorAxisAu:1,periodDays:365,eccentricity:.1,inclinationDegrees:8,rotationDegrees:21,epochMeanAnomalyDegrees:6});
const anchor=Object.freeze({...motion,id:'b',semiMajorAxisAu:5,periodDays:2000});
const spin={rotationPeriodHours:24,axialTiltDegrees:23,isRetrograde:false,isSynchronized:false};
const input:SkyInput401={spin,kind:'planet',orbitalPeriodHours:8760,latitudeDegrees:0,longitudeDegrees:0,altitudeMeters:0,radiusMeters:6000000,instantDays:5,referenceId:'s',completeSources:true,sources:[{id:'s',direction:{x:Math.sin(.1),y:0,z:Math.cos(.1)},luminous:true,resolution:'RECONSTRUCTED',meanCycle:true,stellarOrbitHours:8760}]};
const identity=(id:string)=>({universeSeed:'4014-test',proceduralIdentity:id,generatorVersionCode:3,simulation:{epochSimulationDay:0,playbackDaysPerRealSecond:1}});
describe('GENESIS 40.14 · autoridad astronómica',()=>{
 it('reutiliza una muestra exacta e inmutable, nunca una órbita mutable',()=>{
  const a=SystemOrbitalMotionEngine.positionAtSimulationDay(motion,5);
  expect(SystemOrbitalMotionEngine.positionAtSimulationDay(motion,5)).toBe(a);
  expect(Object.isFrozen(a)).toBe(true);
  const mutable={...motion};const b=SystemOrbitalMotionEngine.positionAtSimulationDay(mutable,5);mutable.semiMajorAxisAu*=2;
  expect(SystemOrbitalMotionEngine.positionAtSimulationDay(mutable,5).xAu).toBeCloseTo(2*b.xAu,12);
  const samples=skyMotionFrame4014([motion,anchor],5);
  const p=skyComposePosition4014([{motionId:'m',scale:1},{motionId:'b',scale:-.5}],id=>samples.get(id))!;
  expect(p.x).toBeCloseTo(a.xAu-.5*SystemOrbitalMotionEngine.positionAtSimulationDay(anchor,5).xAu,12);
  expect(skyComposePosition4014([{motionId:'unknown',scale:1}],id=>samples.get(id))).toBeNull();
 });
 it('cancela el anclaje común sin inventar una referencia circumbinaria o triple',()=>{
  const snapshot:SkyReferenceSnapshot401={planets:[{id:'p',orbitId:'o',orbitalHomeStarIds:['s'],motionContributions:[{motionId:'m',scale:1},{motionId:'b',scale:-.5}]}],stars:[{id:'s',title:'A',sourceLuminositySolar:1,motionContributions:[{motionId:'b',scale:-.5}]},{id:'t',title:'B',sourceLuminositySolar:1,motionContributions:[{motionId:'b',scale:.5}]}],orbits:[{id:'o',kind:'planetary',motionId:'m'}],motions:[motion,anchor]};
  expect(skyReference401(snapshot,'p')).toMatchObject({simple:true,relativeScale:1});
  expect(skyReference401({...snapshot,stars:[...snapshot.stars,{...snapshot.stars[1]!,id:'u'}],planets:[{...snapshot.planets[0]!,orbitalHomeStarIds:['s','t','u']}]},'p')).toMatchObject({simple:false,relativeScale:null,referenceId:null});
 });
 it('distingue la referencia esférica, el presupuesto visual y el estado temporal',()=>{
  const before=JSON.stringify(input);const ground=skyModel4014(input);const air=skyModel4014({...input,altitudeMeters:300000},{direct:[{weight:2,horizon:.5,conditional:.4}]});
  expect(ground.sources[0]?.state).toBe('NIGHT');expect(air.sources[0]?.state).toBe('DAY');
  expect(air.observer.horizonRadians).toBeCloseTo(skyObserverHorizon4014({x:1.05,y:0,z:0})!,12);
  expect(air.derived.directVisual?.fraction).toBeCloseTo(.2,12);expect(air.derived.season).toBeNull();
  expect(skyModel4014({...input,altitudeMeters:null}).observer.resolution).toBe('UNRESOLVED');
  expect(JSON.stringify(input)).toBe(before);
  expect(skyPhaseFraction4014(skyPhaseCosine4014({x:1,y:0,z:0},{x:-1,y:0,z:0})!)).toBe(0);
 });
 it('conserva los canales ópticos de 40.13 y separa columna local de columna auroral',()=>{
  const p:AtmospherePhenomena4013={pressure:101325,temperature:270,molecular:true,column:.25,oxygen:.2,nitrogen:.78,water:.01,cloud:.25,magnetic:{field:.7,wind:1},activity:.7,latitude:72,day:0,night:1,stellarElevation:0,stellarTransmission:1,irradiance:1};
  const body={identity:'planet-A',radiusKm:6371,gravity:9.81,hydrogen:0};
  const initial=JSON.stringify(p),result=skyOpticalChannels4014(p,1,body,true);
  expect(result.state).toEqual(atmosphericPhenomena4013(p));
  expect(result.profile).not.toBeNull();
  expect(result.profile).toEqual(auroraProfile4013({...p,column:1},body));
  expect(skyOpticalChannels4014(p,1,body,false).profile).toBeNull();
  expect(skyOpticalChannels4014({...p,molecular:false},1,body,true).profile).toBeNull();
  expect(skyOpticalChannels4014(p,null,body,true).auroraInput.column).toBe(p.column);
  expect(JSON.stringify(p)).toBe(initial);
 });
 it('no expulsa relojes con vistas simultáneas y acota la caché inactiva',()=>{
  const before=visualSkyClockStats4014().owners;const snap=identity('shared');const a=bindVisualSkyClock407(null,snap)!;const b=bindVisualSkyClock407(null,snap)!;
  try{a.jump(123,0);for(let i=0;i<200;i++){const c=bindVisualSkyClock407(null,identity('other'+i));releaseVisualSkyClock407(c);}
   expect(visualSkyClock407(snap)).toBe(a);expect(b).toBe(a);expect(b.read(100)).toBe(123);
   expect(bindVisualSkyClock407(a,snap)).toBe(a);expect(visualSkyClockStats4014().owners).toBe(before+2);
   expect(visualSkyClockStats4014().idle).toBeLessThanOrEqual(64);
   expect(visualSkyClock407({...snap,universeSeed:'otro'})).not.toBe(a);
  }finally{releaseVisualSkyClock407(a);releaseVisualSkyClock407(b);}
  expect(visualSkyClockStats4014().owners).toBe(before);
 });
});
