/** Local realization of the existing VIDA light atlas and urban graph. No
 * scientific records, heightfield, or orbital atlas are mutated. */
import * as THREE from 'three';
import {createUrbanFacadeSamplerHF3} from './urban-facade-lights-hf3-39';
import {nativeSurfaceScaleHF6c} from './surface-native-scale-hf6c-39';
import type {Vida38DayUrbanPlan386a,Vida38DayUrbanRaster386a} from './vida38-day-urban-38-6a';
import {surfaceLightCatalog39,surfaceLightDirection39,surfaceArtificialNightXYZ39,surfaceSettlementHash39} from './surface-settlement-catalog-39';
import {buildUrbanNetworkHF5,urbanRoadsHF5,urbanAngleHF5,urbanArcHF5,urbanVisibleArcsHF5,urbanDetailsHF5,urbanDetailRoadsHF5,urbanBuildingsHF5,urbanDirectionKeyHF5,urbanRoadHalfWidthHF5,resolveUrbanCivilizationProfileHF6,type UrbanApproachHF5,type UrbanRoadHF5,type UrbanDirectionHF5,type UrbanCivilizationProfileHF6,type UrbanCivilizationLineageHF6,type UrbanBuildingHF5} from './surface-urban-network-hf5-39';
import type {ColsurfN2IlluminatingSource} from './colsurf-n2-stellar-horizon-occlusion';
export interface SurfaceSettlementContact39 {ground:number;water:number|null}
export interface SurfaceSettlementBinding39 {readonly count:number;update(sources:readonly ColsurfN2IlluminatingSource[],camera:THREE.Camera):void;dispose():void}
export interface SurfaceSettlementStyleHint39 {readonly tier?:string|null;readonly lineage?:string|null}
const UP=new THREE.Vector3(0,1,0);
const unit=(seed:number,i:number)=>surfaceSettlementHash39(`${seed}/${i}`)/4294967296;
function profilePaletteHF6(profile:UrbanCivilizationProfileHF6){
 switch(profile){
  case 'ADVANCED_HUMANOID':return {main:0x9ba8b5,accent:0xc4ced6,port:0x7d8993,base:0x70777c,windows:[0xbfe8ff,0xffdfab],lineage:'HUMANOID' as UrbanCivilizationLineageHF6};
  case 'VERY_ADVANCED_HUMANOID':return {main:0x90a3ba,accent:0xd9e3ec,port:0x7a8793,base:0x717a82,windows:[0xb8f4ff,0xffe5b8],lineage:'HUMANOID' as UrbanCivilizationLineageHF6};
  case 'ADVANCED_REPTILIAN':return {main:0x707964,accent:0x94886f,port:0x7c6d5d,base:0x656258,windows:[0xe3d18a,0xa8ffc5],lineage:'REPTILIAN' as UrbanCivilizationLineageHF6};
  case 'VERY_ADVANCED_REPTILIAN':return {main:0x7a735e,accent:0xa1926f,port:0x8b7a67,base:0x696051,windows:[0xffd891,0xd1f6b0],lineage:'REPTILIAN' as UrbanCivilizationLineageHF6};
  case 'ADVANCED_INSECTOID':return {main:0x73826f,accent:0xb08c4d,port:0x85755f,base:0x676657,windows:[0xffd86f,0xcff5b1],lineage:'INSECTOID' as UrbanCivilizationLineageHF6};
  case 'VERY_ADVANCED_INSECTOID':return {main:0x78856f,accent:0xca9b4d,port:0x8a7b63,base:0x6d6b5d,windows:[0xffd96f,0xc3ffe6],lineage:'INSECTOID' as UrbanCivilizationLineageHF6};
 }
}
export function attachSurfaceSettlements39(site:THREE.Group,surface:THREE.Mesh,radius:number,footprint:number,
 plan:Vida38DayUrbanPlan386a|null,atlas:Vida38DayUrbanRaster386a|null,
 originalUrban:THREE.Group|null,nativeSites:readonly THREE.Group[],colonies:readonly THREE.Group[],
 contact:(x:number,z:number)=>SurfaceSettlementContact39|null,styleHint:SurfaceSettlementStyleHint39|null=null,roadClearance?:(a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3)=>number):SurfaceSettlementBinding39 {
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
 const windows:THREE.Matrix4[]=[],windowUp:THREE.Vector3[]=[],lampPoints:THREE.Vector3[]=[];
 const roadLights:THREE.Matrix4[]=[],roadLightUp:THREE.Vector3[]=[],roadLightPalette:THREE.Color[]=[];
 const routeBindings:{gain:THREE.BufferAttribute;normals:Float32Array;enabled:number[]}[]=[];
 let buildingCount=0;
 const palette:THREE.Color[]=[];
 const buildingStyles:UrbanBuildingHF5['style'][]=[];
 const profile=resolveUrbanCivilizationProfileHF6(plan?.tier??styleHint?.tier,styleHint?.lineage);
 const colors=profilePaletteHF6(profile);
 const box=new THREE.BoxGeometry(1,1,1),hexPrism=new THREE.CylinderGeometry(.5,.5,1,6),octPrism=new THREE.CylinderGeometry(.34,.52,1,8),hive=new THREE.SphereGeometry(.5,10,8);
 const mainMat=new THREE.MeshStandardMaterial({color:colors.main,roughness:.72,metalness:profile.startsWith('VERY_')?.38:.22});
 const accentMat=new THREE.MeshStandardMaterial({color:colors.accent,roughness:.66,metalness:profile.startsWith('VERY_')?.44:.28});
 const portMat=new THREE.MeshStandardMaterial({color:colors.port,roughness:.78,metalness:profile.startsWith('VERY_')?.40:.26});
 const baseMat=new THREE.MeshStandardMaterial({color:colors.base,roughness:.96});
 const windowMat=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false});
 const roadLightMat=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false,transparent:true});
 resources.push(box,hexPrism,octPrism,hive,mainMat,accentMat,portMat,baseMat,windowMat,roadLightMat);
 const colonyPoints=colonies.map(c=>site.worldToLocal(c.getWorldPosition(new THREE.Vector3())));
 const nearColony=(p:THREE.Vector3)=>colonyPoints.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<footprint*4);
 const visibleDirection=(d:THREE.Vector3)=>observer.dot(d)>.78;
 const directionOf=(g:THREE.Group):UrbanDirectionHF5=>surface.worldToLocal(g.getWorldPosition(new THREE.Vector3())).normalize().toArray();
 const network=buildUrbanNetworkHF5(plan,atlas,[...nativeSites.map(directionOf),...colonies.map(directionOf)]);
 const routes:UrbanRoadHF5[]=urbanRoadsHF5(network);
 type SurfaceRoadHF3=UrbanRoadHF5 & {readonly continuousAccessHF3?:boolean};
 const streets:SurfaceRoadHF3[]=[],approaches=new Map<string,UrbanApproachHF5[]>();
 const register=(road:UrbanRoadHF5)=>{for(const [a,b] of [[road.a,road.b],[road.b,road.a]] as const){const key=urbanDirectionKeyHF5(a),list=approaches.get(key)??[];list.push({direction:b,halfWidth:urbanRoadHalfWidthHF5(road.kind)});approaches.set(key,list);}};
 routes.forEach(register);
 const asDirection=(d:THREE.Vector3):UrbanDirectionHF5=>d.toArray();
 const buildingBuckets:{name:string;geometry:THREE.BufferGeometry;material:THREE.Material;matrices:THREE.Matrix4[]}[]=[
  {name:'HF6 humanoid/reptilian main volumes',geometry:box,material:mainMat,matrices:[]},
  {name:'HF6 civic/accent volumes',geometry:box,material:accentMat,matrices:[]},
  {name:'HF6 transport/spaceport structures',geometry:box,material:portMat,matrices:[]},
  {name:'HF6 spires',geometry:octPrism,material:accentMat,matrices:[]},
  {name:'HF6 hive domes',geometry:colors.lineage==='INSECTOID'?hive:hexPrism,material:accentMat,matrices:[]},
 ];
 const foundations:THREE.Matrix4[]=[];
 const bucketIndex=(style:UrbanBuildingHF5['style'])=>style==='PORT'||style==='PLATFORM'?2:style==='SPIRE'?3:style==='HIVE'?4:style==='CIVIC'?1:0;
 const facadeSampler=createUrbanFacadeSamplerHF3();resources.push(facadeSampler);
 function facadeLights(geometry:THREE.BufferGeometry,frame:THREE.Matrix4,seed:number,style:UrbanBuildingHF5['style'],buildingProfile=profile):void{
  const buildingColors=profilePaletteHF6(buildingProfile);
  const panels=facadeSampler.sample(geometry,frame,radius,buildingColors.lineage,buildingProfile.startsWith('VERY_'),style==='PORT'||style==='PLATFORM');
  for(const [i,panel] of panels.entries()){
   const pos=new THREE.Vector3().setFromMatrixPosition(panel);
   const ground=contact(pos.x,pos.z);if(!ground||pos.y<=ground.ground)continue;
   windows.push(panel);windowUp.push(pos.clone().sub(centre).normalize());
   const [cool,warm]=buildingColors.windows;palette.push(new THREE.Color(unit(seed,i)<.25?warm:cool));
   lampPoints.push(pos);buildingStyles.push(style);
  }
 }
 function block(p:THREE.Vector3,w:number,h:number,d:number,seed:number,style:UrbanBuildingHF5['style'],yaw:number):boolean{
  if(nearColony(p))return false;
  const q=new THREE.Quaternion().setFromUnitVectors(UP,p.clone().sub(centre).normalize());
  q.multiply(new THREE.Quaternion().setFromAxisAngle(UP,yaw));
  let hi=-Infinity,lo=Infinity;
  for(const a of [-.5,0,.5])for(const b of [-.5,0,.5]){
   const delta=new THREE.Vector3(a*w,0,b*d).applyQuaternion(q);
   const t=contact(p.x+delta.x,p.z+delta.z);if(!t||wet(t))return false;
   hi=Math.max(hi,t.ground-delta.y);lo=Math.min(lo,t.ground-delta.y);
  }
  // HF4R2: never discard a dry, supported canonical building for relief.
  if(!Number.isFinite(hi)||!Number.isFinite(lo))return false;
  const origin=new THREE.Vector3(p.x,hi,p.z),up=UP.clone().applyQuaternion(q);
  buildingBuckets[bucketIndex(style)]!.matrices.push(new THREE.Matrix4().compose(origin.clone().addScaledVector(up,h/2),q,new THREE.Vector3(w,h,d)));
  if(hi-lo>radius*1e-8){
   // Cimentación vertical de sección rectangular, se entierra levemente.
   const depth=(hi-lo+radius*2e-8)/Math.max(.1,up.y);
   foundations.push(new THREE.Matrix4().compose(origin.clone().addScaledVector(up,-depth/2),q,new THREE.Vector3(w,depth,d)));
  }
  facadeLights(buildingBuckets[bucketIndex(style)]!.geometry,buildingBuckets[bucketIndex(style)]!.matrices.at(-1)!,seed,style);
  buildingCount++;return true;
 }
 function cluster(d:THREE.Vector3,seed:number,size:number,count:number):void{
  if(!visibleDirection(d))return;
  const direction=asDirection(d);
  for(const [i,b] of urbanBuildingsHF5(direction,seed,size/radius,count,profile,approaches.get(urbanDirectionKeyHF5(direction))??[]).entries()){
   const pt=bodyPoint(new THREE.Vector3(...b.direction));
   if(block(pt,radius*b.width,size*b.heightFactor,radius*b.depth,seed^i,b.style,b.yaw))
    streets.push({a:direction,b:b.access,kind:'STREET',continuousAccessHF3:b.style==='PORT'||b.style==='PLATFORM'});
  }
 }
 if(plan){
  for(const c of plan.clusters){const d=new THREE.Vector3(...surfaceLightDirection39(c.latitudeRadians,c.longitudeRadians));
   cluster(d,c.seedUint32,radius*(c.kind==='CORE'?.0011:c.kind==='SECONDARY'?.0008:.00055),c.kind==='CORE'?9:5);
  }
  if(atlas){
   const near:{d:THREE.Vector3;seed:number;distance:number;parent:string}[]=[],parents=new Map<string,ReturnType<typeof surfaceLightCatalog39>[number]>();
   for(const a of plan.lightAnchors39??surfaceLightCatalog39(plan.bodyStorageKey,atlas)){
    const d=new THREE.Vector3(...surfaceLightDirection39(a.latitude,a.longitude));
    if(observer.dot(d)<Math.cos(.045))continue;
    parents.set(a.id,a);
    for(const detail of urbanDetailsHF5(a,atlas.width,atlas.height)){
     const n=new THREE.Vector3(...surfaceLightDirection39(detail.latitude,detail.longitude)),dist=observer.angleTo(n);
     if(dist<.026)near.push({d:n,seed:detail.seed,distance:dist,parent:a.id});
    }
   }
   near.sort((a,b)=>a.distance-b.distance||a.seed-b.seed);
   const usedParents=new Set<string>();
   const selected=near.slice(0,120);
   for(const a of selected)usedParents.add(a.parent);
   for(const id of usedParents){const a=parents.get(id);if(a){const localRoads=urbanDetailRoadsHF5(a,atlas.width,atlas.height);streets.push(...localRoads);localRoads.forEach(register);}}
   for(const a of selected)cluster(a.d,a.seed,radius*.000055,3);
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
  // HF6c: the old orbital visibility gain belongs only to the orbital LOD.
  // Scale this native assembly as a whole; preserve its deck/pillar ratios,
  // morphology, anchor and all genuine COLVIS colonies.
  const sizing=nativeSurfaceScaleHF6c(native,surface);
  const previous=native.position.clone(),previousScale=native.scale.clone();
  restore.push(()=>{native.position.copy(previous);native.scale.copy(previousScale);native.updateWorldMatrix(true,true);});
  if(sizing)native.scale.multiplyScalar(sizing.factor);
  const world=site.localToWorld(new THREE.Vector3(origin.x,base.ground,origin.z));
  native.position.copy(native.parent!.worldToLocal(world));native.updateWorldMatrix(true,true);
  const nativeToActive=invSite.clone().multiply(native.matrixWorld);
  const localScale=new THREE.Vector3().setFromMatrixScale(nativeToActive);
  // nativeBounds are in the UNSCALED native frame. Convert local heights
  // and road margins exactly once before comparing with the active frame.
  const liftScale=Math.max(0,nativeToActive.elements[5]!);
  const horizontalScale=Math.max(localScale.x,localScale.z);
  const nativeBuildingBounds:THREE.Box3[]=[];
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
    if(!valid){if(o instanceof THREE.InstancedMesh){o.setMatrixAt(i,new THREE.Matrix4().makeScale(0,0,0));restore.push(()=>{o.setMatrixAt(i,m);o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();});o.instanceMatrix.needsUpdate=true;}else{const visible=o.visible;o.visible=false;restore.push(()=>{o.visible=visible;});}continue;}
    const lift=Math.max(0,nativeBounds.min.y)*liftScale;
    if(o instanceof THREE.InstancedMesh&&lift<radius*.0001)nativeBuildingBounds.push(nativeBounds);
    const dy=hi+lift-bounds.min.y;
    if(o instanceof THREE.InstancedMesh){
     const p=new THREE.Vector3().setFromMatrixPosition(m).applyMatrix4(frame);p.y+=dy;p.applyMatrix4(inverse);o.setMatrixAt(i,m.clone().setPosition(p));o.instanceMatrix.needsUpdate=true;
     restore.push(()=>{o.setMatrixAt(i,m);o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();});
    }else{
     const old=o.position.clone(),p=site.worldToLocal(o.getWorldPosition(new THREE.Vector3()));p.y+=dy;o.position.copy(o.parent!.worldToLocal(site.localToWorld(p)));restore.push(()=>{o.position.copy(old);});
    }
    if(lift<radius*.0001&&hi-lo>radius*1e-8)foundations.push(new THREE.Matrix4().compose(new THREE.Vector3((bounds.min.x+bounds.max.x)/2,(lo+hi)/2,(bounds.min.z+bounds.max.z)/2),new THREE.Quaternion(),new THREE.Vector3(bounds.max.x-bounds.min.x,hi-lo+radius*2e-8,bounds.max.z-bounds.min.z)));
    if((native.userData['nativeTierHF3']??styleHint?.tier)!=='PRIMITIVE'){
     const finalFrame=frame.clone().multiply(m);finalFrame.elements[13]!+=dy;
     facadeLights(o.geometry,finalFrame,i+Math.round(Math.abs(bounds.min.x)*1e7),'SPIRE',resolveUrbanCivilizationProfileHF6(String(native.userData['nativeTierHF3']??styleHint?.tier??(profile.startsWith('VERY_')?'VERY_ADVANCED':'ADVANCED')),String(native.userData['nativeLineageHF3']??styleHint?.lineage??colors.lineage)));
    }
    buildingCount++;
   }
   if(o instanceof THREE.InstancedMesh)o.computeBoundingSphere();
  });
  // Native architecture is frozen: derive access paths from its real module
  // footprints instead of replacing its buildings or inventing new centres.
  if(nativeBuildingBounds.length>1&&horizontalScale>0){
   const extent=Math.max(...nativeBuildingBounds.map(b=>Math.hypot(Math.max(Math.abs(b.min.x),Math.abs(b.max.x)),Math.max(Math.abs(b.min.z),Math.abs(b.max.z)))));
   const ring=extent+radius*.000045/horizontalScale;
   const at=(a:number,r:number):UrbanDirectionHF5=>surface.worldToLocal(native.localToWorld(new THREE.Vector3(Math.cos(a)*r,0,Math.sin(a)*r))).normalize().toArray();
   const angles=Array.from({length:32},(_,i)=>i*Math.PI*2/32);
   for(const b of nativeBuildingBounds){const c=b.getCenter(new THREE.Vector3()),a=(Math.atan2(c.z,c.x)+Math.PI*2)%(Math.PI*2),r=Math.hypot(c.x,c.z)+Math.hypot(b.max.x-b.min.x,b.max.z-b.min.z)/2+radius*.000013/horizontalScale;
    if(r<ring){angles.push(a);streets.push({a:at(a,r),b:at(a,ring),kind:'STREET'});}
   }
   const ringPoints=Array.from(new Set(angles)).sort((a,b)=>a-b).map(a=>at(a,ring));
   for(let i=0;i<ringPoints.length;i++)streets.push({a:ringPoints[i]!,b:ringPoints[(i+1)%ringPoints.length]!,kind:'STREET'});
  }
 }
 // The same body-fixed route graph is used by the relief mask. Render only
 // supported visible portions, with narrow local streets and bridges at wet
 // crossings; a missing terrain contact is never replaced by a floating road.
 const roadPositions:number[]=[],streetPositions:number[]=[],accessPositions:number[]=[],bridgePositions:number[]=[],bridgePiers:THREE.Matrix4[]=[];
 type RoadRow={points:THREE.Vector3[];wet:boolean;ground:number;centre:THREE.Vector3};
 const bridgeEmission:number[]=[];
 const observerDirection=asDirection(observer);
 let requestedMainAngle=0,coveredMainAngle=0,mainRoutes=0,maxRoadLift=0;
 // A corrected vertex is shared by every adjoining pavement triangle. The
 // greatest required lift wins, preserving continuity along the whole route.
 const roadCorrections=new Map<string,number>();
 const vertexKey=(x:number,y:number,z:number)=>`${Math.fround(x)}/${Math.fround(y)}/${Math.fround(z)}`;
 function addRoadLight(_row:RoadRow,_tangent:THREE.Vector3,_road:UrbanRoadHF5):void{
  return;
 }
 function renderRoad(road:SurfaceRoadHF3):void{
  if(road.kind==='LOCAL')return;
  const angle=urbanAngleHF5(road.a,road.b);if(angle<1e-9)return;
  const visibleArcs=urbanVisibleArcsHF5(road.a,road.b,observerDirection);if(!visibleArcs.length)return;
  const continuous=road.kind!=='STREET'||road.continuousAccessHF3===true;
  const main=road.kind==='MAIN';if(main){mainRoutes++;for(const [lo,hi] of visibleArcs)requestedMainAngle+=angle*(hi-lo);}
  const width=radius*urbanRoadHalfWidthHF5(road.kind);
  const path=(t:number)=>bodyPoint(new THREE.Vector3(...urbanArcHF5(road.a,road.b,t)));
  let lastPier:THREE.Vector3|null=null;
  const rowAt=(t:number):RoadRow|null=>{
   const d=new THREE.Vector3(...urbanArcHF5(road.a,road.b,t));if(observer.dot(d)<.78-1e-10)return null;
   const p=bodyPoint(d),epsilon=Math.min(.01,.00001/angle),tangent=path(Math.min(1,t+epsilon)).sub(path(Math.max(0,t-epsilon)));tangent.y=0;
   if(tangent.lengthSq()<1e-22)return null;
   const side=new THREE.Vector3(-tangent.z,0,tangent.x).normalize().multiplyScalar(width),row:THREE.Vector3[]=[],contacts:SurfaceSettlementContact39[]=[];
   for(const k of [-1,0,1]){const v=p.clone().addScaledVector(side,k),c=contact(v.x,v.z);if(!c||!Number.isFinite(c.ground)||c.water!==null&&!Number.isFinite(c.water))return null;row.push(v);contacts.push(c);}
   const crossing=contacts.some(wet),lift=radius*3e-6;
   if(crossing){const deck=Math.max(...contacts.map(c=>Math.max(c.ground,c.water??c.ground)))+Math.max(lift,width*.15);for(const v of row)v.y=deck;}
   else row.forEach((v,i)=>{v.y=contacts[i]!.ground+lift;});
   return {points:row,wet:crossing,ground:contacts[1]!.ground,centre:row[1]!};
  };
  const pier=(a:RoadRow)=>{
   if(!a.wet)return;
   const depth=a.centre.y-a.ground;if(depth<radius*1e-8)return;
   if(lastPier&&lastPier.distanceTo(a.centre)<width*16)return;lastPier=a.centre.clone();
   bridgePiers.push(new THREE.Matrix4().compose(new THREE.Vector3(a.centre.x,a.ground+depth/2,a.centre.z),new THREE.Quaternion(),new THREE.Vector3(width*.65,depth,width*.65)));
  };
  const emit=(a:RoadRow,b:RoadRow,length:number)=>{
   if(main)coveredMainAngle+=length*angle;
   const bridge=a.wet||b.wet;
   const target=bridge?bridgePositions:road.continuousAccessHF3?accessPositions:road.kind==='STREET'?streetPositions:roadPositions;
   const supported=(u:THREE.Vector3,v:THREE.Vector3):THREE.Vector3=>{
    const m=u.clone().lerp(v,.5),c=contact(m.x,m.z);
    if(c)m.y=Math.max(m.y,c.ground+radius*3e-6,(c.water??-Infinity)+radius*3e-6);
    return m;
   };
   for(let j=0;j<2;j++)for(const triangle of [[a.points[j]!,b.points[j]!,a.points[j+1]!],[a.points[j+1]!,b.points[j]!,b.points[j+1]!]]){
    const [u,v,w]=triangle as [THREE.Vector3,THREE.Vector3,THREE.Vector3];
    const uv=supported(u,v),vw=supported(v,w),wu=supported(w,u);
    // Edge midpoints are shared with adjacent triangles. There is only one
    // pavement mesh; no second coplanar emission layer can fight its depth.
    for(const tri of [[u,uv,wu],[uv,v,vw],[wu,vw,w],[uv,vw,wu]]){
     if(roadClearance&&continuous){
      const lift=roadClearance(tri[0]!,tri[1]!,tri[2]!);
      if(Number.isFinite(lift)&&lift>0){const correction=lift+radius*3e-7;maxRoadLift=Math.max(maxRoadLift,correction);
       for(const point of tri){const key=vertexKey(point.x,point.y,point.z);roadCorrections.set(key,Math.max(roadCorrections.get(key)??0,correction));}
      }
     }
     for(const point of tri)target.push(point.x,point.y,point.z);
    }
   }
   if(bridge)for(let i=0;i<48;i++)bridgeEmission.push(continuous?1:0);
   if(bridge){pier(a);pier(b);}
  };
  const span=(t0:number,t1:number,a:RoadRow|null,b:RoadRow|null,depth:number):void=>{
   const tm=(t0+t1)/2,m=rowAt(tm);if(!a&&!b&&!m)return;
   if(a&&b&&m&&a.wet===b.wet&&a.wet===m.wet&&m.points.every((v,j)=>Math.abs(v.y-(a.points[j]!.y+b.points[j]!.y)/2)<radius*5e-7)){emit(a,b,t1-t0);return;}
   if(depth<=0){if(a&&m)emit(a,m,tm-t0);if(m&&b)emit(m,b,t1-tm);return;}
   span(t0,tm,a,m,depth-1);span(tm,t1,m,b,depth-1);
  };
  // Finer sampling in the high-detail local terrain, coarser traversal on
  // distant native geometry. The midpoint test still refines uneven spans.
  const step=road.kind==='STREET'?.00009:road.kind==='MAIN'?.00035:.00045;
  for(const [lo,hi] of visibleArcs){const steps=Math.max(1,Math.ceil(angle*(hi-lo)/step));let previous=rowAt(lo),previousT=lo;
   for(let n=1;n<=steps;n++){const t=lo+(hi-lo)*n/steps,next=rowAt(t);span(previousT,t,previous,next,3);previous=next;previousT=t;}
   if(continuous)continue;
   const lightStep=.00018;
   const lightCount=Math.max(1,Math.ceil(angle*(hi-lo)/lightStep));
   for(let n=0;n<lightCount;n++){
    const t=lo+(hi-lo)*(n+.5)/lightCount,row=rowAt(t);if(!row)continue;
    const epsilon=Math.min(.01,.00001/angle);
    const tangent=path(Math.min(1,t+epsilon)).sub(path(Math.max(0,t-epsilon)));tangent.y=0;
    if(tangent.lengthSq()<1e-22)continue;
    addRoadLight(row,tangent.normalize(),road);
   }
  }
 }
 for(const route of routes)renderRoad(route);
 for(const street of streets)renderRoad(street);
 if(roadCorrections.size)for(const positions of [roadPositions,accessPositions,bridgePositions])for(let i=0;i<positions.length;i+=3){const key=vertexKey(positions[i]!,positions[i+1]!,positions[i+2]!);positions[i+1]!+=roadCorrections.get(key)??0;}
 layer.userData['hf3RoadCoverage']={mainRoutes,requestedMainAngle,coveredMainAngle,maxRoadLift,coverage:requestedMainAngle>0?Math.min(1,coveredMainAngle/requestedMainAngle):1};
 function instances(geometry:THREE.BufferGeometry,matrices:readonly THREE.Matrix4[],material:THREE.Material,name?:string):THREE.InstancedMesh|null{
  if(!matrices.length)return null;const m=new THREE.InstancedMesh(geometry,material,matrices.length);matrices.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();if(name)m.name=name;layer.add(m);resources.push(m);return m;
 }
 for(const bucket of buildingBuckets)instances(bucket.geometry,bucket.matrices,bucket.material,bucket.name);
 instances(box,foundations,baseMat,'HF6 building foundations');
 const lights=instances(box,windows,windowMat,'HF6 windows');
 if(lights){palette.forEach((c,i)=>lights.setColorAt(i,c.clone().multiplyScalar(.035)));if(lights.instanceColor)lights.instanceColor.needsUpdate=true;}
 const roadNightLights=instances(box,roadLights,roadLightMat,'HF6 local street night lights');
 const addRoadMesh=(positions:number[],name:string,hex:number,emission?:true|number[])=>{
  if(!positions.length)return;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({color:hex,roughness:.93,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:emission?-3:-1,polygonOffsetUnits:emission?-8:-2});
  if(emission){
   const count=positions.length/3,enabled=Array.from({length:count},(_,i)=>emission===true?1:(emission[i]??0));
   const gain=new THREE.BufferAttribute(new Float32Array(count),1);gain.setUsage(THREE.DynamicDrawUsage);g.setAttribute('hfRoadNight',gain);
   const normals=new Float32Array(positions.length),normal=new THREE.Vector3();
   for(let i=0;i<count;i++)normal.fromArray(positions,i*3).sub(centre).normalize().toArray(normals,i*3);
   mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float hfRoadNight; varying float vHfRoadNight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHfRoadNight=hfRoadNight;');
    shader.fragmentShader='varying float vHfRoadNight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(0.24,0.424,0.624)*vHfRoadNight;');
   };
   mat.customProgramCacheKey=()=> 'HF3 single pavement emission';routeBindings.push({gain,normals,enabled});
  }
  const mesh=new THREE.Mesh(g,mat);mesh.name=name;layer.add(mesh);resources.push(g,mat);
 };
 addRoadMesh(roadPositions,'HF5 inter-settlement roads',0x51585e,true);
 addRoadMesh(streetPositions,'HF5 local streets',0x666762);
 addRoadMesh(accessPositions,'HF3 illuminated port approaches',0x51585e,true);
 addRoadMesh(bridgePositions,'HF5 supported bridge decks',0x777e81,bridgeEmission);
 const piers=instances(box,bridgePiers,baseMat,'HF5 bridge supports');if(piers)piers.name='HF5 bridge supports';
 const pointLights=Array.from({length:Math.min(4,lampPoints.length)},()=>{const l=new THREE.PointLight(0xc8e5ff,0, radius*.00065,2);layer.add(l);resources.push(l);return l;});
 const worldUp=new THREE.Vector3(),color=new THREE.Color(),cameraLocal=new THREE.Vector3();
 let disposed=false;
 return {count:buildingCount,update(sources,camera){if(disposed)return;site.updateWorldMatrix(true,false);
  const gains=windowUp.map((up,i)=>{worldUp.copy(up).transformDirection(site.matrixWorld);const night=surfaceArtificialNightXYZ39(worldUp.x,worldUp.y,worldUp.z,sources);const style=buildingStyles[i]??'MIDRISE';const boost=style==='PORT'||style==='PLATFORM'?1.2:style==='SPIRE'?1.08:1;lights?.setColorAt(i,color.copy(palette[i]!).multiplyScalar((.035+.965*night)*boost));return night;});
  if(lights?.instanceColor)lights.instanceColor.needsUpdate=true;
  if(roadNightLights){
   roadLightUp.forEach((up,i)=>{worldUp.copy(up).transformDirection(site.matrixWorld);const night=surfaceArtificialNightXYZ39(worldUp.x,worldUp.y,worldUp.z,sources);roadNightLights.setColorAt(i,color.copy(roadLightPalette[i]!).multiplyScalar(.015+.985*night));});
   if(roadNightLights.instanceColor)roadNightLights.instanceColor.needsUpdate=true;
  }
  for(const {gain,normals,enabled} of routeBindings){
   for(let i=0;i<gain.count;i++){worldUp.fromArray(normals,i*3).transformDirection(site.matrixWorld);gain.setX(i,enabled[i]?surfaceArtificialNightXYZ39(worldUp.x,worldUp.y,worldUp.z,sources):0);}
   gain.needsUpdate=true;
  }
  cameraLocal.copy(camera.getWorldPosition(new THREE.Vector3()));site.worldToLocal(cameraLocal);
  const nearest:{i:number;d:number}[]=[];
  for(let i=0;i<lampPoints.length&&pointLights.length>0;i++){const d=lampPoints[i]!.distanceToSquared(cameraLocal);if(nearest.length===pointLights.length&&d>=nearest[nearest.length-1]!.d)continue;let j=nearest.length;while(j>0&&nearest[j-1]!.d>d)j--;nearest.splice(j,0,{i,d});if(nearest.length>pointLights.length)nearest.pop();}
  pointLights.forEach((l,j)=>{const entry=nearest[j];if(!entry){l.intensity=0;return;}l.position.copy(lampPoints[entry.i]!);l.intensity=(radius*.00010)**2*2*(gains[entry.i]??0);});
 },dispose(){if(disposed)return;disposed=true;for(let i=restore.length-1;i>=0;i--)restore[i]!();layer.removeFromParent();resources.forEach(r=>r.dispose());}};
}
