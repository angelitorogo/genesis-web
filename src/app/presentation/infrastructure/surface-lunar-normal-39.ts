/** 39.3-HF2R3 — Smooth the lighting basis, never the lunar topography.
 * The non-uniform polar grid contains long thin triangles and 1:2 bands.
 * Area-weighted vertex normals overemphasize the larger triangles there.
 * Corner-angle weighting averages the incident unit normals independent of
 * triangle area. Shared indexed vertices have exactly one lighting normal.
 * All operations are in site coordinates, with positive-Y winding.
 */
export function surfaceLunarNormals39(
  positions:ArrayLike<number>,indices:ArrayLike<number>,
):Float32Array {
  const count=Math.floor(positions.length/3);
  const sums=new Float64Array(count*3);
  const add=(a:number,b:number,c:number,nx:number,ny:number,nz:number):void=>{
    const ax=positions[b*3]!-positions[a*3]!,ay=positions[b*3+1]!-positions[a*3+1]!,az=positions[b*3+2]!-positions[a*3+2]!;
    const bx=positions[c*3]!-positions[a*3]!,by=positions[c*3+1]!-positions[a*3+1]!,bz=positions[c*3+2]!-positions[a*3+2]!;
    const cross=Math.hypot(ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx);
    const dot=ax*bx+ay*by+az*bz;
    const angle=Math.atan2(cross,dot);
    if(!Number.isFinite(angle)||angle<=0)return;
    const k=a*3;
    sums[k]=sums[k]!+nx*angle;sums[k+1]=sums[k+1]!+ny*angle;sums[k+2]=sums[k+2]!+nz*angle;
  };
  for(let i=0;i+2<indices.length;i+=3){
    const a=indices[i]!,b=indices[i+1]!,c=indices[i+2]!;
    if(![a,b,c].every(j=>Number.isInteger(j)&&j>=0&&j<count)||a===b||b===c||c===a)continue;
    const ux=positions[b*3]!-positions[a*3]!,uy=positions[b*3+1]!-positions[a*3+1]!,uz=positions[b*3+2]!-positions[a*3+2]!;
    const vx=positions[c*3]!-positions[a*3]!,vy=positions[c*3+1]!-positions[a*3+1]!,vz=positions[c*3+2]!-positions[a*3+2]!;
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
    const length=Math.hypot(x,y,z);
    if(!Number.isFinite(length)||length===0||y<=0)continue;
    add(a,b,c,x/length,y/length,z/length);
    add(b,c,a,x/length,y/length,z/length);
    add(c,a,b,x/length,y/length,z/length);
  }
  const result=new Float32Array(count*3);
  for(let i=0;i<count*3;i+=3){
    const x=sums[i]!,y=sums[i+1]!,z=sums[i+2]!,length=Math.hypot(x,y,z);
    if(length>0&&Number.isFinite(length)){result[i]=x/length;result[i+1]=y/length;result[i+2]=z/length;}
    else result[i+1]=1;
  }
  return result;
}
