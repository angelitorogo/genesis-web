import {surfaceNativeRayIndexHF4f} from './surface-native-ray-index-hf4f-39';

/** Render-only boundary seal. The two rings share X/Z exactly with the
 * existing last polygon, not an approximated circle. No terrain samples,
 * contact triangles, water or global sphere vertices are modified. */
export interface SurfaceRimSealHF9 {
 readonly positions:Float32Array;
 readonly indices:Uint32Array;
 readonly unsupportedEdges:number;
 /** Additional seal vertices use a linear sample of the original chord. */
 readonly sources:readonly {a:number;b:number;t:number}[];
 readonly upperSegments:number;
}

type IntervalHF9={lo:number;hi:number;floor:number;y0:number;y1:number};
/** Restrict an affine function f(t) to f >= 0 on [lo,hi]. */
function clipPositiveHF9(f0:number,f1:number,range:{lo:number;hi:number}):boolean{
 if(f0<0&&f1<0)return false;
 if(f0<0)range.lo=Math.max(range.lo,-f0/(f1-f0));
 else if(f1<0)range.hi=Math.min(range.hi,-f0/(f1-f0));
 return range.lo<=range.hi;
}

/** Exact projected chord/triangle intersection. Along a triangle the native
 * surface height is affine, so both clipped endpoints bound every point,
 * including facet crossings BETWEEN the original outer-ring vertices.
 * Exclude the far hemisphere as the native-cut shader does. */
function chordIntervalHF9(p:ArrayLike<number>,a:number,b:number,c:number,ax:number,az:number,bx:number,bz:number,centreY:number):IntervalHF9|null{
 const x=p[a*3]!,z=p[a*3+2]!,y=p[a*3+1]!;
 const ux=p[b*3]!-x,uz=p[b*3+2]!-z,vx=p[c*3]!-x,vz=p[c*3+2]!-z;
 const uy=p[b*3+1]!-y,vy=p[c*3+1]!-y;
 const det=ux*vz-uz*vx,scale=Math.max(Math.abs(ux),Math.abs(uz),Math.abs(vx),Math.abs(vz));
 if(!Number.isFinite(det)||Math.abs(det)<=Number.EPSILON*scale*scale*32)return null;
 const u0=((ax-x)*vz-(az-z)*vx)/det,u1=((bx-x)*vz-(bz-z)*vx)/det;
 const v0=(ux*(az-z)-uz*(ax-x))/det,v1=(ux*(bz-z)-uz*(bx-x))/det;
 const y0=y+u0*uy+v0*vy,y1=y+u1*uy+v1*vy;
 if(![u0,u1,v0,v1,y0,y1].every(Number.isFinite))return null;
 const range={lo:0,hi:1},eps=1e-10;
 if(!clipPositiveHF9(u0+eps,u1+eps,range)||!clipPositiveHF9(v0+eps,v1+eps,range)||
    !clipPositiveHF9(1-u0-v0+eps,1-u1-v1+eps,range)||!clipPositiveHF9(y0-centreY,y1-centreY,range))return null;
 return {...range,y0,y1,floor:Math.min(y0+(y1-y0)*range.lo,y0+(y1-y0)*range.hi)};
}

type UpperJoinHF9={a:number;b:number;lo:number;hi:number;nativeLo:number;nativeHi:number};
const heightHF9=(span:IntervalHF9,t:number):number=>span.y0+(span.y1-span.y0)*t;
/** If the globe is higher than the patch, a downward skirt alone cannot
 * close the seam. Follow the actual upper envelope of native triangle
 * planes along that same chord. Split at facet intersections and at the
 * patch/native height crossing; no arbitrary raised ring is introduced. */
function upperJoinsHF9(a:number,b:number,patchA:number,patchB:number,spans:readonly IntervalHF9[]):UpperJoinHF9[]{
 const breaks=[0,1];
 for(const span of spans)breaks.push(span.lo,span.hi);
 for(let i=0;i<spans.length;i++)for(let j=i+1;j<spans.length;j++){
  const p=spans[i]!,q=spans[j]!,slope=(p.y1-p.y0)-(q.y1-q.y0);
  if(slope===0)continue;
  const t=(q.y0-p.y0)/slope;
  if(t>Math.max(p.lo,q.lo)&&t<Math.min(p.hi,q.hi))breaks.push(t);
 }
 breaks.sort((x,y)=>x-y);
 const unique=breaks.filter((v,i)=>i===0||v-breaks[i-1]!>1e-11),result:UpperJoinHF9[]=[];
 for(let i=1;i<unique.length;i++){
  let lo=unique[i-1]!,hi=unique[i]!;
  const mid=(lo+hi)*.5;
  let highest:IntervalHF9|undefined;
  for(const span of spans)if(mid>=span.lo&&mid<=span.hi&&(!highest||heightHF9(span,mid)>heightHF9(highest,mid)))highest=span;
  if(!highest)continue;
  const patch=(t:number)=>patchA+(patchB-patchA)*t;
  const dl=heightHF9(highest,lo)-patch(lo),dh=heightHF9(highest,hi)-patch(hi);
  if(dl<=0&&dh<=0)continue;
  if(dl<0)lo+= (hi-lo)*(-dl/(dh-dl));
  else if(dh<0)hi=lo+(hi-lo)*(dl/(dl-dh));
  if(hi-lo<=1e-11)continue;
  result.push({a,b,lo,hi,nativeLo:heightHF9(highest,lo),nativeHi:heightHF9(highest,hi)});
 }
 return result;
}

