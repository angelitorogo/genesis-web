/** HF10: iluminación de servicio únicamente durante la inspección de una colonia
 * confirmada. Las posiciones se derivan de las instancias ya apoyadas en suelo. */
import * as THREE from 'three';
import {colsurfN2HF7Exposure,type ColsurfN2IlluminatingSource} from './colsurf-n2-stellar-horizon-occlusion';
import type {Colvis3ColonyDetailsT7c} from './colvis3-colony-visibility-t7c';

export interface ColsurfN2HF10Binding {
 readonly site:THREE.Object3D;
 update(sources:readonly ColsurfN2IlluminatingSource[]):void;
 dispose():void;
}

/** No inventar noche si faltan fuentes fiables. Se mantiene señalización tenue. */
export function colsurfN2HF10Activity(exposure:number|null):number {
 const t=exposure===null?0:Math.max(0,Math.min(1,1-exposure));
 return .08+.92*t*t*(3-2*t);
}

export function attachColsurfN2HF10Lighting(site:THREE.Object3D,footprint:number,
 details:Colvis3ColonyDetailsT7c):ColsurfN2HF10Binding|null {
 if(!Number.isFinite(footprint)||footprint<=0)return null;
 site.updateWorldMatrix(true,true);
 const inverse=site.matrixWorld.clone().invert();
 const candidates:Array<{point:THREE.Vector3;outward:THREE.Vector3;size:number;functional:boolean}>=[];
 // Los indicadores anteriores siguen existiendo en sus LOD originales.
 // En el enclave inspeccionado comparten el balance de exposición HF7.
 const legacy=new Map<THREE.MeshBasicMaterial,number>();
 const instance=new THREE.Matrix4();
 site.traverse(object=>{
  if(!(object instanceof THREE.InstancedMesh))return;
  if(object.userData['colonialNightIndicators386c3']===true&&object.material instanceof THREE.MeshBasicMaterial){
   legacy.set(object.material,object.material.opacity);
  }
  if(object.userData['colonialVisual386c']!==true)return;
  const roles:unknown=object.userData['elementRoles'];
  if(Array.isArray(roles)&&roles.every(role=>role==='FOUNDATION'))return;
  const functional=Array.isArray(roles)&&roles.some(role=>['ACCESS','MAIN_MODULE','PRESSURIZED_DOME','TECH_NODE','AUXILIARY'].includes(role));
  object.geometry.computeBoundingBox();
  const bounds=object.geometry.boundingBox;
  const vertices=object.geometry.getAttribute('position');
  if(!bounds||!vertices||!vertices.count)return;
  const center=bounds.getCenter(new THREE.Vector3());
  // Elegir un vértice real del techo, no un punto en el aire de su caja envolvente.
  const roof=new THREE.Vector3(),facade=new THREE.Vector3();
  let best=-Infinity,sideBest=-Infinity;
  const height=Math.max(1e-8,bounds.max.y-bounds.min.y);
  const depth=Math.max(1e-8,bounds.max.z-bounds.min.z);
  for(let i=0;i<vertices.count;i++){
   const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
   const score=y-.12*Math.hypot(x-center.x,z-center.z);
   if(score>best){best=score;roof.set(x,y,z);}
  }
  // Centro de un triángulo real de fachada: evita colocar el emisor en el
  // extremo inferior de una caja cuyos únicos vértices están arriba/abajo.
  const indices=object.geometry.getIndex();
  const triangleCount=Math.floor((indices?.count??vertices.count)/3);
  for(let i=0;i<triangleCount;i++){
   const a=indices?indices.getX(3*i):3*i;
   const b=indices?indices.getX(3*i+1):3*i+1;
   const c=indices?indices.getX(3*i+2):3*i+2;
   const x=(vertices.getX(a)+vertices.getX(b)+vertices.getX(c))/3;
   const y=(vertices.getY(a)+vertices.getY(b)+vertices.getY(c))/3;
   const z=(vertices.getZ(a)+vertices.getZ(b)+vertices.getZ(c))/3;
   const h=(y-bounds.min.y)/height;
   if(h<.2||h>.85)continue;
   const sideScore=(z-center.z)/depth-1.6*Math.abs(h-.48);
   if(sideScore>sideBest){sideBest=sideScore;facade.set(x,y,z);}
  }
  const meshToSite=inverse.clone().multiply(object.matrixWorld);
  for(let i=0;i<object.count;i++){
   object.getMatrixAt(i,instance);
   const transform=meshToSite.clone().multiply(instance);
   const point=roof.clone().applyMatrix4(transform);
   const size=bounds.clone().applyMatrix4(transform).getSize(new THREE.Vector3()).length();
   if(!Number.isFinite(size)||size<=0||![point.x,point.y,point.z].every(Number.isFinite))continue;
   candidates.push({point,outward:new THREE.Vector3(0,1,0).transformDirection(transform),size,functional});
   if(functional&&Number.isFinite(sideBest)){
    const side=facade.clone().applyMatrix4(transform);
    const outward=new THREE.Vector3(facade.x-center.x,0,facade.z-center.z);
    if(outward.lengthSq()>1e-12&&[side.x,side.y,side.z].every(Number.isFinite)){
     candidates.push({point:side,outward:outward.transformDirection(transform),size:size*.8,functional});
    }
   }
  }
 });
 if(!candidates.length)return null;
 candidates.sort((a,b)=>Number(b.functional)-Number(a.functional)||b.size-a.size);
 const budget=Math.min(16,Math.max(4,details.lampBudget));
 const selected:typeof candidates=[];
 for(const c of candidates){
  if(selected.length>=budget)break;
  if(selected.some(s=>s.point.distanceTo(c.point)<footprint*.045))continue;
  selected.push(c);
 }
 const group=new THREE.Group();group.name='COLSURF.N2-HF10 luminarias de servicio';
 const geometry=new THREE.SphereGeometry(1,8,6);
 const material=new THREE.MeshBasicMaterial({color:details.lampHex,toneMapped:false,
  transparent:true,opacity:.08,depthTest:true,depthWrite:false});
 const lamps=new THREE.InstancedMesh(geometry,material,selected.length);
 lamps.name='COLSURF.N2-HF10 emisores sobre módulos';lamps.frustumCulled=false;
 const transform=new THREE.Matrix4(),rotation=new THREE.Quaternion();
 selected.forEach((c,i)=>{
  const radius=Math.min(footprint*.022,Math.max(footprint*.007,c.size*.045));
  transform.compose(c.point.clone().addScaledVector(c.outward,radius*.7),rotation,new THREE.Vector3(radius,radius,radius));
  lamps.setMatrixAt(i,transform);
 });
 lamps.instanceMatrix.needsUpdate=true;group.add(lamps);
 // Dos focos como máximo, alcance local y sin coste de mapas de sombras.
 const lights:THREE.PointLight[]=[];
 const anchors=[selected[0]!,...selected.slice(1).sort((a,b)=>b.point.distanceTo(selected[0]!.point)-a.point.distanceTo(selected[0]!.point)).slice(0,1)];
 for(const anchor of anchors){
  const light=new THREE.PointLight(details.lampHex,0,footprint*.55,0);
  light.name='COLSURF.N2-HF10 foco funcional';
  light.position.copy(anchor.point).add(new THREE.Vector3(0,footprint*.055,0));
  group.add(light);lights.push(light);
 }
 site.add(group);
 const up=new THREE.Vector3(),q=new THREE.Quaternion();
 let disposed=false;
 return {site,update(sources){
  if(disposed)return;
  site.getWorldQuaternion(q);up.set(0,1,0).applyQuaternion(q);
  const exposure=colsurfN2HF7Exposure(up,sources,true);
  const activity=colsurfN2HF10Activity(exposure);
  material.opacity=activity;
  for(const previous of legacy.keys())previous.opacity=activity;
  for(const light of lights)light.intensity=.85*(activity-.08)/.92;
 },dispose(){
  if(disposed)return;disposed=true;site.remove(group);
  for(const [previous,opacity] of legacy)previous.opacity=opacity;
  lamps.dispose();geometry.dispose();material.dispose();
  for(const light of lights)light.dispose();
 }};
}
