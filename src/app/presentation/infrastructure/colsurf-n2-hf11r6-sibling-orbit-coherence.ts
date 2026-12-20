import type * as THREE from 'three';

/** Monotone radial angular projection. Maps physical external contact to
 * optical external contact continuously, with the opposite sky fixed.
 * Physical coordinates and angular radii are never changed. */
export function hf11r6SiblingSeparation(separation:number,hostPhysical:number,hostVisual:number,
  siblingPhysical:number,siblingVisual:number):number {
  if(![separation,hostPhysical,hostVisual,siblingPhysical,siblingVisual].every(Number.isFinite)||
    separation<0||separation>Math.PI||hostPhysical<=0||siblingPhysical<=0||hostVisual<=0||siblingVisual<=0)return separation;
  if(hostVisual<=hostPhysical*1.0001)return separation;
  const physical=hostPhysical+siblingPhysical,visual=hostVisual+siblingVisual;
  if(physical>=Math.PI||visual>=Math.PI||visual<=physical)return separation;
  // Preserve the center and both sides of external contact without jumps.
  // Far from the host, taper the correction to zero rather than piling up at the antipode.
  const outer=Math.min(Math.PI,Math.max(Math.PI/2,visual+0.25));
  if(separation>=outer)return separation;
  if(separation<=physical)return separation*visual/physical;
  return visual+(separation-physical)*(outer-visual)/(outer-physical);
}

export function hf11r6SiblingDirection(hostDirectionWorld:THREE.Vector3,siblingDirectionWorld:THREE.Vector3,
  hostPhysicalAngle:number,hostVisualAngle:number,siblingPhysicalAngle:number,siblingVisualAngle:number):THREE.Vector3 {
  const host=hostDirectionWorld.clone(),sibling=siblingDirectionWorld.clone();
  if(!Number.isFinite(host.lengthSq())||!Number.isFinite(sibling.lengthSq())||host.lengthSq()<1e-12||sibling.lengthSq()<1e-12)return sibling;
  host.normalize();sibling.normalize();
  const separation=host.angleTo(sibling);
  const target=hf11r6SiblingSeparation(separation,hostPhysicalAngle,hostVisualAngle,siblingPhysicalAngle,siblingVisualAngle);
  if(Math.abs(target-separation)<1e-12)return sibling;
  const axis=host.clone().cross(sibling);
  if(axis.lengthSq()<1e-24)return sibling;
  return host.applyAxisAngle(axis.normalize(),target).normalize();
}
