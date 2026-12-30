/** Bounded, read-only search on the existing astronomical projector.
 * No event is invented from the inspection clock or a normalized local hour.
 */
import {hf14Eclipse} from './sky-eclipse-4014';
import type {SystemOrbitalMotionDefinition} from '../orbital/system-orbital-motion-engine';
export type SkyEvent407='SUNRISE'|'SUNSET'|'CULMINATION'|'ECLIPSE'|'PERIAPSIS'|'APOAPSIS'|'EQUINOX'|'SOLSTICE'|'FULL'|'NEW'|'QUARTER'|'HOST_RISE'|'HOST_SET'|'MOON_RISE'|'MOON_SET'|'HOST_FULL'|'HOST_NEW'|'HOST_QUARTER'|'MOON_OCCULTATION'|'PLANET_TRANSIT'|'PLANET_CONJUNCTION'|'PLANET_OPPOSITION'|'MOON_CONJUNCTION'|'MOON_OPPOSITION'|'LOWER_CULMINATION'|'MOON_PAIR_CONJUNCTION'|'MOON_PAIR_OPPOSITION';
export type SkyEventSearch407='UP'|'DOWN'|'MAX'|'MIN'|'CONTACT'|'CROSS';
export interface SkyEventResult407 {readonly day:number|null;readonly examinedDays:number;readonly samples:number}
const valid=(v:number|null):v is number=>v!==null&&Number.isFinite(v);
const wrap=(x:number)=>((x%1)+1)%1;
export function nextApsis407(motion:SystemOrbitalMotionDefinition|null|undefined,day:number,apoapsis:boolean):number|null{
  if(!motion||!Number.isFinite(day)||!Number.isFinite(motion.periodDays)||motion.periodDays<=0||
    !Number.isFinite(motion.epochMeanAnomalyDegrees)||!Number.isFinite(motion.eccentricity)||motion.eccentricity<=1e-10||motion.eccentricity>=1)return null;
  const phase=wrap(day/motion.periodDays+motion.epochMeanAnomalyDegrees/360);
  let delta=wrap((apoapsis?.5:0)-phase);if(delta<1e-9||1-delta<1e-9)delta=1;
  const result=day+delta*motion.periodDays;return Number.isFinite(result)&&result>day?result:null;
}
/** Finite interval, explicit null for absent/unresolved events. CONTACT also
 * tests local minima to detect short eclipses between coarse samples. */
export function nextSkyEvent407(sample:(day:number)=>number|null,start:number,span:number,step:number,kind:SkyEventSearch407,maxSamples=2048,accept?:(day:number)=>boolean):SkyEventResult407{
  let samples=0;const empty=(examinedDays=0):SkyEventResult407=>({day:null,examinedDays,samples});
  if(!Number.isFinite(start)||!Number.isFinite(span)||!Number.isFinite(step)||span<=0||step<=0||!Number.isFinite(maxSamples)||maxSamples<1||start+span===start)return empty();
  const count=Math.max(1,Math.min(Math.floor(maxSamples),Math.ceil(span/step)));
  const examined=Math.min(span,count*step),stride=examined/count;
  const read=(day:number)=>{samples++;const v=sample(day);return valid(v)?v:null;};
  const eps=Math.max(1e-10,stride*1e-7,Math.abs(start)*Number.EPSILON*8);
  const end=start+examined;
  const root=(a:number,b:number,up:boolean):number|null=>{
    for(let i=0;i<48&&b-a>eps;i++){
      const m=(a+b)/2,f=read(m);if(f===null)return null;
      if((up&&f>=0)||(!up&&f<=0))b=m;else a=m;
    }return (a+b)/2;
  };
  const extremum=(a:number,b:number,max:boolean):{day:number;value:number}|null=>{
    for(let i=0;i<44&&b-a>eps;i++){
      const p=a+(b-a)/3,q=b-(b-a)/3,fp=read(p),fq=read(q);if(fp===null||fq===null)return null;
      if(max?fp<fq:fp>fq)a=p;else b=q;
    }const day=(a+b)/2,value=read(day);return value===null?null:{day,value};
  };
  let a=start+eps,fa=read(a),older:number|null=null,fo:number|null=null;
  if(fa===null)return empty();
  for(let i=1;i<=count;i++){
    const b=Math.min(end,start+i*stride);if(b<=a)continue;
    const fb=read(b);if(fb===null)return empty(b-start);
    // A tangent is not a sunrise/sunset. Probe on the opposite side of an
    // exact zero (without extending the search interval).
    const after=fb===0&&b+eps*4<=end?read(b+eps*4):fb;
    const up=fa<0&&(fb>0||fb===0&&after!==null&&after>0),down=fa>0&&(fb<0||fb===0&&after!==null&&after<0);
    let found:number|null=null;
    if((kind==='UP'||kind==='CROSS')&&up)found=root(a,b,true);
    if((kind==='DOWN'||kind==='CONTACT'||kind==='CROSS')&&down)found=root(a,b,false);
    if(older!==null&&fo!==null){
      const peak=fa>=fo&&fa>=fb&&Math.max(fa-fo,fa-fb)>1e-12,trough=fa<=fo&&fa<=fb&&Math.max(fo-fa,fb-fa)>1e-12;
      if((kind==='MAX'&&peak)||(kind==='MIN'&&trough))found=extremum(older,b,kind==='MAX')?.day??null;
      if(kind==='CONTACT'&&trough&&fo>0&&fa>0&&fb>0){const minimum=extremum(older,b,false);if(minimum&&minimum.value<0)found=root(older,minimum.day,false);}
    }
    if(found!==null&&found>start+eps&&(!accept||accept(found)))return {day:found,examinedDays:found-start,samples};
    older=a;fo=fa;a=b;fa=fb;
  }
  return empty(examined);
}

