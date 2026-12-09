/** GENESIS 39.3-HF1 — deterministic local aerial camera. No scene or science mutations. */
export const AERIAL_ELEVATION_MIN_39=.30;
export const AERIAL_ELEVATION_MAX_39=1.48;
export const AERIAL_ELEVATION_DEFAULT_39=.82;
export const AERIAL_ZOOM_MIN_39=.002;
export const AERIAL_ZOOM_MAX_39=4;
export interface AerialPoint39 {readonly x:number;readonly y:number;readonly z:number}
export interface AerialTriangleMesh39 {
 readonly positions:ArrayLike<number>;
 readonly indices:ArrayLike<number>|null;
 /** Same local cylinder as the HF3 native globe mask. */
 readonly nativeCut?:Readonly<{radius:number;centreY:number}>;
}
export interface AerialEnvelope39 {upperAt(x:number,z:number,padding:number):number;readonly maximumY:number}
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
const finite=(v:number,fallback:number)=>Number.isFinite(v)?v:fallback;
export function aerialElevation39(v:number):number{return clamp(finite(v,AERIAL_ELEVATION_DEFAULT_39),AERIAL_ELEVATION_MIN_39,AERIAL_ELEVATION_MAX_39);}
/** Larger multiplier means farther away; wheel and keyboard use this same convention. */
export function aerialZoom39(v:number):number{return clamp(finite(v,1),AERIAL_ZOOM_MIN_39,AERIAL_ZOOM_MAX_39);}
export function aerialDistance39(footprint:number,radius:number,zoom:number):number{
 const nominal=Math.min(120*footprint,.14*radius);
 const nearest=Math.min(.25*footprint,nominal),farthest=Math.min(4*nominal,.36*radius);
 const factor=aerialZoom39(zoom);
 // Both endpoints map to actual distances on every body scale; there are no
 // dead wheel steps when a radius-based cap is reached.
 if(factor<=1)return nominal*Math.pow(nearest/nominal,Math.log(factor)/Math.log(AERIAL_ZOOM_MIN_39));
 return nominal*Math.pow(farthest/nominal,Math.log(factor)/Math.log(AERIAL_ZOOM_MAX_39));
}
type Point=[number,number,number];
/** Exact linear clipping to a vertical square, no reliance on a finite set of ray probes. */
function clip(poly:Point[],axis:0|2,edge:number,sign:number):Point[]{
 const out:Point[]=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i]!,b=poly[(i+1)%poly.length]!;
  const da=(a[axis]-edge)*sign,db=(b[axis]-edge)*sign;
  if(da>=0)out.push(a);
  if((da<0&&db>0)||(da>0&&db<0)){
   const t=da/(da-db);const point:Point=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];point[axis]=edge;out.push(point);
  }
 }
 return out;
}
/** Compact spatial grid per mesh. Triangles remain in the original indexed
 * buffers; a local drag does not allocate or scan the entire world again. */
