/** 40.13 — derived optical reconstruction only. No scientific writes or lights. */
export type SkyVec4013=readonly [number,number,number];
export interface GalaxySky4013 {readonly seed:string;readonly morphology:string;readonly x:number;readonly y:number;readonly flattening:number;readonly concentration:number;readonly asymmetry:number}
export interface MagneticSky4013 {readonly field:number;readonly wind:number}
export interface AtmospherePhenomena4013 {readonly pressure:number|null;readonly temperature:number|null;readonly molecular:boolean;readonly column:number;readonly oxygen:number;readonly nitrogen:number;readonly hydrogen?:number;readonly water:number;readonly cloud:number;readonly magnetic:MagneticSky4013|null;readonly activity:number|null;readonly latitude:number|null;readonly day:number;readonly night:number;readonly stellarElevation:number;readonly stellarTransmission:number;readonly irradiance:number|null}
export const PHENOMENA4013=['aurora','halo','refraction','airglow','galaxy'] as const;
export type Phenomenon4013=typeof PHENOMENA4013[number];
export type Options4013=Readonly<Record<Phenomenon4013,boolean>>;
export const DEFAULT_PHENOMENA4013:Options4013=Object.freeze({aurora:true,halo:true,refraction:false,airglow:true,galaxy:true});
const finite=(x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x);
const unit=(x:number)=>finite(x)?Math.max(0,Math.min(1,x)):0;
const smooth=(a:number,b:number,x:number)=>{const t=unit((x-a)/(b-a));return t*t*(3-2*t);};
export function hash4013(s:string):number{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;}
function rnd(seed:number,i:number):number{let h=(seed+Math.imul(i+1,0x9e3779b9))>>>0;h=Math.imul(h^(h>>>16),0x21f0aaad);h=Math.imul(h^(h>>>15),0x735a2d97);return ((h^(h>>>15))>>>0)/4294967296;}
const norm=(v:SkyVec4013):SkyVec4013=>{const d=Math.hypot(...v)||1;return [v[0]/d,v[1]/d,v[2]/d];};
const cross=(a:SkyVec4013,b:SkyVec4013):SkyVec4013=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function galaxyFrame4013(g:GalaxySky4013){
  // Sector grid is 2D; absolute orbit/galactic alignment and depth are not resolved.
  const seed=hash4013(g.seed),z=rnd(seed,0)*2-1,a=rnd(seed,1)*2*Math.PI;
  const pole:SkyVec4013=[Math.sqrt(1-z*z)*Math.cos(a),z,Math.sqrt(1-z*z)*Math.sin(a)];
  const east=norm(cross(Math.abs(z)>.95?[1,0,0]:[0,1,0],pole)),north=cross(pole,east);
  const radial=Math.min(1,Math.hypot(g.x,g.y)),bearing=radial>1e-8?Math.atan2(-g.y,-g.x):0;
  const centre:SkyVec4013=norm([east[0]*Math.cos(bearing)+north[0]*Math.sin(bearing),east[1]*Math.cos(bearing)+north[1]*Math.sin(bearing),east[2]*Math.cos(bearing)+north[2]*Math.sin(bearing)]);
  const disc=g.morphology==='SPIRAL'||g.morphology==='BARRED_SPIRAL';
  return {pole,centre,radial,disc,width:disc ? .12+.25*(1-unit(g.flattening)):.52+.24*(1-unit(g.flattening)),strength:.20+.35*unit(g.concentration),asymmetry:unit(g.asymmetry)};
}
export const GALAXY_STAR_COUNT4013=1400;
/** Display gain only: never feeds the physical lighting budget. */
export function galaxyDisplayGain4013(strength:number,contrast:number):number{return unit(strength)*unit(contrast)*.68;}
/** Statistical directions, never catalog entries. Identical across local views. */
export function galaxyStars4013(g:GalaxySky4013,count=GALAXY_STAR_COUNT4013):readonly {direction:SkyVec4013;color:SkyVec4013}[]{
  const frame=galaxyFrame4013(g),seed=hash4013(`${g.seed}|${g.x}|${g.y}`),side=cross(frame.pole,frame.centre);
  return Array.from({length:Math.max(0,Math.min(GALAXY_STAR_COUNT4013,Math.floor(count)))},(_,i)=>{
    const raw=2*Math.PI*rnd(seed,i*5),a=frame.radial>0&&rnd(seed,8000+i)<frame.radial*.45?Math.atan2(Math.sin(raw),Math.cos(raw))*.55:raw,r=rnd(seed,i*5+1)*2-1;
    const z=frame.disc&&rnd(seed,i*5+2)<.66?r*frame.width:r,xy=Math.sqrt(1-z*z);
    const direction=norm([frame.centre[0]*xy*Math.cos(a)+side[0]*xy*Math.sin(a)+frame.pole[0]*z,frame.centre[1]*xy*Math.cos(a)+side[1]*xy*Math.sin(a)+frame.pole[1]*z,frame.centre[2]*xy*Math.cos(a)+side[2]*xy*Math.sin(a)+frame.pole[2]*z]);
    const b=.40+.60*rnd(seed,i*5+3)**2,w=rnd(seed,i*5+4);
    return {direction,color:[b*(w<.2 ? .82:1),b*(w<.2 ? .91:1),b*(w>.8 ? .79:1)] as SkyVec4013};
  });
}
export function atmosphericPhenomena4013(p:AtmospherePhenomena4013){
  const atmosphere=p.molecular&&finite(p.pressure)&&p.pressure>0&&finite(p.temperature)&&p.temperature>0;
  const column=atmosphere?unit(p.column)*smooth(0,0.12,p.pressure!/101325):0,night=smooth(.55,.98,unit(p.night)),cloud=unit(p.cloud);
  const gases=unit(p.oxygen+p.nitrogen),activity=finite(p.activity)?unit(p.activity):0;
  const magnetic=!!p.magnetic&&finite(p.magnetic.field)&&p.magnetic.field>=.12&&finite(p.magnetic.wind)&&p.magnetic.wind>0;
  const latitude=finite(p.latitude)?Math.abs(p.latitude):0;
  const pulse=finite(p.day)? .55+.45*Math.sin(p.day*.37)**2:0;
  const auroraCompatible=atmosphere&&magnetic&&finite(p.activity)&&activity>.02&&(gases>.02||unit(p.hydrogen??0)>.02)&&finite(p.latitude);
  const auroraBase=auroraCompatible?column*night*(1-cloud*.72)*smooth(34,68,latitude)*smooth(.02,.65,activity)*unit(Math.sqrt(p.magnetic!.wind)):0;
  /** Display-only auroral gain: improves visibility/colour separation without entering the physical lighting budget. */
  const aurora=auroraCompatible?unit(auroraBase*(0.82+.78*pulse)+auroraBase*auroraBase*.28):0;
  // A water/cloud/temperature proxy, not a resolved ice-crystal inventory.
  const haloCompatible=atmosphere&&p.pressure!>1000&&p.water>1e-5&&cloud>.03&&finite(p.temperature)&&p.temperature<303&&p.temperature>150;
  const halo=haloCompatible?column*smooth(.03,.25,cloud)*(1-smooth(.70,1,cloud))*smooth(0,.15,p.stellarElevation)*unit(p.stellarTransmission):0;
  const airglowCompatible=atmosphere&&p.oxygen>.01&&finite(p.irradiance)&&p.irradiance>0;
  const airglow=airglowCompatible?column*night*unit(p.oxygen)*unit(Math.sqrt(p.irradiance!))*(1-cloud):0;
  return {aurora,halo,airglow,auroraCompatible,haloCompatible,airglowCompatible,refractionCompatible:atmosphere&&column>0&&gases>.5};
}
/** HF3: visual reconstruction, not a measured thermosphere or particle spectrum.
 * The magnetosphere wind value is the generator's insolation-based proxy.
 * Never reuse these display parameters in lighting, eclipses or climate. */
