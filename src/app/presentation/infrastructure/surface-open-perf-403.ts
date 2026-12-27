import {surfaceResourceCache398} from './surface-resource-cache-398';
/** Construction-only exact contact cache. Fixed number of slots, no whole-cache
 * cliff and no coordinate quantization. Four ways per bucket. */
export class SurfaceContactCache403<T>{
 private readonly keysX:Float64Array;private readonly keysZ:Float64Array;private readonly flags:Uint8Array;
 private readonly values:(T|undefined)[];private readonly next:Uint8Array;private readonly mask:number;
 private readonly scratch=new Float64Array(2);private readonly words=new Uint32Array(this.scratch.buffer);
 requests=0;misses=0;evictions=0;entries=0;
 constructor(buckets=8192){if(!Number.isInteger(buckets)||buckets<1||(buckets&(buckets-1)))throw new RangeError('Capacidad inválida');
  this.mask=buckets-1;this.keysX=new Float64Array(buckets*4);this.keysZ=new Float64Array(buckets*4);this.flags=new Uint8Array(buckets*4);this.values=new Array(buckets*4);this.next=new Uint8Array(buckets);}
 get(x:number,z:number,building:boolean,resolve:(x:number,z:number,building:boolean)=>T):T{
  this.requests++;if(!Number.isFinite(x)||!Number.isFinite(z)){this.misses++;return resolve(x,z,building);}
  this.scratch[0]=x===0?0:x;this.scratch[1]=z===0?0:z;
  let h=0x9e3779b9;for(let i=0;i<4;i++)h=Math.imul(h^this.words[i]!,0x85ebca6b);h^=h>>>16;
  const bucket=h&this.mask,base=bucket*4,flag=building?2:1;let empty=-1;
  for(let i=base;i<base+4;i++){const f=this.flags[i];if(!f){if(empty<0)empty=i;continue;}
   if(f===flag&&this.keysX[i]===x&&this.keysZ[i]===z)return this.values[i] as T;}
  this.misses++;const value=resolve(x,z,building);let slot=empty;
  if(slot<0){slot=base+this.next[bucket]!;this.next[bucket]=(this.next[bucket]!+1)&3;this.evictions++;}else this.entries++;
  this.keysX[slot]=x;this.keysZ[slot]=z;this.flags[slot]=flag;this.values[slot]=value;return value;
 }
 stats(){return {requests:this.requests,misses:this.misses,evictions:this.evictions,entries:this.entries,capacity:this.flags.length,fullClears:0};}
 clear():void{this.flags.fill(0);this.values.fill(undefined);this.next.fill(0);this.entries=0;}
}
/** Same barycentric arithmetic and tolerances as COLSURF.6I. No temporary
 * Vector3 and no normal until a consumer actually requests one. */
export function surfaceTriangleHeight403(aX:number,aY:number,aZ:number,bX:number,bY:number,bZ:number,cX:number,cY:number,cZ:number,x:number,z:number):number|null{
 const denominator=(bZ-cZ)*(aX-cX)+(cX-bX)*(aZ-cZ);
 if(Math.abs(denominator)<1e-13)return null;
 const u=((bZ-cZ)*(x-cX)+(cX-bX)*(z-cZ))/denominator;
 const v=((cZ-aZ)*(x-cX)+(aX-cX)*(z-cZ))/denominator;
 const w=1-u-v;if(Math.min(u,v,w)<-1e-5)return null;return u*aY+v*bY+w*cY;
}
export interface SurfaceRoadReuse403 {readonly key:string;readonly guards:readonly ArrayLike<number>[]}
interface Retained403<T>{readonly guards:readonly ArrayLike<number>[];readonly value:T}
export function readSurfaceStatic403<T>(input:SurfaceRoadReuse403):T|undefined{
 const entry=surfaceResourceCache398.get<Retained403<T>>(input.key);
 if(!entry||entry.guards.length!==input.guards.length)return undefined;
 for(let g=0;g<input.guards.length;g++){const a=input.guards[g]!,b=entry.guards[g]!;if(a.length!==b.length)return undefined;
  for(let i=0;i<a.length;i++)if(!Object.is(a[i],b[i]))return undefined;}
 return entry.value;
}
/** Budget available for payload after exact input guards. */
export function surfaceStaticBudget403(input:SurfaceRoadReuse403):number{
 return Math.max(0,Math.floor(surfaceResourceCache398.limitBytes*.8)-input.key.length*2-input.guards.reduce((n,a)=>n+(ArrayBuffer.isView(a)?a.byteLength:a.length*8),0));
}
/** Cache retains CPU data only. Callers must never mutate the retained value. */
export function retainSurfaceStatic403<T>(input:SurfaceRoadReuse403,value:T,bytes:number):boolean{
 const guardBytes=input.guards.reduce((n,a)=>n+(ArrayBuffer.isView(a)?a.byteLength:a.length*8),0);
 const total=guardBytes+bytes+input.key.length*2;
 if(!Number.isFinite(bytes)||bytes<0||bytes>surfaceStaticBudget403(input))return false;
 return surfaceResourceCache398.put(input.key,{guards:input.guards.map(a=>a instanceof Float32Array||a instanceof Float64Array||a instanceof Uint32Array||a instanceof Int32Array||a instanceof Uint16Array||a instanceof Int16Array||a instanceof Uint8Array||a instanceof Uint8ClampedArray||a instanceof Int8Array?a.slice():Float64Array.from(a)),value},total);
}