function indexAerialMesh39(mesh:AerialTriangleMesh39){
 const {positions:p,indices:ix,nativeCut:cut}=mesh;
 const count=Math.floor((ix?.length??Math.floor(p.length/3))/3),bounds=new Float64Array(count*5);
 const vertex=(i:number):Point=>[p[3*i]!,p[3*i+1]!,p[3*i+2]!];
 const corners=(i:number):Point[]=>[vertex(ix?.[3*i]??3*i),vertex(ix?.[3*i+1]??3*i+1),vertex(ix?.[3*i+2]??3*i+2)];
 let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity,maximumY=-Infinity;
 for(let i=0;i<count;i++){
  const [a,b,c]=corners(i) as [Point,Point,Point],k=5*i;
  bounds[k+4]=-Infinity;
  if(!a.every(Number.isFinite)||!b.every(Number.isFinite)||!c.every(Number.isFinite))continue;
  // The cut cylinder/upper halfspace is convex. A triangle wholly inside it
  // is invisible; partial triangles are kept conservatively at the rim.
  if(cut&&[a,b,c].every(v=>v[1]>cut.centreY&&Math.hypot(v[0],v[2])<cut.radius))continue;
  bounds[k]=Math.min(a[0],b[0],c[0]);bounds[k+1]=Math.max(a[0],b[0],c[0]);
  bounds[k+2]=Math.min(a[2],b[2],c[2]);bounds[k+3]=Math.max(a[2],b[2],c[2]);bounds[k+4]=Math.max(a[1],b[1],c[1]);
  minX=Math.min(minX,bounds[k]!);maxX=Math.max(maxX,bounds[k+1]!);
  minZ=Math.min(minZ,bounds[k+2]!);maxZ=Math.max(maxZ,bounds[k+3]!);maximumY=Math.max(maximumY,bounds[k+4]!);
 }
 const size=Math.max(1,Math.min(96,Math.ceil(Math.sqrt(count)/4))),width=maxX-minX||1,depth=maxZ-minZ||1;
 const gx=(x:number)=>clamp(Math.floor((x-minX)/width*size),0,size-1);
 const gz=(z:number)=>clamp(Math.floor((z-minZ)/depth*size),0,size-1);
 const cells:number[][]=Array.from({length:size*size},()=>[]),large:number[]=[];
 for(let i=0;i<count;i++){
  const k=5*i;if(!Number.isFinite(bounds[k+4]))continue;
  const x0=gx(bounds[k]!),x1=gx(bounds[k+1]!),z0=gz(bounds[k+2]!),z1=gz(bounds[k+3]!);
  if((x1-x0+1)*(z1-z0+1)>36){large.push(i);continue;}
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)cells[z*size+x]!.push(i);
 }
 const seen=new Uint32Array(count);let stamp=0;
 return {maximumY,upperAt(x:number,z:number,r:number,high:number):number{
  const x0=x-r,x1=x+r,z0=z-r,z1=z+r;
  if(maxX<x0||minX>x1||maxZ<z0||minZ>z1||maximumY<=high)return high;
  stamp=(stamp+1)>>>0;if(!stamp){seen.fill(0);stamp=1;}
  const insideCut=cut&&Math.hypot(Math.abs(x)+r,Math.abs(z)+r)<cut.radius;
  const visit=(i:number)=>{
   if(seen[i]===stamp)return;seen[i]=stamp;
   const k=i*5;if(bounds[k+1]!<x0||bounds[k]!>x1||bounds[k+3]!<z0||bounds[k+2]!>z1||bounds[k+4]!<=high)return;
   let poly=clip(corners(i),0,x0,1);if(!poly.length)return;
   poly=clip(poly,0,x1,-1);if(!poly.length)return;
   poly=clip(poly,2,z0,1);if(!poly.length)return;
   poly=clip(poly,2,z1,-1);if(!poly.length)return;
   let top=Math.max(...poly.map(v=>v[1]));
   if(insideCut&&cut){if(poly.every(v=>v[1]>cut.centreY))return;top=Math.min(top,cut.centreY);}
   high=Math.max(high,top);
  };
  for(const i of large)visit(i);
  const lx=gx(x0),hx=gx(x1),lz=gz(z0),hz=gz(z1);
  for(let row=lz;row<=hz;row++)for(let col=lx;col<=hx;col++)for(const i of cells[row*size+col]!)visit(i);
  return high;
 }};
}
/** Build once per local parcel. Only INDEXED rendered triangles participate;
 * orphan vertices left by the shoreline clip are deliberately ignored. */
export function createAerialEnvelope39(meshes:readonly AerialTriangleMesh39[],fallbackY:number):AerialEnvelope39{
 const indices=meshes.map(indexAerialMesh39);let maximumY=indices.reduce((v,i)=>Math.max(v,i.maximumY),-Infinity);
 if(!Number.isFinite(maximumY))maximumY=finite(fallbackY,0);
 return {maximumY,upperAt(x,z,padding){
  if(![x,z,padding].every(Number.isFinite))return maximumY;
  const r=Math.max(0,padding);let high=-Infinity;
  for(const index of indices)high=index.upperAt(x,z,r,high);
  // Outside the sampled patch or at a degeneracy, never assume ground=0.
  return Number.isFinite(high)?high:maximumY;
 }};
}
export interface AerialPose39 {readonly eye:AerialPoint39;readonly target:AerialPoint39;readonly clearance:number;readonly distance:number}
export function aerialPose39(target:AerialPoint39,footprint:number,radius:number,zoom:number,azimuth:number,elevation:number,upperAt:(x:number,z:number,padding:number)=>number,fallbackY:number):AerialPose39{
 const distance=aerialDistance39(footprint,radius,zoom),angle=aerialElevation39(elevation),yaw=finite(azimuth,0);
 const horizontal=distance*Math.cos(angle),x=target.x+horizontal*Math.sin(yaw),z=target.z+horizontal*Math.cos(yaw);
 const clearance=Math.max(footprint*.12,distance*.015,radius*1e-8);
 const upper=finite(upperAt(x,z,clearance),finite(fallbackY,target.y));
 const y=Math.max(target.y+distance*Math.sin(angle),upper+clearance);
 return {eye:{x,y,z},target,clearance,distance};
}
/** Keep even the near-plane corners within the protected local clearance ball. */
export function aerialNear39(previousNear:number,worldClearance:number,fov:number,aspect:number):number{
 const tangent=Math.tan(clamp(finite(fov,45),1,170)*Math.PI/360);
 const corner=Math.hypot(1,tangent,tangent*Math.max(.01,finite(aspect,1)));
 return Math.min(previousNear,worldClearance/(4*corner));
}
