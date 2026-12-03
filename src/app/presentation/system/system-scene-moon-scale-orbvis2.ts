import type { SystemSceneSnapshot } from './system-scene-snapshot';
/** ORBVIS.2-HF1: half the ORBVIS.2 visual diameter for deep-envelope hosts.
 * Giants were already at 1/4; mini-Neptunes were previously unscaled.
 * Context-specific; never scientific. */
export function orbvis2MoonScale(regime:string|null|undefined):number {
  if(regime==='GAS_GIANT'||regime==='ICE_GIANT')return .125;
  if(regime==='MINI_NEPTUNE')return .5;
  return 1;
}
/** Applied AFTER orbital layout and before renderer consumers (including R8). */
export function orbvis2ScaleSceneMoons(snapshot:SystemSceneSnapshot):SystemSceneSnapshot {
  const hosts=new Map([...snapshot.planets,...(snapshot.pulsarPlanetVisuals??[])].map(p=>[p.id,p.giantAtmosphere?.regime]));
  let changed=false;
  const moons=snapshot.moons.map(m=>{
    const factor=orbvis2MoonScale(hosts.get(m.hostPlanetId));
    if(factor===1||m.visualScaleORBVIS2!==undefined)return m;
    changed=true;
    return Object.freeze({...m,visualScaleORBVIS2:factor,radiusScene:m.radiusScene*factor,
      visualPresentation:Object.freeze({...m.visualPresentation,presentationRadiusScene:m.visualPresentation.presentationRadiusScene*factor})});
  });
  return changed?Object.freeze({...snapshot,moons:Object.freeze(moons)}):snapshot;
}
