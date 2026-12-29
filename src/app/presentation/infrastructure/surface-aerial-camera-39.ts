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
export interface AerialEnvelope39 {upperAt(x:number,z:number,padding:number):number;sampleAt?(x:number,z:number):number|null;roadClearance?(a:AerialPoint39,b:AerialPoint39,c:AerialPoint39):number;readonly maximumY:number}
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
/** HF4e: keep the safe physical orbit and add a monotone optical component.
 * The sky uses the same camera projection as the ground, never a fake radius. */
export function aerialOpticalZoomHF4e(zoom:number):number{
 const factor=aerialZoom39(zoom);
 return factor<=1?Math.pow(3,Math.log(factor)/Math.log(AERIAL_ZOOM_MIN_39)):
  Math.pow(.6,Math.log(factor)/Math.log(AERIAL_ZOOM_MAX_39));
}
/** 40.9-HF1: altitude/radius in the same scene units as the HUD's height.
 * Unknown terrain is not interpreted as a known height above the surface. */
export function aerialHeightRatio409HF1(eyeY:number,groundY:number|null,radius:number):number|null{
 if(groundY===null||![eyeY,groundY,radius].every(Number.isFinite)||radius<=0)return null;
 const ratio=Math.max(0,eyeY-groundY)/radius;
 return Number.isFinite(ratio)?ratio:null;
}
/** Limit the rectilinear camera aperture, not the physical curvature.
 * A low observer has a narrower field; high observers progressively regain
 * a wider view. The horizontal bound also protects ultrawide canvases.
 * Existing close-up magnification may narrow the aperture further. */
export function aerialCameraZoom409HF1(baseFov:number,aspect:number,heightRatio:number|null,requestedOpticalZoom:number):number{
 const ratio=heightRatio!==null&&Number.isFinite(heightRatio)?Math.max(0,heightRatio):0;
 const t=clamp(ratio/.12,0,1),smooth=t*t*(3-2*t);
 const verticalLimit=34+4*smooth,horizontalLimit=60+6*smooth;
 const tangent=Math.tan(clamp(finite(baseFov,38),1,170)*Math.PI/360);
 const maxTangent=Math.min(Math.tan(verticalLimit*Math.PI/360),Math.tan(horizontalLimit*Math.PI/360)/Math.max(.01,finite(aspect,1)));
 // No optical widening beyond the base lens. Distance is the primary zoom.
 return Math.max(1,finite(requestedOpticalZoom,1),tangent/maxTangent);
}
type Point=[number,number,number];
/** Exact linear clipping to a vertical square, no reliance on a finite set of ray probes. */
function clip(poly:Point[],axis:0|1|2,edge:number,sign:number):Point[]{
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
/** Intersect two projected triangles. Their height difference is affine,
 * so its maximum is attained at a vertex of the clipped polygon. This tests
 * the entire pavement triangle, not merely its centre or corners. */
export function roadTriangleClearanceHF3(ground:readonly [Point,Point,Point],road:readonly [Point,Point,Point]):number{
 const [a,b,c]=road,dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2],det=dx*ez-dz*ex;
 if(!Number.isFinite(det)||Math.abs(det)<1e-28)return 0;
 let poly:Point[]=[...ground];
 const sign=Math.sign(det);
 for(let i=0;i<3;i++){
  const u=road[i]!,v=road[(i+1)%3]!,out:Point[]=[];
  const side=(q:Point)=>sign*((v[0]-u[0])*(q[2]-u[2])-(v[2]-u[2])*(q[0]-u[0]));
  for(let j=0;j<poly.length;j++){
   const q=poly[j]!,r=poly[(j+1)%poly.length]!,dq=side(q),dr=side(r);
   if(dq>=0)out.push(q);
   if((dq<0&&dr>0)||(dq>0&&dr<0)){const t=dq/(dq-dr);out.push([q[0]+(r[0]-q[0])*t,q[1]+(r[1]-q[1])*t,q[2]+(r[2]-q[2])*t]);}
  }
  poly=out;if(!poly.length)return 0;
 }
 let lift=0;
 for(const q of poly){const x=q[0]-a[0],z=q[2]-a[2],u=(x*ez-z*ex)/det,v=(dx*z-dz*x)/det;
  lift=Math.max(lift,q[1]-(a[1]+u*(b[1]-a[1])+v*(c[1]-a[1])));}
 return lift;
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
 const size=Math.max(1,Math.min(256,Math.ceil(Math.sqrt(count)/2))),width=maxX-minX||1,depth=maxZ-minZ||1;
 const gx=(x:number)=>clamp(Math.floor((x-minX)/width*size),0,size-1);
 const gz=(z:number)=>clamp(Math.floor((z-minZ)/depth*size),0,size-1);
 const cells:number[][]=Array.from({length:size*size},()=>[]),large:number[]=[];
 const cellTop=new Float64Array(size*size).fill(-Infinity);
 for(let i=0;i<count;i++){
  const k=5*i;if(!Number.isFinite(bounds[k+4]))continue;
  const x0=gx(bounds[k]!),x1=gx(bounds[k+1]!),z0=gz(bounds[k+2]!),z1=gz(bounds[k+3]!);
  if((x1-x0+1)*(z1-z0+1)>144){large.push(i);continue;}
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const cell=z*size+x;cells[cell]!.push(i);cellTop[cell]=Math.max(cellTop[cell]!,bounds[k+4]!);}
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
  for(let row=lz;row<=hz;row++)for(let col=lx;col<=hx;col++){const cell=row*size+col;if(cellTop[cell]!>high)for(const i of cells[cell]!)visit(i);}
  return high;
 },roadClearance(road:readonly [Point,Point,Point]):number{
  const [a,b,c]=road;
  const x0=Math.min(a[0],b[0],c[0]),x1=Math.max(a[0],b[0],c[0]),z0=Math.min(a[2],b[2],c[2]),z1=Math.max(a[2],b[2],c[2]);
  const y0=Math.min(a[1],b[1],c[1]);
  if(maxX<x0||minX>x1||maxZ<z0||minZ>z1||maximumY<=y0)return 0;
  const insideCut=cut&&road.every(v=>Math.hypot(v[0],v[2])<cut.radius);
  stamp=(stamp+1)>>>0;if(!stamp){seen.fill(0);stamp=1;}
  let lift=0;
  const visit=(i:number)=>{
   if(seen[i]===stamp)return;seen[i]=stamp;const k=5*i;
   if(bounds[k+1]!<x0||bounds[k]!>x1||bounds[k+3]!<z0||bounds[k+2]!>z1||bounds[k+4]!<=y0)return;
   const ground=corners(i) as [Point,Point,Point];
   const visible=insideCut&&cut?clip(ground,1,cut.centreY,-1):ground;
   for(let j=1;j+1<visible.length;j++)lift=Math.max(lift,roadTriangleClearanceHF3([visible[0]!,visible[j]!,visible[j+1]!],road));
  };
  for(const i of large)visit(i);
  const loX=gx(x0),hiX=gx(x1),loZ=gz(z0),hiZ=gz(z1);
  for(let row=loZ;row<=hiZ;row++)for(let col=loX;col<=hiX;col++){const cell=row*size+col;if(cellTop[cell]!>y0)for(const i of cells[cell]!)visit(i);}
  return lift;
 }};
}
/** Build once per local parcel. Only INDEXED rendered triangles participate;
 * orphan vertices left by the shoreline clip are deliberately ignored. */
