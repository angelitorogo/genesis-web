/** 40.7 — transient visual time only. Never import persistence, CT-0 or domain services.
 * One monotonic sample per system; multiple consumers may read the same frame
 * without advancing it twice. Long inactive gaps are discarded (HF12 policy).
 */
import type {SkyTimeMode401} from './sky-model-401';
import {skyRotation405,skyMeanSpin405,skyWrap405} from './sky-host-405';
import type {SkySpin401} from './sky-model-401';
import type {SystemOrbitalMotionDefinition} from '../orbital/system-orbital-motion-engine';
export const SKY_SPEEDS407=[.1,.25,.5,1,2,5,10,12,30,60,240,720,2880] as const;
export interface SkyClockState407 {readonly mode:SkyTimeMode401;readonly factor:number;readonly direction:1|-1;readonly paused:boolean}
export const SKY_CLOCK_DEFAULT407:SkyClockState407=Object.freeze({mode:'INSPECTION',factor:1,direction:1,paused:false});
export class SkyClock407 {
  private day:number;
  private lastMs:number|null=null;
  private control:SkyClockState407=SKY_CLOCK_DEFAULT407;
  private inspectionDaysPerSecond:number;
  constructor(readonly initialDay:number,inspectionRate:number){
    if(!Number.isFinite(initialDay))throw new RangeError('Instante inicial inválido');
    this.day=initialDay;this.inspectionDaysPerSecond=Number.isFinite(inspectionRate)&&inspectionRate>0?inspectionRate:1/86400;
  }
  get state():SkyClockState407{return this.control;}
  get inspectionRate():number{return this.inspectionDaysPerSecond;}
  read(ms:number):number{
    if(!Number.isFinite(ms))return this.day;
    if(this.lastMs!==null&&ms<=this.lastMs)return this.day;
    const elapsed=this.lastMs===null?0:(ms-this.lastMs)/1000;
    this.lastMs=ms;
    if(!this.control.paused&&elapsed<=2){
      const rate=this.control.mode==='PHYSICAL'?1/86400:this.inspectionDaysPerSecond;
      const next=this.day+elapsed*rate*this.control.factor*this.control.direction;
      if(Number.isFinite(next))this.day=next;
    }
    return this.day;
  }
  configure(next:Partial<SkyClockState407>,ms:number):void{
    this.read(ms);const state={...this.control,...next};
    if(!SKY_SPEEDS407.some(s=>s===state.factor)||!(state.direction===1||state.direction===-1)||
      !(state.mode==='PHYSICAL'||state.mode==='INSPECTION')||typeof state.paused!=='boolean')return;
    if(state.mode===this.control.mode&&state.factor===this.control.factor&&state.direction===this.control.direction&&state.paused===this.control.paused)return;
    this.control=Object.freeze(state);
  }
  setInspectionRate(rate:number,ms:number):void{
    this.read(ms);if(Number.isFinite(rate)&&rate>0)this.inspectionDaysPerSecond=rate;
  }
  jump(day:number,ms:number):boolean{
    if(!Number.isFinite(day))return false;
    this.read(ms);this.day=day;this.configure({mode:'PHYSICAL',paused:true},ms);return true;
  }
  reset(ms:number):void{
    this.read(ms);this.day=this.initialDay;this.control=SKY_CLOCK_DEFAULT407;
  }
}
interface SkyClockIdentity407 {readonly universeSeed:string;readonly proceduralIdentity:string;readonly generatorVersionCode:number;readonly simulation:{readonly epochSimulationDay:number;readonly playbackDaysPerRealSecond:number}}
// Session-local, bounded. No browser storage and no generation of undiscovered systems.
const clocks=new Map<string,SkyClock407>();
const activeClocks=new Map<SkyClock407,number>();
function trimClocks407():void{
 let idle=clocks.size-activeClocks.size;
 if(idle<=64)return;
 for(const [key,clock] of clocks){if(!activeClocks.has(clock)){clocks.delete(key);if(--idle<=64)break;}}
}
/** Explicit view ownership. A live clock cannot be evicted by visiting unrelated systems. */
export function bindVisualSkyClock407(previous:SkyClock407|null,snapshot:SkyClockIdentity407|null):SkyClock407|null{
 const next=snapshot?visualSkyClock407(snapshot):null;
 if(next===previous)return next;
 if(next)activeClocks.set(next,(activeClocks.get(next)??0)+1);
 releaseVisualSkyClock407(previous);
 return next;
}
export function releaseVisualSkyClock407(clock:SkyClock407|null):void{
 if(clock){const n=activeClocks.get(clock)??0;if(n>1)activeClocks.set(clock,n-1);else activeClocks.delete(clock);}
 trimClocks407();
}
/** Diagnostic counts only, never expose identities or mutable cache objects. */
export function visualSkyClockStats4014(){return {active:activeClocks.size,idle:clocks.size-activeClocks.size,owners:[...activeClocks.values()].reduce((a,b)=>a+b,0)};}

export function visualSkyClock407(snapshot:SkyClockIdentity407):SkyClock407{
  const key=JSON.stringify([snapshot.universeSeed,snapshot.generatorVersionCode,snapshot.proceduralIdentity,snapshot.simulation.epochSimulationDay]);
  let clock=clocks.get(key);if(!clock){clock=new SkyClock407(snapshot.simulation.epochSimulationDay,snapshot.simulation.playbackDaysPerRealSecond);}
  clocks.delete(key);clocks.set(key,clock);
  trimClocks407();
  return clock;
}
/** Common reconstructed prime meridian; physical rotation, not catalogue mutation. */
export function visualSkySpin407(spin:SkySpin401&{readonly epochPhaseDegrees:number},kind:'planet'|'moon',day:number,orbit?:SystemOrbitalMotionDefinition):number{
  const rotation=skyRotation405(spin,kind,orbit?.periodDays??null,orbit);
  const mean=rotation?skyMeanSpin405(rotation,day):null;
  return skyWrap405(spin.epochPhaseDegrees*Math.PI/180+(mean??0));
}
