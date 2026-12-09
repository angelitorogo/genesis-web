/** 39.2-HF3 — liquid geometry is the positive-depth portion of the actual
 * terrain triangles. Intersections on shared edges are generated exactly once.
 * No resampling, no extra water on dry triangles, no change to terrain heights.
 */
export interface SurfaceWaterTopology39 {
 readonly positions:number[];
 readonly depths:number[];
 readonly indices:number[];
}
export function surfaceWaterTopology39(positions:number[],depths:number[],source:readonly number[]):SurfaceWaterTopology39 {
 const indices:number[]=[];
 const intersections=new Map<string,number>();
 const edge=(a:number,b:number):number=>{
  if(depths[a]===0)return a;
  if(depths[b]===0)return b;
  const lo=Math.min(a,b),hi=Math.max(a,b),key=`${lo}:${hi}`;
  const cached=intersections.get(key);if(cached!==undefined)return cached;
  const t=depths[lo]!/(depths[lo]!-depths[hi]!);
  const id=depths.length;
  for(let axis=0;axis<3;axis++)positions.push(positions[lo*3+axis]!+(positions[hi*3+axis]!-positions[lo*3+axis]!)*t);
  depths.push(0);intersections.set(key,id);return id;
 };
 for(let i=0;i+2<source.length;i+=3){
  const a=source[i]!,b=source[i+1]!,c=source[i+2]!;
  if(depths[a]!>0&&depths[b]!>0&&depths[c]!>0){indices.push(a,b,c);continue;}
  if(depths[a]!<=0&&depths[b]!<=0&&depths[c]!<=0)continue;
  const tri=[a,b,c],poly:number[]=[];
  for(let j=0;j<3;j++){
   const p=tri[j]!,q=tri[(j+1)%3]!;
   if(depths[p]!>=0)poly.push(p);
   if((depths[p]!>0&&depths[q]!<0)||(depths[p]!<0&&depths[q]!>0))poly.push(edge(p,q));
  }
  for(let j=1;j+1<poly.length;j++){
   const u=poly[0]!,v=poly[j]!,w=poly[j+1]!;
   if(u!==v&&v!==w&&u!==w)indices.push(u,v,w);
  }
 }
 return {positions,depths,indices};
}
/** An inset circle contained in the actual polygonal last ring. Retain a
 * tiny overlap only at the rim, not across the entire local relief. */
export function surfaceNativeCutRadius39(radius:number,sectors:number):number {
 return radius*Math.cos(Math.PI/sectors)*.9999;
}

/** The horizon must not see the hidden part of the old globe. Preserve its
 * exterior edges, clipping against the exact cylinder/hemisphere used by
 * the globe shader. Degenerate triangles encode segments for the existing
 * immutable horizon BVH; they are never rendered. */
export function surfaceVisibleNativeEdges39(positions:ArrayLike<number>,indices:ArrayLike<number>|null,radius:number,centreY:number):{positions:Float64Array;indices:Uint32Array}{
 const count=positions.length/3,seen=new Set<number>(),out:number[]=[],edges:number[]=[];
 const edge=(a:number,b:number):void=>{
  if(a===b)return;
  const key=Math.min(a,b)*count+Math.max(a,b);if(seen.has(key))return;seen.add(key);
  const ax=positions[3*a]!,ay=positions[3*a+1]!,az=positions[3*a+2]!;
  const dx=positions[3*b]!-ax,dy=positions[3*b+1]!-ay,dz=positions[3*b+2]!-az;
  const times=[0,1],A=dx*dx+dz*dz,B=2*(ax*dx+az*dz),C=ax*ax+az*az-radius*radius;
  const disc=B*B-4*A*C;
  if(A>0&&disc>0){const root=Math.sqrt(disc);for(const t of [(-B-root)/(2*A),(-B+root)/(2*A)])if(t>0&&t<1)times.push(t);}
  if(dy!==0){const t=(centreY-ay)/dy;if(t>0&&t<1)times.push(t);}
  times.sort((a,b)=>a-b);
  for(let i=1;i<times.length;i++){
   const lo=times[i-1]!,hi=times[i]!;if(hi-lo<1e-12)continue;
   const t=(lo+hi)*.5,x=ax+dx*t,y=ay+dy*t,z=az+dz*t;
   if(y>centreY&&x*x+z*z<radius*radius)continue;
   const k=out.length/3;
   for(const v of [lo,hi])out.push(ax+dx*v,ay+dy*v,az+dz*v);
   edges.push(k,k+1,k+1);
  }
 };
 const size=indices?.length??count;
 for(let i=0;i+2<size;i+=3){const a=indices?.[i]??i,b=indices?.[i+1]??i+1,c=indices?.[i+2]??i+2;edge(a,b);edge(b,c);edge(c,a);}
 return {positions:Float64Array.from(out),indices:Uint32Array.from(edges)};
}
