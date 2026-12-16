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
 const unique:number[]=[],indices:number[]=[],enabled:number[]=[],ids=new Map<string,number>();
 for(let i=0;i<positions.length;i+=3){const x=positions[i]!,y=positions[i+1]!,z=positions[i+2]!,e=emission===true?1:emission?.[i/3]??0;
  const key=`${Math.fround(x)}/${Math.fround(y)}/${Math.fround(z)}/${e}`;let id=ids.get(key);
  if(id===undefined){id=unique.length/3;ids.set(key,id);unique.push(x,y,z);enabled.push(e);}indices.push(id);
 }
 return {positions:unique,indices,enabled};
}
/** Cache only identical scalar inputs, including eclipse transmission. */
export interface NightSourceHF1 {x:number;y:number;z:number;weight01?:number;physicallyResolved?:boolean;transmission01?:number;directTransmissionHF14?:number}
export function roadNightKeyHF1(matrix:readonly number[],sources:readonly NightSourceHF1[]):string{
 return matrix.join('/')+'|'+sources.map(s=>[s.x,s.y,s.z,s.weight01??1,s.physicallyResolved===false?0:1,s.directTransmissionHF14??s.transmission01??1].join('/')).join('|');
}
