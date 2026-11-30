/** GENESIS COLSURF.N2 — mirada libre sobre el terreno renderizado.
 * Orientación local con 360° de azimut y casi 180° de inclinación total.
 * El observador permanece fijo respecto al enclave: la rotación del cuerpo
 * lo transporta con su terreno, sin afectar al tiempo físico ni a los astros.
 */
import * as THREE from 'three';

const TWO_PI=Math.PI*2;
const POLE_EPSILON=0.0001;

/** Evita singularidades de lookAt exactamente en el cenit o nadir. */
export function colsurfN2ClampPitch(pitch:number):number{
  if(!Number.isFinite(pitch))return 0;
  return THREE.MathUtils.clamp(pitch,-Math.PI/2+POLE_EPSILON,Math.PI/2-POLE_EPSILON);
}

/** El azimut es circular: ±2π reproduce exactamente la misma dirección. */
export function colsurfN2WrapYaw(yaw:number):number{
  if(!Number.isFinite(yaw))return 0;
  return ((yaw+Math.PI)%TWO_PI+TWO_PI)%TWO_PI-Math.PI;
}

export function colsurfN2LocalForward(yaw:number,pitch:number):THREE.Vector3{
  const elevation=colsurfN2ClampPitch(pitch);
  const azimuth=colsurfN2WrapYaw(yaw);
  const cos=Math.cos(elevation);
  return new THREE.Vector3(
    Math.sin(azimuth)*cos,
    Math.sin(elevation),
    Math.cos(azimuth)*cos,
  ).normalize();
}

export function colsurfN2LookAngles(localDirection:THREE.Vector3):Readonly<{yaw:number;pitch:number}>{
  const direction=localDirection.clone();
  if(direction.lengthSq()<1e-16||!Number.isFinite(direction.lengthSq()))
    return Object.freeze({yaw:0,pitch:0});
  direction.normalize();
  return Object.freeze({
    yaw:colsurfN2WrapYaw(Math.atan2(direction.x,direction.z)),
    pitch:colsurfN2ClampPitch(Math.asin(THREE.MathUtils.clamp(direction.y,-1,1))),
  });
}

/** Distancia de seguridad expresada en huellas del asentamiento.
 * Nunca permite colocar la óptica por debajo de la malla muestreada.
 */
export function colsurfN2SafeEyeHeight(groundHeight:number,footprint:number):number|null{
  if(!Number.isFinite(groundHeight)||!Number.isFinite(footprint)||footprint<=0)return null;
  return groundHeight+footprint*1.85;
}