export function surfaceRimSealHF9(rim:ArrayLike<number>,native:ArrayLike<number>,nativeIndices:ArrayLike<number>|null,centreY:number,clearance:number):SurfaceRimSealHF9|null{
 const n=rim.length/3,vertexCount=native.length/3;
 if(!Number.isInteger(n)||n<3||!Number.isInteger(vertexCount)||vertexCount<3||
    !Number.isFinite(centreY)||!Number.isFinite(clearance)||clearance<=0)return null;
 for(let i=0;i<rim.length;i++)if(!Number.isFinite(rim[i]))return null;
 const count=nativeIndices?.length??vertexCount;
 if(count<3||count%3!==0)return null;
 for(let i=0;i<count;i++){
  const id=nativeIndices?.[i]??i;
  if(!Number.isInteger(id)||id<0||id>=vertexCount)return null;
 }
 const index=surfaceNativeRayIndexHF4f(native,nativeIndices),floor=new Float64Array(n);
 let unsupportedEdges=0;
 const upper:UpperJoinHF9[]=[];
 for(let i=0;i<n;i++){
  const j=(i+1)%n,ax=rim[i*3]!,az=rim[i*3+2]!,bx=rim[j*3]!,bz=rim[j*3+2]!;
  const candidates=index?.queryBoundsPERF1(Math.min(ax,bx),Math.max(ax,bx),Math.min(az,bz),Math.max(az,bz))??null;
  const intervals:IntervalHF9[]=[];
  for(let k=0;k+2<(candidates?.length??count);k+=3){
   const a=candidates?.[k]??nativeIndices?.[k]??k,b=candidates?.[k+1]??nativeIndices?.[k+1]??k+1,c=candidates?.[k+2]??nativeIndices?.[k+2]??k+2;
   const span=chordIntervalHF9(native,a,b,c,ax,az,bx,bz,centreY);
   if(span)intervals.push(span);
  }
  upper.push(...upperJoinsHF9(i,j,rim[i*3+1]!,rim[j*3+1]!,intervals));
  intervals.sort((a,b)=>a.lo-b.lo);
  let covered=0,low=Infinity;
  for(const span of intervals){
   if(span.lo>covered+1e-8)break;
   covered=Math.max(covered,span.hi);low=Math.min(low,span.floor);
  }
  // Incomplete/degenerate native support: the cut only affects y>centreY.
  // A conservative hidden base at that datum is safer than an invented top.
  if(covered<1-1e-8||!Number.isFinite(low)){low=centreY;unsupportedEdges++;}
  floor[i]=Math.min(low,rim[i*3+1]!,rim[j*3+1]!)-clearance;
 }
 const positions=new Float32Array(n*6+upper.length*12),indices=new Uint32Array(n*6+upper.length*6);
 const sources=Array.from({length:2*n},(_,i)=>({a:i%n,b:i%n,t:0}));
 for(let i=0;i<n;i++){
  const next=(i+1)%n,previous=(i+n-1)%n,k=i*3,base=(i+n)*3;
  positions[k]=positions[base]=rim[k]!;
  positions[k+1]=rim[k+1]!;positions[base+1]=Math.min(floor[previous]!,floor[i]!);
  positions[k+2]=positions[base+2]=rim[k+2]!;
  // No caps or internal faces; the shared last edge is exactly coincident.
  indices.set([i,next,i+n,next,next+n,i+n],i*6);
 }
 // The downward skirt above has the ORIGINAL unsplit top edges, including
 // the last-to-first seam. Add upward joins only where necessary. Their
 // native endpoints follow the true triangle planes (plus a tiny depth
 // overlap); the original patch stays untouched.
 for(let i=0;i<upper.length;i++){
  const j=upper[i]!,base=2*n+i*4;
  const put=(offset:number,t:number,y?:number)=>{
   const k=(base+offset)*3;
   for(let c=0;c<3;c++)positions[k+c]=c===1&&y!==undefined?y:rim[j.a*3+c]!+(rim[j.b*3+c]!-rim[j.a*3+c]!)*t;
   sources.push({a:j.a,b:j.b,t});
  };
  put(0,j.lo);put(1,j.hi);put(2,j.lo,j.nativeLo+clearance*.1);put(3,j.hi,j.nativeHi+clearance*.1);
  indices.set([base,base+1,base+2,base+1,base+3,base+2],n*6+i*6);
 }
 return {positions,indices,unsupportedEdges,sources,upperSegments:upper.length};
}
