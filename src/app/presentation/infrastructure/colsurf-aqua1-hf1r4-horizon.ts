/** AQUA.1-HF1R4: immutable colony-local edge BVH, lazy HF16 azimuth samples.
 * No Three.js objects or world transforms in the query path. */
import type {HF16HorizonProfile,HF16Vector} from './colsurf-n2-hf16-topographic-horizon';

export interface AquaHorizonMeshHF1R4 {
  readonly positions:Float64Array;
  readonly indices:Uint32Array|null;
}
interface Node {
  minX:number;maxX:number;minZ:number;maxZ:number;maxY:number;
  start:number;end:number;left:number;right:number;
}
export interface AquaHorizonHF1R4 {
  readonly profile:HF16HorizonProfile;
  setEye(eye:HF16Vector):void;
  /** Cumulative counters for deterministic performance regression tests. */
  readonly stats:{readonly edges:number;readonly queries:number;readonly edgeTests:number;readonly eyeChanges:number};
}
const TAU=2*Math.PI, HALF_PI=Math.PI/2;
const BINS=4096, STEP=TAU/BINS, LEAF=12;
const wrap=(k:number)=>((k%BINS)+BINS)%BINS;

export function aquaHorizonHF1R4(meshes:readonly AquaHorizonMeshHF1R4[], initialEye:HF16Vector):AquaHorizonHF1R4|null {
  // Retain every unique triangle edge, including the diagonals. The maximum
  // elevation along a radial plane lies on a triangle edge (HF16 contract).
  const data:number[]=[];
  for(const mesh of meshes){
    const p=mesh.positions, n=p.length/3, index=mesh.indices;
    const seen=new Set<number>();
    const edge=(a:number,b:number):void=>{
      if(a===b||a<0||b<0||a>=n||b>=n)return;
      const key=Math.min(a,b)*n+Math.max(a,b);
      if(seen.has(key))return;seen.add(key);
      const i=3*a,j=3*b;
      const ax=p[i]!,ay=p[i+1]!,az=p[i+2]!,bx=p[j]!,by=p[j+1]!,bz=p[j+2]!;
      if(!Number.isFinite(ax+ay+az+bx+by+bz))return;
      data.push(ax,ay,az,bx,by,bz);
    };
    const size=index?.length??n;
    for(let i=0;i+2<size;i+=3){
      const a=index?.[i]??i,b=index?.[i+1]??i+1,c=index?.[i+2]??i+2;
      edge(a,b);edge(b,c);edge(c,a);
    }
  }
  if(!data.length)return null;
  const edges=Float64Array.from(data),count=edges.length/6;
  const order=Uint32Array.from({length:count},(_,i)=>i), nodes:Node[]=[];
  const build=(start:number,end:number):number=>{
    const node:Node={minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity,maxY:-Infinity,start,end,left:-1,right:-1};
    for(let i=start;i<end;i++){
      const e=order[i]!*6;
      node.minX=Math.min(node.minX,edges[e]!,edges[e+3]!);
      node.maxX=Math.max(node.maxX,edges[e]!,edges[e+3]!);
      node.minZ=Math.min(node.minZ,edges[e+2]!,edges[e+5]!);
      node.maxZ=Math.max(node.maxZ,edges[e+2]!,edges[e+5]!);
      node.maxY=Math.max(node.maxY,edges[e+1]!,edges[e+4]!);
    }
    const id=nodes.length;nodes.push(node);
    if(end-start>LEAF){
      const axis=node.maxX-node.minX>=node.maxZ-node.minZ?0:2;
      const split=axis===0?node.minX+node.maxX:node.minZ+node.maxZ;
      // Partition around the spatial midpoint. Only sort a severely
      // unbalanced node; this keeps the one-time build cheap on polar meshes.
      let mid=start;
      for(let i=start;i<end;i++){
        const e=order[i]!;
        if(edges[e*6+axis]!+edges[e*6+axis+3]!<split){
          order[i]=order[mid]!;order[mid++]=e;
        }
      }
      if(mid-start<(end-start)/8||end-mid<(end-start)/8){
        order.subarray(start,end).sort((a,b)=>edges[a*6+axis]!+edges[a*6+axis+3]!-edges[b*6+axis]!-edges[b*6+axis+3]!);
        mid=(start+end)>>>1;
      }
      node.left=build(start,mid);node.right=build(mid,end);
    }
    return id;
  };
  build(0,count);
  const root=nodes[0]!;
  // Only stamped entries are valid. HF16 must use sectorBounds/elevationAt.
  const elevations=new Float64Array(BINS), stamps=new Uint32Array(BINS);
  const sins=new Float64Array(BINS), cosines=new Float64Array(BINS);
  for(let i=0;i<BINS;i++){sins[i]=Math.sin(i*STEP);cosines[i]=Math.cos(i*STEP);}
  let ex=initialEye.x,ey=initialEye.y,ez=initialEye.z,version=1;
  const stats={edges:count,queries:0,edgeTests:0,eyeChanges:0};
  const scale=Math.max(root.maxX-root.minX,root.maxZ-root.minZ,1e-20);
  const stack=new Int32Array(nodes.length);
  const query=(bin:number):number=>{
    if(stamps[bin]===version)return elevations[bin]!;
    stats.queries++;
    const s=sins[bin]!,c=cosines[bin]!;
    let best=-Infinity,top=0;stack[top++]=0;
    while(top){
      const node=nodes[stack[--top]!]!;
      // Ray in the local XZ plane intersects only a narrow subset of nodes.
      // Slab interval also supplies a conservative upper bound on elevation.
      const epsilon=scale*1e-12;
      let lo=0,hi=Infinity;
      if(Math.abs(s)<1e-15){if(ex<node.minX-epsilon||ex>node.maxX+epsilon)continue;}
      else{
        const a=(node.minX-epsilon-ex)/s,b=(node.maxX+epsilon-ex)/s;
        lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
      }
      if(Math.abs(c)<1e-15){if(ez<node.minZ-epsilon||ez>node.maxZ+epsilon)continue;}
      else{
        const a=(node.minZ-epsilon-ez)/c,b=(node.maxZ+epsilon-ez)/c;
        lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
      }
      if(hi<lo||hi<=0)continue;
      const dy=node.maxY-ey;
      const upper=dy>=0?(lo>0?dy/lo:Infinity):dy/hi;
      if(upper<best-1e-12)continue;
      if(node.left>=0){stack[top++]=node.left;stack[top++]=node.right;continue;}
      for(let j=node.start;j<node.end;j++){
        stats.edgeTests++;
        const i=order[j]!*6;
        const ax=edges[i]!-ex,ay=edges[i+1]!-ey,az=edges[i+2]!-ez;
        const bx=edges[i+3]!-ex,by=edges[i+4]!-ey,bz=edges[i+5]!-ez;
        const al=Math.hypot(ax,az),bl=Math.hypot(bx,bz),r=Math.max(al,bl);
        if(al===0||bl===0)continue;
        if(ax*bx+az*bz<0&&Math.abs(ax*bz-az*bx)<=al*bl*1e-12)continue;
        const perpendicular=ax*c-az*s,denominator=(bx-ax)*c-(bz-az)*s;
        if(Math.abs(denominator)<=r*1e-14){
          if(Math.abs(perpendicular)>r*1e-14)continue;
          const da=ax*s+az*c,db=bx*s+bz*c;
          if(da>r*1e-12)best=Math.max(best,ay/da);
          if(db>r*1e-12)best=Math.max(best,by/db);
          continue;
        }
        const t=-perpendicular/denominator;
        if(t< -1e-10||t>1+1e-10)continue;
        const u=Math.max(0,Math.min(1,t));
        const d=(ax+(bx-ax)*u)*s+(az+(bz-az)*u)*c;
        if(d>r*1e-12)best=Math.max(best,(ay+(by-ay)*u)/d);
      }
    }
    const h=Math.atan(best); // an uncovered bearing is open sky
    elevations[bin]=h;stamps[bin]=version;return h;
  };
  const elevationAt=(azimuth:number):number=>{
    const sample=((azimuth%TAU+TAU)%TAU)/STEP,k=Math.floor(sample),t=sample-k;
    const a=query(wrap(k));return t===0?a:a*(1-t)+query(wrap(k+1))*t;
  };
  const profile:HF16HorizonProfile={
    elevations,minimum:-HALF_PI,
    get maximum(){return ey>=root.maxY?0:HALF_PI;},
    elevationAt,
    sectorBounds(azimuth,span){
      const lo=azimuth-span,hi=azimuth+span;
      // A very broad or polar disc must never force a 360° rasterization.
      // Conservative bounds defer to HF16's existing 96-column quadrature.
      if((hi-lo)/STEP>128)return {minimum:-HALF_PI,maximum:profile.maximum};
      let minimum=Math.min(elevationAt(lo),elevationAt(hi)),maximum=Math.max(elevationAt(lo),elevationAt(hi));
      for(let k=Math.ceil(lo/STEP);k<=Math.floor(hi/STEP);k++){
        const h=query(wrap(k));minimum=Math.min(minimum,h);maximum=Math.max(maximum,h);
      }
      return {minimum,maximum};
    },
  };
  return {profile,stats,setEye(eye){
    // Only ignore floating point roundoff when the body and camera spin together.
    if(Math.max(Math.abs(ex-eye.x),Math.abs(ey-eye.y),Math.abs(ez-eye.z))<=scale*1e-10)return;
    ex=eye.x;ey=eye.y;ez=eye.z;stats.eyeChanges++;
    version=(version+1)>>>0;if(version===0){stamps.fill(0);version=1;}
  }};
}
