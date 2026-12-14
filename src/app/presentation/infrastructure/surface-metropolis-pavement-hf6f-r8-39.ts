import * as THREE from 'three';
import {attachMetroStreetHazeR8} from './surface-metropolis-street-haze-hf6f-r8-39';
import {metroFabricR8,metroTileVertexR8,METRO_R8_SUBDIVISIONS,METRO_R8_STREET_GLSL,type MetroUrbanLayoutR8,type MetroParcelR8} from './surface-metropolis-urban-hf6f-r8-39';
import type {MetroBuildingHF6f} from './surface-metropolis-hf6f-r1-39';
import type {UrbanDirectionHF5} from './surface-urban-network-hf5-39';
type MetroContactR8={ground:number;water:number|null};
/** Surface-only resource. One opaque draw per city, no extra point lights,
 * no screen-wide bloom, no changes to terrain or existing road meshes. */
export function attachMetroPavementR8(layer:THREE.Group,layout:MetroUrbanLayoutR8,built:readonly MetroBuildingHF6f[],radius:number,
 point:(d:UrbanDirectionHF5)=>THREE.Vector3,contact:(x:number,z:number)=>MetroContactR8|null,
 radial:(d:UrbanDirectionHF5)=>THREE.Vector3,planned?:readonly MetroParcelR8[],near=true,clearance?:(a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3)=>number,streetHaze=false){
 const allowed=planned?new Set(planned.map(c=>c.id)):null;
 const cells=metroFabricR8(built,layout.spacing).filter(c=>!allowed||allowed.has(c.id)),n=near?METRO_R8_SUBDIVISIONS:2;
 if(!cells.length)return null;
 const positions:number[]=[],grid:number[]=[],indices:number[]=[],cache=new Map<string,number>(),correction=new Map<number,number>();
 let exactChecks=0;
 const a3=new THREE.Vector3(),b3=new THREE.Vector3(),c3=new THREE.Vector3();
 function vertex(cell:typeof cells[number],i:number,j:number):number{
  const v=metroTileVertexR8(layout,cell,i,j,n),key=`${v.u}/${v.v}`,old=cache.get(key);if(old!==undefined)return old;
  const p=point(v.direction),t=contact(p.x,p.z);
  if(!t||!Number.isFinite(t.ground)||t.water!==null&&(!Number.isFinite(t.water)||t.water>t.ground+radius*1e-8)){cache.set(key,-1);return -1;}
  // Below the existing HF5 carriageway lift: old interurban roads stay visible.
  const index=positions.length/3;positions.push(p.x,t.ground+radius*1.1e-6,p.z);grid.push(v.u,v.v);cache.set(key,index);return index;
 }
 for(const cell of cells)for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const a=vertex(cell,i,j),b=vertex(cell,i+1,j),c=vertex(cell,i,j+1),d=vertex(cell,i+1,j+1);
  // Do not fill missing/wet cells or bridge water with an invented plaza.
  if(Math.min(a,b,c,d)<0)continue;
  // Midpoint support also rejects narrow water crossings. Use shared
  // corrections on neighboring triangles instead of overlapping decals.
  const middle=point(metroTileVertexR8(layout,cell,i+.5,j+.5,n).direction),t=contact(middle.x,middle.z);
  if(!t||!Number.isFinite(t.ground)||t.water!==null&&(!Number.isFinite(t.water)||t.water>t.ground+radius*1e-8))continue;
  const average=(positions[a*3+1]!+positions[b*3+1]!+positions[c*3+1]!+positions[d*3+1]!)/4;
  let lift=Math.max(0,t.ground+radius*1.1e-6-average);
  const ys=[positions[a*3+1]!,positions[b*3+1]!,positions[c*3+1]!,positions[d*3+1]!];
  // Reuse the actual terrain index for rough nearby segments, within a
  // bounded budget. Smooth and distant surfaces use the midpoint support.
  if(near&&clearance&&exactChecks<4096&&(Math.max(...ys)-Math.min(...ys)>radius*4e-6||lift>radius*5e-7)){
   const first=clearance(a3.fromArray(positions,a*3),b3.fromArray(positions,b*3),c3.fromArray(positions,c*3));
   const second=clearance(a3.fromArray(positions,b*3),b3.fromArray(positions,d*3),c3.fromArray(positions,c*3));
   exactChecks+=2;
   if(Number.isFinite(first)&&Number.isFinite(second))lift=Math.max(lift,first+radius*1e-7,second+radius*1e-7);
  }
  // Do not turn a steep ridge into a gigantic raised platform.
  if(lift>radius*5e-6)continue;
  if(lift>0)for(const k of [a,b,c,d])correction.set(k,Math.max(correction.get(k)??0,lift));
  const x1=positions[b*3]!-positions[a*3]!,z1=positions[b*3+2]!-positions[a*3+2]!;
  const x2=positions[c*3]!-positions[a*3]!,z2=positions[c*3+2]!-positions[a*3+2]!;
  if(z1*x2-x1*z2>=0)indices.push(a,b,c,b,d,c);else indices.push(a,c,b,b,c,d);
 }
 if(!indices.length)return null;
 for(const [k,lift] of correction)positions[k*3+1]!+=lift;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('hfMetroR8Grid',new THREE.Float32BufferAttribute(grid,2));g.setIndex(indices);g.computeVertexNormals();
 const u0=Math.min(...cells.map(c=>c.i)),u1=Math.max(...cells.map(c=>c.i+1)),v0=Math.min(...cells.map(c=>c.j)),v1=Math.max(...cells.map(c=>c.j+1));
 const normals=[[u0,v0],[u1,v0],[u0,v1],[u1,v1]].map(([u,v])=>radial(layout.at(u!*layout.spacing,v!*layout.spacing)));
 const gain={value:new THREE.Vector4()},bounds={value:new THREE.Vector4(u0,v0,u1,v1)};const material=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.65,metalness:.18,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-.5,polygonOffsetUnits:-1});
 material.onBeforeCompile=shader=>{
  shader.uniforms['uMetroR8Night']=gain;shader.uniforms['uMetroR8Bounds']=bounds;
  shader.vertexShader='attribute vec2 hfMetroR8Grid; varying vec2 vMetroR8Grid;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMetroR8Grid=hfMetroR8Grid;');
  shader.fragmentShader=METRO_R8_STREET_GLSL+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nMetroR8Surface metroR8Packed=metroR8Surface(); diffuseColor.rgb*=metroR8Packed.albedo;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=metroR8Packed.radiance;');
 };
 material.customProgramCacheKey=()=> 'HF6f-R8 warm city pavement';
 const mesh=new THREE.Mesh(g,material);mesh.name='HF6f-R8 metropolitan streets and blocks';mesh.userData['hf6fR8Cells']=cells.length;mesh.userData['hf6fR8ExactTerrainChecks']=exactChecks;layer.add(mesh);
 const haze=attachMetroStreetHazeR8(layer,g,radius*layout.spacing,gain,bounds,streetHaze);
 return {mesh,hasStreetHaze:!!haze,update(nightAt:(up:THREE.Vector3)=>number){for(let i=0;i<4;i++)gain.value.setComponent(i,Math.max(0,Math.min(1,nightAt(normals[i]!))));mesh.userData['hf6fR8Night']=(gain.value.x+gain.value.y+gain.value.z+gain.value.w)/4;haze?.update();},dispose(){haze?.dispose();mesh.removeFromParent();g.dispose();material.dispose();}};
}
