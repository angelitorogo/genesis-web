import type {SkyPanel406} from './sky-panel-406';
import type {SkyAtmosphereFrame404} from '../../simulation/astronomy/sky-atmosphere-404';
import type {SkyBodyDetails402} from './sky-panel-402';
import {skyModel401,type SkyTimeMode401,type SkySource401,type SkySpin401,type SkyCycle401} from '../../simulation/astronomy/sky-model-401';
/** Narrow read-only contracts, structurally compatible with the confirmed scene.
 * Keeping this adapter pure lets it be tested without Angular or WebGL. */
interface SkyMotionContribution401 {readonly motionId:string;readonly scale:number;}
interface SkyReferenceBody401 {readonly id:string;readonly orbitId:string|null;readonly orbitalHomeStarIds?:readonly string[];readonly motionContributions:readonly SkyMotionContribution401[];}
interface SkyReferenceStar401 {readonly id:string;readonly title:string;readonly sourceLuminositySolar:number|null;readonly compactHostAccretionLuminositySolar?:number|null;readonly motionContributions:readonly SkyMotionContribution401[];}
export interface SkyReferenceSnapshot401 {
  readonly planets:readonly SkyReferenceBody401[];
  readonly pulsarPlanetVisuals?:readonly SkyReferenceBody401[];
  readonly stars:readonly SkyReferenceStar401[];
  readonly orbits:readonly {readonly id:string;readonly kind:string;readonly motionId:string|null}[];
  readonly motions:readonly {readonly id:string;readonly periodDays:number;readonly eccentricity:number;readonly inclinationDegrees:number}[];
}
export interface SkyPanelSource401 {
  readonly sourceStarId?:string;
  readonly physicallyResolved?:boolean;
  readonly sourceLuminositySolar?:number|null;
  readonly weight01:number;
  readonly directTransmissionHF14?:number;
  readonly atmosphereDirect404?:number;
}
type ColsurfN1DayState='DAY'|'SUNRISE'|'SUNSET'|'CIVIL_TWILIGHT'|'ASTRONOMICAL_TWILIGHT'|'NIGHT';

export interface SkyPanel401 {
  readonly season406?:SkyPanel406;
  readonly rows:readonly {label:string;value:string}[];
  readonly stars:readonly {label:string;elevation:string;elevationPercent:number;aboveHorizon:boolean;declination:string;state:string;solarDay:string|null;transmission:string;details402?:SkyBodyDetails402}[];
  readonly bodies402?:readonly SkyBodyDetails402[];
  readonly daylightNote:string|null;
  readonly lightPercent:number|null;
  readonly progressPercent:number|null;
  readonly visualState:string;
}
const valid=(value:number|null|undefined):value is number=>typeof value==='number'&&Number.isFinite(value);
const positive=(value:number|null|undefined):value is number=>valid(value)&&value>0;
const unresolved='No resuelto';
const number=(n:number,digits=1)=>n.toLocaleString('es-ES',{maximumFractionDigits:digits});
export function skyDuration401(hours:number|null):string {
  if(!valid(hours)||hours<0)return unresolved;
  if(hours===0)return '0 s';
  if(hours<1/60)return `${number(hours*3600,3)} s`;
  if(hours>=1e7)return `${number(hours/24,0)} días de 24 h`;
  const minutes=Math.round(hours*60),h=Math.floor(minutes/60),m=minutes%60;
  return [h?`${number(h,0)} h`:'',m?`${m} min`:''].filter(Boolean).join(' ')||`${number(hours*3600,3)} s`;
}
export function skyClockSummary401(mode:SkyTimeMode401,factor:number,direction:-1|1,paused:boolean):string {
  return `${mode==='PHYSICAL'?'Tiempo físico':'Ritmo de exploración'} · ${paused?'En pausa':`×${factor} (${direction===-1?'retroceso':'avance'})`}`;
}
const visualLabels:Record<ColsurfN1DayState,string>={DAY:'Día',SUNRISE:'Amanecer',SUNSET:'Atardecer',CIVIL_TWILIGHT:'Crepúsculo',ASTRONOMICAL_TWILIGHT:'Crepúsculo',NIGHT:'Noche'};

