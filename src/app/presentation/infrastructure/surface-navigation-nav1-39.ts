/** NAV.1 — local navigation only. No world, terrain or astronomical mutations. */
export interface NavPoint39 {readonly x:number;readonly z:number}
export interface NavTouch39 {readonly x:number;readonly y:number}
const clamp=(v:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,v));
/** Keep a margin from the edge of the loaded region. All distances use the
 * inspected body's local scene units, never the radius of its parent. */
export function navLimit39(extent:number,footprint:number):number{
 return extent>0&&footprint>0&&Number.isFinite(extent)&&Number.isFinite(footprint)?Math.max(extent*.65,extent-Math.max(2*footprint,extent*.06)):0;
}
export function navSpeed39(altitude:number,footprint:number,extent:number,fast:boolean):number{
 if(![altitude,footprint,extent].every(Number.isFinite)||footprint<=0||extent<=0)return 0;
 return Math.min(extent*.7,(footprint*.18+Math.max(0,altitude)*.85)*(fast?3:1));
}
export function navPixels39(altitude:number,footprint:number,height:number,fovDegrees:number):number{
 if(![altitude,footprint,height,fovDegrees].every(Number.isFinite)||footprint<=0||height<=0)return 0;
 return Math.max(footprint*.00015,2*Math.max(0,altitude)*Math.tan(clamp(fovDegrees,1,170)*Math.PI/360)/height);
}
/** Forward/right relative to the camera's azimuth. FREE and ORBIT look in
 * opposite directions at the same yaw. Vertical pitch never changes travel. */
export function navDelta39(yaw:number,free:boolean,right:number,forward:number):NavPoint39{
 const s=Math.sin(yaw),c=Math.cos(yaw),sign=free?1:-1;
 return {x:sign*(s*forward-c*right),z:sign*(c*forward+s*right)};
}
/** Project to the loaded disk; preserve tangential travel at the edge.
 * No teleport when an inherited camera starts outside that disk. */
export function navBound39(start:NavPoint39,delta:NavPoint39,limit:number):NavPoint39|null{
 if(![start.x,start.z,delta.x,delta.z,limit].every(Number.isFinite)||limit<=0)return null;
 const len=Math.hypot(delta.x,delta.z),scale=len>limit*.12?limit*.12/len:1;
 const x=start.x+delta.x*scale,z=start.z+delta.z*scale,d=Math.hypot(x,z),old=Math.hypot(start.x,start.z);
 const outside=old>limit*(1+1e-12);
 if(outside&&d>=old)return null;
 if(outside&&d>limit)return {x,z};
 return d>limit?{x:x*limit/d,z:z*limit/d}:{x,z};
}
/** Same fixed local eye height as the approved FREE mode. Sample a real
 * surface before using the conservative clearance envelope; never invent ground. */
export function navSafeEye39(x:number,z:number,footprint:number,ground:(x:number,z:number)=>number|null,upper:(x:number,z:number,padding:number)=>number):number|null{
 const g=ground(x,z);if(g===null||!Number.isFinite(g)||!Number.isFinite(footprint)||!(footprint>0))return null;
 const top=upper(x,z,footprint*.12);if(!Number.isFinite(top))return null;
 return Math.max(g,top)+footprint*1.85;
}
export function navKeyAxes39(keys:ReadonlySet<string>):{right:number;forward:number}{
 const any=(...k:string[])=>k.some(v=>keys.has(v));
 const right=Number(any('d','ArrowRight'))-Number(any('a','ArrowLeft'));
 const forward=Number(any('w','ArrowUp'))-Number(any('s','ArrowDown'));
 const n=Math.max(1,Math.hypot(right,forward));return {right:right/n,forward:forward/n};
}
export function navTouchDelta39(before:readonly NavTouch39[],after:readonly NavTouch39[]):{dx:number;dy:number;pinch:number}|null{
 if(before.length!==2||after.length!==2)return null;
 const [a,b]=before,[c,d]=after;
 if(!a||!b||!c||!d||![a.x,a.y,b.x,b.y,c.x,c.y,d.x,d.y].every(Number.isFinite))return null;
 const old=Math.hypot(a.x-b.x,a.y-b.y),next=Math.hypot(c.x-d.x,c.y-d.y);
 return {dx:(c.x+d.x-a.x-b.x)*.5,dy:(c.y+d.y-a.y-b.y)*.5,pinch:old>8&&next>8?clamp(next/old,.8,1.25):1};
}
