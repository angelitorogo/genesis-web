import * as THREE from 'three';
import type {SystemSceneRingRenderableV1} from './system-scene-ring-renderable';
import type {SystemScenePlanetLightBindingV1} from './system-scene-atmosphere-material';
import {updateEclipseBindingR8} from './system-scene-eclipse-binding-orbvis1r8';
import type {EclipseSphereR8} from './system-scene-eclipses-orbvis1r8';
import {previewRingBacklightRINGVIS1HF3} from './system-scene-ring-backlight-ringvis1-hf3';
import {previewStellarGeometryHF2R2,type OrbitalPreviewStarHF2R2,type OrbitalPreviewMoonHF2R2} from './system-scene-orbital-hull-light-hf2r2';

/** Same native host geometry and finite stellar-disk eclipse model as the
 * approved artificial hulls, but without sharing any of their materials.
 * Update at draw time, after HOSTVIS has placed/scaled the sky replica. */
export function bindPreviewNaturalRingRINGVIS1(ring:SystemSceneRingRenderableV1,
 binding:SystemScenePlanetLightBindingV1,hostRadiusScene:number,hostRadiusEarth:number){
 const eclipse=binding.eclipseORBVIS1R8;
 if(!eclipse)throw new Error('RINGVIS.1 requires a preview eclipse binding');
 const extent=Math.max(1,...ring.bandSpecs.map(b=>b.outerRadiusPlanetRadii));
 let stars:readonly {sphere:EclipseSphereR8;direction:THREE.Vector3;weight:number;color:THREE.Color}[]=[];
 let moons:readonly OrbitalPreviewMoonHF2R2[]=[];
 let revision=0,lastRevision=-1;
 let nightInspection=false;
 const lastRoot=new THREE.Matrix4(),lastView=new THREE.Matrix4(),centre=new THREE.Vector3(),scale=new THREE.Vector3(),cameraPosition=new THREE.Vector3();
 binding.lightWeightsView.set(0,0,0);
 const sync=(camera:THREE.Camera):void=>{
  if(lastRevision===revision&&lastRoot.equals(ring.group.matrixWorld)&&lastView.equals(camera.matrixWorldInverse))return;
  lastRevision=revision;lastRoot.copy(ring.group.matrixWorld);lastView.copy(camera.matrixWorldInverse);
  centre.setFromMatrixPosition(ring.group.matrixWorld);scale.setFromMatrixScale(ring.group.matrixWorld);
  const radius=hostRadiusScene*Math.max(Math.abs(scale.x),Math.abs(scale.y),Math.abs(scale.z));
  if(!(radius>0)||!Number.isFinite(radius)){binding.lightWeightsView.set(0,0,0);return;}
  const host:EclipseSphereR8={id:'host',center:[centre.x,centre.y,centre.z],radius};
  const sceneSphere=(sphere:EclipseSphereR8|OrbitalPreviewMoonHF2R2):EclipseSphereR8=>({id:sphere.id,
    center:[centre.x+sphere.center[0]*radius,centre.y+sphere.center[1]*radius,centre.z+sphere.center[2]*radius],radius:sphere.radius*radius});
  // In the night inspection only, put the dominant light behind the host
  // as seen by this camera. The planet itself retains its existing night mask.
  // Both the scattering direction and the R8 source use the same geometry.
  let activeStars=stars;
  if(nightInspection){
   const dominant=stars.reduce<(typeof stars)[number]|undefined>((best,star)=>!best||star.weight>best.weight?star:best,undefined);
   cameraPosition.setFromMatrixPosition(camera.matrixWorld);
   const backlight=dominant?previewRingBacklightRINGVIS1HF3(
    [centre.x,centre.y,centre.z],[cameraPosition.x,cameraPosition.y,cameraPosition.z],dominant.sphere):null;
   activeStars=dominant&&backlight?[{...dominant,sphere:backlight.sphere,direction:new THREE.Vector3(...backlight.direction)}]:[];
  }
  for(let i=0;i<3;i++){
   const star=activeStars[i];binding.lightWeightsView.setComponent(i,star?.weight??0);
   if(star){binding.lightDirectionsView[i]!.copy(star.direction).transformDirection(camera.matrixWorldInverse);binding.lightColorsView?.[i]?.copy(star.color);}
  }
  updateEclipseBindingR8(eclipse,{...host,radius:radius*extent},activeStars.map(s=>sceneSphere(s.sphere)),[host,...moons.map(sceneSphere)],camera.matrixWorldInverse,[],true);
 };
 for(const child of ring.group.children){if(!(child instanceof THREE.Mesh))continue;
  const previous=child.onBeforeRender;
  child.onBeforeRender=function(renderer,scene,camera,geometry,material,group){sync(camera);previous.call(this,renderer,scene,camera,geometry,material,group);};
 }
 return {update(sources:readonly OrbitalPreviewStarHF2R2[],nativeMoons:readonly OrbitalPreviewMoonHF2R2[],night=false,inspectionFallback=false):void{
  const selected:OrbitalPreviewStarHF2R2[]=sources.length===0&&inspectionFallback?[{x:4.5,y:3,z:5,weight01:1}]:[...sources];
  const next:{sphere:EclipseSphereR8;direction:THREE.Vector3;weight:number;color:THREE.Color}[]=[];
  for(const source of selected){
   if(source.physicallyResolved===false||!(source.weight01>0)||!Number.isFinite(source.weight01))continue;
   const direction=new THREE.Vector3(source.x,source.y,source.z);
   if(!Number.isFinite(direction.lengthSq())||direction.lengthSq()<1e-12)continue;
   direction.normalize();const {distance,radius}=previewStellarGeometryHF2R2(source,hostRadiusEarth);
   const p=direction.clone().multiplyScalar(distance);
   next.push({sphere:{id:`star:${next.length}`,center:[p.x,p.y,p.z],radius},direction,weight:source.weight01,color:new THREE.Color(source.sourceStarColorHex??'#ffffff')});
   if(next.length===3)break;
  }
  // Match the existing inspection fallback even if all supplied sources
  // are unusable. Never create an inspection light in the real surface sky.
  if(night&&inspectionFallback&&next.length===0){
   const fallback:OrbitalPreviewStarHF2R2={x:0,y:0,z:1,weight01:1};
   const {distance,radius}=previewStellarGeometryHF2R2(fallback,hostRadiusEarth);
   next.push({sphere:{id:'star:0',center:[0,0,distance],radius},direction:new THREE.Vector3(0,0,1),weight:1,color:new THREE.Color(1,1,1)});
  }
  nightInspection=night;
  stars=next;moons=nativeMoons.filter(m=>m.radius>0&&Number.isFinite(m.radius)&&m.center.every(Number.isFinite));revision++;
 }};
}