/** Only consume the existing confirmed scene snapshot. No new discovery,
 * no generation, no parsing technical IDs for user-facing names. */
export function skyReference401(snapshot:SkyReferenceSnapshot401|null,planetId:string|null) {
  const planet=planetId?[...(snapshot?.planets??[]),...(snapshot?.pulsarPlanetVisuals??[])].find(p=>p.id===planetId):undefined;
  const orbit=planet?snapshot?.orbits?.find(o=>o.id===planet.orbitId&&o.kind==='planetary'):undefined;
  const motion=orbit?.motionId?snapshot?.motions?.find(m=>m.id===orbit.motionId):undefined;
  const period=positive(motion?.periodDays)?motion!.periodDays*24:null;
  const stars=snapshot?.stars??[];
  const home=planet?.orbitalHomeStarIds??[];
  const reference=home.length===1?stars.find(s=>s.id===home[0]):stars.length===1?stars[0]:undefined;
  // The host and planet share barycentric anchor motions in an S-type orbit.
  // Cancel them before deciding whether the relative orbit is a single
  // Keplerian motion. Never assign the circumbinary period to either star.
  const coefficients=new Map<string,number>();
  if(planet&&reference){
    for(const part of planet.motionContributions??[])coefficients.set(part.motionId,(coefficients.get(part.motionId)??0)+part.scale);
    for(const part of reference.motionContributions??[])coefficients.set(part.motionId,(coefficients.get(part.motionId)??0)-part.scale);
  }
  const relative=[...coefficients].filter(([,scale])=>Math.abs(scale)>1e-10);
  const simple=!!reference&&!!planet&&positive(period)&&!!motion&&[...coefficients.values()].every(Number.isFinite)&&relative.length===1&&relative[0]![0]===motion.id&&Number.isFinite(relative[0]![1]);
  return {period,referenceId:reference?.id??null,simple,stars};
}

