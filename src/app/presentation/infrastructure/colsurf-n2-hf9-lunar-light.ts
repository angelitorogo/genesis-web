/** HF9: geometría lunar en radios del planeta, nunca en radios del cielo visual. */
export interface HF9Vector {readonly x:number;readonly y:number;readonly z:number}
export interface HF9Source extends HF9Vector {
  readonly weight01:number;readonly physicallyResolved?:boolean;
  readonly angularRadiusRadians?:number;readonly sourceRadiusSolar?:number|null;
  readonly sourceStarColorHex?:string;
}
export interface HF9Light {
  readonly direction:HF9Vector;readonly gain:number;readonly transmission:number;
  readonly colorHex:string;
}
const clamp=(v:number,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const length=(v:HF9Vector)=>Math.hypot(v.x,v.y,v.z);
const scale=(v:HF9Vector,s:number):HF9Vector=>({x:v.x*s,y:v.y*s,z:v.z*s});
const minus=(a:HF9Vector,b:HF9Vector):HF9Vector=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const dot=(a:HF9Vector,b:HF9Vector)=>a.x*b.x+a.y*b.y+a.z*b.z;
const unit=(v:HF9Vector):HF9Vector=>scale(v,1/length(v));
/** Fracción visible de un disco estelar: intersección angular circular.
 * Aproximación de discos planos, uniforme (sin oscurecimiento de limbo). */
export function hf9DiscTransmission(separation:number,planetRadius:number,starRadius:number):number {
  if(![separation,planetRadius,starRadius].every(Number.isFinite)||separation<0||planetRadius<=0||starRadius<0)return 1;
  if(starRadius===0)return separation<planetRadius?0:1;
  if(separation>=planetRadius+starRadius)return 1;
  if(separation<=Math.abs(planetRadius-starRadius))return planetRadius>=starRadius?0:1-(planetRadius/starRadius)**2;
  const d=separation,a=planetRadius,b=starRadius;
  const overlap=a*a*Math.acos(clamp((d*d+a*a-b*b)/(2*d*a),-1,1))+
    b*b*Math.acos(clamp((d*d+b*b-a*a)/(2*d*b),-1,1))-
    .5*Math.sqrt(Math.max(0,(-d+a+b)*(d+a-b)*(d-a+b)*(d+a+b)));
  return clamp(1-overlap/(Math.PI*b*b));
}
/** Cada estrella puede eclipsarse por separado. Sin posición lunar física no
 * inferir una sombra. Sin distancia estelar calibrada: rayos paralelos. */
export function hf9LunarLights(sources:readonly HF9Source[],moonCentre?:HF9Vector,
  hostRadiusEarth?:number):readonly HF9Light[]{
  const distance=moonCentre?length(moonCentre):0;
  const resolved=moonCentre!==undefined&&Number.isFinite(distance)&&distance>1;
  const result:HF9Light[]=[];
  for(const source of sources){
    const n=length(source);
    if(source.physicallyResolved===false||!Number.isFinite(n)||n<=1e-12||!Number.isFinite(source.weight01)||source.weight01<=0)continue;
    let direction=unit(source), transmission=1, gain=source.weight01;
    let starAngle=source.angularRadiusRadians??0;
    if(!Number.isFinite(starAngle)||starAngle<0||starAngle>=Math.PI/2)starAngle=0;
    if(resolved){
      const stellarRadius=Number(source.sourceRadiusSolar)*695700/(Number(hostRadiusEarth)*6371);
      if(Number.isFinite(stellarRadius)&&stellarRadius>0&&starAngle>0){
        const starDistance=stellarRadius/Math.sin(starAngle);
        const offset=minus(scale(direction,starDistance),moonCentre!);
        const lunarDistance=length(offset);
        if(Number.isFinite(lunarDistance)&&lunarDistance>stellarRadius){
          direction=unit(offset);starAngle=Math.asin(clamp(stellarRadius/lunarDistance));
          gain*= (starDistance/lunarDistance)**2;
        }
      }
      const separation=Math.acos(clamp(dot(direction,scale(moonCentre!,-1/distance)),-1,1));
      transmission=hf9DiscTransmission(separation,Math.asin(1/distance),starAngle);
    }
    result.push({direction,gain:clamp(gain,0,4)*transmission,transmission,
      colorHex:/^#[0-9a-f]{6}$/i.test(source.sourceStarColorHex??'')?source.sourceStarColorHex!:'#ffffff'});
  }
  return result;
}
/** Fracción geométrica iluminada visible por una única fuente, sin eclipse. */
export function hf9PhaseFraction(observerDirection:HF9Vector,starDirection:HF9Vector):number {
  if(!Number.isFinite(length(observerDirection))||!Number.isFinite(length(starDirection))||length(observerDirection)<=0||length(starDirection)<=0)return 0;
  return clamp((1+dot(unit(observerDirection),unit(starDirection)))/2);
}
/** Velo de contraste diurno: aproximación óptica, no modifica fase ni oclusión. */
export function hf9AtmosphericVeil(daylight:number,pressurePa:number|null,altitude:number):number {
  const p=pressurePa===null?101325:Math.max(0,pressurePa);
  if(!Number.isFinite(p)||p<100||!Number.isFinite(daylight)||!Number.isFinite(altitude))return 0;
  return clamp(daylight)*clamp(Math.sqrt(p/101325))*(.93+.06*(1-clamp(Math.sin(altitude))));
}
