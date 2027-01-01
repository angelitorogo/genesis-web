/** GENESIS COLSURF.N2-HF5 — selección y seguimiento del cielo físico.
 * Solo transforma direcciones de las fuentes estelares existentes.
 * Nunca modifica ni las órbitas ni los parámetros de iluminación.
 */
import * as THREE from 'three';
import type {ColsurfN1Source} from './colsurf-n1-local-night';
import {compactSkyTarget417HF1} from './colsurf-compact-sky-417-hf1';
import {colsurfN2LookAngles,colsurfN2WrapYaw} from './colsurf-n2-free-camera';

export interface ColsurfN2HF5StarTarget {
  readonly index:number;
  readonly id:string;
  readonly label:string;
  readonly weight01:number;
}
const clamp=(x:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,x));
const letters=['A','B','C'] as const;

/** No incluir la luz de respaldo de fixtures antiguos ni vectores inválidos. */
export function colsurfN2HF5Targets(sources:readonly ColsurfN1Source[], names?:ReadonlyMap<string,string>):readonly ColsurfN2HF5StarTarget[]{
  const result:ColsurfN2HF5StarTarget[]=[];
  sources.forEach((source,index)=>{
    const norm=Math.hypot(source.x,source.y,source.z);
    if(source.physicallyResolved===false || !Number.isFinite(norm) || norm<1e-8 ||
      !Number.isFinite(source.weight01)||(source.weight01<=0&&!compactSkyTarget417HF1(source)))return;
    const ordinal=result.length;
    const title=(source.sourceStarId?names?.get(source.sourceStarId):undefined)||source.sourceStarId?.trim()||`Estrella ${letters[ordinal]??ordinal+1}`;
    result.push(Object.freeze({index,id:source.sourceStarId??String(index),
      label:title,weight01:source.weight01}));
  });
  return Object.freeze(result);
}

/** Tamaño mínimo de presentación de 8 a 16 píxeles. No es diámetro físico. */
export function colsurfN2HF5OpticalFloorPixels(weight01:number):number{
  const w=Number.isFinite(weight01)?clamp(weight01,0,1):0;
  return 8+8*Math.sqrt(w);
}

export interface ColsurfN2HF5Aim {
  readonly yaw:number;
  readonly pitch:number;
  readonly elevationDegrees:number;
}
/** Proyección de la dirección inercial al marco giratorio de la colonia.
 * Un astro bajo el horizonte no se usa como blanco para mirar a través del suelo.
 */
export function colsurfN2HF5AimForSource(
  siteWorldQuaternion:THREE.Quaternion,source:ColsurfN1Source,
):ColsurfN2HF5Aim|null{
  const direction=new THREE.Vector3(source.x,source.y,source.z);
  if(!Number.isFinite(direction.lengthSq())||direction.lengthSq()<1e-12)return null;
  direction.normalize().applyQuaternion(siteWorldQuaternion.clone().invert());
  if(direction.y<=0)return null;
  const angles=colsurfN2LookAngles(direction);
  return Object.freeze({...angles,elevationDegrees:THREE.MathUtils.radToDeg(Math.asin(clamp(direction.y,-1,1)))});
}
/** Interpolación del arco más corto; nunca se da una vuelta completa en 359°→1°. */
export function colsurfN2HF5Approach(
  yaw:number,pitch:number,targetYaw:number,targetPitch:number,deltaSeconds:number,
):Readonly<{yaw:number;pitch:number;done:boolean}>{
  const factor=1-Math.exp(-Math.max(0,Math.min(.2,deltaSeconds))*9);
  const gapYaw=colsurfN2WrapYaw(targetYaw-yaw);
  const gapPitch=targetPitch-pitch;
  const done=Math.abs(gapYaw)<.0015&&Math.abs(gapPitch)<.0015;
  return Object.freeze({yaw:done?colsurfN2WrapYaw(targetYaw):colsurfN2WrapYaw(yaw+gapYaw*factor),
    pitch:done?targetPitch:pitch+gapPitch*factor,done});
}
