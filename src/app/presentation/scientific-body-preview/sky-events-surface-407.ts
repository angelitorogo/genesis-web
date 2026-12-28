/** Read-only event navigation using the same physical ephemerides as the local sky. */
import {eclipseInterior407,nextApsis407,nextSkyEvent407,type SkyEvent407,type SkyEventSearch407} from '../../simulation/astronomy/sky-events-407';
import {skyRotation405} from '../../simulation/astronomy/sky-host-405';
import {skyOrbit406,skySeasonAxis406,skySeasonPhase406} from '../../simulation/astronomy/sky-season-406';
import {skyAdd402,skySub402,skyScale402,skyDot402,skyRelative402,skyUnit402,type SkyVector402} from '../../simulation/astronomy/sky-geometry-402';
import {SystemOrbitalMotionEngine,type SystemOrbitalMotionDefinition} from '../../simulation/orbital/system-orbital-motion-engine';
import {projectColsurfPlanetsHF14,EARTH_RADIUS_AU_HF14,type PlanetSkyReference,type StellarSkyPoint402} from '../infrastructure/colsurf-hf14-planet-sky';
import type {SystemSceneSnapshot} from '../system/system-scene-snapshot';
import type {ScientificPlanetPreviewVisual,ScientificMoonPreviewVisual} from '../scientific/scientific-body-preview';
import {skyReference401} from './sky-panel-401';
export type {SkyEvent407};
interface EventInput407 {
  snapshot:SystemSceneSnapshot;planet:ScientificPlanetPreviewVisual;moon:ScientificMoonPreviewVisual|null;moons:readonly ScientificMoonPreviewVisual[];
  day:number;event:SkyEvent407;starId:string;moonId:string;references:readonly PlanetSkyReference[];
  orientation:{x:SkyVector402;y:SkyVector402;z:SkyVector402};observerBody:SkyVector402;observerUp:SkyVector402;
  bodyToWorld:(v:SkyVector402)=>SkyVector402;orbitToWorld:(v:SkyVector402)=>SkyVector402;spinAt:(day:number)=>number;
}
const origin={x:0,y:0,z:0};
const motionFor=(moon:ScientificMoonPreviewVisual):SystemOrbitalMotionDefinition=>({id:`scientific-local-moon-${moon.moonOrdinal}`,semiMajorAxisAu:moon.orbit.semiMajorAxisPlanetRadii,eccentricity:moon.orbit.eccentricity,periodDays:moon.orbit.orbitalPeriodDays,rotationDegrees:moon.orbit.rotationDegrees,inclinationDegrees:moon.orbit.inclinationDegrees,epochMeanAnomalyDegrees:moon.orbit.epochMeanAnomalyDegrees});
const radians=(x:number)=>Math.asin(Math.max(-1,Math.min(1,x)));
const turn=(v:SkyVector402,a:number)=>({x:v.x*Math.cos(a)+v.z*Math.sin(a),y:v.y,z:v.z*Math.cos(a)-v.x*Math.sin(a)});
const positive=(n:number)=>Number.isFinite(n)&&n>0;
const validMoon=(m:ScientificMoonPreviewVisual)=>positive(m.radiusEarth)&&positive(m.orbit.orbitalPeriodDays)&&positive(m.orbit.semiMajorAxisPlanetRadii)&&Number.isFinite(m.orbit.eccentricity)&&m.orbit.eccentricity>=0&&m.orbit.eccentricity<1;
export function surfaceSkyEvent407(input:EventInput407):{day:number|null;message:string}{
  const {snapshot,planet,moon,event,day}=input;
  const unresolved=(detail:string)=>({day:null,message:`No resuelto: ${detail}. No se ha modificado el reloj.`});
  const names:Record<SkyEvent407,string>={SUNRISE:'Amanecer',SUNSET:'Atardecer',CULMINATION:'Culminación estelar',ECLIPSE:'Eclipse visible',PERIAPSIS:'Periapsis',APOAPSIS:'Apoapsis',EQUINOX:'Equinoccio',SOLSTICE:'Solsticio',FULL:'Máximo de fase lunar',NEW:'Mínimo de fase lunar',QUARTER:'Cuarto lunar',HOST_RISE:'Salida del anfitrión',HOST_SET:'Ocultación del anfitrión'};
  const success=(target:number,estimated=false,apparentSeason=false)=>({day:target,message:`${names[event]} localizado en la geometría reconstruida (+${((target-day)*24).toLocaleString('es-ES',{maximumFractionDigits:4})} h físicas). ${estimated?'Orientación visual reconstruida, no confirmada físicamente. ':''}${apparentSeason?'Declinación aparente de la estrella seleccionada, no estación física certificada. ':''}${event==='FULL'||event==='NEW'||event==='QUARTER'?'Fase geométrica desde el centro del cuerpo observador. ':''}Reloj en pausa.`});
  const host=[...snapshot.planets,...(snapshot.pulsarPlanetVisuals??[])].find(p=>p.id===planet.planetId);
  if(!host||!positive(planet.radiusEarth))return unresolved('anfitrión no confirmado');
  const orbit=snapshot.orbits.find(o=>o.id===host.orbitId),hostMotion=snapshot.motions.find(m=>m.id===orbit?.motionId);
  const activeMotion=moon?motionFor(moon):undefined;
  if(event==='PERIAPSIS'||event==='APOAPSIS'){
    const target=nextApsis407(activeMotion??hostMotion,day,event==='APOAPSIS');return target===null?unresolved('órbita sin ápsides diferenciadas o sin parámetros suficientes'):success(target);
  }
  const star=snapshot.stars.find(s=>s.id===input.starId);
  const phaseEvent=event==='FULL'||event==='NEW'||event==='QUARTER';
  const hostEvent=event==='HOST_RISE'||event==='HOST_SET';
  const selected=input.moons.find(m=>String(m.moonOrdinal)===input.moonId&&m.moonOrdinal!==moon?.moonOrdinal&&validMoon(m));
  if(hostEvent&&!moon)return unresolved('el observador no está en una luna');
  if(moon&&!validMoon(moon))return unresolved('órbita lunar no confirmada');
  if(!hostEvent&&!star)return unresolved('estrella no confirmada');
  if(phaseEvent&&!selected)return unresolved('luna no confirmada');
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
    const coefficient=(host.motionContributions.filter(p=>p.motionId===hostMotion.id).reduce((s,p)=>s+p.scale,0)-star.motionContributions.filter(p=>p.motionId===hostMotion.id).reduce((s,p)=>s+p.scale,0));
    if(axis&&Number.isFinite(coefficient)&&Math.abs(coefficient)>1e-10){
      const result=nextSkyEvent407(t=>{const o=skyOrbit406(hostMotion,t);const phase=o&&skySeasonPhase406(axis,skyScale402(o.radialDirection,-Math.sign(coefficient)));if(!phase)return null;const a=phase.longitudeDegrees*Math.PI/180;return event==='EQUINOX'?Math.sin(a):Math.cos(a);},day,hostMotion.periodDays*1.01,hostMotion.periodDays/128,'CROSS');
      return result.day===null?unresolved('frontera estacional no localizada'):success(result.day,estimated);
    }
  }
  // For a lunar observer or a multi-star field, the represented declination
  // of the selected star can be searched without claiming a physical season
  // or using the planet's year as the period of each star.
  const relativeIds=new Set<string>();
  const relativeParts=(source:typeof snapshot.stars[number])=>{
    const coefficients=new Map<string,number>();
    for(const part of [...host.motionContributions,...source.motionContributions.map(p=>({...p,scale:-p.scale}))])coefficients.set(part.motionId,(coefficients.get(part.motionId)??0)+part.scale);
    for(const [id,coefficient] of coefficients)if(Math.abs(coefficient)>1e-10)relativeIds.add(id);
  };
  if(event==='ECLIPSE')snapshot.stars.forEach(relativeParts);else if(!hostEvent&&star)relativeParts(star);
  const moons=input.moons.filter(m=>m.moonOrdinal!==moon?.moonOrdinal&&validMoon(m));
  const lunarMotions=event==='ECLIPSE'?moons.map(motionFor):phaseEvent&&selected?[motionFor(selected)]:[];
  const relevant=[...snapshot.motions.filter(m=>relativeIds.has(m.id)),...(activeMotion?[activeMotion]:[]),...lunarMotions];
  // Seasons do not depend on daily rotation. Phases use the centre of the
  // observing body (geometric phase), not tiny daily topocentric ripples.
  const rotationPeriods=!seasonEvent&&!phaseEvent&&rotation?[rotation.periodDays]:[];
  const periods=[...rotationPeriods,...relevant.map(m=>m.periodDays)].filter(positive);
  const fast=[...rotationPeriods,...relevant.map(m=>m.periodDays*Math.pow(1-m.eccentricity,1.5)/Math.sqrt(1+m.eccentricity))].filter(positive);
  if(!fast.length||!periods.length)return unresolved('sin movimiento representado suficiente');
  const step=Math.min(...fast)/64,span=Math.max(...periods)*2;
  if(!positive(step)||!positive(span))return unresolved('periodicidad no confirmada');
  const restricted={...snapshot,planets:[host],pulsarPlanetVisuals:[]};
  const atMoon=(m:ScientificMoonPreviewVisual,t:number)=>{const p=SystemOrbitalMotionEngine.positionAtSimulationDay(motionFor(m),t);return input.orbitToWorld({x:p.xAu,y:p.yAu,z:p.zAu});};
  const kind:SkyEventSearch407=event==='SUNRISE'||event==='HOST_RISE'?'UP':event==='SUNSET'||event==='HOST_SET'?'DOWN':event==='CULMINATION'||event==='FULL'||event==='SOLSTICE'?'MAX':event==='NEW'?'MIN':event==='QUARTER'||event==='EQUINOX'?'CROSS':'CONTACT';
  const pole=skyUnit402(input.bodyToWorld({x:0,y:1,z:0}));
  const startSpin=input.spinAt(day);
  const sample=(t:number):number|null=>{
    const a=input.spinAt(t)-startSpin,up=input.bodyToWorld(turn(input.observerUp,a));
    const centre=moon?atMoon(moon,t):origin;
    const observer=seasonEvent||phaseEvent?centre:skyAdd402(centre,skyScale402(input.bodyToWorld(turn(input.observerBody,a)),moon?moon.radiusEarth/planet.radiusEarth:1));
    const relative=(c:SkyVector402,r:number)=>skyRelative402(c,observer,r);
    const hostGeometry=moon?relative(origin,1):null;
    if(hostEvent)return hostGeometry&&hostGeometry.angularRadiusRadians!==null?radians(skyDot402(hostGeometry.direction,up))+hostGeometry.angularRadiusRadians:null;
    let stars:readonly StellarSkyPoint402[]=[];
    projectColsurfPlanetsHF14(restricted,host.id,t,input.references,skyScale402(observer,planet.radiusEarth*EARTH_RADIUS_AU_HF14),s=>{stars=s;},{referenceDay:day,physical407:true,orientation407:input.orientation,starsOnly407:true});
    const source=stars.find(s=>s.id===input.starId);
    if(!source||source.luminositySolar===null||source.luminositySolar<=0)return null;
    if(seasonEvent){if(!pole)return null;const raw=skyDot402(source.direction,pole),declination=Math.abs(raw)<1e-11?0:raw;return event==='SOLSTICE'?Math.abs(declination):declination;}
    const elevation=radians(skyDot402(source.direction,up));
    if(event==='SUNRISE'||event==='SUNSET'||event==='CULMINATION')return elevation;
    if(phaseEvent&&selected){
      const target=atMoon(selected,t),view=skyUnit402(skySub402(observer,target));
      const starCentre=skyAdd402(observer,skyScale402(source.direction,source.distanceAu/(planet.radiusEarth*EARTH_RADIUS_AU_HF14)));
      const illumination=skyUnit402(skySub402(starCentre,target));return view&&illumination?skyDot402(view,illumination):null;
    }
    if(event!=='ECLIPSE'||source.angularRadius===null)return null;
    const blockers=[...(hostGeometry?[hostGeometry]:[]),...moons.map(m=>relative(atMoon(m,t),m.radiusEarth/planet.radiusEarth)).filter(b=>b!==null)];
    const contacts=blockers.flatMap(b=>b.angularRadiusRadians!==null&&b.distance*planet.radiusEarth*EARTH_RADIUS_AU_HF14<source.distanceAu?[Math.acos(Math.max(-1,Math.min(1,skyDot402(b.direction,source.direction))))-b.angularRadiusRadians-source.angularRadius!]:[]);
    for(const s of stars)if(s.id!==source.id&&s.angularRadius!==null&&s.distanceAu<source.distanceAu)contacts.push(Math.acos(Math.max(-1,Math.min(1,skyDot402(s.direction,source.direction))))-s.angularRadius-source.angularRadius);
    return contacts.length?Math.max(-elevation-source.angularRadius,Math.min(...contacts)):Math.PI;
  };
  try{
    // Longer bounded searches for rare occultations/slow synodic cycles.
    // Do not increase the sampling cost of the continuous renderer.
    const result=nextSkyEvent407(sample,day,span,step,kind,8192);
    if(result.day===null)return unresolved(`no se ha localizado el acontecimiento en el intervalo examinado (${result.examinedDays.toLocaleString('es-ES',{maximumFractionDigits:3})} días físicos)`);
    if(event==='ECLIPSE'){
      const interior=eclipseInterior407(sample,result.day,step,day+Math.min(span,8192*step));
      return interior===null?unresolved('contacto localizado, pero no se ha confirmado un interior visible del eclipse'):success(interior,estimated);
    }
    return success(result.day,estimated||seasonEvent,seasonEvent);
  }catch{return unresolved('geometría orbital insuficiente');}
}
