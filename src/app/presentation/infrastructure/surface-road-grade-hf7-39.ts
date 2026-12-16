/** Static construction-time corridor grade. Coordinates are in the local
 * terrain frame, in scene units. No per-frame work or heightfield resampling. */
export interface RoadGradePointHF7 {x:number;z:number;y:number;support?:number}
export interface RoadGradeRunHF7 {points:readonly RoadGradePointHF7[];halfWidth:number;shoulder:number}
interface SegmentHF7 {a:RoadGradePointHF7;b:RoadGradePointHF7;halfWidth:number;shoulder:number}
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
const smooth=(t:number)=>{t=clamp(t,0,1);return t*t*(3-2*t);};
/** Smooth the vertical profile at coarse, equally spaced chainages. Preserve
 * the endpoints and remove the high-frequency terrain component, not the
 * planetary curvature or long regional inclines. */
export function gradeRoadRunHF7(points:readonly RoadGradePointHF7[]):RoadGradePointHF7[]{
 if(points.length<3)return points.map(p=>({...p}));
 // Chainage, not vertex index: preserve a constant grade even when the
 // projected spacing changes. Two broad passes remove short relief waves.
 const distances=[0];for(let i=1;i<points.length;i++)distances.push(distances[i-1]!+Math.hypot(points[i]!.x-points[i-1]!.x,points[i]!.z-points[i-1]!.z));
 let heights=points.map(p=>p.y);
 for(let pass=0;pass<2;pass++)heights=heights.map((height,i)=>{
  if(i===0||i===points.length-1)return height;
  let w=0,x=0,y=0,xx=0,xy=0;
  for(let j=Math.max(0,i-5);j<=Math.min(points.length-1,i+5);j++){
   const t=distances[j]!-distances[i]!,weight=6-Math.abs(j-i),v=heights[j]!;
   w+=weight;x+=weight*t;y+=weight*v;xx+=weight*t*t;xy+=weight*t*v;
  }
  const den=w*xx-x*x;
  return den>1e-24?(y*xx-x*xy)/den:y/w;
 });
 return points.map((p,i)=>({...p,y:heights[i]!}));
}
export function roadGradeFieldHF7(runs:readonly RoadGradeRunHF7[],cell:number){
 const bins=new Map<string,SegmentHF7[]>();
 const key=(x:number,z:number)=>`${x}/${z}`;
 for(const run of runs){
  const points=gradeRoadRunHF7(run.points);
  for(let i=1;i<points.length;i++){
   const a=points[i-1]!,b=points[i]!;if(Math.hypot(b.x-a.x,b.z-a.z)<1e-12)continue;
   const support=Math.max(a.support??0,b.support??0);
   const core=Math.max(run.halfWidth,support*1.10),w=core+Math.max(run.shoulder-run.halfWidth,support*.65);
   const segment={a,b,halfWidth:core,shoulder:w};
   for(let x=Math.floor((Math.min(a.x,b.x)-w)/cell);x<=Math.floor((Math.max(a.x,b.x)+w)/cell);x++)for(let z=Math.floor((Math.min(a.z,b.z)-w)/cell);z<=Math.floor((Math.max(a.z,b.z)+w)/cell);z++){
    const k=key(x,z),list=bins.get(k)??[];list.push(segment);bins.set(k,list);
   }
  }
 }
 return (x:number,z:number):{grade:number;weight:number;distance:number;halfWidth:number;shoulder:number}|null=>{
  let result:{grade:number;weight:number;distance:number;halfWidth:number;shoulder:number}|null=null;
  for(const s of bins.get(key(Math.floor(x/cell),Math.floor(z/cell)))??[]){
   const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z,t=clamp(((x-s.a.x)*dx+(z-s.a.z)*dz)/(dx*dx+dz*dz),0,1);
   const d=Math.hypot(x-s.a.x-t*dx,z-s.a.z-t*dz);if(d>=s.shoulder)continue;
   const weight=1-smooth((d-s.halfWidth)/Math.max(1e-12,s.shoulder-s.halfWidth));
   if(!result||weight>result.weight||weight===result.weight&&d<result.distance)result={grade:s.a.y+(s.b.y-s.a.y)*t,weight,distance:d,halfWidth:s.halfWidth,shoulder:s.shoulder};
  }
  return result;
 };
}

/** The native terrain and its carriageway use the same height. A shallow
 * shoulder tapers back to the original ground. Never touch a protected bed. */
export function applyRoadGradeHF7(ground:number,grade:number,weight:number,limit:number,minimum=-Infinity):number{
 if(weight<=0||limit<=0||!Number.isFinite(grade))return ground;
 const delta=clamp(grade-ground,-limit,limit)*clamp(weight,0,1);
 return Math.max(Math.min(ground,minimum),ground+delta);
}
