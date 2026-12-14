/** HF4: read-only siting on rendered terrain. Heights and horizontal distances
 * share scene units. The supplied radial derivatives remove body curvature's
 * local tangent; they do not flatten mountain relief or alter the atlas. */
export const SURFACE_URBAN_MAX_GRADE_HF4=.18;
const MAX_RESIDUAL_HF4=.045;
type ContactHF4=(x:number,z:number)=>{ground:number;water:number|null}|null;
export interface SurfaceUrbanFitHF4 {readonly ground:number;readonly grade:number;readonly roughness:number;readonly score:number}
export function surfaceUrbanTerrainHF4(contact:ContactHF4,x:number,z:number,half:number,radialX=0,radialZ=0,waterTolerance=0):SurfaceUrbanFitHF4|null{
 if(![x,z,half,radialX,radialZ,waterTolerance].every(Number.isFinite)||half<=0||waterTolerance<0)return null;
 const step=half/2,values:number[]=[];
 for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
  const t=contact(x+i*step,z+j*step);
  if(!t||!Number.isFinite(t.ground)||(t.water!==null&&(!Number.isFinite(t.water)||t.water>t.ground+waterTolerance)))return null;
  values.push(t.ground-i*step*radialX-j*step*radialZ);
 }
 // Least squares plane on a symmetric 5x5 lattice. Check all adjacent
 // gradients (including diagonals) and residuals so a narrow ridge or
 // valley cannot pass solely because its average slope is close to zero.
 let sx=0,sz=0,mean=0;
 for(let j=0;j<5;j++)for(let i=0;i<5;i++){
  const v=values[j*5+i]!;sx+=(i-2)*v;sz+=(j-2)*v;mean+=v;
 }
 mean/=25;sx/=50*step;sz/=50*step;
 let grade=Math.hypot(sx,sz),roughness=0;
 for(let j=0;j<5;j++)for(let i=0;i<5;i++){
  const v=values[j*5+i]!;
  roughness=Math.max(roughness,Math.abs(v-mean-sx*(i-2)*step-sz*(j-2)*step)/half);
  for(const [di,dj] of [[1,0],[0,1],[1,1],[-1,1]] as const){
   const a=i+di,b=j+dj;if(a<0||a>=5||b>=5)continue;
   grade=Math.max(grade,Math.abs(values[b*5+a]!-v)/(step*Math.hypot(di,dj)));
  }
 }
 if(grade>SURFACE_URBAN_MAX_GRADE_HF4||roughness>MAX_RESIDUAL_HF4)return null;
 return {ground:values[12]!,grade,roughness,score:grade+roughness*2};
}
export function selectSurfaceUrbanSiteHF4(x:number,z:number,size:number,half:number,yaw:number,
 fit:(x:number,z:number,half:number)=>SurfaceUrbanFitHF4|null):({x:number;z:number}&SurfaceUrbanFitHF4)|null{
 if(![x,z,size,half,yaw].every(Number.isFinite)||size<=0||half<=0)return null;
 // HF4R1: the confirmed geographic anchor is authoritative. The terrain must
 // adapt to the settlement, never the settlement to another nearby site.
 const direct=fit(x,z,half);
 return direct?{x,z,...direct}:null;
}