export function createAerialEnvelope39(meshes:readonly AerialTriangleMesh39[],fallbackY:number):AerialEnvelope39{
 const indices=meshes.map(indexAerialMesh39);let maximumY=indices.reduce((v,i)=>Math.max(v,i.maximumY),-Infinity);
 if(!Number.isFinite(maximumY))maximumY=finite(fallbackY,0);
 const sample=(x:number,z:number,padding:number):number|null=>{
  if(![x,z,padding].every(Number.isFinite))return null;
  const r=Math.max(0,padding);let high=-Infinity;
  for(const index of indices)high=index.upperAt(x,z,r,high);
  return Number.isFinite(high)?high:null;
 };
 // Camera retains its conservative fallback; infrastructure needs to
 // distinguish a real summit from an unsampled point at exactly that height.
 return {maximumY,upperAt(x,z,padding){return sample(x,z,padding)??maximumY;},sampleAt(x,z){return sample(x,z,0);},roadClearance(a,b,c){
  const road:[Point,Point,Point]=[[a.x,a.y,a.z],[b.x,b.y,b.z],[c.x,c.y,c.z]];
  let lift=0;for(const index of indices)lift=Math.max(lift,index.roadClearance(road));return lift;
 }};
}
/** HF4i: local vertical height above the reconstructed surface under the eye.
 * Scene radius and source physical radius refer to the SAME inspected body.
 * No zoom/FOV or camera-to-target distance enters the measurement. */
export function aerialAltitudeMetersHF4i(eyeY:number,groundY:number|null,bodyRadiusScene:number,radiusEarth:number):number|null{
 if(groundY===null||![eyeY,groundY,bodyRadiusScene,radiusEarth].every(Number.isFinite)||bodyRadiusScene<=0||radiusEarth<=0)return null;
 const meters=Math.max(0,eyeY-groundY)/bodyRadiusScene*radiusEarth*6371000;
 return Number.isFinite(meters)?meters:null;
}
const altitudeMetersFormatHF4i=new Intl.NumberFormat('es-ES',{maximumFractionDigits:0});
const altitudeKmFormatHF4i=new Intl.NumberFormat('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2});
export function formatAerialAltitudeHF4i(meters:number|null):string|null{
 if(meters===null||!Number.isFinite(meters)||meters<0)return null;
 return Math.round(meters)<1000?`${altitudeMetersFormatHF4i.format(meters)} m`:`${altitudeKmFormatHF4i.format(meters/1000)} km`;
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
