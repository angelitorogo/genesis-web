import {surfaceTerrainBandTriangles39,type SurfaceTerrainLayout39,type SurfaceTerrainRing39} from './surface-terrain-detail-39';
/** The canonical positions and attributes are read-only. Only alternate index
 * buffers are generated. Wet/refined/inhabited parcels use exact triangles. */
export interface TerrainAttribute398 {readonly name:string;readonly size:number;readonly data:Float32Array;readonly tolerance:number}
export interface TerrainInput398 {readonly positions:Float32Array;readonly indices:Uint32Array;readonly layout?:SurfaceTerrainLayout39;readonly coarseAllowed:boolean;readonly attributes:readonly TerrainAttribute398[]}
export type Bounds398=readonly [number,number,number,number,number,number];
export interface TerrainChunk398 {readonly indices:Uint32Array;readonly bounds:Bounds398}
export interface TerrainBand398 {readonly fine:readonly TerrainChunk398[];readonly coarse:TerrainChunk398|null;readonly error:number;readonly bounds:Bounds398}
export interface TerrainPlan398 {readonly bands:readonly TerrainBand398[];readonly triangles:number;readonly bytes:number}
const TAU=Math.PI*2,SECTORS=8;
const vertex=(r:SurfaceTerrainRing39,j:number)=>r.offset+(j%r.sectors);
function chunk398(p:Float32Array,indices:number[]|Uint32Array):TerrainChunk398|null{
 if(!indices.length)return null;
 const b=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
 for(const i of indices){for(let k=0;k<3;k++){const n=p[i*3+k]!;if(!Number.isFinite(n))throw new Error('Vértice de terreno inválido');b[k]=Math.min(b[k]!,n);b[k+3]=Math.max(b[k+3]!,n);}}
 return {indices:indices instanceof Uint32Array?indices:Uint32Array.from(indices),bounds:[b[0]!,b[1]!,b[2]!,b[3]!,b[4]!,b[5]!]};
}
function union398(chunks:readonly TerrainChunk398[]):Bounds398{
 const b=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];for(const c of chunks)for(let k=0;k<3;k++){b[k]=Math.min(b[k]!,c.bounds[k]!);b[k+3]=Math.max(b[k+3]!,c.bounds[k+3]!);}return [b[0]!,b[1]!,b[2]!,b[3]!,b[4]!,b[5]!];
}
function angular398(p:Float32Array,a:number,b:number,c:number):number{
 const angle=Math.atan2(p[a*3+2]!+p[b*3+2]!+p[c*3+2]!,p[a*3]!+p[b*3]!+p[c*3]!);
 return Math.min(SECTORS-1,Math.floor(((angle+TAU)%TAU)/TAU*SECTORS));
}
function fine398(p:Float32Array,indices:Uint32Array|number[]):TerrainChunk398[]{
 const buckets=Array.from({length:SECTORS},()=>[] as number[]);
 for(let i=0;i<indices.length;i+=3){const a=indices[i]!,b=indices[i+1]!,c=indices[i+2]!;buckets[angular398(p,a,b,c)]!.push(a,b,c);}
 return buckets.map(b=>chunk398(p,b)).filter((c):c is TerrainChunk398=>c!==null);
}
const cross=(ax:number,az:number,bx:number,bz:number)=>ax*bz-az*bx;
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
/** Two successive equal-resolution radial strips have exactly one additional
 * interior ring. The coarse diagonal crosses its chord once. The difference
 * between the two linear surfaces attains its extrema at the removed vertices
 * or that crossing. Reject discontinuous material/UV/normal interpolation. */
function pairError398(input:TerrainInput398,a:SurfaceTerrainRing39,m:SurfaceTerrainRing39,b:SurfaceTerrainRing39):number|null{
 if(a.sectors!==m.sectors||m.sectors!==b.sectors)return null;
 const p=input.positions;let error=0;
 const px=(i:number)=>p[i*3]!,py=(i:number)=>p[i*3+1]!,pz=(i:number)=>p[i*3+2]!;
 const ratio=(from:number,mid:number,to:number)=>{
  const dx=px(to)-px(from),dz=pz(to)-pz(from),den=dx*dx+dz*dz;if(!(den>0))return null;
  const t=((px(mid)-px(from))*dx+(pz(mid)-pz(from))*dz)/den;
  const offset=Math.hypot(px(mid)-lerp(px(from),px(to),t),pz(mid)-lerp(pz(from),pz(to),t));
  return t>0&&t<1&&offset<=Math.max(1e-8,Math.hypot(px(to),pz(to))*2e-7)?t:null;
 };
 const attrs=(i:number,j:number,t:number,k:number,l:number,s:number)=>{
  for(const attr of input.attributes)for(let q=0;q<attr.size;q++){
   const first=lerp(attr.data[i*attr.size+q]!,attr.data[j*attr.size+q]!,t),second=lerp(attr.data[k*attr.size+q]!,attr.data[l*attr.size+q]!,s);
   if(!Number.isFinite(first)||!Number.isFinite(second)||Math.abs(first-second)>attr.tolerance)return false;
  }return true;
 };
 for(let j=0;j<a.sectors;j++){
  const A=vertex(a,j),B=vertex(a,j+1),M=vertex(m,j),N=vertex(m,j+1),C=vertex(b,j),D=vertex(b,j+1);
  const t=ratio(A,M,C),s=ratio(B,N,D);if(t===null||s===null)return null;
  const ux=px(C)-px(B),uz=pz(C)-pz(B),vx=px(N)-px(M),vz=pz(N)-pz(M),den=cross(ux,uz,vx,vz);
  if(Math.abs(den)<1e-30)return null;
  const wx=px(M)-px(B),wz=pz(M)-pz(B),q=cross(wx,wz,vx,vz)/den,r=cross(wx,wz,ux,uz)/den;
  if(q<0||q>1||r<0||r>1)return null;
  if(!attrs(A,C,t,M,M,0)||!attrs(B,D,s,N,N,0)||!attrs(B,C,q,M,N,r))return null;
  error=Math.max(error,Math.abs(lerp(py(A),py(C),t)-py(M)),Math.abs(lerp(py(B),py(D),s)-py(N)),Math.abs(lerp(py(B),py(C),q)-lerp(py(M),py(N),r)));
 }
 return Number.isFinite(error)?error:null;
}
function coarse398(input:TerrainInput398,start:number,end:number):{chunk:TerrainChunk398;error:number}|null{
 const rings=input.layout!.rings;let i=start,maxError=0,merged=0;const indices:number[]=[];
 while(i<end){const a=rings[i]!,m=rings[i+1]!,b=i+2<=end?rings[i+2]:undefined;
  const error=b?pairError398(input,a,m,b):null;
  const outer=error!==null?b!:m;
  if(error!==null){maxError=Math.max(maxError,error);merged++;i+=2;}else i++;
  for(let j=0;j<a.sectors;j++)indices.push(...surfaceTerrainBandTriangles39(a,outer,j));
 }
 const chunk=merged?chunk398(input.positions,indices):null;
 return chunk?{chunk,error:maxError}:null;
}
/** Validate original ordering, then retain every canonical triangle exactly
 * once. The only lower LOD is an annular band with unchanged boundary rings. */
