/** Shared CPU-only retention budget. Cached values are immutable mathematical
 * data, never live Three objects. Eviction drops only the cache reference;
 * consumers holding a value remain valid. GPU ownership stays with the scene. */
export class SurfaceResourceCache398{
 private readonly entries=new Map<string,{value:unknown;bytes:number}>();
 private retained=0;private high=0;private hits=0;private misses=0;private evictions=0;
 constructor(readonly limitBytes:number,readonly limitEntries=24){if(!Number.isFinite(limitBytes)||limitBytes<0||limitEntries<1)throw new RangeError('Presupuesto de caché inválido');}
 get<T>(key:string):T|undefined{
  const entry=this.entries.get(key);if(!entry){this.misses++;return undefined;}
  this.hits++;this.entries.delete(key);this.entries.set(key,entry);return entry.value as T;
 }
 put<T>(key:string,value:T,bytes:number):boolean{
  if(!Number.isFinite(bytes)||bytes<0||bytes>this.limitBytes)return false;
  this.delete(key);
  while(this.entries.size&&(this.entries.size>=this.limitEntries||this.retained+bytes>this.limitBytes)){
   this.delete(this.entries.keys().next().value!);this.evictions++;
  }
  this.entries.set(key,{value,bytes});this.retained+=bytes;this.high=Math.max(this.high,this.retained);return true;
 }
 delete(key:string):void{const entry=this.entries.get(key);if(entry){this.retained-=entry.bytes;this.entries.delete(key);}}
 clear():void{this.entries.clear();this.retained=0;}
 stats(){return {entries:this.entries.size,retainedBytes:this.retained,peakBytes:this.high,limitBytes:this.limitBytes,hits:this.hits,misses:this.misses,evictions:this.evictions};}
}
const budget398=()=>{
 const n=typeof navigator==='undefined'?4:navigator.hardwareConcurrency||4;
 const width=typeof window==='undefined'?1440:window.innerWidth;
 return (n<=4||width<600?32:width<1100||n<=6?64:128)*1024*1024;
};
export const surfaceResourceCache398=new SurfaceResourceCache398(budget398(),32);
const identities398=new WeakMap<object,number>();let serial398=0;
export function resourceIdentity398(object:object|null|undefined):number{
 if(!object)return 0;let id=identities398.get(object);if(id===undefined){id=++serial398;identities398.set(object,id);}return id;
}