export interface AuroraBody4013 {
  readonly identity:string;
  readonly radiusKm:number;
  readonly gravity:number|null;
  readonly hydrogen:number;
}
export interface AuroraProfile4013 {
  readonly pole:SkyVec4013;
  readonly east:SkyVec4013;
  /** Independent potential visible emission channels: O, N, H. */
  readonly spectrum:SkyVec4013;
  readonly hydrogenFraction419:number;
  readonly energy:number;
  readonly lowerKm:number;
  readonly upperKm:number;
  readonly oval:number;
  readonly width:number;
  readonly shape:number;
  readonly fold:number;
  readonly waves:number;
  readonly filaments:number;
  readonly offset:number;
  readonly speed:number;
}
/** Combine only supplied ordinary activity profiles. Distance is a relative
 * weight, not an additional absolute wind flux (the planet already has a proxy).
 * Missing distances imply equal weights; missing activities are never invented. */
export function auroraActivity4013(stars:readonly {activity:number|null|undefined;distanceAu:number|null|undefined}[]):number|null{
  const known=stars.filter(s=>finite(s.activity)&&s.activity>=0&&s.activity<=1);
  if(!known.length)return null;
  const allDistances=known.every(s=>finite(s.distanceAu)&&s.distanceAu>0);
  const nearest=allDistances?Math.min(...known.map(s=>s.distanceAu!)):1;
  let sum=0,weights=0;
  for(const star of known){const w=allDistances?(nearest/star.distanceAu!)**2:1;sum+=star.activity!*w;weights+=w;}
  return unit(sum/weights);
}
export function auroraProfile4013(p:AtmospherePhenomena4013,body:AuroraBody4013|null|undefined):AuroraProfile4013|null{
  if(!body?.identity||!finite(body.radiusKm)||body.radiusKm<=0||!atmosphericPhenomena4013({...p,hydrogen:body.hydrogen}).auroraCompatible)return null;
  const seed=hash4013(body.identity+'|AURORA-HF3'),field=unit(p.magnetic!.field),activity=unit(p.activity!);
  // Logarithmic compression retains differences above one Earth proxy.
  const wind=unit(Math.log1p(p.magnetic!.wind)/Math.log(101));
  const energy=unit(.64*activity+.36*wind);
  const angle=(2+14*rnd(seed,0))*Math.PI/180,lon=2*Math.PI*rnd(seed,1);
  const pole:SkyVec4013=[Math.sin(angle)*Math.cos(lon),Math.cos(angle),Math.sin(angle)*Math.sin(lon)];
  const east=norm(cross(pole,[0,0,1]));
  // Bulk gases only constrain possible emissions. No synthetic O or N in their absence.
  // Display weighting: bright visible O lines can be prominent even in a
  // nitrogen-rich mixture. Not a chemical reaction or line-intensity solver.
  const o=1.55*Math.sqrt(unit(p.oxygen)),n=.85*Math.sqrt(unit(p.nitrogen)),h=.65*Math.sqrt(unit(body.hydrogen));
  const peak=Math.max(o,n,h,1e-8),spectrum:SkyVec4013=[o/peak,n/peak,h/peak];
  const gravityScale=finite(body.gravity)&&body.gravity>0?9.80665/body.gravity:1;
  const scale=Math.max(.55,Math.min(1.8,Math.sqrt(Math.max(100,Math.min(800,p.temperature!))/270*gravityScale)));
  const pressureScale=.85+.25*unit(Math.log1p(p.pressure!/101325)/Math.log(4));
  // Broad optical height brackets; NOT physical predictions of emission altitude.
  const lowerKm=Math.min(body.radiusKm*.06,(100-32*energy)*scale*pressureScale);
  const upperKm=Math.max(lowerKm*1.6,Math.min(body.radiusKm*.24,(230+85*(1-energy)+55*rnd(seed,2))*scale*pressureScale));
  const oval=(12+13*energy+5*(1-field)+4*rnd(seed,3))*Math.PI/180;
  const width=(2.0+2.6*energy+1.6*(1-field)+1.2*rnd(seed,4))*Math.PI/180;
  return {pole,east,spectrum,hydrogenFraction419:unit(body.hydrogen),energy,lowerKm,upperKm,oval,width,
    shape:unit(.55*rnd(seed,5)+.28*energy+.17*(1-field)),
    fold:.014+.045*rnd(seed,6)+.025*energy,
    waves:2+Math.floor(5*rnd(seed,7)),filaments:45+Math.floor(85*rnd(seed,8)),
    offset:2*Math.PI*rnd(seed,9),speed:.07+.20*energy+.10*rnd(seed,10)};
}
export function auroraMagneticLatitude4013(up:SkyVec4013,pole:SkyVec4013):number|null{
  const a=Math.hypot(...up),b=Math.hypot(...pole);
  if(!finite(a)||!finite(b)||a<=0||b<=0)return null;
  return Math.asin(Math.max(-1,Math.min(1,(up[0]*pole[0]+up[1]*pole[1]+up[2]*pole[2])/(a*b))))*180/Math.PI;
}
export function auroraDisplay4013(p:AtmospherePhenomena4013,profile:AuroraProfile4013|null,magneticLatitude:number|null):number{
  if(!profile||!finite(p.day)||!finite(magneticLatitude)||Math.abs(magneticLatitude)>90)return 0;
  const state=atmosphericPhenomena4013({...p,hydrogen:p.hydrogen??profile.hydrogenFraction419,latitude:magneticLatitude,day:(auroraPhase4013(p.day,profile.speed)+profile.offset)/.37});
  // Mild optical compression only; no minimum emission, no extra lights.
  return Math.pow(state.aurora,.72)*(.76+.24*profile.energy);
}
export function auroraPhase4013(day:number,speed:number):number{
  if(!finite(day)||!finite(speed)||speed<=0)return 0;
  const turn=2*Math.PI;return ((day%(turn/speed))*speed+turn)%turn;
}

