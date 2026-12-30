/** Optical manipulation only. No orbital elements, spin state or geographic data. */
export interface FicheQuaternion4013HF5 {readonly x:number;readonly y:number;readonly z:number;readonly w:number}
export const FICHE_ROTATION_PER_PIXEL4013HF5=.0075;
export const FICHE_ZOOM_STEP4013HF5=1.10;
function product(a:FicheQuaternion4013HF5,b:FicheQuaternion4013HF5):FicheQuaternion4013HF5{
  return {x:a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,y:a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x,z:a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w,w:a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z};
}
function normalized(q:FicheQuaternion4013HF5):FicheQuaternion4013HF5{
  const length=Math.hypot(q.x,q.y,q.z,q.w);
  return Number.isFinite(length)&&length>0?{x:q.x/length,y:q.y/length,z:q.z/length,w:q.w/length}:{x:0,y:0,z:0,w:1};
}
/** Screen-relative virtual trackball. The camera and the root are both in the
 * preview scene's reference frame. No Euler-angle clamp or polar singularity.
 * Positive horizontal drag rotates about camera up, vertical about camera right. */
export function rotateFiche4013HF5(root:FicheQuaternion4013HF5,camera:FicheQuaternion4013HF5,dx:number,dy:number):FicheQuaternion4013HF5{
  const angle=Math.hypot(dx,dy);
  if(!Number.isFinite(angle)||angle===0)return root;
  const q=normalized(camera),inverse={x:-q.x,y:-q.y,z:-q.z,w:q.w};
  const s=Math.sin(angle/2)/angle;
  const local={x:dy*s,y:dx*s,z:0,w:Math.cos(angle/2)};
  return normalized(product(product(product(q,local),inverse),root));
}
/** WheelEvent delta modes: pixels, lines (three lines per nominal step), pages.
 * Small trackpad deltas accumulate proportionally; opposite deltas are reciprocal.
 * Clamp only pathological single events, never the existing distance envelope. */
export function ficheWheelFactor4013HF5(delta:number,mode:number=0):number{
  if(!Number.isFinite(delta)||delta===0)return 1;
  const steps=delta/(mode===1?3:mode===2?1:100);
  return FICHE_ZOOM_STEP4013HF5**Math.max(-4,Math.min(4,steps));
}
