/** Body-fixed, bounded cubed-sphere catalogue of large natural outcrops.
 * Query a cap, not a random parcel. Cell identity and jitter are independent
 * of camera, region, opening order and LOD. Small gravel retains COLSURF.6I.
 */
export interface SpatialRock399 {readonly id:number;readonly x:number;readonly y:number;readonly z:number;readonly variant:0|1;readonly far:boolean}
const CELLS=512,STEP=2/CELLS;
function random399(seed:number,id:number,salt:number):number{
 let h=(seed^Math.imul(id+1,0x9e3779b1)^Math.imul(salt,0x85ebca6b))>>>0;
 h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);
 return ((h^(h>>>16))>>>0)/4294967296;
}
export function spatialRocks399(seed:number,x:number,y:number,z:number,angularRadius:number):SpatialRock399[]{
 const norm=Math.hypot(x,y,z);if(!Number.isFinite(norm)||norm<=0||!Number.isFinite(angularRadius)||angularRadius<=0||angularRadius>.12)return [];
 const c=[x/norm,y/norm,z/norm],chord=2*Math.sin(angularRadius/2),cos=Math.cos(angularRadius),result:SpatialRock399[]=[];
 for(let face=0;face<6;face++){
  const axis=Math.floor(face/2),sign=face%2===0?1:-1,uAxis=(axis+1)%3,vAxis=(axis+2)%3,d=c[axis]!*sign;
  // A point owned by a cube face has its signed dominant coordinate >= 1/sqrt(3).
  if(d+chord<1/Math.sqrt(3))continue;
  const lo=Math.max(1/Math.sqrt(3),d-chord),hi=Math.min(1,d+chord);
  if(lo>hi)continue;
  const range=(value:number):[number,number]=>{
   const ratios=[(value-chord)/lo,(value-chord)/hi,(value+chord)/lo,(value+chord)/hi];
   return [Math.max(0,Math.floor((Math.min(...ratios)+1)/STEP)-1),Math.min(CELLS-1,Math.floor((Math.max(...ratios)+1)/STEP)+1)];
  };
  const [u0,u1]=range(c[uAxis]!),[v0,v1]=range(c[vAxis]!);
  for(let i=u0;i<=u1;i++)for(let j=v0;j<=v1;j++){
   const id=(face*CELLS+i)*CELLS+j;
   const p=[0,0,0];p[axis]=sign;p[uAxis]=-1+(i+.08+.84*random399(seed,id,2))*STEP;p[vAxis]=-1+(j+.08+.84*random399(seed,id,3))*STEP;
   const l=Math.hypot(...p),a=p[0]!/l,b=p[1]!/l,e=p[2]!/l;
   // Correct the cube-to-sphere area distortion so corners do not overcrowd.
   if(random399(seed,id,1)>=.16/(l*l*l)||a*c[0]!+b*c[1]!+e*c[2]!<cos)continue;
   result.push({id,x:a,y:b,z:e,variant:random399(seed,id,4)<.5?0:1,far:random399(seed,id,5)<.5});
  }
 }
 return result;
}
