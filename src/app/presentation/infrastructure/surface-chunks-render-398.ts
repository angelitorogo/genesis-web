import * as THREE from 'three';
import {runEnvironment398} from '../environment/environment-parallel-398';
import {useCoarse398,type TerrainInput398,type TerrainPlan398,type TerrainChunk398,type Bounds398,type TerrainAttribute398} from './surface-chunks-398';
import type {SurfaceTerrainLayout39} from './surface-terrain-detail-39';
import {surfaceResourceCache398} from './surface-resource-cache-398';
type Mesh398=THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
type CacheRecord398={input:TerrainInput398;plan:TerrainPlan398};
function arrays398(input:TerrainInput398){return [input.positions,input.indices,...input.attributes.map(a=>a.data)];}
function signature398(input:TerrainInput398){
 let h=2166136261;for(const a of arrays398(input)){const words=new Uint32Array(a.buffer,a.byteOffset,a.byteLength/4);for(let i=0;i<words.length;i++)h=Math.imul(h^words[i]!,16777619);}
 return `39.8:chunks:${h>>>0}:${input.positions.length}:${input.indices.length}:${input.coarseAllowed}:${input.attributes.map(a=>`${a.name}/${a.size}/${a.tolerance}`).join(',')}:${input.layout?.rings.map(r=>`${r.offset}/${r.sectors}`).join(',')??''}`;
}
function same398(a:TerrainInput398,b:TerrainInput398){
 const aa=arrays398(a),bb=arrays398(b);if(aa.length!==bb.length)return false;
 return aa.every((x,j)=>{const y=bb[j]!;if(x.byteLength!==y.byteLength)return false;const u=new Uint32Array(x.buffer,x.byteOffset,x.byteLength/4),v=new Uint32Array(y.buffer,y.byteOffset,y.byteLength/4);for(let i=0;i<u.length;i++)if(u[i]!==v[i])return false;return true;});
}
const box398=(b:Bounds398)=>new THREE.Box3(new THREE.Vector3(b[0],b[1],b[2]),new THREE.Vector3(b[3],b[4],b[5]));
function snapshot398(input:TerrainInput398):TerrainInput398{return {...input,positions:input.positions.slice(),indices:input.indices.slice(),attributes:input.attributes.map(a=>({...a,data:a.data.slice()}))};}
/** An invisible-material canonical mesh remains available to every existing
 * contact, horizon and hydrology query. Its children are exclusively render
 * views over the same immutable vertices. No new heightfield or material. */
