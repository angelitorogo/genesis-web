/** HF11R3: local presentation clocks and observer geometry. No persisted state. */
import type {HF11R1Vector} from './colsurf-n2-hf11r1-host-projection';

export type HF11R3Horizon='ABOVE'|'PARTIAL'|'TANGENT'|'BELOW';
const TAU=2*Math.PI;
const clamp=(x:number)=>Math.max(-1,Math.min(1,x));
const length=(v:HF11R1Vector)=>Math.hypot(v.x,v.y,v.z);
const dot=(a:HF11R1Vector,b:HF11R1Vector)=>a.x*b.x+a.y*b.y+a.z*b.z;
const finite=(v:HF11R1Vector)=>[v.x,v.y,v.z].every(Number.isFinite);
const wrap=(angle:number)=>((angle%TAU)+TAU)%TAU;

/** A visual clock may have a different rate per moon outside the colony.
 * Inside the colony every moon advances by the same increment in physical days,
 * from its own displayed epoch. Offset is restored when leaving. */
export function hf11r3OrbitalDay(epoch:number,clock:number,rate:number,offset:number,
  entry?:Readonly<{clock:number;day:number}>):number{
  return entry?entry.day+(clock-entry.clock):epoch+(clock-epoch)*rate+offset;
}
export function hf11r3ResumeOffset(epoch:number,clock:number,rate:number,day:number):number{
  return day-hf11r3OrbitalDay(epoch,clock,rate,0);
}

/** Undo the axial pivot's Z tilt before measuring longitude around its Y axis.
 * Three.js positive Y rotation maps +X to -Z. A synchronous spin follows the
 * change of projected host longitude, NOT the independent display-spin clock.
 * Keep the reference phase; do not relocate the enclave or redefine its longitude.
 * Inclined/tilted orbits retain the latitude variation of the host. */
export function hf11r3SynchronousSpin(referenceSpin:number,reference:HF11R1Vector,
  current:HF11R1Vector,tilt:number):number{
  const longitude=(v:HF11R1Vector):number|null=>{
    const x=Math.cos(tilt)*v.x+Math.sin(tilt)*v.y;
    if(Math.hypot(x,v.z)<=1e-12*length(v))return null;
    return Math.atan2(-v.z,x);
  };
  const a=longitude(reference),b=longitude(current);
  return wrap(a===null||b===null?referenceSpin:referenceSpin+b-a);
}

/** Shared observer horizon, independent of the magnified visual diameter.
 * Azimuth is in the enclave's own tangent basis (+Z = zero, +X = 90°).
 * It is undefined at zenith/nadir; never fabricate a bearing. */
export function hf11r3Horizon(direction:HF11R1Vector,up:HF11R1Vector,
  tangentX:HF11R1Vector,tangentZ:HF11R1Vector,physicalAngle:number):Readonly<{
    elevation:number;azimuth:number|null;state:HF11R3Horizon}>|null{
  const d=length(direction),u=length(up);
  if(![direction,up,tangentX,tangentZ].every(finite)||d<=0||u<=0||
    !Number.isFinite(physicalAngle)||physicalAngle<=0||physicalAngle>=Math.PI/2)return null;
  const elevation=Math.asin(clamp(dot(direction,up)/(d*u)));
  const x=dot(direction,tangentX)/d,z=dot(direction,tangentZ)/d;
  const azimuth=Math.hypot(x,z)>1e-10?wrap(Math.atan2(x,z)):null;
  const epsilon=1e-10;
  const state:HF11R3Horizon=Math.abs(elevation+physicalAngle)<=epsilon?'TANGENT':
    elevation+physicalAngle<0?'BELOW':elevation-physicalAngle>=0?'ABOVE':'PARTIAL';
  return {elevation,azimuth,state};
}
export function hf11r3CanRender(state:HF11R3Horizon):boolean{
  return state==='ABOVE'||state==='PARTIAL';
}
