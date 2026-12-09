/** Local realization of the existing VIDA light atlas and urban graph. No
 * scientific records, heightfield, or orbital atlas are mutated. */
import * as THREE from 'three';
import type {Vida38DayUrbanPlan386a,Vida38DayUrbanRaster386a} from './vida38-day-urban-38-6a';
import {surfaceLightCatalog39,surfaceLightDetail39,surfaceLightDirection39,surfaceArtificialNight39,surfaceSettlementHash39} from './surface-settlement-catalog-39';
import type {ColsurfN2IlluminatingSource} from './colsurf-n2-stellar-horizon-occlusion';
export interface SurfaceSettlementContact39 {ground:number;water:number|null}
export interface SurfaceSettlementBinding39 {readonly count:number;update(sources:readonly ColsurfN2IlluminatingSource[],camera:THREE.Camera):void;dispose():void}
const UP=new THREE.Vector3(0,1,0);
const unit=(seed:number,i:number)=>surfaceSettlementHash39(`${seed}/${i}`)/4294967296;
export function attachSurfaceSettlements39(site:THREE.Group,surface:THREE.Mesh,radius:number,footprint:number,
 plan:Vida38DayUrbanPlan386a|null,atlas:Vida38DayUrbanRaster386a|null,
 originalUrban:THREE.Group|null,nativeSites:readonly THREE.Group[],colonies:readonly THREE.Group[],
 contact:(x:number,z:number)=>SurfaceSettlementContact39|null):SurfaceSettlementBinding39 {
 const layer=new THREE.Group();layer.name='39.4 reconstructed settlements and roads (not observed)';site.add(layer);
 const resources:{dispose():void}[]=[],restore:(()=>void)[]=[];
 const beforeUrban=originalUrban?.visible;if(originalUrban){originalUrban.visible=false;restore.push(()=>{originalUrban.visible=beforeUrban!;});}
 site.updateWorldMatrix(true,false);surface.updateWorldMatrix(true,false);
 const bodyToSite=site.matrixWorld.clone().invert().multiply(surface.matrixWorld);
 const centre=new THREE.Vector3().setFromMatrixPosition(bodyToSite);
 const observer=surface.worldToLocal(site.getWorldPosition(new THREE.Vector3())).normalize();
 // The sphere geometry may use native radius with a scaled mesh. Use the
 // actual geometry radius rather than applying the scene radius twice.
 surface.geometry.computeBoundingSphere();const nativeRadius=surface.geometry.boundingSphere?.radius??radius;
 const bodyPoint=(d:THREE.Vector3)=>d.clone().multiplyScalar(nativeRadius).applyMatrix4(bodyToSite);
 const wet=(v:SurfaceSettlementContact39)=>v.water!==null&&v.water>v.ground+radius*1e-8;
 const boxes:THREE.Matrix4[]=[],foundations:THREE.Matrix4[]=[],windows:THREE.Matrix4[]=[],windowUp:THREE.Vector3[]=[],lampPoints:THREE.Vector3[]=[];
 const palette:THREE.Color[]=[];
 const box=new THREE.BoxGeometry(1,1,1),blockMat=new THREE.MeshStandardMaterial({color:0x9ca9ad,roughness:.72,metalness:.22}),baseMat=new THREE.MeshStandardMaterial({color:0x777e81,roughness:.96}),windowMat=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false});
 resources.push(box,blockMat,baseMat,windowMat);
 const colonyPoints=colonies.map(c=>site.worldToLocal(c.getWorldPosition(new THREE.Vector3())));
 const nearColony=(p:THREE.Vector3)=>colonyPoints.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<footprint*4);
 const visibleDirection=(d:THREE.Vector3)=>observer.dot(d)>.78;
 function block(p:THREE.Vector3,w:number,h:number,seed:number):boolean{
  if(nearColony(p))return false;
  const q=new THREE.Quaternion().setFromUnitVectors(UP,p.clone().sub(centre).normalize());
  q.multiply(new THREE.Quaternion().setFromAxisAngle(UP,unit(seed,0)*Math.PI*2));
  let hi=-Infinity,lo=Infinity;
  for(const a of [-.5,0,.5])for(const b of [-.5,0,.5]){
   const delta=new THREE.Vector3(a*w,0,b*w).applyQuaternion(q);
   const t=contact(p.x+delta.x,p.z+delta.z);if(!t||wet(t))return false;
   hi=Math.max(hi,t.ground-delta.y);lo=Math.min(lo,t.ground-delta.y);
  }
  if(hi-lo>w*1.25)return false;
  const origin=new THREE.Vector3(p.x,hi,p.z),up=UP.clone().applyQuaternion(q);
  boxes.push(new THREE.Matrix4().compose(origin.clone().addScaledVector(up,h/2),q,new THREE.Vector3(w,h,w)));
  if(hi-lo>radius*1e-8){
   // Cimentación vertical de sección rectangular, se entierra levemente.
   const depth=(hi-lo+radius*2e-8)/Math.max(.1,up.y);
   foundations.push(new THREE.Matrix4().compose(origin.clone().addScaledVector(up,-depth/2),q,new THREE.Vector3(w,depth,w)));
  }
  const face=origin.clone().add(new THREE.Vector3(0,h*.66,w*.505).applyQuaternion(q));
  windows.push(new THREE.Matrix4().compose(face,q,new THREE.Vector3(w*.65,h*.13,w*.025)));
  windowUp.push(up);palette.push(new THREE.Color(unit(seed,9)<.25?0xffdca2:0xb8e6ff));
  lampPoints.push(face);return true;
 }
 function cluster(d:THREE.Vector3,seed:number,size:number,count:number):void{
  if(!visibleDirection(d))return;const p=bodyPoint(d);
  for(let i=0;i<count;i++){
   const a=unit(seed,i+13)*Math.PI*2,r=i===0?0:size*(1+unit(seed,i+47)*2);
   const pt=p.clone().add(new THREE.Vector3(Math.cos(a)*r,0,Math.sin(a)*r));
   block(pt,size*(.48+unit(seed,i+61)*.5),size*(.6+unit(seed,i+89)*(plan?.tier==='VERY_ADVANCED'?2.4:1.2)),seed^i);
  }
 }
 if(plan){
  for(const c of plan.clusters){const d=new THREE.Vector3(...surfaceLightDirection39(c.latitudeRadians,c.longitudeRadians));
   cluster(d,c.seedUint32,radius*(c.kind==='CORE'?.0011:c.kind==='SECONDARY'?.0008:.00055),c.kind==='CORE'?9:5);
  }
  if(atlas){
   const near:{d:THREE.Vector3;seed:number;distance:number}[]=[];
   for(const a of plan.lightAnchors39??surfaceLightCatalog39(plan.bodyStorageKey,atlas)){
    const d=new THREE.Vector3(...surfaceLightDirection39(a.latitude,a.longitude));
    if(observer.dot(d)<Math.cos(.045))continue;
    for(const detail of surfaceLightDetail39(a,atlas.width,atlas.height,7)){
     const n=new THREE.Vector3(...surfaceLightDirection39(detail.latitude,detail.longitude)),dist=observer.angleTo(n);
     if(dist<.026)near.push({d:n,seed:detail.seed,distance:dist});
    }
   }
   near.sort((a,b)=>a.distance-b.distance||a.seed-b.seed);
   for(const a of near.slice(0,120))cluster(a.d,a.seed,radius*.000055,3);
  }
 }
 // Retain original native VIDA architecture, adapting each part in its
 // original frame; confirmed colonial sites remain under COLSURF/AQUA support.
 for(const native of nativeSites){
  const saved=native.visible;restore.push(()=>{native.visible=saved;});
  const d=surface.worldToLocal(native.getWorldPosition(new THREE.Vector3())).normalize();
  if(!visibleDirection(d)){native.visible=false;continue;}
  native.updateWorldMatrix(true,true);
  const invSite=site.matrixWorld.clone().invert();
  const toActive=invSite.clone().multiply(native.matrixWorld);
  const origin=new THREE.Vector3().setFromMatrixPosition(toActive);
  const base=contact(origin.x,origin.z);
  if(!base||wet(base)){native.visible=false;continue;}
  const previous=native.position.clone();restore.push(()=>{native.position.copy(previous);native.updateWorldMatrix(true,true);});
  const world=site.localToWorld(new THREE.Vector3(origin.x,base.ground,origin.z));
  native.position.copy(native.parent!.worldToLocal(world));native.updateWorldMatrix(true,true);
  native.traverse(o=>{
   if(!(o instanceof THREE.Mesh))return;
   o.geometry.computeBoundingBox();const bound=o.geometry.boundingBox;if(!bound)return;
   const frame=invSite.clone().multiply(o.matrixWorld),inverse=frame.clone().invert();
   const nframe=native.matrixWorld.clone().invert().multiply(o.matrixWorld);
   const count=o instanceof THREE.InstancedMesh?o.count:1;
   for(let i=0;i<count;i++){
    const m=new THREE.Matrix4();if(o instanceof THREE.InstancedMesh)o.getMatrixAt(i,m);
    const bounds=bound.clone().applyMatrix4(frame.clone().multiply(m));
    const nativeBounds=bound.clone().applyMatrix4(nframe.clone().multiply(m));
    let hi=-Infinity,lo=Infinity,valid=true;
    for(const x of [bounds.min.x,(bounds.min.x+bounds.max.x)/2,bounds.max.x])for(const z of [bounds.min.z,(bounds.min.z+bounds.max.z)/2,bounds.max.z]){
     const t=contact(x,z);if(!t||wet(t)){valid=false;break;}hi=Math.max(hi,t.ground);lo=Math.min(lo,t.ground);
    }
    if(!valid){if(o instanceof THREE.InstancedMesh){o.setMatrixAt(i,new THREE.Matrix4().makeScale(0,0,0));restore.push(()=>{o.setMatrixAt(i,m);o.instanceMatrix.needsUpdate=true;});o.instanceMatrix.needsUpdate=true;}else{const visible=o.visible;o.visible=false;restore.push(()=>{o.visible=visible;});}continue;}
    const lift=Math.max(0,nativeBounds.min.y),dy=hi+lift-bounds.min.y;
    if(o instanceof THREE.InstancedMesh){
     const p=new THREE.Vector3().setFromMatrixPosition(m).applyMatrix4(frame);p.y+=dy;p.applyMatrix4(inverse);o.setMatrixAt(i,m.clone().setPosition(p));o.instanceMatrix.needsUpdate=true;
     restore.push(()=>{o.setMatrixAt(i,m);o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();});
    }else{
     const old=o.position.clone(),p=site.worldToLocal(o.getWorldPosition(new THREE.Vector3()));p.y+=dy;o.position.copy(o.parent!.worldToLocal(site.localToWorld(p)));restore.push(()=>{o.position.copy(old);});
    }
    if(lift<radius*.0001&&hi-lo>radius*1e-8)foundations.push(new THREE.Matrix4().compose(new THREE.Vector3((bounds.min.x+bounds.max.x)/2,(lo+hi)/2,(bounds.min.z+bounds.max.z)/2),new THREE.Quaternion(),new THREE.Vector3(bounds.max.x-bounds.min.x,hi-lo+radius*2e-8,bounds.max.z-bounds.min.z)));
   }
   if(o instanceof THREE.InstancedMesh)o.computeBoundingSphere();
  });
 }
 // Retain geographical endpoints and sample both sides + centre. Reject
 // wet/steep spans instead of drawing a suspended chord or a fake bridge.
 const roadPositions:number[]=[];
 if(plan)for(const link of plan.links){
  const a=plan.clusters[link.from],b=plan.clusters[link.to];if(!a||!b)continue;
  const da=new THREE.Vector3(...surfaceLightDirection39(a.latitudeRadians,a.longitudeRadians)),db=new THREE.Vector3(...surfaceLightDirection39(b.latitudeRadians,b.longitudeRadians));
  if(!visibleDirection(da)&&!visibleDirection(db))continue;
  const pa=bodyPoint(da),pb=bodyPoint(db);const tangent=pb.clone().sub(pa);tangent.y=0;if(tangent.lengthSq()<1e-15)continue;
  const side=new THREE.Vector3(-tangent.z,0,tangent.x).normalize().multiplyScalar(radius*.00009);
  const steps=Math.min(1000,Math.max(8,Math.ceil(da.angleTo(db)/.0004)));
  let previous:THREE.Vector3[]|null=null;
  for(let i=0;i<=steps;i++){
   const d=da.clone().lerp(db,i/steps).normalize();if(!visibleDirection(d)){previous=null;continue;}
   const p=bodyPoint(d),row:THREE.Vector3[]=[];
   for(const k of [-1,0,1]){const v=p.clone().addScaledVector(side,k),t=contact(v.x,v.z);if(!t||wet(t))break;v.y=t.ground+radius*2e-7;row.push(v);}
   if(row.length!==3){previous=null;continue;}
   if(previous){const distance=Math.hypot(row[1]!.x-previous[1]!.x,row[1]!.z-previous[1]!.z);
    if(distance>0&&row.every((v,j)=>{
     const a=previous![j]!,mid=a.clone().lerp(v,.5),t=contact(mid.x,mid.z);
     return !!t&&!wet(t)&&Math.abs(v.y-a.y)<distance*.32&&Math.abs(mid.y-t.ground)<radius*5e-6;
    })){
     for(let j=0;j<2;j++)for(const v of [previous[j]!,row[j]!,previous[j+1]!,previous[j+1]!,row[j]!,row[j+1]!])roadPositions.push(v.x,v.y,v.z);
    }
   }previous=row;
  }
 }
 function instances(matrices:readonly THREE.Matrix4[],material:THREE.Material):THREE.InstancedMesh|null{
  if(!matrices.length)return null;const m=new THREE.InstancedMesh(box,material,matrices.length);matrices.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();layer.add(m);resources.push(m);return m;
 }
 instances(boxes,blockMat);instances(foundations,baseMat);const lights=instances(windows,windowMat);
 if(roadPositions.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(roadPositions,3));g.computeVertexNormals();const mat=new THREE.MeshStandardMaterial({color:0x51585e,roughness:.93,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});layer.add(new THREE.Mesh(g,mat));resources.push(g,mat);}
 const pointLights=Array.from({length:Math.min(4,lampPoints.length)},()=>{const l=new THREE.PointLight(0xc8e5ff,0, radius*.00065,2);layer.add(l);resources.push(l);return l;});
 const worldUp=new THREE.Vector3(),color=new THREE.Color(),cameraLocal=new THREE.Vector3();
 let disposed=false;
 return {count:boxes.length,update(sources,camera){if(disposed||!lights)return;
  const gains=windowUp.map((up,i)=>{worldUp.copy(up).transformDirection(site.matrixWorld);const night=surfaceArtificialNight39(worldUp.toArray(),sources);lights.setColorAt(i,color.copy(palette[i]!).multiplyScalar(.035+.965*night));return night;});
  if(lights.instanceColor)lights.instanceColor.needsUpdate=true;
  cameraLocal.copy(camera.getWorldPosition(new THREE.Vector3()));site.worldToLocal(cameraLocal);
  const nearest=lampPoints.map((p,i)=>({i,d:p.distanceToSquared(cameraLocal)})).sort((a,b)=>a.d-b.d).slice(0,pointLights.length);
  pointLights.forEach((l,j)=>{const entry=nearest[j];if(!entry){l.intensity=0;return;}l.position.copy(lampPoints[entry.i]!);l.intensity=(radius*.00010)**2*2*(gains[entry.i]??0);});
 },dispose(){if(disposed)return;disposed=true;for(let i=restore.length-1;i>=0;i--)restore[i]!();layer.removeFromParent();resources.forEach(r=>r.dispose());}};
}