export function attachTerrainChunks398(terrain:Mesh398,layout:SurfaceTerrainLayout39|undefined,coarseAllowed:boolean,footprint:number):{update(camera:THREE.Camera,viewportHeight:number):void;dispose():void}|null{
 if(typeof Worker==='undefined')return null;
 const geometry=terrain.geometry,position=geometry.getAttribute('position'),index=geometry.getIndex(),material=terrain.material;
 if(!(position instanceof THREE.BufferAttribute)||!(position.array instanceof Float32Array)||!index||index.count<60000||geometry.groups.length||geometry.drawRange.start!==0||geometry.drawRange.count<index.count||Object.keys(geometry.morphAttributes).length)return null;
 const attributes:TerrainAttribute398[]=[];
 const tolerances:Readonly<Record<string,number>>={normal:.025,uv:.00025,color:.012,snowGroundHF4:.012,seasonEligibility4012:.012,seasonSnowDelta4012:.012,beachHF8:.012,volsurfKm:.12,volsurfContext:.012};
 if(coarseAllowed)for(const [name,attr] of Object.entries(geometry.attributes)){
  if(name==='position')continue;
  const tolerance=tolerances[name];if(tolerance===undefined||!(attr instanceof THREE.BufferAttribute)||!(attr.array instanceof Float32Array)){coarseAllowed=false;break;}
  attributes.push({name,size:attr.itemSize,data:attr.array,tolerance});
 }
 const input:TerrainInput398={positions:position.array,indices:Uint32Array.from(index.array),layout,coarseAllowed,attributes:coarseAllowed?attributes:[]};
 const initialVersions=Object.entries(geometry.attributes).map(([name,a])=>({name,a,version:a instanceof THREE.BufferAttribute?a.version:a.data.version}));
 const indexVersion=index.version;
 let disposed=false,plan:TerrainPlan398|null=null,contactMaterial:THREE.MeshStandardMaterial|null=null,active=false,frame=0,timer:ReturnType<typeof setTimeout>|undefined;
 const meshes=new Map<TerrainChunk398,Mesh398>();const bounds=new Map<TerrainChunk398,THREE.Box3>();const coarseStates=new Map<number,boolean>();
 const valid=()=>!disposed&&terrain.geometry===geometry&&geometry.getIndex()===index&&index.version===indexVersion&&initialVersions.every(({name,a,version})=>geometry.getAttribute(name)===a&&(a instanceof THREE.BufferAttribute?a.version:a.data.version)===version);
 const prepare=async()=>{
  if(!valid())return;
  const key=signature398(input),cached=surfaceResourceCache398.get<CacheRecord398>(key);
  if(cached&&same398(input,cached.input)){plan=cached.plan;return;}
  const result=await runEnvironment398({kind:'terrain',input},()=>!valid(),8);
  if(!valid()||result?.kind!=='terrain'||result.plan.triangles!==index.count/3||result.plan.bytes>12*1024*1024)return;
  plan=result.plan;
  const bytes=arrays398(input).reduce((n,a)=>n+a.byteLength,0)+plan.bytes+4096;
  if(bytes<=surfaceResourceCache398.limitBytes/2)surfaceResourceCache398.put(key,{input:snapshot398(input),plan},bytes);
 };
 // Initial rendering never waits for optional chunk preparation. The full
 // mesh is already complete and stays visible until every replacement exists.
 if(typeof requestAnimationFrame!=='undefined')frame=requestAnimationFrame(()=>{timer=setTimeout(()=>{void prepare().catch(()=>{});},0);});
 else timer=setTimeout(()=>{void prepare().catch(()=>{});},0);
 const getBounds=(c:TerrainChunk398)=>{let b=bounds.get(c);if(!b){b=box398(c.bounds);bounds.set(c,b);}return b;};
 const create=(c:TerrainChunk398)=>{
  let mesh=meshes.get(c);if(mesh)return mesh;
  const g=new THREE.BufferGeometry();for(const [name,a] of Object.entries(geometry.attributes))g.setAttribute(name,a);
  g.setIndex(new THREE.BufferAttribute(c.indices,1));g.boundingBox=getBounds(c).clone();g.boundingSphere=g.boundingBox.getBoundingSphere(new THREE.Sphere());
  mesh=new THREE.Mesh(g,material);mesh.name='GENESIS 39.8 sector de terreno';mesh.visible=false;mesh.frustumCulled=true;mesh.receiveShadow=terrain.receiveShadow;mesh.castShadow=terrain.castShadow;
  mesh.layers.mask=terrain.layers.mask;mesh.renderOrder=terrain.renderOrder;mesh.raycast=()=>{};terrain.add(mesh);meshes.set(c,mesh);return mesh;
 };
 const restore=()=>{if(contactMaterial&&terrain.material===contactMaterial)terrain.material=material;for(const m of meshes.values())m.visible=false;active=false;delete terrain.userData['surfaceChunks398'];};
 const view=new THREE.Matrix4(),projection=new THREE.Matrix4(),frustum=new THREE.Frustum(),worldSphere=new THREE.Sphere(),corner=new THREE.Vector3(),eye=new THREE.Vector3();
 const projected=(band:TerrainPlan398['bands'][number],camera:THREE.Camera,height:number)=>{
  const b=band.bounds;let depth=Infinity;for(let i=0;i<8;i++){corner.set(b[i&1?3:0],b[i&2?4:1],b[i&4?5:2]).applyMatrix4(view);depth=Math.min(depth,-corner.z);}
  const distance=box398(b).distanceToPoint(eye),e=band.error*terrain.matrixWorld.getMaxScaleOnAxis();
  // Deliberately conservative: require the complete annulus in front of the
  // camera and allow for vertical displacement and perspective foreshortening.
  const pixels=depth>2*e&&depth>0?4*e*Math.abs(camera.projectionMatrix.elements[5]!)*height/(2*Math.max(depth-e,1e-12)):Infinity;
  return {pixels,distance};
 };
 const update=(camera:THREE.Camera,viewportHeight:number)=>{
  if(!plan||disposed)return;
  if(!valid()||terrain.material!==material&&terrain.material!==contactMaterial){restore();plan=null;return;}
  if(!terrain.visible||!material.visible){restore();return;}
  terrain.updateWorldMatrix(true,false);camera.updateWorldMatrix(true,false);
  view.multiplyMatrices(camera.matrixWorldInverse,terrain.matrixWorld);projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(projection);
  terrain.worldToLocal(camera.getWorldPosition(eye));
  const selected:TerrainChunk398[]=[];let visibleIndices=0,visibleDraws=0,totalSelected=0;
  for(let i=0;i<plan.bands.length;i++){
   const band=plan.bands[i]!;let coarse=false;
   if(band.coarse&&camera instanceof THREE.PerspectiveCamera){const p=projected(band,camera,viewportHeight);coarse=useCoarse398(coarseStates.get(i)===true,p.pixels,p.distance,footprint);}
   coarseStates.set(i,coarse);
   for(const c of coarse?[band.coarse!]:band.fine){selected.push(c);totalSelected+=c.indices.length;
    if(frustum.intersectsSphere(getBounds(c).getBoundingSphere(worldSphere).applyMatrix4(terrain.matrixWorld))){visibleIndices+=c.indices.length;visibleDraws++;}}
  }
  const useful=(visibleDraws<=24&&visibleIndices<index.count*(active?.82:.65))||totalSelected<index.count*(active?.90:.82);
  if(!useful){restore();return;}
  // All geometry views are installed before hiding the original. Off-screen
  // views remain available for light/shadow frusta; Three performs the cull.
  try{const ready=selected.map(create);const wanted=new Set(ready);if(!contactMaterial){contactMaterial=material.clone();contactMaterial.visible=false;}
   for(const m of meshes.values()){m.visible=wanted.has(m);m.layers.mask=terrain.layers.mask;m.castShadow=terrain.castShadow;m.receiveShadow=terrain.receiveShadow;m.renderOrder=terrain.renderOrder;}
   terrain.material=contactMaterial;active=true;
   terrain.userData['surfaceChunks398']={active:true,visibleDraws,visibleTriangles:visibleIndices/3,selectedTriangles:totalSelected/3,canonicalTriangles:plan.triangles,retainedIndexBytes:plan.bytes,estimatedGpuIndexBytes:[...meshes.keys()].reduce((n,c)=>n+c.indices.byteLength,0)};
  }catch{restore();plan=null;}
 };
 return {update,dispose(){if(disposed)return;disposed=true;if(frame&&typeof cancelAnimationFrame!=='undefined')cancelAnimationFrame(frame);if(timer!==undefined)clearTimeout(timer);restore();
  for(const m of meshes.values()){terrain.remove(m);
   // These views borrow canonical attributes; Three otherwise deletes the
   // underlying GPU buffers when disposing a view of the same attribute.
   for(const name of Object.keys(m.geometry.attributes))m.geometry.deleteAttribute(name);
   m.geometry.dispose();}meshes.clear();bounds.clear();contactMaterial?.dispose();contactMaterial=null;plan=null;delete terrain.userData['surfaceChunks398'];}};
}
