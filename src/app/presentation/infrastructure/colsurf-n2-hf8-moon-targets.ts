/** HF8: selector de lunas ya proyectadas por N1; no genera astros ni órbitas. */
import type * as THREE from 'three';
import type {ColsurfN1Moon} from './colsurf-n1-local-night';
import {colsurfN2WrapYaw} from './colsurf-n2-free-camera';
import {colsurfN2HF5AimForSource, type ColsurfN2HF5Aim} from './colsurf-n2-hf5-star-targets';

export interface ColsurfN2HF8MoonTarget {
  readonly id:string;
  readonly label:string;
}

export function colsurfN2HF8MoonTargets(
  moons:readonly ColsurfN1Moon[], names:readonly ColsurfN2HF8MoonTarget[],
):readonly ColsurfN2HF8MoonTarget[]{
  const result:ColsurfN2HF8MoonTarget[]=[];
  const seen=new Set<string>();
  for(const moon of moons){
    const name=names.find(item=>item.id===moon.id);
    if(!name||!name.label.trim()||seen.has(moon.id)||
       !Number.isFinite(moon.angularRadiusRadians)||moon.angularRadiusRadians<=0||
       !Number.isFinite(moon.directionWorld.lengthSq())||moon.directionWorld.lengthSq()<1e-12)continue;
    seen.add(moon.id);
    result.push(Object.freeze({id:moon.id,label:name.label}));
  }
  return Object.freeze(result);
}

/** El centro debe estar sobre el horizonte, aunque asome parte del limbo. */
export function colsurfN2HF8MoonAim(siteWorldQuaternion:THREE.Quaternion,moon:ColsurfN1Moon){
  if(!Number.isFinite(moon.angularRadiusRadians)||moon.angularRadiusRadians<=0)return null;
  const {x,y,z}=moon.visualDirectionWorldHF6??moon.directionWorld;
  return colsurfN2HF5AimForSource(siteWorldQuaternion,{x,y,z,weight01:1});
}

/** Transición finita hacia un blanco móvil: sin retraso angular permanente. */
export function colsurfN2HF8MoonTransition(yaw:number,pitch:number,aim:ColsurfN2HF5Aim,elapsed:number){
  const t=Math.max(0,Math.min(1,elapsed/.65));
  const factor=t*t*(3-2*t);
  return {yaw:colsurfN2WrapYaw(yaw+colsurfN2WrapYaw(aim.yaw-yaw)*factor),
    pitch:pitch+(aim.pitch-pitch)*factor,done:t===1};
}
