/** Read-only seasonal diagnostic. Reuse 39.6 climatology without treating its
 * thermal amplitude as an instantaneous temperature or changing any maps. */
import {skySeason406,type SkySeason406,type SkySeasonInput406,type SkySeasonRegime406,type SkySeasonEvent406} from '../../simulation/astronomy/sky-season-406';
import {exposure396,type EnvironmentFacts396} from '../environment/regional-environment-396';
import {skyDuration401} from './sky-format-4014';
import type {SkyTimeMode401} from '../../simulation/astronomy/sky-model-401';

interface Row406{readonly label:string;readonly value:string}
export interface SkyPanel406 {
  readonly rows:readonly Row406[];
  readonly stars:readonly {readonly label:string;readonly rows:readonly Row406[]}[];
  readonly note:string;
}
const valid=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n);
const number=(n:number,digits=2)=>n.toLocaleString('es-ES',{maximumFractionDigits:digits});
const unresolved='No resuelto';
const angle=(n:number|null)=>valid(n)?`${number(n)}°`:unresolved;
const percent=(n:number|null)=>valid(n)?`${number(n*100)} %`:unresolved;
/** Earth reference is a beam normal to the incident light, at 1 AU. */
const flux=(n:number|null)=>valid(n)?`${number(n*100,3)} %`:unresolved;
const regimes:Record<SkySeasonRegime406,string>={UNRESOLVED:unresolved,NO_EMISSION:'Sin emisión estelar modelada',REDUCED:'Estacionalidad astronómica reducida',AXIAL:'Predominio axial',ORBITAL:'Predominio de la distancia orbital',MIXED:'Forzamiento axial y orbital',EXTREME:'Forzamiento astronómico extremo',SYNCHRONIZED:'Iluminación condicionada por sincronización',MULTIPLE:'Ciclos multiestelares complejos'};
const events:Record<SkySeasonEvent406,string>={NORTH_EQUINOX:'Equinoccio ascendente (norte)',NORTH_SOLSTICE:'Solsticio norte',SOUTH_EQUINOX:'Equinoccio descendente (norte)',SOUTH_SOLSTICE:'Solsticio sur'};
const following:Record<SkySeasonEvent406,SkySeasonEvent406>={NORTH_EQUINOX:'NORTH_SOLSTICE',NORTH_SOLSTICE:'SOUTH_EQUINOX',SOUTH_EQUINOX:'SOUTH_SOLSTICE',SOUTH_SOLSTICE:'NORTH_EQUINOX'};
export function skyPanel406(input:SkySeasonInput406,names:readonly {id:string;title:string}[],mode:SkyTimeMode401,facts?:EnvironmentFacts396|null,derived?:SkySeason406):SkyPanel406{
  const season=derived??skySeason406(input),orbit=season.orbit,lunar=season.lunarOrbit;
  const climatology=facts&&season.hemisphere?exposure396(facts,{latitude:input.latitude,longitude:input.longitude}):null;
  const rows:Row406[]=[
    {label:'Hemisferio',value:season.hemisphere==='NORTH'?'Norte':season.hemisphere==='SOUTH'?'Sur':season.hemisphere==='EQUATOR'?'Ecuador':unresolved},
    {label:'Régimen de forzamiento',value:regimes[season.regime]},
    ...(season.zone?[{label:'Zona de exposición astronómica',value:season.zone==='ZENITH_AND_POLAR'?'Paso cenital y alternancia polar posibles':season.zone==='ZENITH'?'Paso cenital posible':season.zone==='POLAR'?'Alternancia polar posible':'Latitudes intermedias'}]:[]),
    {label:'Referencia temporal',value:mode==='PHYSICAL'?'Muestra del tiempo físico del visor':'Época del ritmo de exploración (reconstruida)'},
    {label:input.kind==='moon'?'Progreso orbital del anfitrión':'Progreso temporal de la órbita',value:percent(orbit?.progress01??null)},
    {label:input.kind==='moon'?'Anomalía verdadera del anfitrión':'Anomalía verdadera',value:angle(orbit?.trueAnomalyDegrees??null)},
    ...(orbit?[{label:'Período orbital de referencia',value:skyDuration401(orbit.periodDays*24)},
      {label:'Excentricidad de referencia',value:number(orbit.eccentricity,4)}]:[]),
    ...(input.kind==='moon'?[{label:'Progreso de la órbita lunar',value:percent(lunar?.progress01??null)},
      {label:'Anomalía verdadera lunar',value:angle(lunar?.trueAnomalyDegrees??null)}]:[]),
    {label:'Orientación estacional',value:season.axis?'Eje reconstruido; azimut inercial no persistido':unresolved},
    {label:'Irradiancia estelar normal (referencia terrestre)',value:flux(season.fluxEarth)},
    {label:'Incidencia local potencial (cielo reconstruido)',value:flux(season.localEarth)},
    {label:'Incidencia local tras eclipses de disco (estimada)',value:flux(season.eclipseEarth)},
    {label:'Media diaria geométrica estimada',value:flux(season.dailyMeanEarth)},
    ...(season.frozenMeanEarth!==null&&season.dailyMeanEarth===null?[{label:'Media angular con posiciones congeladas',value:flux(season.frozenMeanEarth)}]:[]),
    ...(input.simple&&input.expectedIds.length===1&&orbit?.fluxRatio!=null&&season.fluxEarth!==null&&season.fluxEarth>0&&input.kind==='planet'?
      [{label:'Contraste de irradiancia periapsis / apoapsis',value:`${number(orbit.fluxRatio)} veces`}]:[]),
    ...(valid(climatology)?[{label:'Exposición climatológica (respecto a la media global)',value:percent(climatology)}]:[]),
    ...(valid(facts?.seasonalK)&&facts.seasonalK>=0?[{label:'Amplitud térmica estacional del modelo climático',value:`${number(facts.seasonalK)} °C`}]:[]),
    {label:'Respuesta térmica instantánea',value:unresolved},
  ];
  const stars=names.filter((name,i)=>name.id&&names.findIndex(n=>n.id===name.id)===i).flatMap(name=>{
    const source=season.sources.find(s=>s.id===name.id);
    if(source?.fluxEarth===0)return []; // an explicitly dark body is not a source of daylight
    const r:Row406[]=[{label:'Irradiancia normal (referencia terrestre)',value:flux(source?.fluxEarth??null)},
      {label:'Incidencia local potencial',value:flux(source?.localEarth??null)},
      {label:'Incidencia tras eclipse de disco',value:flux(source?.eclipseEarth??null)},
      {label:'Declinación estacional reconstruida',value:angle(source?.declinationDegrees??null)},
      ...(source?.representedDeclinationDegrees!=null?[{label:'Declinación orbital orientada al cielo actual',value:angle(source.representedDeclinationDegrees)}]:[]),
      {label:source?.latitude?'Altura máxima con declinación fija':'Altura máxima con declinación representada fija',value:angle((source?.latitude??source?.representedLatitude)?.maximumDegrees??null)},
      {label:source?.latitude?'Altura mínima con declinación fija':'Altura mínima con declinación representada fija',value:angle((source?.latitude??source?.representedLatitude)?.minimumDegrees??null)},
      {label:'Fracción sobre el horizonte (ciclo angular)',value:percent((source?.latitude??source?.representedLatitude)?.lightFraction??null)},
      {label:'Duración estimada de luz',value:skyDuration401(source?.daylight?.lightHours??null)},
      {label:'Duración estimada de oscuridad',value:skyDuration401(source?.daylight?.darkHours??null)},
      {label:'Media diaria geométrica estimada',value:flux(source?.dailyMeanEarth??null)}];
    if(source?.range)r.push({label:'Intervalo estacional de duración de luz',value:`${skyDuration401(source.range.minHours)} – ${skyDuration401(source.range.maxHours)}`});
    if(source?.altitudeRange)r.push({label:'Intervalo estacional de altura máxima',value:`${angle(source.altitudeRange.minDegrees)} a ${angle(source.altitudeRange.maxDegrees)}`});
    if(source?.phase){const p=source.phase;
      r.push({label:'Longitud estacional reconstruida',value:angle(p.longitudeDegrees)},
        {label:'Sector estacional de esta estrella',value:p.atBoundary?events[p.atBoundary]:`${events[p.sector]} → ${events[following[p.sector]]}`});}
    if(source?.forcingRange)r.push({label:'Intervalo estacional de media diaria (muestreo)',value:`${flux(source.forcingRange.minEarth)} – ${flux(source.forcingRange.maxEarth)}`});
    if(source?.trend)r.push({label:'Tendencia local al avanzar por la órbita',value:source.trend==='INCREASING'?'Exposición media creciente':source.trend==='DECREASING'?'Exposición media decreciente':'Exposición media estable'});
    return [{label:source?.fluxEarth==null?`${name.title} · Emisión no resuelta`:name.title,rows:r}];
  });
  return {rows,stars,note:'Estimación astronómica en la época reconstruida de GENESIS. La referencia terrestre es la irradiancia solar a 1 UA, no una medida de temperatura. La incidencia local usa las efemérides orientadas al cielo actual; las estaciones usan el eje orbital reconstruido, por lo que pueden diferir del ritmo de exploración. Las medias y duraciones suponen declinación y distancia aproximadamente constantes, horizonte geométrico y ausencia de eclipses, anillos, atmósfera y relieve. La incidencia tras eclipses usa la cobertura física de HF14 con el disco enteramente visible sobre el horizonte tangente; no incluye anillos, relieve ni atmósfera y queda sin resolver en contactos parciales con ese horizonte. El intervalo estacional de irradiancia media se estima mediante muestreo angular de la órbita simple; no es una predicción térmica. La media angular no es una duración física. No se suman horas de luz de varias estrellas ni se atribuye un año común a sistemas múltiples. No se calcula respuesta climática instantánea ni se modifica el paisaje. En las lunas sin orientación axial resuelta se conserva la declinación representada, sin inventar una fase estacional.'};
}
