import {skyPanel406,type SkyPanel406} from './sky-panel-406';
import {skyDuration401} from './sky-format-4014';
export {skyDuration401} from './sky-format-4014';
import type {SkySeasonInput406} from '../../simulation/astronomy/sky-season-406';
import type {SkyTransmission403} from '../../simulation/astronomy/sky-stellar-403';
import type {EnvironmentFacts396} from '../environment/regional-environment-396';
import type {SkyAtmosphereFrame404} from '../../simulation/astronomy/sky-atmosphere-404';
import type {SkyBodyDetails402} from './sky-panel-402';
import {skyReference401,skyModel4014} from '../../simulation/astronomy/sky-model-4014';
export {skyReference401,type SkyReferenceSnapshot401} from '../../simulation/astronomy/sky-model-4014';
import {type SkyTimeMode401,type SkySource401,type SkySpin401,type SkyCycle401} from '../../simulation/astronomy/sky-model-401';
/** Narrow read-only contracts, structurally compatible with the confirmed scene.
 * Keeping this adapter pure lets it be tested without Angular or WebGL. */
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
export function skyClockSummary401(mode:SkyTimeMode401,factor:number,direction:-1|1,paused:boolean):string {
  return `${mode==='PHYSICAL'?'Tiempo físico':'Ritmo de exploración'} · ${paused?'En pausa':`×${factor} (${direction===-1?'retroceso':'avance'})`}`;
}
const visualLabels:Record<ColsurfN1DayState,string>={DAY:'Día',SUNRISE:'Amanecer',SUNSET:'Atardecer',CIVIL_TWILIGHT:'Crepúsculo',ASTRONOMICAL_TWILIGHT:'Crepúsculo',NIGHT:'Noche'};


export function skyPanel401(options:{
  spin:SkySpin401;kind:'planet'|'moon';orbitalHours:number|null;reference:ReturnType<typeof skyReference401>;
  sources:readonly {source:SkyPanelSource401;direction:SkySource401['direction'];physicalDirection?:SkySource401['direction']}[];
  latitude:number;longitude:number;altitudeLabel:string|null;instantDays:number;mode:SkyTimeMode401;
  factor:number;direction:-1|1;paused:boolean;visualState:ColsurfN1DayState|null;
  bodyDetails402?:readonly SkyBodyDetails402[];observerNote402?:string|null;
  directBudget403?:number|null;
  directSources403?:readonly SkyTransmission403[];
  seasonInput406?:SkySeasonInput406;
  seasonFacts396?:EnvironmentFacts396|null;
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
  const sources:SkySource401[]=real.map(({source,direction,physicalDirection})=>({id:source.sourceStarId!,direction:physicalDirection??direction,luminous:true,resolution:'RECONSTRUCTED',
    stellarOrbitHours:reference.simple&&source.sourceStarId===refId?reference.period:null,
    meanCycle:reference.simple&&source.sourceStarId===refId,
    directTransmission01:source.directTransmissionHF14===undefined?null:source.directTransmissionHF14*(source.atmosphereDirect404??1),visualWeight01:source.weight01}));
  const complete=reference.stars.length>0&&reference.stars.every(s=>
    // An unmodelled or unconfirmed luminous channel makes a global duration unsafe.
    ((s.sourceLuminositySolar===0||s.sourceLuminositySolar===null&&s.compactHostAccretionLuminositySolar===0)&&!positive(s.compactHostAccretionLuminositySolar))||sources.some(v=>v.id===s.id));
  const model=skyModel4014({spin:options.spin,kind:options.kind,orbitalPeriodHours:options.orbitalHours,
    latitudeDegrees:options.latitude,longitudeDegrees:options.longitude,altitudeMeters:options.observerHeightMeters402??null,radiusMeters:options.observerRadiusMeters402??null,instantDays:options.instantDays,
    referenceId:refId,sources,completeSources:complete},{season:options.seasonInput406,direct:options.directSources403,atmosphere:options.atmosphere404});
  const directBudget=model.derived.directVisual?.fraction??options.directBudget403;
  const season406=options.seasonInput406&&model.derived.season?skyPanel406(options.seasonInput406,reference.stars,options.mode,options.seasonFacts396,model.derived.season):options.season406;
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
    ...(directBudget!=null? [{label:options.atmosphere404?'Luz estelar directa restante (ocultaciones y atmósfera)':'Luz estelar directa restante (respecto a la ganancia sin ocultar)',value:`${number(directBudget*100)} %`}]:[]),
    ...(options.atmosphere404?[{label:'Óptica atmosférica',value:options.atmosphere404.column.status==='VACUUM'?'Sin atmósfera':options.atmosphere404.column.status==='MOLECULAR'?'Dispersión molecular estimada':'Columna no resuelta; apariencia reconstruida'},
      ...(valid(options.atmosphere404.molecularFraction)&&options.atmosphere404.column.status==='MOLECULAR'?[{label:'Columna molecular vertical restante (estimada)',value:`${number(options.atmosphere404.molecularFraction*100,2)} %`}]:[])]:[]),
    ...(options.atmosphere404?.column.status==='MOLECULAR'&&options.inspectionAtmosphere404HF1&&
      options.inspectionAtmosphere404HF1.heightMeters!==options.atmosphere404.heightMeters&&valid(options.inspectionAtmosphere404HF1.molecularFraction)?
      [{label:'Columna de inspección (reconstruida)',value:`${number(options.inspectionAtmosphere404HF1.molecularFraction*100,2)} %`}]:[]),
    {label:'Modo temporal',value:skyClockSummary401(options.mode,options.factor,options.direction,options.paused)},
  ];
  return {rows,daylightNote,season406,bodies402:options.bodyDetails402?.filter(b=>!model.sources.some(s=>s.id===b.id)),
    stars:model.sources.map(s=>({label:title(s.id),details402:options.bodyDetails402?.find(b=>b.id===s.id),elevation:`${number(s.elevationDegrees)}°`,
      elevationPercent:Math.max(0,Math.min(100,(s.elevationDegrees+90)/1.8)),aboveHorizon:s.elevationDegrees>=s.horizonDegrees,
      declination:`${number(s.declinationDegrees)}°`,
      state:s.elevationDegrees>s.horizonDegrees?'Sobre el horizonte':s.elevationDegrees<s.horizonDegrees?'Bajo el horizonte':'En el horizonte',
      // Omit repeated unknown durations. The common note explains why.
      solarDay:s.cycle.hours!==null||s.cycle.kind==='STATIONARY'?cycleLabel(s.cycle):null,
      transmission:s.directTransmission01===null?unresolved:`${number(100*s.directTransmission01)} %`})),
    lightPercent:d.fraction===null?null:100*d.fraction,progressPercent:model.sources.length===1&&ref?.cycleProgress01!=null?100*ref.cycleProgress01:null,
    visualState:!model.sources.length||!options.visualState?unresolved:options.paused&&(options.visualState==='SUNRISE'||options.visualState==='SUNSET')?'Estrella próxima al horizonte':options.direction===-1&&options.visualState==='SUNRISE'?'Atardecer':options.direction===-1&&options.visualState==='SUNSET'?'Amanecer':visualLabels[options.visualState]};
}
