import {skyRelativeCoefficients4014,skyObserverHorizon4014,skyPhaseCosine4014,skyPhaseFraction4014} from '../../simulation/astronomy/sky-ephemeris-4014';
/** Read-only event navigation using the same physical ephemerides as the local sky. */
import {skyContactDetails409,eclipseInterior407,nextApsis407,nextSkyEvent407,type SkyEvent407,type SkyEventSearch407} from '../../simulation/astronomy/sky-events-407';
import {skyRotation405} from '../../simulation/astronomy/sky-host-405';
import {skyOrbit406,skySeasonAxis406,skySeasonPhase406} from '../../simulation/astronomy/sky-season-406';
import {skyAdd402,skySub402,skyScale402,skyDot402,skyRelative402,skyUnit402,type SkyVector402} from '../../simulation/astronomy/sky-geometry-402';
import {SystemOrbitalMotionEngine,type SystemOrbitalMotionDefinition} from '../../simulation/orbital/system-orbital-motion-engine';
import {projectColsurfPlanetsHF14,EARTH_RADIUS_AU_HF14,type PlanetSkyReference,type StellarSkyPoint402} from '../infrastructure/colsurf-hf14-planet-sky';
import type {SystemSceneSnapshot} from '../system/system-scene-snapshot';
import type {ScientificPlanetPreviewVisual,ScientificMoonPreviewVisual} from '../scientific/scientific-body-preview';
import {skyReference401} from '../../simulation/astronomy/sky-model-4014';
export type {SkyEvent407};
type EventMoon407=Pick<ScientificMoonPreviewVisual,'moonOrdinal'|'radiusEarth'|'orbit'|'spin'>;
export interface EventInput407 {
  snapshot:Pick<SystemSceneSnapshot,'planets'|'pulsarPlanetVisuals'|'stars'|'motions'|'orbits'>;planet:Pick<ScientificPlanetPreviewVisual,'planetId'|'radiusEarth'|'spin'>;moon:EventMoon407|null;moons:readonly EventMoon407[];
  day:number;event:SkyEvent407;starId:string;moonId:string;planetId409?:string;secondMoonId409?:string;limitDays409?:number;maxSamples409?:number;references:readonly PlanetSkyReference[];
  orientation:{x:SkyVector402;y:SkyVector402;z:SkyVector402};observerBody:SkyVector402;observerUp:SkyVector402;
  bodyToWorld:(v:SkyVector402)=>SkyVector402;orbitToWorld:(v:SkyVector402)=>SkyVector402;spinAt:(day:number)=>number;
}
const origin={x:0,y:0,z:0};
export const motionFor=(moon:EventMoon407):SystemOrbitalMotionDefinition=>({id:`scientific-local-moon-${moon.moonOrdinal}`,semiMajorAxisAu:moon.orbit.semiMajorAxisPlanetRadii,eccentricity:moon.orbit.eccentricity,periodDays:moon.orbit.orbitalPeriodDays,rotationDegrees:moon.orbit.rotationDegrees,inclinationDegrees:moon.orbit.inclinationDegrees,epochMeanAnomalyDegrees:moon.orbit.epochMeanAnomalyDegrees});
const radians=(x:number)=>Math.asin(Math.max(-1,Math.min(1,x)));
const turn=(v:SkyVector402,a:number)=>({x:v.x*Math.cos(a)+v.z*Math.sin(a),y:v.y,z:v.z*Math.cos(a)-v.x*Math.sin(a)});
const positive=(n:number)=>Number.isFinite(n)&&n>0;
const validMoon=(m:EventMoon407)=>[m.orbit.rotationDegrees,m.orbit.inclinationDegrees,m.orbit.epochMeanAnomalyDegrees].every(Number.isFinite)&&positive(m.radiusEarth)&&positive(m.orbit.orbitalPeriodDays)&&positive(m.orbit.semiMajorAxisPlanetRadii)&&Number.isFinite(m.orbit.eccentricity)&&m.orbit.eccentricity>=0&&m.orbit.eccentricity<1;
export interface SkyPrediction409 {readonly day:number|null;readonly message:string;readonly examinedDays:number;readonly samples:number;readonly stepDays:number|null;readonly status:'FOUND'|'NOT_FOUND'|'UNRESOLVED';readonly estimated?:boolean;readonly ingressDay?:number;readonly egressDay?:number;readonly separationDegrees?:number;readonly obscuration01?:number;readonly contactKind?:'PARTIAL'|'TOTAL'|'ANNULAR';readonly phaseAtStart01?:number;readonly phaseAtEvent01?:number;readonly numericToleranceDays?:number}
export function surfaceSkyEvent407(input:EventInput407):SkyPrediction409{
  const {snapshot,planet,moon,event,day}=input;
  let examinedDays=0,samples=0,stepDays:number|null=null;
  const limit=positive(input.limitDays409??0)?Math.min(input.limitDays409!,3650):3650;
  const sampleBudget=Math.max(64,Math.min(8192,input.maxSamples409??8192));
  let details:Pick<SkyPrediction409,'ingressDay'|'egressDay'|'separationDegrees'|'obscuration01'|'contactKind'|'phaseAtStart01'|'phaseAtEvent01'|'numericToleranceDays'>={};
  const unresolved=(detail:string,status:SkyPrediction409['status']='UNRESOLVED'):SkyPrediction409=>({day:null,message:`${status==='NOT_FOUND'?'No localizado':'No resuelto'}: ${detail}. No se ha modificado el reloj.`,examinedDays,samples,stepDays,status});
  const names:Record<SkyEvent407,string>={SUNRISE:'Amanecer',SUNSET:'Atardecer',CULMINATION:'Culminación estelar',LOWER_CULMINATION:'Culminación inferior',ECLIPSE:'Eclipse visible',PERIAPSIS:'Periapsis',APOAPSIS:'Apoapsis',EQUINOX:'Equinoccio',SOLSTICE:'Solsticio',FULL:'Máximo de fase lunar',NEW:'Mínimo de fase lunar',QUARTER:'Cuarto lunar',HOST_RISE:'Salida del anfitrión',HOST_SET:'Puesta del anfitrión',MOON_RISE:'Salida lunar',MOON_SET:'Puesta lunar',HOST_FULL:'Máximo de fase del anfitrión',HOST_NEW:'Mínimo de fase del anfitrión',HOST_QUARTER:'Cuarto del anfitrión',MOON_OCCULTATION:'Ocultación lunar',PLANET_TRANSIT:'Tránsito planetario',PLANET_CONJUNCTION:'Conjunción planeta-estrella',PLANET_OPPOSITION:'Oposición planeta-estrella',MOON_CONJUNCTION:'Conjunción luna-estrella',MOON_OPPOSITION:'Oposición luna-estrella',MOON_PAIR_CONJUNCTION:'Conjunción lunar doble',MOON_PAIR_OPPOSITION:'Oposición lunar doble'};
  const success=(target:number,estimated=false,apparentSeason=false):SkyPrediction409=>({day:target,examinedDays:Math.max(examinedDays,target-day),samples,stepDays,status:'FOUND',estimated:estimated||apparentSeason||details.ingressDay!==undefined,...details,message:`${names[event]} localizado en la geometría reconstruida. ${estimated?'Orientación visual reconstruida, no confirmada físicamente. ':''}${apparentSeason?'Declinación aparente de la estrella seleccionada, no estación física certificada. ':''}${['FULL','NEW','QUARTER','HOST_FULL','HOST_NEW','HOST_QUARTER'].includes(event)?'Fase geométrica desde el centro del cuerpo observador. ':''}${event.endsWith('CONJUNCTION')||event.endsWith('OPPOSITION')?'Alineación geométrica a menos de 5° de la conjunción u oposición exacta; no implica visibilidad. ':''}Predicción del modelo, no observación. El salto deja el reloj en pausa.`});
  const host=[...snapshot.planets,...(snapshot.pulsarPlanetVisuals??[])].find(p=>p.id===planet.planetId);
  if(!host||!positive(planet.radiusEarth))return unresolved('anfitrión no confirmado');
  const orbit=snapshot.orbits.find(o=>o.id===host.orbitId),hostMotion=snapshot.motions.find(m=>m.id===orbit?.motionId);
  if(!Number.isFinite(day)||moon&&!validMoon(moon))return unresolved('instante u órbita lunar no confirmados');
  const activeMotion=moon?motionFor(moon):undefined;
  if(event==='PERIAPSIS'||event==='APOAPSIS'){
    const target=nextApsis407(activeMotion??hostMotion,day,event==='APOAPSIS');if(target===null)return unresolved('órbita sin ápsides diferenciadas o sin parámetros suficientes');if(target-day>limit){examinedDays=limit;return unresolved('ápside fuera del intervalo solicitado','NOT_FOUND');}return success(target);
  }
  const star=snapshot.stars.find(s=>s.id===input.starId);
  const hostPhase=event==='HOST_FULL'||event==='HOST_NEW'||event==='HOST_QUARTER';
  const phaseEvent=event==='FULL'||event==='NEW'||event==='QUARTER'||hostPhase;
  const moonHorizon=event==='MOON_RISE'||event==='MOON_SET';
  const occultation=event==='MOON_OCCULTATION';
  const planetEvent=event==='PLANET_TRANSIT'||event==='PLANET_CONJUNCTION'||event==='PLANET_OPPOSITION';
  const pairAlignment=event==='MOON_PAIR_CONJUNCTION'||event==='MOON_PAIR_OPPOSITION';
  const moonAlignment=event==='MOON_CONJUNCTION'||event==='MOON_OPPOSITION';
  const alignment=event.endsWith('CONJUNCTION')||event.endsWith('OPPOSITION');
  const contact=event==='ECLIPSE'||event==='PLANET_TRANSIT'||occultation;
  const targetPlanet=[...snapshot.planets,...(snapshot.pulsarPlanetVisuals??[])].find(p=>p.id===input.planetId409&&p.id!==host.id&&positive(p.physicalRadiusEarthCOLVIS1??0));
  const hostEvent=event==='HOST_RISE'||event==='HOST_SET';
  const selected=input.moons.find(m=>String(m.moonOrdinal)===input.moonId&&m.moonOrdinal!==moon?.moonOrdinal&&validMoon(m));
  const secondMoon=input.moons.find(m=>String(m.moonOrdinal)===input.secondMoonId409&&m.moonOrdinal!==moon?.moonOrdinal&&m.moonOrdinal!==selected?.moonOrdinal&&validMoon(m));
  if(pairAlignment&&(!selected||!secondMoon))return unresolved('se necesitan dos lunas confirmadas distintas');
  if((hostEvent||hostPhase)&&!moon)return unresolved('el observador no está en una luna');
  if(moon&&!validMoon(moon))return unresolved('órbita lunar no confirmada');
  if(!hostEvent&&!moonHorizon&&!occultation&&!pairAlignment&&!star)return unresolved('estrella no confirmada');
  if(((phaseEvent&&!hostPhase)||moonHorizon||occultation||moonAlignment)&&!selected)return unresolved('luna no confirmada');
  if(planetEvent&&!targetPlanet)return unresolved('planeta de tránsito o alineación no confirmado');
  if(!Number.isFinite(day))return unresolved('instante inválido');
  const seasonEvent=event==='EQUINOX'||event==='SOLSTICE';
  const spin=moon?.spin??planet.spin;
  const rotation=skyRotation405(spin,moon?'moon':'planet',activeMotion?.periodDays??null,activeMotion);
  // The actual fiche/landscape accepts missing lunar obliquity and sense:
  // axial pivot 0, and the same reconstructed sign as visualSkySpin407.
  // These are visual conventions, not new scientific properties. Do not
  // reject every local event just because those fields are null.
  const estimated=!rotation||!rotation.directionResolved||spin.axialTiltDegrees===null;
  const ref=skyReference401(snapshot,planet.planetId);
  if(seasonEvent&&!moon&&hostMotion&&star&&ref.simple&&ref.referenceId===star.id){
    const axis=skySeasonAxis406(skyOrbit406(hostMotion,day),spin.axialTiltDegrees);
    if(axis&&Math.abs(Math.sin(axis.tiltDegrees*Math.PI/180))<1e-8)return unresolved('inclinación sin estaciones diferenciadas');
    const coefficient=ref.relativeScale??0;
    if(axis&&Number.isFinite(coefficient)&&Math.abs(coefficient)>1e-10){
      stepDays=hostMotion.periodDays/128;const result=nextSkyEvent407(t=>{const o=skyOrbit406(hostMotion,t);const phase=o&&skySeasonPhase406(axis,skyScale402(o.radialDirection,-Math.sign(coefficient)));if(!phase)return null;const a=phase.longitudeDegrees*Math.PI/180;return event==='EQUINOX'?Math.sin(a):Math.cos(a);},day,Math.min(limit,hostMotion.periodDays*1.01),stepDays,'CROSS');
      examinedDays=result.examinedDays;samples=result.samples;return result.day===null?unresolved('frontera estacional no localizada','NOT_FOUND'):success(result.day,estimated);
    }
  }
  // For a lunar observer or a multi-star field, the represented declination
  // of the selected star can be searched without claiming a physical season
  // or using the planet's year as the period of each star.
  const relativeIds=new Set<string>();
  const relativeParts=(source:typeof host)=>{
    const coefficients=skyRelativeCoefficients4014(host.motionContributions,source.motionContributions);
    for(const [id,coefficient] of coefficients)if(Math.abs(coefficient)>1e-10)relativeIds.add(id);
  };
  if(event==='ECLIPSE')snapshot.stars.forEach(relativeParts);else if(!hostEvent&&!moonHorizon&&!occultation&&!pairAlignment&&star)relativeParts(star);
  if(targetPlanet&&planetEvent)relativeParts(targetPlanet);
  const moons=input.moons.filter(m=>m.moonOrdinal!==moon?.moonOrdinal&&validMoon(m));
  const lunarMotions=event==='ECLIPSE'||occultation?moons.map(motionFor):pairAlignment&&selected&&secondMoon?[motionFor(selected),motionFor(secondMoon)]:(phaseEvent&&!hostPhase||moonHorizon||moonAlignment)&&selected?[motionFor(selected)]:[];
  if([...relativeIds].some(id=>!snapshot.motions.some(m=>m.id===id)))return unresolved('movimiento orbital ausente');
  const relevant=[...snapshot.motions.filter(m=>relativeIds.has(m.id)),...(activeMotion?[activeMotion]:[]),...lunarMotions];
  // Seasons do not depend on daily rotation. Phases use the centre of the
  // observing body (geometric phase), not tiny daily topocentric ripples.
  if(!seasonEvent&&!phaseEvent&&!alignment&&!rotation)return unresolved('rotación del cuerpo observador no resuelta');
  if(relevant.some(m=>!positive(m.periodDays)||!Number.isFinite(m.eccentricity)||m.eccentricity<0||m.eccentricity>=1))return unresolved('período o excentricidad no confirmados');
  const rotationPeriods=!seasonEvent&&!phaseEvent&&!alignment&&rotation?[rotation.periodDays]:[];
  const periods=[...rotationPeriods,...relevant.map(m=>m.periodDays)].filter(positive);
  const fast=[...rotationPeriods,...relevant.map(m=>m.periodDays*Math.pow(1-m.eccentricity,1.5)/Math.sqrt(1+m.eccentricity))].filter(positive);
  if(!fast.length||!periods.length)return unresolved('sin movimiento representado suficiente');
  const step=Math.min(...fast)/64,span=Math.min(limit,positive(input.limitDays409??0)?limit:Math.max(...periods)*2);
  stepDays=step;
  if(!positive(step)||!positive(span))return unresolved('periodicidad no confirmada');
  const restricted={...snapshot,planets:targetPlanet&&planetEvent?[host,targetPlanet]:[host],pulsarPlanetVisuals:[]};
  const atMoon=(m:EventMoon407,t:number)=>{const p=SystemOrbitalMotionEngine.positionAtSimulationDay(motionFor(m),t);return input.orbitToWorld({x:p.xAu,y:p.yAu,z:p.zAu});};
  const kind:SkyEventSearch407=event==='SUNRISE'||event==='HOST_RISE'||event==='MOON_RISE'?'UP':event==='SUNSET'||event==='HOST_SET'||event==='MOON_SET'?'DOWN':event==='CULMINATION'||event==='FULL'||event==='HOST_FULL'||event==='SOLSTICE'||event.endsWith('CONJUNCTION')?'MAX':event==='LOWER_CULMINATION'||event==='NEW'||event==='HOST_NEW'||event.endsWith('OPPOSITION')?'MIN':event==='QUARTER'||event==='HOST_QUARTER'||event==='EQUINOX'?'CROSS':'CONTACT';
  const pole=skyUnit402(input.bodyToWorld({x:0,y:1,z:0}));
  const startSpin=input.spinAt(day);
  let evaluations=0,invalidSample=false;
  let contactGeometry: {target:number;blocker:number;separation:number}|null=null;
  const discContact=(target:number,blocker:number,separation:number):number=>{
    const gap=separation-target-blocker;
    if(!contactGeometry||gap<contactGeometry.separation-contactGeometry.target-contactGeometry.blocker)contactGeometry={target,blocker,separation};
    return gap;
  };
  const horizon=skyObserverHorizon4014(input.observerBody);
  if(horizon===null)return unresolved('posición del observador no resuelta');
  const evaluate=(t:number):number|null=>{
    contactGeometry=null;
    if(++evaluations>sampleBudget+4096)return null;
    const a=input.spinAt(t)-startSpin,up=input.bodyToWorld(turn(input.observerUp,a));
    const centre=moon?atMoon(moon,t):origin;
    const observer=seasonEvent||phaseEvent||alignment?centre:skyAdd402(centre,skyScale402(input.bodyToWorld(turn(input.observerBody,a)),moon?moon.radiusEarth/planet.radiusEarth:1));
    const relative=(c:SkyVector402,r:number)=>skyRelative402(c,observer,r);
    const hostGeometry=moon?relative(origin,1):null;
    if(hostEvent)return hostGeometry&&hostGeometry.angularRadiusRadians!==null?radians(skyDot402(hostGeometry.direction,up))+hostGeometry.angularRadiusRadians-horizon:null;
    const lunarGeometry=selected&&(moonHorizon||occultation||moonAlignment||pairAlignment)?relative(atMoon(selected,t),selected.radiusEarth/planet.radiusEarth):null;
    if(moonHorizon)return lunarGeometry&&lunarGeometry.angularRadiusRadians!==null?radians(skyDot402(lunarGeometry.direction,up))+lunarGeometry.angularRadiusRadians-horizon:null;
    const separation=(a:SkyVector402,b:SkyVector402)=>Math.acos(Math.max(-1,Math.min(1,skyDot402(a,b))));
    if(occultation){
      if(!lunarGeometry||lunarGeometry.angularRadiusRadians===null)return null;
      const blockers=[...(hostGeometry?[hostGeometry]:[]),...moons.filter(m=>m!==selected).map(m=>relative(atMoon(m,t),m.radiusEarth/planet.radiusEarth)).filter(b=>b!==null)];
      const contacts=blockers.flatMap(b=>b.angularRadiusRadians!==null&&b.distance<lunarGeometry.distance?[discContact(lunarGeometry.angularRadiusRadians!,b.angularRadiusRadians,separation(b.direction,lunarGeometry.direction))]:[]);
      return contacts.length?Math.max(horizon-radians(skyDot402(lunarGeometry.direction,up))-lunarGeometry.angularRadiusRadians,Math.min(...contacts)):Math.PI;
    }
    if(pairAlignment&&secondMoon&&lunarGeometry){const second=relative(atMoon(secondMoon,t),secondMoon.radiusEarth/planet.radiusEarth);return second?skyDot402(lunarGeometry.direction,second.direction):null;}
    let stars:readonly StellarSkyPoint402[]=[];
    const projectedPlanets=projectColsurfPlanetsHF14(restricted,host.id,t,input.references,skyScale402(observer,planet.radiusEarth*EARTH_RADIUS_AU_HF14),s=>{stars=s;},{referenceDay:day,physical407:true,orientation407:input.orientation,starsOnly407:!planetEvent});
    const source=stars.find(s=>s.id===input.starId);
    if(!source||source.luminositySolar===null||source.luminositySolar<=0)return null;
    if(seasonEvent){if(!pole)return null;const raw=skyDot402(source.direction,pole),declination=Math.abs(raw)<1e-11?0:raw;return event==='SOLSTICE'?Math.abs(declination):declination;}
    const elevation=radians(skyDot402(source.direction,up));
    if(event==='SUNRISE'||event==='SUNSET')return elevation-horizon;
    if(event==='CULMINATION'||event==='LOWER_CULMINATION')return elevation;
    if(planetEvent){
      const target=projectedPlanets.find(p=>p.id===targetPlanet?.id);if(!target)return null;
      if(alignment)return skyDot402(target.direction,source.direction);
      if(source.angularRadius===null)return null;
      if(target.distanceAu>=source.distanceAu)return Math.PI;
      return Math.max(horizon-elevation-source.angularRadius,discContact(source.angularRadius,target.angularRadius,separation(target.direction,source.direction)));
    }
    if(moonAlignment)return lunarGeometry?skyDot402(lunarGeometry.direction,source.direction):null;
    if(phaseEvent&&(hostPhase||selected)){
      const target=hostPhase?origin:atMoon(selected!,t),view=skyUnit402(skySub402(observer,target));
      const starCentre=skyAdd402(observer,skyScale402(source.direction,source.distanceAu/(planet.radiusEarth*EARTH_RADIUS_AU_HF14)));
      const illumination=skyUnit402(skySub402(starCentre,target));return view&&illumination?skyPhaseCosine4014(view,illumination):null;
    }
    if(event!=='ECLIPSE'||source.angularRadius===null)return null;
    const blockers=[...(hostGeometry?[hostGeometry]:[]),...moons.map(m=>relative(atMoon(m,t),m.radiusEarth/planet.radiusEarth)).filter(b=>b!==null)];
    const contacts=blockers.flatMap(b=>b.angularRadiusRadians!==null&&b.distance*planet.radiusEarth*EARTH_RADIUS_AU_HF14<source.distanceAu?[discContact(source.angularRadius!,b.angularRadiusRadians,separation(b.direction,source.direction))]:[]);
    for(const s of stars)if(s.id!==source.id&&s.angularRadius!==null&&s.distanceAu<source.distanceAu)contacts.push(discContact(source.angularRadius,s.angularRadius,separation(s.direction,source.direction)));
    return contacts.length?Math.max(horizon-elevation-source.angularRadius,Math.min(...contacts)):Math.PI;
  };
  const sample=(t:number):number|null=>{const value=evaluate(t);if(value===null||!Number.isFinite(value))invalidSample=true;return value;};
  const acceptAlignment=(t:number):boolean=>{const value=sample(t),threshold=Math.cos(5*Math.PI/180);return value!==null&&(event.endsWith('CONJUNCTION')?value>=threshold:value<=-threshold);};
  try{
    // Longer bounded searches for rare occultations/slow synodic cycles.
    // Do not increase the sampling cost of the continuous renderer.
    const initialPhase=phaseEvent?sample(day):null;
    const result=nextSkyEvent407(sample,day,span,step,kind,sampleBudget,alignment?acceptAlignment:undefined);
    examinedDays=result.examinedDays;samples=evaluations;
    if(result.day===null)return unresolved(`no se ha localizado el acontecimiento en el intervalo examinado (${result.examinedDays.toLocaleString('es-ES',{maximumFractionDigits:3})} días físicos)`,invalidSample||result.examinedDays===0?'UNRESOLVED':'NOT_FOUND');
    details={numericToleranceDays:Math.max(1e-10,step*1e-7,Math.abs(day)*Number.EPSILON*8)};
    if(phaseEvent){const value=sample(result.day);samples=evaluations;if(value!==null)details={...details,phaseAtEvent01:skyPhaseFraction4014(value)!,...(initialPhase!==null?{phaseAtStart01:skyPhaseFraction4014(initialPhase)!}:{})};}
    if(alignment){const value=sample(result.day);samples=evaluations;if(value!==null)details={...details,separationDegrees:Math.acos(Math.max(-1,Math.min(1,value)))*180/Math.PI};}
    if(contact){
      const end=day+Math.min(span,sampleBudget*step);
      const interior=eclipseInterior407(sample,result.day,step,end);
      if(interior===null){samples=evaluations;return unresolved('contacto localizado, pero no se ha confirmado un interior visible');}
      const exit=nextSkyEvent407(sample,interior,end-interior,step,'UP',sampleBudget);
      sample(interior);
      const geometry=contactGeometry as {target:number;blocker:number;separation:number}|null;
      details={...details,ingressDay:result.day,...(exit.day!==null?{egressDay:exit.day}:{}),...(geometry?skyContactDetails409(geometry.target,geometry.blocker,geometry.separation)??{}:{})};
      examinedDays=Math.max(examinedDays,interior-day+exit.examinedDays);samples=evaluations;
      return success(interior,estimated);
    }
    return success(result.day,estimated||seasonEvent,seasonEvent);
  }catch{return unresolved('geometría orbital insuficiente');}
}
