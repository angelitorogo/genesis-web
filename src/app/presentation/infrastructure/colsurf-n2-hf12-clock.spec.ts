import {describe,it,expect} from 'vitest';
import {HF12_SPEEDS,HF12_MAX_SPEED_INDEX,hf12AdvanceClock,hf12RelativeSpeed,hf12SpeedIndex} from './colsurf-n2-hf12-clock';
import {colsurfN1R3CreateSkyCadence,colsurfN1R5SimulationDayAtElapsed,colsurfN1R3SkySpinRadians} from './colsurf-n1r3-sky-cadence';
import {hf11r3OrbitalDay,hf11r3ResumeOffset,hf11r3SynchronousSpin} from './colsurf-n2-hf11r3-astronomy';
import {SystemOrbitalMotionEngine,type SystemOrbitalMotionDefinition} from '../../simulation/orbital/system-orbital-motion-engine';

const advance=(elapsed:number,seconds:number,index:number,paused=false)=>hf12AdvanceClock(elapsed,seconds,index,paused).astronomicalSeconds;
const run=(seconds:number,fps:number,index:number,initial=0)=>{
  let t=initial;
  for(let i=0;i<seconds*fps;i++)t=advance(t,1/fps,index);
  return t;
};
const orbit:SystemOrbitalMotionDefinition={id:'HF12 prueba',semiMajorAxisAu:8,eccentricity:.12,periodDays:4,rotationDegrees:32,inclinationDegrees:17,epochMeanAnomalyDegrees:73};
const pos=(m:SystemOrbitalMotionDefinition,d:number)=>{const p=SystemOrbitalMotionEngine.positionAtSimulationDay(m,d);return {x:p.xAu,y:p.yAu,z:p.zAu};};
const cadence=colsurfN1R3CreateSkyCadence({rotationPeriodHours:318.913},100,.6)!;
function astronomy(t:number){
  const day=colsurfN1R5SimulationDayAtElapsed(cadence,t);
  const lunarDay=hf11r3OrbitalDay(90,day,.3,0,{clock:100,day:11});
  const sisterDay=hf11r3OrbitalDay(90,day,1.3,0,{clock:100,day:28});
  const a=pos(orbit,lunarDay),b=pos({...orbit,id:'hermana',semiMajorAxisAu:19,periodDays:15},sisterDay);
  return {day,spin:colsurfN1R3SkySpinRadians(cadence,day),a,b,synchronous:hf11r3SynchronousSpin(.3,pos(orbit,11),a,.12)};
}
function equivalent(a:ReturnType<typeof astronomy>,b:ReturnType<typeof astronomy>){
  expect(a.day).toBeCloseTo(b.day,10);expect(a.spin).toBeCloseTo(b.spin,9);
  expect(a.synchronous).toBeCloseTo(b.synchronous,9);
  for(const key of ['x','y','z'] as const){expect(a.a[key]).toBeCloseTo(b.a[key],9);expect(a.b[key]).toBeCloseTo(b.b[key],9);}
}
describe('GENESIS COLSURF.N2-HF12 · reloj maestro',()=>{
  it('define las seis velocidades, sus límites y el ciclo de referencia',()=>{
    expect(HF12_SPEEDS.map(s=>s.factor)).toEqual([1,12,60,240,720,2880]);
    expect(HF12_MAX_SPEED_INDEX).toBe(5);
    expect(hf12SpeedIndex(-5)).toBe(0);expect(hf12SpeedIndex(100)).toBe(5);
    expect(hf12SpeedIndex(Number.NaN)).toBe(0);
    for(let i=0;i<6;i++)expect(hf12RelativeSpeed(i)).toBe(HF12_SPEEDS[i]!.factor/2880);
  });
  it('mantiene exactamente la velocidad máxima en fotogramas activos normales',()=>{
    for(const delta of [0,.001,1/144,1/30,.1,.5,2])expect(advance(3,delta,5)).toBe(3+delta);
    expect(run(30,60,5)).toBeCloseTo(30,10);
    expect(astronomy(run(30,60,5)).spin).toBeCloseTo(astronomy(0).spin,9);
  });
  it('independencia de FPS, incluida precisión de ×1',()=>{
    for(let i=0;i<6;i++)for(const fps of [30,60,120,144]){
      const t=run(12,fps,i);
      expect(t).toBeCloseTo(12*hf12RelativeSpeed(i),10);
      expect(t).toBeGreaterThan(0);
      equivalent(astronomy(t),astronomy(12*hf12RelativeSpeed(i)));
    }
  });
  it('equivalencia de estados orbitales reales tras diferentes velocidades',()=>{
    // Both paths accumulate exactly 2 HF11R5-equivalent seconds.
    const slow=run(24,60,3),mixed=run(1,30,5,run(12,120,3));
    expect(slow).toBeCloseTo(2,10);expect(mixed).toBeCloseTo(2,10);
    equivalent(astronomy(slow),astronomy(mixed));
  });
  it('cambiar de velocidad no cambia el instante; pausa, cambio en pausa y reanudación',()=>{
    let t=run(10,60,3);const before=astronomy(t);
    for(const index of [0,1,5,4,2,3,0]){
      expect(advance(t,0,index)).toBe(t);
      for(let f=0;f<120;f++)t=advance(t,1/60,index,true);
      expect(astronomy(t)).toEqual(before);
    }
    const frame=hf12AdvanceClock(t,.5,5,false);
    expect(frame.astronomicalSeconds).toBe(t+.5);expect(frame.astronomicalDeltaSeconds).toBe(.5);
    expect(astronomy(frame.astronomicalSeconds).a).not.toEqual(before.a);
  });
  it('conserva fases individuales y recupera las cadencias orbitales originales al salir',()=>{
    const t=run(30,60,2),day=astronomy(t).day;
    for(const [initial,rate] of [[11,.3],[28,1.3],[47,.06]] as const){
      const entry={clock:100,day:initial},current=hf11r3OrbitalDay(90,day,rate,0,entry);
      const offset=hf11r3ResumeOffset(90,day,rate,current);
      expect(hf11r3OrbitalDay(90,day,rate,offset)).toBeCloseTo(current,10);
      expect(hf11r3OrbitalDay(90,day+1,rate,offset)-current).toBeCloseTo(rate,10);
    }
  });
  it('descarta suspensiones largas, no limita los fotogramas ordinarios y conserva tiempo real de interacción',()=>{
    for(const index of [0,2,4,5]){
      expect(advance(3,300,index)).toBe(3);expect(advance(3,.5,index)).toBe(3+.5*hf12RelativeSpeed(index));
      const paused=hf12AdvanceClock(3,.05,index,true);
      expect(paused.astronomicalDeltaSeconds).toBe(0);expect(paused.realDeltaSeconds).toBe(.05);
    }
    expect(()=>advance(0,Number.NaN,0)).toThrow(RangeError);
    expect(()=>advance(0,-1,5)).toThrow(RangeError);
  });
});
