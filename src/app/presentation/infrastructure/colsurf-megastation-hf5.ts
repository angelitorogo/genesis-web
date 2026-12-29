import * as THREE from 'three';
import type {SystemSceneColonialHubPlanVISCIV7} from '../system/system-scene-colonial-hub-visciv7';

export interface ColsurfMegaTargetHF5 {
  readonly id:string;readonly label:string;readonly plan:SystemSceneColonialHubPlanVISCIV7;
  readonly seed:number;readonly direction:THREE.Vector3;readonly distancePlanetRadii:number;
  readonly orientation:THREE.Quaternion;readonly centre:THREE.Vector3;
  readonly hostRadiusEarth:number;
}
/** Exactly the VISCIV.7 orbit hierarchy, expressed in presentation host radii.
 * It is not a physical orbital solution and must never feed eclipses. */
export function megaOrbitHF5(plan:SystemSceneColonialHubPlanVISCIV7,days:number,axial:THREE.Quaternion,orbitRadiusPlanetRadii=plan.orbitRadiusPlanetRadii){
  const plane=new THREE.Quaternion().setFromEuler(new THREE.Euler(plan.inclinationRadians,0,plan.ascendingNodeRadians));
  const phase=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),plan.phaseRadians+plan.angularSpeedRadiansPerDay*days);
  const orientation=axial.clone().multiply(plane).multiply(phase);
  return {centre:new THREE.Vector3(orbitRadiusPlanetRadii,0,0).applyQuaternion(orientation),orientation};
}
/** Small readability floor, in unzoomed pixels; preserve inverse-distance
 * sizing above that floor, without enlarging the host or its rings. */
export function megaOpticalAngleHF5(radius:number,distance:number,fov:number,height:number):number {
  if(![radius,distance,fov,height].every(Number.isFinite)||radius<=0||distance<=radius||fov<=0||fov>=180||height<=0)return 0;
  const geometric=Math.asin(radius/distance);
  const floor=Math.atan(3.5*Math.tan(fov*Math.PI/360)/height);
  return Math.max(geometric,floor);
}

/** Use actual lunar apoapses, never the compressed 3D orbit as a physical
 * distance. A partial sky model cannot shrink the confirmed plan. */
export function megaSurfaceOrbitRadiusHF6(plan:SystemSceneColonialHubPlanVISCIV7,moons:readonly {orbit:{apoapsisPlanetRadii:number};radiusEarth:number}[],hostRadiusEarth:number):number {
  const outer=hostRadiusEarth>0?Math.max(0,...moons.map(m=>m.orbit.apoapsisPlanetRadii+m.radiusEarth/hostRadiusEarth).filter(v=>Number.isFinite(v)&&v>0)):0;
  return Math.max(plan.surfaceOrbitRadiusPlanetRadiiHF6??plan.orbitRadiusPlanetRadii,outer*Math.max(1.5,plan.exteriorMoonRatioHF6??1.5));
}