/** Refine the interior of a detected eclipse. At first contact two discs
 * merely touch, so pausing there makes a correctly located eclipse invisible.
 * Start near the refined ingress and bracket the first interior minimum of
 * the very same visible-contact function. Return null if no interior is
 * confirmed. No new orbit samples outside the explicit search limit. */
export function eclipseInterior407(sample:(day:number)=>number|null,ingress:number,step:number,limit:number):number|null{
  if(![ingress,step,limit].every(Number.isFinite)||step<=0||limit<=ingress)return null;
  const eps=Math.max(1e-10,step*1e-7,Math.abs(ingress)*Number.EPSILON*8);
  let previous=ingress,best=ingress,bestValue=Infinity,increment=Math.max(eps*4,step*1e-5);
  let bracket:[number,number]|null=null;
  for(let i=0;i<128;i++){
    const t=Math.min(limit,best+increment);if(t<=best)break;
    const value=sample(t);if(!valid(value))return null;
    if(value<bestValue){previous=best;best=t;bestValue=value;}
    else{bracket=[previous,t];break;}
    if(t===limit)break;
    increment=Math.min(step,increment*2);
  }
  if(!bracket)return bestValue< -1e-10?best:null;
  let [a,b]=bracket;
  for(let i=0;i<48&&b-a>eps;i++){
    const p=a+(b-a)/3,q=b-(b-a)/3,fp=sample(p),fq=sample(q);
    if(!valid(fp)||!valid(fq))return null;
    if(fp<bestValue){best=p;bestValue=fp;}if(fq<bestValue){best=q;bestValue=fq;}
    if(fp>fq)a=p;else b=q;
  }
  return bestValue< -1e-10?best:null;
}

/** Geometric overlap of the two apparent discs at a sampled instant. This
 * is not a photometric flux estimate and does not sum multiple occluders. */
export function skyContactDetails409(target:number,blocker:number,separation:number):{separationDegrees:number;obscuration01:number;contactKind:'PARTIAL'|'TOTAL'|'ANNULAR'}|null {
  const r=target,b=blocker,d=separation;
  if(![r,b,d].every(Number.isFinite)||r<=0||b<=0||r>=Math.PI/2||b>=Math.PI/2||d<0||d>Math.PI)return null;
  const eclipse=hf14Eclipse({id:'target',direction:{x:0,y:0,z:1},angularRadius:r,distance:2},[{id:'blocker',direction:{x:Math.sin(d),y:0,z:Math.cos(d)},angularRadius:b,distance:1}]);
  return {separationDegrees:d*180/Math.PI,obscuration01:1-eclipse.transmission,contactKind:eclipse.kind==='TOTAL'?'TOTAL':eclipse.kind==='ANNULAR'?'ANNULAR':'PARTIAL'};
}
