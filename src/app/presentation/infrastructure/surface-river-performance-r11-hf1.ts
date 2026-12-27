/** R11-HF1: static construction utilities. Distances are local scene units. */
export const RIVER_REFINEMENT_BUDGET_HF1=16000;
export const RIVER_REFINEMENT_PASSES_HF1=3;
export interface BridgeProbeHF1 {valley:boolean;wet:boolean;clearance?:number}
/** Retain the original finest lattice where a crossing is possible. A missing
 * clearance is NOT dry evidence; callers without a river index use the old scan.
 * The caller supplies conservative distance to the outer valley and a bound on
 * the local horizontal travel. The 1.5 factor allows for projected curvature. */
export function bridgeRowsHF1<T extends BridgeProbeHF1>(steps:number,at:(i:number)=>T|null,distance:(a:number,b:number)=>number):{rows:(T|null)[];probes:number}{
 const cache=new Map<number,T|null>();
 const probe=(i:number)=>{if(!cache.has(i))cache.set(i,at(i));return cache.get(i)!;};
 const rows:(T|null)[]=[];
 const dry=(r:T|null,length:number)=>r!==null&&!r.wet&&!r.valley&&r.clearance!==undefined&&r.clearance>length*1.5;
 function visit(a:number,b:number,ra:T|null,rb:T|null){
  if(b-a<=1){rows.push(rb);return;}
  const m=(a+b)>>>1,rm=probe(m),length=distance(a,b);
  if(dry(ra,length)&&dry(rm,length)&&dry(rb,length)){rows.push(rb);return;}
  visit(a,m,ra,rm);visit(m,b,rm,rb);
 }
 if(steps<=0)return {rows:[probe(0)],probes:cache.size};
 // Each original parcel interval is at most 48 steps; do not infer dryness
 // across a long axis whose endpoints lie outside the river index radius.
 rows.push(probe(0));for(let a=0;a<steps;a+=48){const b=Math.min(steps,a+48);visit(a,b,probe(a),probe(b));}
 return {rows,probes:cache.size};
}
/** Exact Float32 position and emission identity, not geographic quantization.
 * Different emissive states must never share a vertex on a bridge. */
export function indexRoadVerticesHF1(positions:readonly number[],emission?:true|readonly number[]):{positions:number[];indices:number[];enabled:number[]}{
 const unique:number[]=[],indices:number[]=[],enabled:number[]=[];
 // Open addressing on exact Float32 identities; retain the first original
 // double position and emission, as the historical string map did.
 const f=new Float32Array(1),bits=new Uint32Array(f.buffer);
 const word=(v:number)=>{if(Number.isNaN(v))return 0x7fc00000;f[0]=v===0?0:v;return bits[0]!;};
 const hash=(x:number,y:number,z:number,e:number)=>{
  let h=Math.imul(word(x)^0x9e3779b9,0x85ebca6b);
  h=Math.imul(h^word(y),0xc2b2ae35);h=Math.imul(h^word(z),0x85ebca6b);
  h=Math.imul(h^word(e),0xc2b2ae35);return (h^(h>>>16))>>>0;
 };
 let slots=new Uint32Array(1024),mask=slots.length-1;
 const grow=()=>{slots=new Uint32Array(slots.length*2);mask=slots.length-1;
  for(let id=0;id<enabled.length;id++){const i=id*3;let h=hash(unique[i]!,unique[i+1]!,unique[i+2]!,enabled[id]!)&mask;
   while(slots[h])h=(h+1)&mask;slots[h]=id+1;}};
 const equal=(a:number,b:number)=>a===b||Number.isNaN(a)&&Number.isNaN(b);
 for(let i=0;i<positions.length;i+=3){const x=positions[i]!,y=positions[i+1]!,z=positions[i+2]!,e=emission===true?1:emission?.[i/3]??0;
  if((enabled.length+1)*10>slots.length*7)grow();
  const fx=Math.fround(x),fy=Math.fround(y),fz=Math.fround(z);let h=hash(fx,fy,fz,e)&mask,id=-1;
  while(slots[h]){const candidate=slots[h]!-1,j=candidate*3;
   if(equal(Math.fround(unique[j]!),fx)&&equal(Math.fround(unique[j+1]!),fy)&&equal(Math.fround(unique[j+2]!),fz)&&equal(enabled[candidate]!,e)){id=candidate;break;}
   h=(h+1)&mask;}
  if(id<0){id=enabled.length;unique.push(x,y,z);enabled.push(e);slots[h]=id+1;}indices.push(id);
 }
 return {positions:unique,indices,enabled};
}
/** Cache only identical scalar inputs, including eclipse transmission. */
export interface NightSourceHF1 {x:number;y:number;z:number;weight01?:number;physicallyResolved?:boolean;transmission01?:number;directTransmissionHF14?:number}
export function roadNightKeyHF1(matrix:readonly number[],sources:readonly NightSourceHF1[]):string{
 return matrix.join('/')+'|'+sources.map(s=>[s.x,s.y,s.z,s.weight01??1,s.physicallyResolved===false?0:1,s.directTransmissionHF14??s.transmission01??1].join('/')).join('|');
}
