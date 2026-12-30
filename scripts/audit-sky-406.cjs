'use strict';
/** Production numerical code and real HF14/seasonal panel data flow (CPU).
 * No claim of Angular, WebGL or hardware timing certification. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),cache=new Map();
function transpile(source,file){const result=ts.transpileModule(source,{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(result.diagnostics?.length??0,0,file);return result.outputText;}
function load(relative){const file=path.resolve(root,relative);if(cache.has(file))return cache.get(file);const module={exports:{}};cache.set(file,module.exports);new Function('module','exports','require',transpile(fs.readFileSync(file,'utf8'),file))(module,module.exports,id=>load(path.resolve(path.dirname(file),id+'.ts')));return module.exports;}
const A=load('src/app/simulation/astronomy/sky-season-406.ts'),G=load('src/app/simulation/astronomy/sky-geometry-402.ts'),O=load('src/app/simulation/orbital/system-orbital-motion-engine.ts').SystemOrbitalMotionEngine;
const P=load('src/app/presentation/scientific-body-preview/sky-panel-406.ts'),R=load('src/app/presentation/scientific-body-preview/sky-panel-401.ts'),H=load('src/app/presentation/infrastructure/colsurf-hf14-planet-sky.ts');
const E=load('src/app/presentation/environment/regional-environment-396.ts'),M=load('src/app/simulation/astronomy/sky-model-401.ts');
let count=0;const ok=(x,m)=>{assert.ok(x,m);count++},eq=(a,b)=>{assert.deepEqual(a,b);count++},close=(a,b,tol=1e-9)=>ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),`${a} != ${b}`);
const v=(x,y,z)=>({x,y,z}),tau=2*Math.PI,rad=Math.PI/180,unit=G.skyUnit402,mul=G.skyScale402,dot=G.skyDot402;
const circular=(a,b)=>close(Math.atan2(Math.sin((a-b)*rad),Math.cos((a-b)*rad)),0,1e-8);
const motion={id:'orbit',semiMajorAxisAu:1,eccentricity:.2,periodDays:365.25,rotationDegrees:21,inclinationDegrees:13,epochMeanAnomalyDegrees:17};
const spin={rotationPeriodHours:24,axialTiltDegrees:23.44,isRetrograde:false,isSynchronized:false};
for(const e of [0,.001,.02,.2,.4,.7,.9])for(const tilt of [0,5,23.44,45,90,120,180])for(const inc of [0,12,70,120,180])for(const orientation of [false,true]){
  const m={...motion,eccentricity:e,inclinationDegrees:inc,...(orientation?{longitudeAscendingNodeDegrees:37,argumentOfPeriapsisDegrees:91}:{})};
  const epoch=-m.epochMeanAnomalyDegrees/360*m.periodDays;
  for(let k=-8;k<=8;k++){
    const day=epoch+k*m.periodDays/16,o=A.skyOrbit406(m,day);ok(o,'Kepler sample');
    const expected=((k/16%1)+1)%1;close(Math.sin(tau*o.progress01),Math.sin(tau*expected));close(Math.cos(tau*o.progress01),Math.cos(tau*expected));
    const p=O.positionAtSimulationDay(m,day);close(o.distanceAu,Math.hypot(p.xAu,p.yAu,p.zAu));close(o.distanceAu,m.semiMajorAxisAu*(1-e*e)/(1+e*Math.cos(o.trueAnomalyDegrees*rad)),2e-8);
    const a=A.skySeasonAxis406(o,tilt);ok(a,'axis');close(dot(a.axis,a.normal),Math.cos(tilt*rad));close(dot(a.normal,o.radialDirection),0);close(dot(a.towardTilt,a.equinox),0);
    const d=A.skyDeclination406(a,mul(o.radialDirection,-1));ok(Math.abs(d)<=Math.min(tilt,180-tilt)+1e-8,'bounded declination');
    close(A.skyDeclination406(a,a.towardTilt),Math.min(tilt,180-tilt));
    const repeat=A.skyOrbit406(m,day+m.periodDays);circular(repeat.trueAnomalyDegrees,o.trueAnomalyDegrees);
    const phase=A.skySeasonPhase406(a,mul(o.radialDirection,-1));
    if(tilt===0||tilt===180)eq(phase,null);else {ok(phase,'phase');close(d,Math.asin(Math.sin(tilt*rad)*Math.sin(phase.longitudeDegrees*rad))/rad,1e-7);}
  }
}
for(const lat of [-90,-80,-66.56,-45,-23.44,0,23.44,45,66.56,80,90])for(const dec of [-90,-60,-23.44,-.00001,0,.00001,23.44,60,90]){
  const q=A.skyLatitude406(lat,dec),a=Math.sin(lat*rad)*Math.sin(dec*rad),b=Math.cos(lat*rad)*Math.cos(dec*rad);
  let sum=0;for(let i=0;i<4096;i++)sum+=Math.max(0,a+b*Math.cos(tau*(i+.5)/4096))/4096;
  close(q.meanCosine,sum,2e-7);close(q.maximumDegrees,90-Math.abs(lat-dec));close(q.minimumDegrees,-90+Math.abs(lat+dec));
  const d=M.skyDaylight401(lat,dec,0,{kind:'MEAN',hours:24,relativeTurnsPerHour:1/24,resolution:'ESTIMATED'});
  if(d.fraction!==null&&q.lightFraction!==null)close(q.lightFraction,d.fraction,1e-6);
  close(q.meanCosine,A.skyLatitude406(-lat,-dec).meanCosine);
}
// Integrate a sphere: projected power is exactly one quarter of normal flux.
for(const d of [-90,-45,0,23.44,90]){let mean=0;for(let i=0;i<2000;i++)mean+=A.skyLatitude406(Math.asin((i+.5)/1000-1)/rad,d).meanCosine/2000;close(mean,.25,1e-5);}
const basis=A.skySeasonAxis406(A.skyOrbit406(motion,0),23.44);
for(const [direction,event] of [[basis.equinox,'NORTH_EQUINOX'],[basis.towardTilt,'NORTH_SOLSTICE'],[mul(basis.equinox,-1),'SOUTH_EQUINOX'],[mul(basis.towardTilt,-1),'SOUTH_SOLSTICE']])eq(A.skySeasonPhase406(basis,direction).atBoundary,event);
eq(A.skySeasonAxis406(A.skyOrbit406(motion,0),null),null);eq(A.skyOrbit406({...motion,periodDays:0},0),null);eq(A.skyLatitude406(91,0),null);
// Real HF14 path: the unrotated host direction must evolve even if the single
// star is held fixed in the visual sky. Test simple, S-type and P-type fields.
const body=(id,kind,parts,extra={})=>({id,kind,title:`Objeto ${id}`,motionContributions:parts,sourceLuminositySolar:kind==='star'?1:null,sourceRadiusSolar:.8,physicalRadiusEarthCOLVIS1:kind==='planet'?1:undefined,surfaceStyle:'rocky',colorHex:'#777777',...extra});
const part=(motionId,scale=1)=>({motionId,scale});
const star=body('A','star',[]),planet=body('host','planet',[part('orbit')],{orbitId:'planet-orbit',orbitalHomeStarIds:['A']});
const reference=[{x:-1,y:0,z:0,weight01:1,sourceStarId:'A'}];
const snapshot={stars:[star],planets:[planet],motions:[motion],orbits:[{id:'planet-orbit',kind:'planetary',motionId:'orbit'}]};
function actual(scene,day,kind='planet',options={}){
  let stars=[];const a=H.projectColsurfPlanetsHF14(scene,'host',day,reference,v(0,0,0),s=>stars=s);
  eq(a,H.projectColsurfPlanetsHF14(scene,'host',day,reference,v(0,0,0)));
  const ref=R.skyReference401(scene,'host');
  const input={kind,spin,day,orbit:motion,latitude:45,longitude:0,referenceId:ref.referenceId,simple:ref.simple,expectedIds:scene.stars.map(s=>s.id),
    sources:stars.map(s=>({id:s.id,luminositySolar:s.luminositySolar,distanceAu:s.distanceAu,hostDistanceAu:s.hostDistanceAu,hostOrbitalDirection:s.hostOrbitalDirection406,bodyDirection:s.direction,angularRadiusRadians:s.angularRadius,eclipseTransmission01:1})),...options};
  return {input,stars,state:A.skySeason406(input)};
}
const days=Array.from({length:73},(_,i)=>i*motion.periodDays/72),declinations=[];
for(const day of days){const {state,stars,input}=actual(snapshot,day);const p=O.positionAtSimulationDay(motion,day),direction=unit(v(-p.xAu,-p.yAu,-p.zAu));close(dot(stars[0].hostOrbitalDirection406,direction),1);close(stars[0].direction.x,-1);close(state.fluxEarth,1/(p.xAu*p.xAu+p.yAu*p.yAu+p.zAu*p.zAu));
  ok(state.sources[0].daylight.lightHours!==null,'resolved day');close(state.sources[0].daylight.lightHours+state.sources[0].daylight.darkHours,state.sources[0].cycleHours);
  ok(state.sources[0].range.minHours<=state.sources[0].daylight.lightHours+1e-7,'min');ok(state.sources[0].range.maxHours>=state.sources[0].daylight.lightHours-1e-7,'max');
  declinations.push(state.sources[0].declinationDegrees);eq(A.skySeason406(input),state);
}
ok(Math.max(...declinations)>23,'north season despite fixed visual sun');ok(Math.min(...declinations)<-23,'south season');
const binary={...motion,id:'binary',semiMajorAxisAu:4,periodDays:2000,eccentricity:.1};
const triple={...motion,id:'outer',semiMajorAxisAu:14,periodDays:9000,eccentricity:.3};
const sA=body('A','star',[part('binary',-.5),part('outer',-.4)]),sB=body('B','star',[part('binary',.5),part('outer',-.4)],{sourceLuminositySolar:2}),sC=body('C','star',[part('outer',.6)],{sourceLuminositySolar:0});
for(const home of [['A'],['A','B']]){
  const parts=home.length===1?[...sA.motionContributions,part('orbit')]:[part('outer',-.4),part('orbit')];
  const scene={...snapshot,stars:[sA,sB,sC],planets:[{...planet,orbitalHomeStarIds:home,motionContributions:parts}],motions:[motion,binary,triple]};
  for(const day of days){const {state,input}=actual(scene,day);eq(state.regime,'MULTIPLE');close(state.fluxEarth,input.sources.reduce((a,s)=>a+s.luminositySolar/s.distanceAu**2,0));eq(state.sources.length,3);eq(state.dailyMeanEarth,null);
    if(home.length===2)ok(state.sources.every(s=>s.daylight===null),'no fake P-type solar day');
    eq(A.skySeason406({...input,sources:input.sources.slice(1)}).fluxEarth,null);
  }
}
const envelope=actual(snapshot,0).state.sources[0].forcingRange;ok(envelope&&envelope.maxEarth>=envelope.minEarth,'seasonal envelope');
for(const day of days){const other=actual(snapshot,day).state.sources[0].forcingRange;close(other.minEarth,envelope.minEarth,1e-8);close(other.maxEarth,envelope.maxEarth,1e-8);}
eq(actual(snapshot,0,'planet',{latitude:80}).state.zone,'POLAR');eq(actual(snapshot,0,'planet',{latitude:0}).state.zone,'ZENITH');
const base=actual(snapshot,0).input,s=base.sources[0];
for(const t of [0,.2,.7,1]){const st=A.skySeason406({...base,sources:[{...s,eclipseTransmission01:t}]});close(st.eclipseEarth,st.localEarth*t);}
const tangent=A.skySeason406({...base,latitude:0,sources:[{...s,bodyDirection:v(0,0,1),eclipseTransmission01:.5}]});eq(tangent.eclipseEarth,null);
const below=A.skySeason406({...base,latitude:0,sources:[{...s,bodyDirection:v(1,0,0),eclipseTransmission01:null}]});eq(below.eclipseEarth,0);
eq(A.skySeason406({...base,sources:[{...s,luminositySolar:null}]}).fluxEarth,null);
eq(A.skySeason406({...base,sources:[{...s,luminositySolar:0,distanceAu:null,hostDistanceAu:null,bodyDirection:null,hostOrbitalDirection:null}]}).regime,'NO_EMISSION');
eq(A.skySeason406({...base,spin:{...spin,rotationPeriodHours:motion.periodDays*24,isSynchronized:true}}).dailyMeanEarth,null);
const moon=A.skySeason406({...base,kind:'moon',spin:{...spin,axialTiltDegrees:null,isRetrograde:null,isSynchronized:true},lunarOrbit:{...motion,periodDays:7,semiMajorAxisAu:.003},lunarDay:2});eq(moon.axis,null);eq(moon.dailyMeanEarth,null);ok(moon.lunarOrbit,'lunar progress');ok(moon.fluxEarth!==null,'moon instantaneous flux');
const facts={temperatureK:288,referenceInsolationEarth:1,tiltDegrees:23.44,pressurePa:101325,gravity:9.80665,radiusEarth:1,redistribution01:.65,eccentricity:.2,spinHours:24,seasonalK:10,diurnalK:8,waterVapor01:.025,persistentWater:true,liquidCoverage01:.5,tidalHeating01:0,tides:[],rotation:'FREE',sourceCount:1,biology:null,surfaceLife:null,subsurfacePotential:null,pressureBasis:'MODELED'};
const panel=P.skyPanel406(base,snapshot.stars,'PHYSICAL',facts);eq(panel.rows.find(r=>r.label==='Amplitud térmica estacional del modelo climático').value,'10 °C');eq(panel.rows.find(r=>r.label==='Respuesta térmica instantánea').value,'No resuelto');
const exposure=E.exposure396(facts,{latitude:base.latitude,longitude:base.longitude});eq(panel.rows.find(r=>r.label==='Exposición climatológica (respecto a la media global)').value,`${(exposure*100).toLocaleString('es-ES',{maximumFractionDigits:2})} %`);
ok(!/\b\d{1,2}:\d{2}\b/.test(JSON.stringify(panel)),'no fictitious local time');
// Exercise actual updateSkyPanel401 method, including the early return when
// closed and the current HF14 sample, using minimal CPU doubles for vectors.
const filename='src/app/presentation/scientific-body-preview/scientific-body-preview.ts',text=fs.readFileSync(path.join(root,filename),'utf8'),ast=ts.createSourceFile(filename,text,ts.ScriptTarget.Latest,true);
const cls=ast.statements.find(s=>ts.isClassDeclaration(s)&&s.name?.text==='ScientificBodyPreview');const method=cls.members.find(m=>ts.isMethodDeclaration(m)&&m.name.getText(ast)==='updateSkyPanel401').getText(ast);
class Vector3{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}clone(){return new Vector3(this.x,this.y,this.z);}applyQuaternion(){return this;}}
class Quaternion{invert(){return this;}}
let calls=0,rendered=null,open=false;
const deps={THREE:{Vector3,Quaternion},skyReference401:R.skyReference401,formatAerialAltitudeHF4i:()=>null,skyDirectBudget403:load('src/app/simulation/astronomy/sky-stellar-403.ts').skyDirectBudget403,colsurfN2DirectStarTransmission:()=>1,
 skyPanel406:(...args)=>{calls++;return P.skyPanel406(...args)},buildSkyPanel401:(o)=>{calls++;return R.skyPanel401(o)},EARTH_RADIUS_AU_HF14:H.EARTH_RADIUS_AU_HF14};
const Harness=new Function(...Object.keys(deps),transpile('class Harness {\n'+method+'\n}',filename)+'\nreturn Harness;')(...Object.values(deps));
const h=new Harness(),actualFrame=actual(snapshot,0),night={localSourcesHF11R4:()=>[{sourceStarId:'A',sourceLuminositySolar:1,weight01:1,x:-1,y:0,z:0,eclipse403:{calibrated:true,coverage:.5}}]};
Object.assign(h,{skyPanelOpen401:()=>open,colonyInspectionIndexCOLVIS2:()=>-2,colonyNightN1:night,skyPanelTick401:-Infinity,activeSurfaceSite39:()=>({site:{localToWorld:x=>x,getWorldQuaternion:q=>q}}),activeSurfaceMesh39:()=>({worldToLocal:x=>x,getWorldQuaternion:q=>q}),colonyInspectedMoonHF11R1:null,colonyInspectedPlanetHF11R1:{planetId:'host',spin,environmentFacts396:facts},colonyPlanetSkyHF14:snapshot,skyObserverSample402:{frame:{latitudeDegrees:45,longitudeDegrees:0}},colonyProjectedStars402:actualFrame.stars,localSimulationDay:0,colonyCameraModeN2:()=> 'FREE',skyTimeMode401:()=> 'PHYSICAL',colonySpeedHF12:()=>({factor:1}),colonyTimeDirectionHF15:()=>1,colonyAnimationPausedN2:()=>true,buildSkyBodyDetails402:()=>[],skyPanelData401:{set:x=>{rendered=x}}});
h.updateSkyPanel401();eq(calls,0);open=true;h.updateSkyPanel401();eq(calls,1);ok(rendered.season406,'season in existing panel');eq(rendered.season406.rows.find(r=>r.label==='Hemisferio').value,'Norte');
const renderedEclipse=rendered.season406.rows.find(r=>r.label==='Incidencia local tras eclipses de disco (estimada)');ok(renderedEclipse&&renderedEclipse.value!=='No resuelto','calibrated eclipse consumed');
console.log(`40.6: ${count.toLocaleString('en-US')} assertions passed (Kepler, latitude, extreme obliquity, real HF14 multi-star samples, regional model, panel method with CPU doubles).`);