/** Bounded Earth-like optical approximation, scaled by pressure, temperature and column.
 * Only supplied molecular atmospheres; near-ground, isolated stellar discs. */
export function refraction4013(elevation:number,pressure:number|null,temperature:number|null,column:number):number{
  if(!finite(elevation)||!finite(pressure)||pressure<=0||!finite(temperature)||temperature<=0||!finite(column)||column<=0)return 0;
  const d=elevation*180/Math.PI;if(d< -1||d>15)return 0;
  const angle=(Math.max(-.8,d)+10.3/(Math.max(-.8,d)+5.11))*Math.PI/180;
  const degrees=Math.max(0,Math.min(1.0,1.02/Math.tan(angle)/60*(pressure/101325)*(283/temperature)*unit(column)));
  return degrees*Math.PI/180*smooth(-1,-.5,d)*(1-smooth(8,15,d));
}

/** No current snapshot contains either a resolved low-altitude gradient or a
 * calibrated diffuse orbital dust column. A belt/ring is not such a column. */
export function unresolvedOptics4013():readonly {label:string;value:string}[]{
  return [{label:'Espejismos',value:'No resueltos · falta gradiente térmico'},{label:'Luz zodiacal',value:'No resuelta · falta distribución de polvo'},{label:'Arcoíris',value:'No resueltos · falta distribución de gotas líquidas'},{label:'Destello cromático',value:'No resuelto · falta dispersión refractiva espectral'}];
}

/** Differential refraction across an isolated resolved disc, in the same
 * bounded Earth-like approximation. Only full discs above the horizon.
 * Diagnostic only: do not deform the physical sphere or its eclipse mask. */
export function refractionDisc419(elevation:number,radius:number,pressure:number|null,temperature:number|null,column:number):number|null {
  if(!finite(elevation)||!finite(radius)||radius<=0||radius>.09||elevation-radius<0||elevation+radius>15*Math.PI/180||!finite(pressure)||pressure<=0||!finite(temperature)||temperature<=0||!finite(column)||column<=0)return null;
  const bottom=refraction4013(elevation-radius,pressure,temperature,column),top=refraction4013(elevation+radius,pressure,temperature,column);
  return Math.max(.5,Math.min(1,1+(top-bottom)/(2*radius)));
}
