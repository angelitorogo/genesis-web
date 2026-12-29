/** AQUA.1 — reversible inspection-only adaptation of actual colonial instances. */
import * as THREE from 'three';
import {aqua1BoundsUnion,aqua1Deck,aqua1DeckTiles,aqua1WetFootprint,type Aqua1Bounds} from './colsurf-aqua1-field';
import {surfaceSupportBottom39} from './surface-colony-contact-39';
import type {Colsurf6NativePatch} from './colsurf6-native-patch';
import type {Colvis3ColonyDetailsT7c} from './colvis3-colony-visibility-t7c';
import {colsurfN2HF10Activity} from './colsurf-n2-hf10-colony-lighting';
import {colsurfN2HF7Exposure,type ColsurfN2IlluminatingSource} from './colsurf-n2-stellar-horizon-occlusion';
interface Part {readonly mesh:THREE.InstancedMesh;readonly index:number;readonly matrix:THREE.Matrix4;readonly toSite:THREE.Matrix4;readonly bounds:Aqua1Bounds}
export interface Aqua1Platform {
 readonly deckTop:number;
 /** The same resolved implantation is used in inspection and remote views. */
 readonly descriptor39:Readonly<{kind:'FIXED'|'FLOATING'|'MIXED';waterDatum:number;deckTop:number;bounds:Aqua1Bounds}>;
 reconcileContact39(contact:(x:number,z:number)=>{ground:number;water:number|null}|null):boolean;
 deckAt(x:number,z:number):number|null;
 update(sources:readonly ColsurfN2IlluminatingSource[]):void;
 dispose():void;
}
export function attachAqua1Platform(site:THREE.Object3D,patch:Colsurf6NativePatch,footprint:number,
 details?:Colvis3ColonyDetailsT7c):Aqua1Platform|null{
 const geo=patch.aqua?.geography??patch.supportGeography39;if(!geo)return null;
 site.updateWorldMatrix(true,true);
 const inverse=site.matrixWorld.clone().invert();
 const parts:Part[]=[],legacy:Part[]=[];
 site.traverse(object=>{
  if(!(object instanceof THREE.InstancedMesh))return;
  const architectural=object.userData['colonialVisual386c']===true;
  if(!architectural&&object.userData['colonialNightIndicators386c3']!==true)return;
  object.geometry.computeBoundingBox();const bounds=object.geometry.boundingBox;if(!bounds)return;
  const toSite=inverse.clone().multiply(object.matrixWorld);
  for(let i=0;i<object.count;i++){
   const excluded=object.userData['riverExcluded395'];if(excluded instanceof Set&&excluded.has(i))continue;
   const matrix=new THREE.Matrix4();object.getMatrixAt(i,matrix);
   const box=bounds.clone().applyMatrix4(toSite.clone().multiply(matrix));
   const part:Part={mesh:object,index:i,matrix,toSite,bounds:{minX:box.min.x,maxX:box.max.x,minZ:box.min.z,maxZ:box.max.z,minY:box.min.y}};
   if(architectural)parts.push(part);else legacy.push(part);
  }
 });
 if(!parts.length)return null;
 const wet=parts.filter(p=>aqua1WetFootprint(p.bounds,geo.shore));
 if(!wet.length)return null;
 const bounds=aqua1BoundsUnion(wet.map(p=>p.bounds));if(!bounds)return null;
 const mixed=wet.length<parts.length;
 const advanced=details?.tier==='VERY_ADVANCED';
 const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0).transformDirection(site.matrixWorld);
 const bed=(x:number,z:number):number|null=>{
  const sample=patch.sampleSurfaceAt(x,z);if(sample)return sample.height;
  // The rendered triangle is authoritative even at radial tessellation seams.
  const start=site.localToWorld(new THREE.Vector3(x,footprint*80,z));ray.set(start,down);ray.near=0;ray.far=Infinity;
  const hit=ray.intersectObject(patch.terrain,false)[0];return hit?site.worldToLocal(hit.point.clone()).y:null;
 };
 const deck=aqua1Deck(bounds,footprint,geo.level,bed,advanced);if(!deck)return null;
 const tiles=aqua1DeckTiles(wet.map(p=>p.bounds),deck,footprint,mixed);
 if(!tiles.length)return null;
 const deckAt=(x:number,z:number)=>tiles.some(t=>x>=t.minX&&x<=t.maxX&&z>=t.minZ&&z<=t.maxZ)?deck.top:null;
 const group=new THREE.Group();group.name='COLSURF.AQUA.1 plataforma colonial';
 const plateGeometry=new THREE.BoxGeometry(1,1,1);
 const columnGeometry=new THREE.CylinderGeometry(1,1,1,details?.lineageLabel==='Insectoide'?6:12);
 const deckMaterial=new THREE.MeshStandardMaterial({color:details?.lineageLabel==='Reptiliana'?'#606b64':'#606e7a',roughness:.72,metalness:.28});
 const supportMaterial=new THREE.MeshStandardMaterial({color:advanced?'#536774':'#6d7172',roughness:.61,metalness:.38});
 const plates=new THREE.InstancedMesh(plateGeometry,deckMaterial,tiles.length);
 const mat=new THREE.Matrix4(),rotation=new THREE.Quaternion(),position=new THREE.Vector3(),scale=new THREE.Vector3();
 tiles.forEach((t,i)=>{
  position.set((t.minX+t.maxX)*.5,deck.top-deck.thickness*.5,(t.minZ+t.maxZ)*.5);
  scale.set(t.maxX-t.minX,deck.thickness,t.maxZ-t.minZ);mat.compose(position,rotation,scale);plates.setMatrixAt(i,mat);
 });
 plates.instanceMatrix.needsUpdate=true;plates.frustumCulled=false;plates.receiveShadow=true;plates.castShadow=true;group.add(plates);
 // Mixed decks have support at every tile centre; all-water decks use a sparse structural grid.
 const supportPoints=mixed?tiles.map(t=>({x:(t.minX+t.maxX)*.5,z:(t.minZ+t.maxZ)*.5})):deck.supports;
 const supports:{x:number;z:number;bottom:number;top:number;floating:boolean}[]=[];
 for(const p of supportPoints){
  const g=bed(p.x,p.z);if(g===null)continue;const l=geo.level(p.x,p.z),floating=deck.floating&&g<l-footprint*.65;
  supports.push({x:p.x,z:p.z,bottom:floating?l-footprint*.65:g-footprint*.008,top:deck.top-deck.thickness,floating});
 }
 // Fail closed rather than raise buildings over an unsupported platform.
 if(supports.length!==supportPoints.length||supports.some(p=>p.top<=p.bottom)){
  plates.dispose();plateGeometry.dispose();columnGeometry.dispose();deckMaterial.dispose();supportMaterial.dispose();return null;
 }
 const columns=new THREE.InstancedMesh(columnGeometry,supportMaterial,supports.length);
 const columnRadius=footprint*(mixed?.025:advanced?.045:.035);
 supports.forEach((p,i)=>{const h=p.top-p.bottom,r=columnRadius*(p.floating?2:1);
  position.set(p.x,(p.top+p.bottom)*.5,p.z);scale.set(r,h,r);mat.compose(position,rotation,scale);columns.setMatrixAt(i,mat);});
 columns.instanceMatrix.needsUpdate=true;columns.frustumCulled=false;columns.castShadow=true;columns.receiveShadow=true;group.add(columns);
 const floats=supports.filter(p=>p.floating);
 const pontoons=new THREE.InstancedMesh(plateGeometry,supportMaterial,floats.length);
 floats.forEach((p,i)=>{position.set(p.x,p.bottom+footprint*.10,p.z);scale.set(footprint*.24,footprint*.20,footprint*.24);mat.compose(position,rotation,scale);pontoons.setMatrixAt(i,mat);});
 if(floats.length){pontoons.instanceMatrix.needsUpdate=true;pontoons.frustumCulled=false;group.add(pontoons);}
 // Beams connect adjacent supports below the deck, not between unrelated modules.
 const beams:{a:THREE.Vector3;b:THREE.Vector3}[]=[];
 if(!mixed){for(let i=0;i<supports.length;i++)for(let j=i+1;j<supports.length;j++){
  const a=supports[i]!,b=supports[j]!,d=Math.hypot(a.x-b.x,a.z-b.z);
  if(d>footprint*.62||d<footprint*.05||Math.abs(a.x-b.x)>footprint*.002&&Math.abs(a.z-b.z)>footprint*.002)continue;
  const top=a.top-footprint*.025,lower=Math.max(b.bottom+footprint*.03,top-footprint*.40);
  if(lower>=top)continue;
  beams.push({a:new THREE.Vector3(a.x,top,a.z),b:new THREE.Vector3(b.x,lower,b.z)});
 }}
 const braces=new THREE.InstancedMesh(columnGeometry,supportMaterial,beams.length);
 const up=new THREE.Vector3(0,1,0),direction=new THREE.Vector3();
 beams.forEach((p,i)=>{direction.copy(p.b).sub(p.a);const len=direction.length();rotation.setFromUnitVectors(up,direction.normalize());
  position.copy(p.a).lerp(p.b,.5);scale.set(columnRadius*.44,len,columnRadius*.44);mat.compose(position,rotation,scale);braces.setMatrixAt(i,mat);});
 if(beams.length){braces.instanceMatrix.needsUpdate=true;braces.frustumCulled=false;group.add(braces);}
 const lampGeometry=new THREE.SphereGeometry(footprint*.011,8,6);
 const lampMaterial=new THREE.MeshBasicMaterial({color:details?.lampHex??0xffdfaa,transparent:true,opacity:.08,depthTest:true,depthWrite:false,toneMapped:false});
 const lampPoints=supports.filter((_,i)=>i%Math.max(1,Math.ceil(supports.length/12))===0);
 const lamps=new THREE.InstancedMesh(lampGeometry,lampMaterial,lampPoints.length);
 rotation.identity();scale.set(1,1,1);
 lampPoints.forEach((p,i)=>{position.set(p.x,deck.top+footprint*.012,p.z);mat.compose(position,rotation,scale);lamps.setMatrixAt(i,mat);});
 lamps.instanceMatrix.needsUpdate=true;lamps.frustumCulled=false;lamps.renderOrder=12;group.add(lamps);
 const shims=wet.filter(p=>{
  const lifts=p.mesh.userData['colvis2SupportLiftSceneT7p'];
  const lift=Array.isArray(lifts)?lifts[p.index]:undefined;
  return typeof lift==='number'&&lift<=footprint*.001&&p.bounds.minY+deck.lift-deck.top>footprint*.003;
 });
 const plinths=new THREE.InstancedMesh(plateGeometry,deckMaterial,shims.length);
 shims.forEach((p,i)=>{const b=p.bounds,h=b.minY+deck.lift-deck.top;
  position.set((b.minX+b.maxX)*.5,deck.top+h*.5,(b.minZ+b.maxZ)*.5);
  scale.set(Math.max(footprint*.012,(b.maxX-b.minX)*.74),h,Math.max(footprint*.012,(b.maxZ-b.minZ)*.74));
  mat.compose(position,rotation,scale);plinths.setMatrixAt(i,mat);
 });
 if(shims.length){plinths.instanceMatrix.needsUpdate=true;plinths.frustumCulled=false;group.add(plinths);}
 const affected=[...wet,...legacy.filter(p=>deckAt((p.bounds.minX+p.bounds.maxX)*.5,(p.bounds.minZ+p.bounds.maxZ)*.5)!==null)];
 const changed=new Set<THREE.InstancedMesh>();
 for(const p of affected){
  // Apply exactly one vertical translation in the local site frame. Keep XY
  // architecture, rotations, scale and relative heights unchanged.
  const origin=new THREE.Vector3().setFromMatrixPosition(p.matrix).applyMatrix4(p.toSite);
  origin.y+=deck.lift;origin.applyMatrix4(p.toSite.clone().invert());
  p.mesh.setMatrixAt(p.index,p.matrix.clone().setPosition(origin));changed.add(p.mesh);
 }
 const refresh=()=>{for(const mesh of changed){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();}};
 refresh();site.add(group);
 let disposed=false;
 const descriptor39=Object.freeze({kind:mixed?'MIXED' as const:deck.floating?'FLOATING' as const:'FIXED' as const,
  waterDatum:geo.level(0,0),deckTop:deck.top,bounds:deck.bounds});
 return {deckTop:deck.top,descriptor39,deckAt,reconcileContact39(contact){
  if(disposed)return false;
  // Only for the remote view: preserve the approved deck and architectural lift,
  // but make the vertical supports end at the actual visible bed/water datum.
  const resolved=supports.map(p=>{const c=contact(p.x,p.z);if(!c)return null;
   const bottom=surfaceSupportBottom39(p.top,c.ground,c.water,p.floating,footprint);
   return bottom===null?null:{...p,bottom};
  });
  if(resolved.some(p=>p===null))return false;
  let floatIndex=0;
  rotation.identity();
  for(let i=0;i<resolved.length;i++){
   const p=resolved[i]!,h=p.top-p.bottom,r=columnRadius*(p.floating?2:1);
   position.set(p.x,(p.top+p.bottom)*.5,p.z);scale.set(r,h,r);mat.compose(position,rotation,scale);columns.setMatrixAt(i,mat);
   if(p.floating){position.set(p.x,p.bottom+footprint*.10,p.z);scale.set(footprint*.24,footprint*.20,footprint*.24);
    mat.compose(position,rotation,scale);pontoons.setMatrixAt(floatIndex++,mat);}
  }
  columns.instanceMatrix.needsUpdate=true;columns.computeBoundingBox();columns.computeBoundingSphere();
  if(floatIndex){pontoons.instanceMatrix.needsUpdate=true;pontoons.computeBoundingBox();pontoons.computeBoundingSphere();}
  // Bracing is authored against the canonical bed. At distance omit the
  // optional diagonal braces rather than leave disconnected ends after fitting.
  braces.visible=false;
  return true;
 },update(sources){if(disposed)return;
  const worldUp=new THREE.Vector3(0,1,0).applyQuaternion(site.getWorldQuaternion(new THREE.Quaternion()));
  lampMaterial.opacity=colsurfN2HF10Activity(colsurfN2HF7Exposure(worldUp,sources,true));
 },dispose(){if(disposed)return;disposed=true;
  for(const p of affected)p.mesh.setMatrixAt(p.index,p.matrix);refresh();site.remove(group);
  plates.dispose();columns.dispose();pontoons.dispose();braces.dispose();lamps.dispose();plinths.dispose();plateGeometry.dispose();columnGeometry.dispose();lampGeometry.dispose();deckMaterial.dispose();supportMaterial.dispose();lampMaterial.dispose();
 }};
}