export function skyPanel401(options:{
  spin:SkySpin401;kind:'planet'|'moon';orbitalHours:number|null;reference:ReturnType<typeof skyReference401>;
  sources:readonly {source:SkyPanelSource401;direction:SkySource401['direction']}[];
  latitude:number;longitude:number;altitudeLabel:string|null;instantDays:number;mode:SkyTimeMode401;
  factor:number;direction:-1|1;paused:boolean;visualState:ColsurfN1DayState|null;
  bodyDetails402?:readonly SkyBodyDetails402[];observerNote402?:string|null;
  directBudget403?:number|null;
  season406?:SkyPanel406;
  atmosphere404?:SkyAtmosphereFrame404;
  inspectionAtmosphere404HF1?:SkyAtmosphereFrame404;
  observerRadiusMeters402?:number;observerHeightMeters402?:number|null;
}):SkyPanel401 {
  const {reference}=options;
  const real=options.sources.filter(({source})=>source.physicallyResolved!==false&&!!source.sourceStarId&&positive(source.weight01)&&
    // Reject compact inspection-only illumination and legacy fill. Use the
    // confirmed scene's real radiative channel or explicitly resolved source luminosity.
    (positive(source.sourceLuminositySolar)||reference.stars.some(s=>s.id===source.sourceStarId&&(positive(s.sourceLuminositySolar)||positive(s.compactHostAccretionLuminositySolar)))));
  const refId=reference.referenceId??(real.length===1?real[0]!.source.sourceStarId??null:null);
  const sources:SkySource401[]=real.map(({source,direction})=>({id:source.sourceStarId!,direction,luminous:true,resolution:'RECONSTRUCTED',
    stellarOrbitHours:reference.simple&&source.sourceStarId===refId?reference.period:null,
    meanCycle:reference.simple&&source.sourceStarId===refId,
    directTransmission01:source.directTransmissionHF14===undefined?null:source.directTransmissionHF14*(source.atmosphereDirect404??1),visualWeight01:source.weight01}));
  const complete=reference.stars.length>0&&reference.stars.every(s=>
    // An unmodelled or unconfirmed luminous channel makes a global duration unsafe.
    ((s.sourceLuminositySolar===0||s.sourceLuminositySolar===null&&s.compactHostAccretionLuminositySolar===0)&&!positive(s.compactHostAccretionLuminositySolar))||sources.some(v=>v.id===s.id));
  const model=skyModel401({spin:options.spin,kind:options.kind,orbitalPeriodHours:options.orbitalHours,
    latitudeDegrees:options.latitude,longitudeDegrees:options.longitude,altitudeMeters:options.observerHeightMeters402??null,radiusMeters:options.observerRadiusMeters402??null,instantDays:options.instantDays,
    referenceId:refId,sources,completeSources:complete});
  const title=(id:string)=>reference.stars.find(s=>s.id===id)?.title||`Estrella ${Math.max(1,sources.findIndex(s=>s.id===id)+1)}`;
  const ref=model.reference;
  // Distinguish an unavailable input from a reference with no resolved simple
  // periodic cycle. This is a presentation decision, not a new orbit solver.
  const knownSpin=positive(model.rotationHours)&&model.retrograde!==null;
  const multiple=reference.stars.length>1||sources.length>1;
  const complexReference=knownSpin&&positive(reference.period)&&multiple&&!reference.simple&&model.sources.length>0;
  const cycleLabel=(cycle:SkyCycle401|null|undefined,complex=false):string=>{
    if(cycle?.kind==='STATIONARY')return 'Sin ciclo finito';
    if(cycle?.hours!=null)return `${skyDuration401(cycle.hours)}${cycle.resolution==='ESTIMATED'?' (media estimada)':''}`;
    if(cycle?.kind==='COMPLEX'||complex)return 'Sin ciclo simple determinado';
    return unresolved;
  };
  const complexCycle=ref?.cycle.kind==='COMPLEX'||complexReference;
  const solarLabel=cycleLabel(ref?.cycle,complexReference);
  const d=model.globalDaylight;
  const coverage=d.coverage==='CONTINUOUS_LIGHT'?'Luz continua durante el ciclo estimado':d.coverage==='CONTINUOUS_DARK'?'Oscuridad continua durante el ciclo estimado':d.coverage==='TANGENT'?'Contacto con el horizonte':null;
  const hasDurations=d.lightHours!==null&&d.darkHours!==null;
  const daylightNote=hasDurations?null:multiple
    ?'La iluminación depende de varias estrellas. No se ha determinado una duración conjunta de luz y oscuridad.'
    :ref?.cycle.kind==='STATIONARY'
      ?'No hay un ciclo solar finito al que asignar períodos de luz y oscuridad.'
      :complexCycle
        ?'Sin un ciclo solar simple, no se puede estimar la duración de la luz y la oscuridad.'
        :d.coverage==='TANGENT'?'El contacto con el horizonte no permite asignar una duración de luz y oscuridad.':'No hay datos suficientes para estimar la duración de la luz y la oscuridad.';
  const rows=[
    {label:'Rotación',value:model.rotationHours===null?unresolved:model.synchronized?(options.kind==='moon'?'Síncrona con el anfitrión':'Síncrona'):'No síncrona'},
    {label:'Sentido',value:model.retrograde===null?unresolved:model.retrograde?'Retrógrada':'Prógrada'},
    {label:'Período de rotación',value:skyDuration401(model.rotationHours)},
    {label:options.kind==='moon'?'Órbita alrededor del anfitrión':'Período orbital',value:skyDuration401(model.orbitalHours)},
    ...(options.kind==='moon'?[{label:'Órbita estelar del anfitrión',value:skyDuration401(reference.period)}]:[]),
    {label:'Inclinación axial',value:model.axialTiltDegrees===null?unresolved:`${number(model.axialTiltDegrees)}°`},
    {label:ref?.cycle.hours!=null?(multiple?'Día solar (referencia)':'Duración del día solar'):'Ciclo solar',value:solarLabel},
    ...(hasDurations?[{label:'Iluminación estimada',value:skyDuration401(d.lightHours)},{label:'Oscuridad estimada',value:skyDuration401(d.darkHours)}]:[]),
    ...(coverage?[{label:'Régimen local',value:coverage}]:[]),
    {label:'Latitud',value:valid(options.latitude)?`${number(options.latitude,4)}°`:unresolved},
    {label:'Longitud',value:valid(options.longitude)?`${number(options.longitude,4)}°`:unresolved},
    {label:'Altura sobre superficie',value:options.altitudeLabel??unresolved},
    ...(options.observerNote402?[{label:'Referencia de posición',value:options.observerNote402}]:[]),
    ...(ref?[{label:'Referencia estelar',value:title(ref.id)}]:[]),
    ...(model.dominantVisualId?[{label:'Estrella dominante',value:title(model.dominantVisualId)}]:[]),
    ...(options.directBudget403!=null? [{label:options.atmosphere404?'Luz estelar directa restante (ocultaciones y atmósfera)':'Luz estelar directa restante (respecto a la ganancia sin ocultar)',value:`${number(options.directBudget403*100)} %`}]:[]),
    ...(options.atmosphere404?[{label:'Óptica atmosférica',value:options.atmosphere404.column.status==='VACUUM'?'Sin atmósfera':options.atmosphere404.column.status==='MOLECULAR'?'Dispersión molecular estimada':'Columna no resuelta; apariencia reconstruida'},
      ...(valid(options.atmosphere404.molecularFraction)&&options.atmosphere404.column.status==='MOLECULAR'?[{label:'Columna molecular vertical restante (estimada)',value:`${number(options.atmosphere404.molecularFraction*100,2)} %`}]:[])]:[]),
    ...(options.atmosphere404?.column.status==='MOLECULAR'&&options.inspectionAtmosphere404HF1&&
      options.inspectionAtmosphere404HF1.heightMeters!==options.atmosphere404.heightMeters&&valid(options.inspectionAtmosphere404HF1.molecularFraction)?
      [{label:'Columna de inspección (reconstruida)',value:`${number(options.inspectionAtmosphere404HF1.molecularFraction*100,2)} %`}]:[]),
    {label:'Modo temporal',value:skyClockSummary401(options.mode,options.factor,options.direction,options.paused)},
  ];
  return {rows,daylightNote,season406:options.season406,bodies402:options.bodyDetails402?.filter(b=>!model.sources.some(s=>s.id===b.id)),
    stars:model.sources.map(s=>({label:title(s.id),details402:options.bodyDetails402?.find(b=>b.id===s.id),elevation:`${number(s.elevationDegrees)}°`,
      elevationPercent:Math.max(0,Math.min(100,(s.elevationDegrees+90)/1.8)),aboveHorizon:s.elevationDegrees>=0,
      declination:`${number(s.declinationDegrees)}°`,
      state:s.elevationDegrees>0?'Sobre el horizonte':s.elevationDegrees<0?'Bajo el horizonte':'En el horizonte',
      // Omit repeated unknown durations. The common note explains why.
      solarDay:s.cycle.hours!==null||s.cycle.kind==='STATIONARY'?cycleLabel(s.cycle):null,
      transmission:s.directTransmission01===null?unresolved:`${number(100*s.directTransmission01)} %`})),
    lightPercent:d.fraction===null?null:100*d.fraction,progressPercent:model.sources.length===1&&ref?.cycleProgress01!=null?100*ref.cycleProgress01:null,
    visualState:!model.sources.length||!options.visualState?unresolved:options.paused&&(options.visualState==='SUNRISE'||options.visualState==='SUNSET')?'Estrella próxima al horizonte':options.direction===-1&&options.visualState==='SUNRISE'?'Atardecer':options.direction===-1&&options.visualState==='SUNSET'?'Amanecer':visualLabels[options.visualState]};
}
