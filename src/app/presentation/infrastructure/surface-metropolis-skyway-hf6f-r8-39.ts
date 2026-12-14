import * as THREE from 'three';
import {metroParcelR8} from './surface-metropolis-urban-hf6f-r8-39';
import type {MetroBuildingHF6f} from './surface-metropolis-hf6f-r1-39';
export const METRO_R8_SKYWAY_BUDGET=24;
export interface MetroSkywayEndpointR8 {readonly building:MetroBuildingHF6f;readonly base:THREE.Vector3;readonly top:THREE.Vector3}
export interface MetroSkywayR8 {readonly matrix:THREE.Matrix4;readonly up:THREE.Vector3}
/** Adjacent occupied parcels only; no skyway across a missing/wet district.
 * Ends enter the actual volumes of robust straight towers at a shared height. */
export function metroSkywaysR8(endpoints:readonly MetroSkywayEndpointR8[],spacing:number,radius:number,centre:THREE.Vector3,ground:(x:number,z:number)=>{ground:number;water:number|null}|null,maxCount:number):MetroSkywayR8[]{
 const cells=new Map<string,MetroSkywayEndpointR8>();
 for(const e of endpoints){if(e.building.shape==='CROWN'||e.building.shape==='ARCOLOGY')cells.set(metroParcelR8(e.building,spacing).id,e);}
 const results:MetroSkywayR8[]=[];
 for(const a of cells.values()){
  const c=metroParcelR8(a.building,spacing);
  for(const [di,dj] of [[1,0],[0,1]] as const){
   if(results.length>=maxCount)return results;
   const b=cells.get(`${c.i+di}/${c.j+dj}`);if(!b)continue;
   const ha=a.top.y-a.base.y,hb=b.top.y-b.base.y;
   const lo=Math.max(a.base.y+ha*.28,b.base.y+hb*.28),hi=Math.min(a.base.y+ha*.54,b.base.y+hb*.54);
   if(!Number.isFinite(lo)||!Number.isFinite(hi)||hi-lo<radius*1e-6)continue;
   const level=(lo+hi)*.5,p=a.base.clone().lerp(a.top,(level-a.base.y)/ha),q=b.base.clone().lerp(b.top,(level-b.base.y)/hb);
   const width=radius*Math.min(a.building.width,b.building.width)*.20,depth=width*.6;
   const v=q.clone().sub(p),length=v.length();if(length<=width||length>radius*spacing*1.35)continue;
   let supported=true;for(let i=1;i<4;i++){const m=p.clone().lerp(q,i/4),t=ground(m.x,m.z);if(!t||t.water!==null&&t.water>t.ground+radius*1e-8||m.y-depth< t.ground+radius*spacing*.06){supported=false;break;}}
   if(!supported)continue;
   const mid=p.clone().lerp(q,.5),rotation=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),v.normalize());
   results.push({matrix:new THREE.Matrix4().compose(mid,rotation,new THREE.Vector3(length,depth,width)),up:mid.clone().sub(centre).normalize()});
  }
 }
 return results;
}
export function attachMetroSkywaysR8(layer:THREE.Group,ways:readonly MetroSkywayR8[]){
 if(!ways.length)return null;
 const g=new THREE.BoxGeometry(1,1,1),night=new THREE.InstancedBufferAttribute(new Float32Array(ways.length),1);night.setUsage(THREE.DynamicDrawUsage);g.setAttribute('hfMetroSkyNight',night);
 const m=new THREE.MeshStandardMaterial({color:0x303743,roughness:.55,metalness:.38});
 m.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float hfMetroSkyNight; varying float vMetroSkyNight; varying vec3 vMetroSkyLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMetroSkyNight=hfMetroSkyNight; vMetroSkyLocal=position;');
  shader.fragmentShader='varying float vMetroSkyNight; varying vec3 vMetroSkyLocal;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat rail=smoothstep(0.40,0.47,abs(vMetroSkyLocal.z))*smoothstep(-0.2,0.1,vMetroSkyLocal.y); totalEmissiveRadiance+=vec3(1.0,0.13,0.018)*rail*vMetroSkyNight*1.45;');
 };
 m.customProgramCacheKey=()=> 'HF6f-R8 elevated links';
 const mesh=new THREE.InstancedMesh(g,m,ways.length);ways.forEach((v,i)=>mesh.setMatrixAt(i,v.matrix));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.name='HF6f-R8 elevated metropolitan connectors';layer.add(mesh);
 return {update(nightAt:(up:THREE.Vector3)=>number){let changed=false;ways.forEach((w,i)=>{const v=Math.fround(nightAt(w.up));if(night.getX(i)!==v){night.setX(i,v);changed=true;}});if(changed)night.needsUpdate=true;},dispose(){mesh.removeFromParent();mesh.dispose();g.dispose();m.dispose();}};
}
