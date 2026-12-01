import {describe,it,expect} from 'vitest';
import {HF12_SPEEDS,HF12_MAX_SPEED_INDEX,hf12AdvanceClock,hf12RelativeSpeed,type HF15Direction} from './colsurf-n2-hf12-clock';
import {colsurfN1R3CreateSkyCadence,colsurfN1R5SimulationDayAtElapsed,colsurfN1R3SkySpinRadians} from './colsurf-n1r3-sky-cadence';
import {hf11r3OrbitalDay,hf11r3ResumeOffset,hf11r3SynchronousSpin} from './colsurf-n2-hf11r3-astronomy';
import {SystemOrbitalMotionEngine} from '../../simulation/orbital/system-orbital-motion-engine';
import {hf14Eclipse} from './colsurf-n2-hf14-eclipses';
const cadence=colsurfN1R3CreateSkyCadence({rotationPeriodHours:24},100,.6)!;
const motion={id:'HF15',semiMajorAxisAu:8,eccentricity:.12,periodDays:4,rotationDegrees:32,inclinationDegrees:17,epochMeanAnomalyDegrees:73};
function state(t:number){
  const day=colsurfN1R5SimulationDayAtElapsed(cadence,t);
  const lunarDay=hf11r3OrbitalDay(90,day,.3,0,{clock:100,day:11});
  const position=(d:number)=>{const p=SystemOrbitalMotionEngine.positionAtSimulationDay(motion,d);return {x:p.xAu,y:p.yAu,z:p.zAu};};
  const spin=colsurfN1R3SkySpinRadians(cadence,day),p=position(lunarDay);
  return [day,spin,lunarDay,p.x,p.y,p.z,hf11r3SynchronousSpin(.3,position(11),p,.12)];
}
const advance=(t:number,dt:number,i:number,d:HF15Direction,paused=false)=>hf12AdvanceClock(t,dt,i,paused,d).astronomicalSeconds;
describe('GENESIS COLSURF.N2-HF15 · reloj bidireccional',()=>{
  it('seis velocidades en ambos sentidos, incluido ×720 de 2 minutos',()=>{
    expect(HF12_SPEEDS.map(s=>s.factor)).toEqual([1,12,60,240,720,2880]);
    expect(HF12_SPEEDS[4]?.cycle).toBe('2 minutos');
    expect(HF12_MAX_SPEED_INDEX).toBe(5);
    for(let i=0;i<=HF12_MAX_SPEED_INDEX;i++)for(const d of [-1,1] as const){
      const frame=hf12AdvanceClock(0,1,i,false,d);
      expect(frame.astronomicalSeconds).toBe(d*hf12RelativeSpeed(i));
      expect(frame.astronomicalDeltaSeconds).toBe(d*hf12RelativeSpeed(i));
      expect(frame.realDeltaSeconds).toBe(1);
    }
  });
  it('retrocede antes de la entrada y restaura la geometría orbital original',()=>{
    for(let i=0;i<=HF12_MAX_SPEED_INDEX;i++)for(const fps of [30,60,120,144]){
      let t=0;for(let j=0;j<fps*3;j++)t=advance(t,1/fps,i,-1);
      expect(t).toBeCloseTo(-3*hf12RelativeSpeed(i),10);expect(state(t)[0]).toBeLessThan(100);
      for(let j=0;j<fps*3;j++)t=advance(t,1/fps,i,1);
      state(t).forEach((value,k)=>expect(value).toBeCloseTo(state(0)[k]!,9));
    }
  });
  it('cambia dirección y velocidad sin saltos, incluso en pausa y suspensión',()=>{
    const t=-2.5;
    for(let i=0;i<=HF12_MAX_SPEED_INDEX;i++)for(const d of [-1,1] as const){
      expect(advance(t,0,i,d)).toBe(t);expect(advance(t,.5,i,d,true)).toBe(t);expect(advance(t,60,i,d)).toBe(t);
    }
    expect(()=>hf12AdvanceClock(NaN,1,1,false)).toThrow(RangeError);
    expect(()=>hf12AdvanceClock(0,-1,1,false,-1)).toThrow(RangeError);
  });
  it('restaura fases individuales al salir desde un instante anterior',()=>{
    const day=state(-500)[0]!;
    for(const [initial,rate] of [[11,.3],[28,1.3],[47,.06]] as const){
      const current=hf11r3OrbitalDay(90,day,rate,0,{clock:100,day:initial});
      const offset=hf11r3ResumeOffset(90,day,rate,current);
      expect(hf11r3OrbitalDay(90,day,rate,offset)).toBeCloseTo(current,10);
      expect(hf11r3OrbitalDay(90,day+1,rate,offset)-current).toBeCloseTo(rate,10);
    }
  });
  it('repite un eclipse parcial y total en orden inverso usando HF14',()=>{
    const vector=(a:number)=>({x:Math.sin(a),y:0,z:Math.cos(a)});
    const star={id:'sun',direction:vector(0),angularRadius:.01,distance:1000};
    const sample=(t:number)=>hf14Eclipse(star,[{id:'host',direction:vector(t*.01),angularRadius:.025,distance:10}]).transmission;
    let t=-5;const recorded=[sample(t)];
    for(let j=0;j<20;j++){t=advance(t,.5,HF12_MAX_SPEED_INDEX,1);recorded.push(sample(t));}
    expect(recorded).toContain(0);expect(recorded.some(x=>x>0&&x<1)).toBe(true);
    for(let j=19;j>=0;j--){t=advance(t,.5,HF12_MAX_SPEED_INDEX,-1);expect(sample(t)).toBeCloseTo(recorded[j]!,10);}
    expect(t).toBe(-5);
  });
});
