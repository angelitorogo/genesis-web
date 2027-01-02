'use strict';
/** Executable CPU certification. Loads production TS without Angular/GPU. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),cache=new Map();
function load(relative){const file=path.resolve(root,relative);if(cache.has(file))return cache.get(file);const module={exports:{}};cache.set(file,module.exports);const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(out.diagnostics?.length??0,0,file);new Function('module','exports','require',out.outputText)(module,module.exports,id=>load(path.resolve(path.dirname(file),id+'.ts')));return module.exports;}
const astro='src/app/simulation/astronomy/',presentation='src/app/presentation/';
const M=load(astro+'sky-model-4014.ts'),E=load(astro+'sky-ephemeris-4014.ts'),K=load(astro+'sky-clock-407.ts'),H=load(astro+'sky-eclipse-4014.ts'),G=load(astro+'sky-geometry-402.ts'),Q=load(astro+'sky-events-407.ts');
const O=load('src/app/simulation/orbital/system-orbital-motion-engine.ts').SystemOrbitalMotionEngine;
const P=load(presentation+'infrastructure/colsurf-hf14-planet-sky.ts'),V=load(presentation+'system/system-scene-v2-comet-stellar-flux.ts');
const R=load(presentation+'infrastructure/colsurf-n2-hf14-eclipses.ts'),L=load(presentation+'infrastructure/colsurf-n2-hf11r4-optics.ts'),U=load(presentation+'scientific-body-preview/sky-panel-401.ts');
let n=0;const eq=(a,b,m)=>{assert.deepEqual(a,b,m);n++};const ok=(a,m)=>{assert.ok(a,m);n++};const near=(a,b,tol=1e-10)=>ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=tol,`${a} != ${b}`);
const spin={rotationPeriodHours:24,axialTiltDegrees:23,isRetrograde:false,isSynchronized:false};
const motion=Object.freeze({id:'m',semiMajorAxisAu:1,periodDays:365,eccentricity:.1,inclinationDegrees:8,rotationDegrees:21,epochMeanAnomalyDegrees:6});
const anchor=Object.freeze({...motion,id:'b',semiMajorAxisAu:5,periodDays:2000});const third=Object.freeze({...motion,id:'c',semiMajorAxisAu:12,periodDays:7000});
const motions=[motion,anchor,third];
const baseStar={id:'s',title:'Estrella A',sourceLuminositySolar:1,sourceRadiusSolar:1,motionContributions:[]};
const basePlanet={id:'p',title:'Planeta',kind:'planet',orbitId:'o',orbitalHomeStarIds:['s'],physicalRadiusEarthCOLVIS1:1,surfaceStyle:'rocky',motionContributions:[{motionId:'m',scale:1}]};
const base={stars:[baseStar],planets:[basePlanet],orbits:[{id:'o',kind:'planetary',motionId:'m'}],motions};
for(const count of [1,2,3]){
 const parts=[...(count>=2?[{motionId:'b',scale:-.3}]:[]),...(count===3?[{motionId:'c',scale:.2}]:[])];
 const stars=[{...baseStar,motionContributions:parts},...(count>=2?[{...baseStar,id:'t',motionContributions:[{motionId:'b',scale:.7}]}]:[]),...(count===3?[{...baseStar,id:'u',motionContributions:[{motionId:'c',scale:-.8}]}]:[])];
 const planet={...basePlanet,motionContributions:[...parts,...basePlanet.motionContributions]};const snapshot={...base,stars,planets:[planet]};
 eq(M.skyReference401(snapshot,'p').relativeScale,1);if(count>1)eq(M.skyReference401({...snapshot,planets:[{...planet,orbitalHomeStarIds:stars.map(s=>s.id)}]},'p').simple,false);
 const sourceBefore=JSON.stringify(snapshot);
 for(const day of [-730,-1,0,1,71,365,8765]){
  const a=O.positionAtSimulationDay(motion,day);eq(O.positionAtSimulationDay(motion,day)===a,true);ok(Object.isFrozen(a));
  const frame=E.skyMotionFrame4014(motions,day);const eye=E.skyComposePosition4014(planet.motionContributions,id=>frame.get(id));
  const position=V.v2PhysicalPositionAu(planet.motionContributions,motions,day);eq([eye.x,eye.y,eye.z],position);
  for(const height of [0,.001,.05,1]){
   const offset={x:-(1+height)*P.EARTH_RADIUS_AU_HF14,y:0,z:0};let projected=[];
   P.projectColsurfPlanetsHF14(snapshot,'p',day,[{x:-1,y:0,z:0,weight01:1,sourceStarId:'s'}],offset,s=>{projected=s;},{referenceDay:day,physical407:true,starsOnly407:true,orientation407:{x:{x:1,y:0,z:0},y:{x:0,y:1,z:0},z:{x:0,y:0,z:1}}});
   eq(projected.length,count);
   for(const star of stars){const s=projected.find(x=>x.id===star.id);ok(s);const starPos=V.v2PhysicalPositionAu(star.motionContributions,motions,day);const d=Math.hypot(starPos[0]-eye.x-offset.x,starPos[1]-eye.y,starPos[2]-eye.z);near(s.distanceAu,d,1e-9);near(Math.hypot(s.direction.x,s.direction.y,s.direction.z),1);}
  }
 }
 eq(JSON.stringify(snapshot),sourceBefore);
}
const mutable={...motion};const prior=O.positionAtSimulationDay(mutable,5);mutable.semiMajorAxisAu*=2;near(O.positionAtSimulationDay(mutable,5).xAu,2*prior.xAu);eq(E.skyComposePosition4014([{motionId:'missing',scale:1}],()=>null),null);
// Geographic observer and height: no changes in the original scientific input.
for(const latitude of [-90,-70,-35,0,35,70,90])for(const longitude of [-180,-90,0,90,180])for(const height of [0,100,300000,6000000])for(const retrograde of [false,true]){
 const frame=G.skyFrame402(latitude,longitude),direction=G.skyUnit402({x:-.3,y:.1,z:1});
 const input={spin:{...spin,isRetrograde:retrograde,axialTiltDegrees:retrograde?135:23},kind:'planet',orbitalPeriodHours:8760,latitudeDegrees:latitude,longitudeDegrees:longitude,altitudeMeters:height,radiusMeters:6000000,instantDays:5,referenceId:'s',completeSources:true,sources:[{id:'s',direction,luminous:true,resolution:'RECONSTRUCTED',meanCycle:true,stellarOrbitHours:8760}]};
 const before=JSON.stringify(input);const m=M.skyModel4014(input,{direct:[{weight:2,horizon:.5,conditional:.4}]});near(m.observer.horizonRadians,E.skyObserverHorizon4014(G.skyScale402(frame.up,1+height/6000000)),1e-9);near(m.sources[0].elevationDegrees,G.skyAngles402(direction,frame).elevationRadians*180/Math.PI);near(m.derived.directVisual.fraction,.2);eq(m.sources[0].resolution,'RECONSTRUCTED');eq(JSON.stringify(input),before);
 const panel=U.skyPanel401({spin:input.spin,kind:'planet',orbitalHours:8760,reference:M.skyReference401(base,'p'),sources:[{source:{sourceStarId:'s',sourceLuminositySolar:1,physicallyResolved:true,weight01:1},direction:{x:1,y:0,z:0},physicalDirection:direction}],latitude,longitude,altitudeLabel:null,observerRadiusMeters402:6000000,observerHeightMeters402:height,instantDays:5,mode:'PHYSICAL',factor:1,direction:1,paused:true,visualState:null});eq(panel.stars[0].aboveHorizon,m.sources[0].elevationDegrees>=m.sources[0].horizonDegrees);
 if(Math.abs(latitude)===90)eq(frame.north,null);
}
// All existing render and calendar pair paths share the same spherical cap kernel.
eq(R.hf14Eclipse===H.hf14Eclipse,true);
for(let r=.002;r<=.1;r+=.009)for(let b=.002;b<=.1;b+=.009)for(let i=0;i<=12;i++){
 const d=(r+b)*i/12;const a=H.hf14Eclipse({id:'s',direction:{x:0,y:0,z:1},distance:2,angularRadius:r},[{id:'b',direction:{x:Math.sin(d),y:0,z:Math.cos(d)},distance:1,angularRadius:b}]);near(Q.skyContactDetails409(r,b,d).obscuration01,1-a.transmission,0);
}
eq(Q.skyContactDetails409(2,1,0),null);for(let c=-1;c<=1;c+=.005){near(P.planetSkyPhaseHF14(c),E.skyLambertPhase4014(c),0);near(L.hf11r4LambertPhase(c),E.skyLambertPhase4014(c,true),0);near(E.skyPhaseFraction4014(c),(1+c)/2);}
const identity=id=>({universeSeed:'4014-audit',proceduralIdentity:id,generatorVersionCode:3,simulation:{epochSimulationDay:0,playbackDaysPerRealSecond:1}});
const common=identity('shared'),a=K.bindVisualSkyClock407(null,common),b=K.bindVisualSkyClock407(null,common);a.jump(123,0);
for(let i=0;i<1000;i++){const c=K.bindVisualSkyClock407(null,identity('other'+i));ok(c!==a);K.releaseVisualSkyClock407(c);ok(K.visualSkyClockStats4014().idle<=64);}
eq(K.visualSkyClock407(common)===a,true);eq(a===b,true);eq(b.read(100),123);eq(K.bindVisualSkyClock407(a,common)===a,true);eq(K.visualSkyClockStats4014().owners,2);ok(K.visualSkyClock407({...common,universeSeed:'other'})!==a);ok(K.visualSkyClock407({...common,simulation:{...common.simulation,epochSimulationDay:3}})!==a);
K.releaseVisualSkyClock407(a);eq(K.visualSkyClockStats4014().owners,1);K.releaseVisualSkyClock407(b);eq(K.visualSkyClockStats4014().owners,0);ok(K.visualSkyClockStats4014().idle<=64);
// A cache hit must not perform a second orbital solve. This measures exact
// reference reuse, not FPS or browser memory.
const pinned=Object.freeze({...motion,id:'cache'});const sample=O.positionAtSimulationDay(pinned,8);for(let i=0;i<1000;i++)eq(O.positionAtSimulationDay(pinned,8)===sample,true);
// Reuse 40.13's approved optical reconstruction, without changing its gain or shader.
const F=load(astro+'sky-phenomena-4013.ts');
const optical={pressure:101325,temperature:270,molecular:true,column:.25,oxygen:.2,nitrogen:.78,water:.01,cloud:.25,magnetic:{field:.7,wind:1},activity:.7,latitude:72,day:0,night:1,stellarElevation:0,stellarTransmission:1,irradiance:1};
const opticalBody={identity:'planet-A',radiusKm:6371,gravity:9.81,hydrogen:0};
for(const day of [-100,0,100])for(const column of [0,.25,1])for(const molecular of [false,true])for(const enabled of [false,true])for(const latitude of [-75,0,75]){
 const input={...optical,day,column,molecular,latitude};const before=JSON.stringify(input);
 const result=M.skyOpticalChannels4014(input,1,opticalBody,enabled);
 // 41.9: the explicit hydrogen channel is part of the existing contract.
 const enriched={...input,hydrogen:opticalBody.hydrogen};
 eq(result.state,F.atmosphericPhenomena4013(enriched));eq(result.auroraInput,{...enriched,column:1});
 eq(result.profile,enabled?F.auroraProfile4013({...enriched,column:1},opticalBody):null);eq(JSON.stringify(input),before);
}
console.log(`GENESIS 40.14: ${n} comprobaciones CPU superadas. Autoridades reales, paridad orbital, altura, fases, eclipses y ciclo de vida de relojes. No certifica Angular/WebGL/FPS.`);

// Explicit, reproducible final regression audit list. Continue on failure,
// preserve every exit code; no hidden success from a skipped script.
if(process.argv.includes('--integral')){
 const {spawnSync}=require('node:child_process');const suite=["audit-aerial-optics-409-hf1.cjs", "audit-artificial-lighting-408.cjs", "audit-fiche-animation-407-hf11.cjs", "audit-lunarvis1-hf6-mega-orbit.cjs", "audit-natural-night-lighting-4011.cjs", "audit-seasonal-climate-4012.cjs", "audit-sky-401.cjs", "audit-sky-402.cjs", "audit-sky-403.cjs", "audit-sky-404-hf1.cjs", "audit-sky-404.cjs", "audit-sky-405.cjs", "audit-sky-406.cjs", "audit-sky-407.cjs", "audit-sky-calendar-409.cjs", "audit-sky-orientation-4010.cjs", "audit-system-scene-clock-407-hf4.cjs", "audit-system-scene-frame-407-hf5.cjs", "audit-sky-phenomena-4013.cjs", "audit-fiche-zoom-407-hf2.cjs"];
 const failed=[];for(const script of suite){const result=spawnSync(process.execPath,[path.join(root,'scripts',script)],{cwd:root,stdio:'inherit'});if(result.status!==0)failed.push(`${script}: ${result.status??result.error?.message??result.signal}`);}
 if(failed.length){console.error('Auditorías fallidas:',failed);process.exitCode=1;}else console.log(`Certificación CPU: ${suite.length+1} auditorías superadas. Angular/WebGL siguen siendo pruebas separadas.`);
}