export function terrainPlan398(input:TerrainInput398):TerrainPlan398{
 const {positions:p,indices,layout}=input;
 if(!p.length||p.length%3||!indices.length||indices.length%3||p.length/3>180000||indices.length>1200000)throw new Error('Terreno fuera del presupuesto de sectores');
 const vertexCount=p.length/3;
 for(const a of input.attributes)if(a.data.length!==vertexCount*a.size||a.size<1||a.size>4||!Number.isFinite(a.tolerance)||a.tolerance<0)throw new Error('Atributo de terreno inválido');
 for(const i of indices)if(i>=vertexCount)throw new Error('Índice de terreno inválido');
 const bands:TerrainBand398[]=[];
 const add=(fine:TerrainChunk398[],coarse:{chunk:TerrainChunk398;error:number}|null)=>{
  if(!fine.length)return;const fineCount=fine.reduce((n,c)=>n+c.indices.length,0);
  if(coarse&&coarse.chunk.indices.length>fineCount*.85)coarse=null;
  bands.push({fine,coarse:coarse?.chunk??null,error:coarse?.error??0,bounds:union398(fine)});
 };
 let canonical=false;const offsets:number[]=[];
 if(layout&&layout.vertexCount===vertexCount&&layout.rings.length>0){
  const rings=layout.rings,first=rings[0]!;let at=0,ok=true;
  for(let j=0;j<first.sectors;j++)for(const n of [0,vertex(first,j+1),vertex(first,j)])if(indices[at++]!==n)ok=false;
  offsets.push(at);
  for(let i=1;i<rings.length&&ok;i++){const a=rings[i-1]!,b=rings[i]!;for(let j=0;j<a.sectors;j++)for(const n of surfaceTerrainBandTriangles39(a,b,j))if(indices[at++]!==n)ok=false;offsets.push(at);}
  canonical=ok&&at===indices.length;
 }
 if(canonical&&layout){
  const rings=layout.rings,last=rings.length-1,near=Math.min(51,last);let previous=near;
  add(fine398(p,indices.subarray(0,offsets[near]!)),null);
  const step=Math.max(1,Math.ceil((last-near)/4));
  while(previous<last){const end=Math.min(last,previous+step),fine=fine398(p,indices.subarray(offsets[previous]!,offsets[end]!));
   add(fine,input.coarseAllowed?coarse398(input,previous,end):null);previous=end;}
 }else{
  // Refined fluvial triangles need not follow ring order. Classify their
  // exact centroids, never regenerate the channel or add boundary vertices.
  let extent=0;for(let i=0;i<p.length;i+=3)extent=Math.max(extent,Math.hypot(p[i]!,p[i+2]!));
  const buckets=Array.from({length:3},()=>[] as number[]);
  for(let i=0;i<indices.length;i+=3){const a=indices[i]!,b=indices[i+1]!,c=indices[i+2]!;
   const r=Math.hypot(p[a*3]!+p[b*3]!+p[c*3]!,p[a*3+2]!+p[b*3+2]!+p[c*3+2]!)/(3*Math.max(extent,1e-12));
   buckets[r<.28?0:r<.66?1:2]!.push(a,b,c);}
  for(const bucket of buckets)add(fine398(p,bucket),null);
 }
 const count=bands.reduce((n,b)=>n+b.fine.reduce((s,c)=>s+c.indices.length,0),0);
 if(count!==indices.length)throw new Error('Cobertura de sectores incompleta');
 const bytes=bands.reduce((n,b)=>n+b.fine.reduce((s,c)=>s+c.indices.byteLength,0)+(b.coarse?.indices.byteLength??0),0);
 return {bands,triangles:count/3,bytes};
}
/** Hysteresis in projected pixels; never change close/contact geometry. */
export function useCoarse398(previous:boolean,pixels:number,distance:number,footprint:number):boolean{
 return Number.isFinite(pixels)&&Number.isFinite(distance)&&distance>=footprint*(previous?70:100)&&pixels<=(previous?.55:.32);
}
export function terrainTransfers398(plan:TerrainPlan398):ArrayBuffer[]{return plan.bands.flatMap(b=>[...b.fine.map(c=>c.indices.buffer as ArrayBuffer),...(b.coarse?[b.coarse.indices.buffer as ArrayBuffer]:[])]);}
