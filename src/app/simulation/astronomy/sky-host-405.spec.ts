import {describe,it,expect} from 'vitest';
import {skyRotation405,skyMeanSpin405,skyOpticalLibration405,skyReconcileSpin405,skySigned405,skyHostPhase405} from './sky-host-405';
import {SystemOrbitalMotionEngine,type SystemOrbitalMotionDefinition} from '../orbital/system-orbital-motion-engine';
const motion:SystemOrbitalMotionDefinition={id:'moon',semiMajorAxisAu:12,eccentricity:.25,periodDays:8,rotationDegrees:21,inclinationDegrees:17,epochMeanAnomalyDegrees:0};
const spin={rotationPeriodHours:192,axialTiltDegrees:null,isRetrograde:null,isSynchronized:true};
const v=(x:number,y:number,z:number)=>({x,y,z});
describe('GENESIS 40.5 · orientación y fases',()=>{
  it('mantiene rotación uniforme en 1:1, no sigue la anomalía verdadera',()=>{
    const r=skyRotation405(spin,'moon',8)!;
    expect(r.regime).toBe('SYNCHRONIZED');expect(r.sign).toBe(-1);
    expect(skyRotation405(spin,'moon',8,{inclinationDegrees:180,rotationDegrees:0})?.sign).toBe(1);
    expect(skyRotation405(spin,'moon',8,{inclinationDegrees:90,rotationDegrees:0})).toBeNull();
    expect(skyMeanSpin405(r,2)).toBeCloseTo(3*Math.PI/2,12);
    expect(skyMeanSpin405(r,8)).toBeCloseTo(0,12);
    expect(skyOpticalLibration405(motion,0)).toBeCloseTo(0,12);
    expect(skyOpticalLibration405(motion,2)).toBeGreaterThan(.3);
    expect(skyOpticalLibration405(motion,-2)).toBeCloseTo(-skyOpticalLibration405(motion,2)!,12);
    expect(skyOpticalLibration405({...motion,eccentricity:0},2)).toBeCloseTo(0,12);
    const p=SystemOrbitalMotionEngine.positionAtSimulationDay(motion,2);
    expect(Math.hypot(p.xAu,p.yAu,p.zAu)).toBeGreaterThan(0);
  });
  it('no inventa bloqueo, período ni sentido de giro independiente',()=>{
    expect(skyRotation405({...spin,rotationPeriodHours:null},'moon',8)).toBeNull();
    expect(skyRotation405({...spin,rotationPeriodHours:128},'moon',8)).toBeNull();
    const r=skyRotation405({...spin,isSynchronized:false,rotationPeriodHours:128},'moon',8)!;
    expect(r.candidate).toBe('3:2');expect(r.regime).toBe('INDEPENDENT');expect(r.directionResolved).toBe(false);
    expect(skyRotation405({...spin,isSynchronized:false,isRetrograde:true},'moon',8)?.candidate).toBeNull();
  });
  it('cambia de modo sin salto y no integra errores por fotograma',()=>{
    const a=skyReconcileSpin405('PHYSICAL',.7,undefined,2.1);
    expect(a.angle).toBeCloseTo(2.1,12);
    const b=skyReconcileSpin405('PHYSICAL',1.2,a.anchor,0);
    expect(b.anchor).toBe(a.anchor);expect(b.angle).toBeCloseTo(2.6,12);
    expect(skyReconcileSpin405('PHYSICAL',.7,b.anchor,0).angle).toBeCloseTo(a.angle,12);
    expect(skySigned405(skyReconcileSpin405('INSPECTION',5,b.anchor,1.2).angle-b.angle)).toBeCloseTo(0,12);
  });
  it('distingue fracción geométrica y transmisión por cada fuente',()=>{
    const observer=v(1,0,0);
    const phases=[v(1,0,0),v(0,0,1),v(-1,0,0)].map((direction,i)=>skyHostPhase405(observer,{direction,gain:i===0?0:1,transmission:i===0?0:1})!);
    expect(phases.map(p=>p.fraction01)).toEqual([1,.5,0]);
    expect(phases.map(p=>p.transmission01)).toEqual([0,1,1]);
    expect(skyHostPhase405(v(0,0,0),{direction:observer,gain:1,transmission:1})).toBeNull();
  });
});
