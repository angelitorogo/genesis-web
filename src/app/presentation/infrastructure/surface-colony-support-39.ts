/** 39.1-HF3 — reuse the real colonial instances and the approved AQUA.1
 * implantation in the active parcel. No orbital positions or persistent data
 * are changed; all adaptations are restored on exit. */
import * as THREE from 'three';
import {attachColvis3ColonyGroundContactT7o} from './colvis3-colony-ground-contact-t7o';
import {attachColsurf6NativePatch,type Colsurf6NativePatch} from './colsurf6-native-patch';
import {attachColsurf6IColonyStability} from './colsurf6i-colony-stability';
import {attachAqua1Platform,type Aqua1Platform} from './colsurf-aqua1-platform';
import {aqua1WetFootprint} from './colsurf-aqua1-field';
import {surfaceSupportDatumDelta39} from './surface-colony-contact-39';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
import type {Colvis3ColonyDetailsT7c} from './colvis3-colony-visibility-t7c';
import type {Colvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import type {ColsurfN2IlluminatingSource} from './colsurf-n2-stellar-horizon-occlusion';

export interface RemoteColonySupport39 {
 readonly resolved:boolean;
 readonly descriptor:Aqua1Platform['descriptor39']|null;
 update(sources:readonly ColsurfN2IlluminatingSource[]):void;
 dispose():void;
}
export interface SurfaceColonyAnchor39 {
 readonly id:string;
 readonly site:THREE.Group;
 readonly footprintScene:number;
 readonly bodyRadiusScene:number;
 readonly details:Colvis3ColonyDetailsT7c;
}
export interface SurfaceTerrainInputs39 {
 readonly seed:number;
 readonly environment:Colsurf3Environment|undefined;
}

export function attachRemoteColonySupport39(
 surface:THREE.Mesh,anchor:SurfaceColonyAnchor39,
 active:Pick<Colvis3NativeTerrainT7i,'sampleContactHF3'>,
 resolveInputs:()=>SurfaceTerrainInputs39,
):RemoteColonySupport39 {
 const {site,footprintScene:footprint,bodyRadiusScene:radius,details}=anchor;
 const originalPosition=site.position.clone(),originalVisible=site.visible;
 const restorers:(()=>void)[]=[];
 let platform:Aqua1Platform|null=null,patch:Colsurf6NativePatch|null=null;
 let disposed=false;
 const restore=()=>{
  // Inverse order: remote per-part adjustments, deck, stability, native contact.
  for(let i=restorers.length-1;i>=0;i--)restorers[i]!();
  restorers.length=0;site.position.copy(originalPosition);site.visible=originalVisible;
  site.updateWorldMatrix(true,true);
 };
 const fail=():RemoteColonySupport39=>{
  patch?.dispose();patch=null;restore();
  // Do not display a naked or unsupported orbital model inside a local scene.
  // The next region may contain the necessary terrain; orbital LOD is restored.
  site.visible=false;
  return {resolved:false,descriptor:null,update:()=>{},dispose(){if(!disposed){disposed=true;site.visible=originalVisible;}}};
 };
 if(!originalVisible||!site.parent||!Number.isFinite(footprint)||footprint<=0)return fail();
 site.updateWorldMatrix(true,true);
 const up=new THREE.Vector3(0,1,0).transformDirection(site.matrixWorld);
 // Reject the far hemisphere / outside the rendered parcel before generating
 // any local support geometry. Contact is computed only during scene entry.
 if(!active.sampleContactHF3(site.getWorldPosition(new THREE.Vector3()),up))return fail();
 const native=attachColvis3ColonyGroundContactT7o(surface,site,footprint);
 restorers.push(()=>native.dispose());
 const {seed,environment}=resolveInputs();
 if(!environment)return fail();
 // The same canonical near rings as local inspection, but no second terrain,
 // water shader, rocks, clouds or architectural model is kept in the scene.
 patch=attachColsurf6NativePatch(surface,site,footprint,radius,seed,environment,false,true);
 if(!patch)return fail();
 const geo=patch.supportGeography39??patch.aqua?.geography;
 const stability=attachColsurf6IColonyStability(site,patch,footprint,
  geo?.centreWet?environment.baseColorHex:environment.localMineralTintHexCOLSURF6??environment.baseColorHex,geo?.shore);
 restorers.push(()=>stability.dispose());
 platform=attachAqua1Platform(site,patch,footprint,details);
 if(platform){const own=platform;restorers.push(()=>own.dispose());}
 // Contact rays return world points. Convert using this settlement's own
 // transform, even if the body is scaled, tilted or a moon.
 const contact=(x:number,z:number):{ground:number;water:number|null}|null=>{
  const hit=active.sampleContactHF3(site.localToWorld(new THREE.Vector3(x,0,z)),up);
  return hit?{ground:site.worldToLocal(hit.ground.clone()).y,
   water:hit.water===null?null:site.worldToLocal(hit.water.clone()).y}:null;
 };
 const canonicalRay=new THREE.Raycaster();
 const canonicalGround=(x:number,z:number):number|null=>{
  const sample=patch?.sampleSurfaceAt(x,z);if(sample)return sample.height;
  if(!patch)return null;
  // Small footprints can be below the barycentric determinant tolerance.
  // As in AQUA.1, fall back to the exact same triangle mesh, never to y=0.
  patch.terrain.updateWorldMatrix(true,false);
  canonicalRay.set(site.localToWorld(new THREE.Vector3(x,radius*.2,z)),up.clone().negate());
  const hit=canonicalRay.intersectObject(patch.terrain,false)[0];
  return hit?site.worldToLocal(hit.point.clone()).y:null;
 };
 const reference=platform?.descriptor39.waterDatum??canonicalGround(0,0);
 const visible=contact(0,0);
 const datum=platform?visible?.water:visible?.ground;
 if(reference===null||datum===undefined||datum===null)return fail();
 const delta=surfaceSupportDatumDelta39(reference,datum,radius);
 if(delta===null)return fail();
 // A radial translation retains the exact latitude and longitude and moves
 // deck, piles, buildings and lamps together, not just their upper geometry.
 const parent=site.parent;
 site.position.copy(parent.worldToLocal(site.localToWorld(new THREE.Vector3(0,delta,0))));
 site.updateWorldMatrix(true,true);
 // Reconcile dry modules against actual ground, while keeping their approved
 // lift from their original support (bridges, roofs, antennas). The wet parts
 // are governed exclusively by AQUA.1 and never receive a second lift.
 const changes:{mesh:THREE.InstancedMesh;index:number;matrix:THREE.Matrix4;next:THREE.Matrix4}[]=[];
 let valid=true;
 const inverse=site.matrixWorld.clone().invert();
 site.traverse(object=>{
  if(!valid||!(object instanceof THREE.InstancedMesh))return;
  if(object.userData['colonialVisual386c']!==true&&object.userData['colonialNightIndicators386c3']!==true)return;
  object.geometry.computeBoundingBox();const bounds=object.geometry.boundingBox;if(!bounds){valid=false;return;}
  const toSite=inverse.clone().multiply(object.matrixWorld),toMesh=toSite.clone().invert();
  for(let i=0;i<object.count;i++){
   const excluded=object.userData['riverExcluded395'];if(excluded instanceof Set&&excluded.has(i))continue;
   const matrix=new THREE.Matrix4();object.getMatrixAt(i,matrix);
   const b=bounds.clone().applyMatrix4(toSite.clone().multiply(matrix));
   const x=(b.min.x+b.max.x)*.5,z=(b.min.z+b.max.z)*.5;
   const wet=geo&&aqua1WetFootprint({minX:b.min.x,maxX:b.max.x,minZ:b.min.z,maxZ:b.max.z,minY:b.min.y},geo.shore);
   if(wet){if(!platform){valid=false;return;}continue;}
   if(platform&&platform.deckAt(x,z)!==null&&object.userData['colonialNightIndicators386c3']===true)continue;
   const oldGround=canonicalGround(x,z),now=contact(x,z);
   if(oldGround===null||!now||now.water!==null&&now.water>now.ground+footprint*.02){valid=false;return;}
   const lift=surfaceSupportDatumDelta39(oldGround,now.ground,radius);
   if(lift===null){valid=false;return;}
   const position=new THREE.Vector3().setFromMatrixPosition(matrix).applyMatrix4(toSite);
   position.y+=lift;position.applyMatrix4(toMesh);
   changes.push({mesh:object,index:i,matrix,next:matrix.clone().setPosition(position)});
  }
 });
 if(!valid||platform&&!platform.reconcileContact39(contact))return fail();
 const changed=new Set<THREE.InstancedMesh>();
 for(const c of changes){c.mesh.setMatrixAt(c.index,c.next);changed.add(c.mesh);}
 const refresh=()=>{for(const mesh of changed){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();}};
 refresh();restorers.push(()=>{for(const c of changes)c.mesh.setMatrixAt(c.index,c.matrix);refresh();});
 patch.dispose();patch=null;
 return {resolved:true,descriptor:platform?.descriptor39??null,update:sources=>platform?.update(sources),dispose(){if(!disposed){disposed=true;restore();}}};
}
