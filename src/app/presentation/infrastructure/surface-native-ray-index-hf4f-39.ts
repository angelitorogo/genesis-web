/** HF4f: conservative XZ broad phase for vertical native-terrain rays.
 * It returns ORIGINAL vertex indices in triangle order. The exact ray/triangle
 * intersection remains Three.js's responsibility; no heights are approximated. */
export function surfaceNativeRayIndexHF4f(positions:ArrayLike<number>,indices:ArrayLike<number>|null){
 const count=Math.floor((indices?.length??positions.length/3)/3);
 if(count<64)return null;
 const bounds=new Float64Array(count*4);
 const ids=new Uint32Array(count*3);
 let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
 for(let t=0;t<count;t++){
  const k=t*3,a=indices?.[k]??k,b=indices?.[k+1]??k+1,c=indices?.[k+2]??k+2;
  if(![a,b,c].every(i=>Number.isInteger(i)&&i>=0&&i*3+2<positions.length))return null;
  ids[k]=a;ids[k+1]=b;ids[k+2]=c;
  const x0=Math.min(positions[a*3]!,positions[b*3]!,positions[c*3]!),x1=Math.max(positions[a*3]!,positions[b*3]!,positions[c*3]!);
  const z0=Math.min(positions[a*3+2]!,positions[b*3+2]!,positions[c*3+2]!),z1=Math.max(positions[a*3+2]!,positions[b*3+2]!,positions[c*3+2]!);
  if(![x0,x1,z0,z1].every(Number.isFinite))return null;
  const j=t*4;bounds[j]=x0;bounds[j+1]=x1;bounds[j+2]=z0;bounds[j+3]=z1;
  minX=Math.min(minX,x0);maxX=Math.max(maxX,x1);minZ=Math.min(minZ,z0);maxZ=Math.max(maxZ,z1);
 }
 const extent=Math.max(maxX-minX,maxZ-minZ);
 if(!(maxX>minX&&maxZ>minZ&&Number.isFinite(extent)))return null;
 // A conservative numerical guard in the local coordinate frame. Candidate
 // triangles may be extra, never missing due to rounding at a cell border.
 const pad=Math.max(extent*1e-8,Number.EPSILON*Math.max(Math.abs(minX),Math.abs(maxX),Math.abs(minZ),Math.abs(maxZ))*64);
 minX-=pad;maxX+=pad;minZ-=pad;maxZ+=pad;
 const size=Math.max(4,Math.min(96,Math.ceil(Math.sqrt(count)/2)));
 const gx=(x:number)=>Math.max(0,Math.min(size-1,Math.floor((x-minX)/(maxX-minX)*size)));
 const gz=(z:number)=>Math.max(0,Math.min(size-1,Math.floor((z-minZ)/(maxZ-minZ)*size)));
 const cells:number[][]=Array.from({length:size*size},()=>[]),large:number[]=[];
 for(let t=0;t<count;t++){
  const j=t*4,x0=gx(bounds[j]!-pad),x1=gx(bounds[j+1]!+pad),z0=gz(bounds[j+2]!-pad),z1=gz(bounds[j+3]!+pad);
  if((x1-x0+1)*(z1-z0+1)>64){large.push(t);continue;}
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)cells[z*size+x]!.push(t);
 }
 const cached=new Map<number,Uint32Array>();
 return {query(x:number,z:number):Uint32Array|null{
  if(!Number.isFinite(x)||!Number.isFinite(z)||x<minX||x>maxX||z<minZ||z>maxZ)return null;
  const key=gz(z)*size+gx(x),previous=cached.get(key);if(previous)return previous;
  const cell=cells[key]!,triangles=large.length?[...cell,...large].sort((a,b)=>a-b):cell;
  const result=new Uint32Array(triangles.length*3);
  for(let i=0;i<triangles.length;i++){const k=triangles[i]!*3;result[i*3]=ids[k]!;result[i*3+1]=ids[k+1]!;result[i*3+2]=ids[k+2]!;}
  // Bounded scratch storage, owned only by the opening terrain build.
  if(cached.size>=256)cached.delete(cached.keys().next().value!);
  cached.set(key,result);return result;
 },queryBoundsPERF1(x0:number,x1:number,z0:number,z1:number):Uint32Array|null{
  if(![x0,x1,z0,z1].every(Number.isFinite)||x0>x1||z0>z1)return null;
  if(x1<minX||x0>maxX||z1<minZ||z0>maxZ)return new Uint32Array(0);
  const lx=gx(x0-pad),hx=gx(x1+pad),lz=gz(z0-pad),hz=gz(z1+pad);
  // Broad queries offer no gain. Return null to request the original raycast.
  if((hx-lx+1)*(hz-lz+1)>size*size*.35)return null;
  const candidates=new Set<number>(large);
  for(let z=lz;z<=hz;z++)for(let x=lx;x<=hx;x++)for(const t of cells[z*size+x]!)candidates.add(t);
  const triangles=Array.from(candidates).filter(t=>{const j=t*4;return bounds[j+1]!>=x0-pad&&bounds[j]!<=x1+pad&&bounds[j+3]!>=z0-pad&&bounds[j+2]!<=z1+pad;}).sort((a,b)=>a-b);
  if(triangles.length>count*.45)return null;
  const result=new Uint32Array(triangles.length*3);
  for(let i=0;i<triangles.length;i++){const k=triangles[i]!*3;result[i*3]=ids[k]!;result[i*3+1]=ids[k+1]!;result[i*3+2]=ids[k+2]!;}
  return result;
 }};
}
