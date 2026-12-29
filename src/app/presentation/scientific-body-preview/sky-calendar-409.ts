/** Read-only calendar queries. No Angular, renderer or clock mutation in this module. */
import {visualSkySpin407} from '../../simulation/astronomy/sky-clock-407';
import {motionFor,surfaceSkyEvent407,type EventInput407,type SkyEvent407,type SkyPrediction409} from './sky-events-surface-407';
import type {SkyVector402} from '../../simulation/astronomy/sky-geometry-402';
export type CalendarGroup409='STARS'|'MOONS'|'CONTACTS'|'ALIGNMENTS'|'SEASONS';
export interface CalendarQuery409 {readonly event:SkyEvent407;readonly label:string;readonly group:CalendarGroup409}
export interface CalendarRow409 extends CalendarQuery409 {readonly prediction:SkyPrediction409}
export type CalendarBasis409=EventInput407['orientation'];
export type CalendarInput409=Omit<EventInput407,'event'|'bodyToWorld'|'orbitToWorld'|'spinAt'>&{readonly bodyBasis:CalendarBasis409};
export interface CalendarRequest409 {readonly input:CalendarInput409;readonly queries:readonly CalendarQuery409[]}
export type CalendarResponse409={readonly row:CalendarRow409}|{readonly done:true};
const transform=(v:SkyVector402,b:CalendarBasis409):SkyVector402=>({x:v.x*b.x.x+v.y*b.y.x+v.z*b.z.x,y:v.x*b.x.y+v.y*b.y.y+v.z*b.z.y,z:v.x*b.x.z+v.y*b.y.z+v.z*b.z.z});
export function calculateCalendarRow409(input:CalendarInput409,query:CalendarQuery409):CalendarRow409 {
  const {moon,planet,bodyBasis,orientation}=input;
  const prediction=surfaceSkyEvent407({...input,event:query.event,bodyToWorld:v=>transform(v,bodyBasis),orbitToWorld:v=>transform(v,orientation),spinAt:day=>visualSkySpin407(moon?.spin??planet.spin,moon?'moon':'planet',day,moon?motionFor(moon):undefined)});
  return {...query,prediction};
}
export function calendarQueries409(star:string,moon:string,planet:string,host:string,secondMoon=''):CalendarQuery409[]{
  const rows:CalendarQuery409[]=[];
  const add=(group:CalendarGroup409,event:SkyEvent407,label:string)=>rows.push({group,event,label});
  if(star){
    add('STARS','SUNRISE',`Amanecer · ${star}`);add('STARS','SUNSET',`Atardecer · ${star}`);
    add('STARS','CULMINATION',`Culminación superior · ${star}`);add('STARS','LOWER_CULMINATION',`Culminación inferior · ${star}`);
    add('CONTACTS','ECLIPSE',`Eclipse · ${star}`);
    add('SEASONS','EQUINOX',`Equinoccio / cruce ecuatorial · ${star}`);add('SEASONS','SOLSTICE',`Solsticio / extremo de declinación · ${star}`);
  }
  if(moon){
    add('MOONS','MOON_RISE',`Salida · ${moon}`);add('MOONS','MOON_SET',`Puesta · ${moon}`);add('CONTACTS','MOON_OCCULTATION',`Ocultación · ${moon}`);
    if(star){add('MOONS','FULL',`Máximo de fase · ${moon} / ${star}`);add('MOONS','NEW',`Mínimo de fase · ${moon} / ${star}`);add('MOONS','QUARTER',`Media fase · ${moon} / ${star}`);
      add('ALIGNMENTS','MOON_CONJUNCTION',`Conjunción · ${moon} / ${star}`);add('ALIGNMENTS','MOON_OPPOSITION',`Oposición · ${moon} / ${star}`);}
  }
  if(moon&&secondMoon){add('ALIGNMENTS','MOON_PAIR_CONJUNCTION',`Conjunción · ${moon} / ${secondMoon}`);add('ALIGNMENTS','MOON_PAIR_OPPOSITION',`Oposición · ${moon} / ${secondMoon}`);}
  if(host){
    add('MOONS','HOST_RISE',`Salida · ${host}`);add('MOONS','HOST_SET',`Puesta · ${host}`);
    if(star){add('MOONS','HOST_FULL',`Máximo de fase · ${host} / ${star}`);add('MOONS','HOST_NEW',`Mínimo de fase · ${host} / ${star}`);add('MOONS','HOST_QUARTER',`Media fase · ${host} / ${star}`);}
  }
  if(planet&&star){add('CONTACTS','PLANET_TRANSIT',`Tránsito · ${planet} / ${star}`);add('ALIGNMENTS','PLANET_CONJUNCTION',`Conjunción · ${planet} / ${star}`);add('ALIGNMENTS','PLANET_OPPOSITION',`Oposición · ${planet} / ${star}`);}
  add('SEASONS','PERIAPSIS','Periapsis del cuerpo observador');add('SEASONS','APOAPSIS','Apoapsis del cuerpo observador');
  return rows;
}
export function calendarSort409(rows:readonly CalendarRow409[]):CalendarRow409[]{return [...rows].sort((a,b)=>(a.prediction.day??Infinity)-(b.prediction.day??Infinity)||a.label.localeCompare(b.label,'es'));}
/** Durations, never invented 24-hour local wall-clock times. */
export function calendarDuration409(days:number):string{
  if(!Number.isFinite(days))return 'No disponible';
  const exact=Math.abs(days)*86400;
  if(exact>0&&exact<1)return 'menos de 1 s';
  const seconds=Math.round(exact);
  if(seconds<60)return `${seconds} s`;
  const d=Math.floor(seconds/86400),h=Math.floor(seconds%86400/3600),m=Math.floor(seconds%3600/60);
  if(d)return `${d.toLocaleString('es-ES')} d${h?` ${h} h`:''}`;
  if(h)return `${h} h${m?` ${m} min`:''}`;
  return `${m} min ${seconds%60} s`;
}
export function calendarObserverKey409(frame:{latitudeDegrees:number;longitudeDegrees:number},height:number|null):string{
  // Avoid stale predictions after navigation while allowing sub-metre jitter.
  return `${frame.latitudeDegrees.toFixed(5)}:${frame.longitudeDegrees.toFixed(5)}:${height===null?'?':Math.round(height)}`;
}
