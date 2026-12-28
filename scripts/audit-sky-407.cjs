'use strict';
/** Production visual clock, event search and HF14 geometry (CPU).
 * No claim of Angular, WebGL or hardware timing certification. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),cache=new Map();
function transpile(source,file){const result=ts.transpileModule(source,{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(result.diagnostics?.length??0,0,file);return result.outputText;}
function load(relative){const file=path.resolve(root,relative);if(cache.has(file))return cache.get(file);const module={exports:{}};cache.set(file,module.exports);new Function('module','exports','require',transpile(fs.readFileSync(file,'utf8'),file))(module,module.exports,id=>load(path.resolve(path.dirname(file),id+'.ts')));return module.exports;}
const C=load('src/app/simulation/astronomy/sky-clock-407.ts'),E=load('src/app/simulation/astronomy/sky-events-407.ts'),S=load('src/app/presentation/scientific-body-preview/sky-events-surface-407.ts'),P=load('src/app/presentation/system/system-scene-time-407.ts'),H=load('src/app/presentation/infrastructure/colsurf-hf14-planet-sky.ts');
let count=0;const eq=(a,b)=>{assert.deepEqual(a,b);count++},ok=(a,m)=>{assert.ok(a,m);count++},close=(a,b,tol=1e-7)=>ok(Number.isFinite(a)&&Math.abs(a-b)<tol,`${a} != ${b}`);
for(const factor of C.SKY_SPEEDS407)for(const direction of [-1,1])for(const mode of ['PHYSICAL','INSPECTION']){
  const clock=new C.SkyClock407(20,.04);eq(clock.state,C.SKY_CLOCK_DEFAULT407);clock.read(100);clock.configure({factor,direction,mode},100);
  const step=(mode==='PHYSICAL'?1/86400:.04)*factor*direction;
  for(let i=1;i<=200;i++){const day=clock.read(100+i*10);close(day,20+i*.01*step);eq(clock.read(100+i*10),day);eq(clock.read(99),day);}
  const now=2100,last=clock.read(now);clock.configure({paused:true},now);eq(clock.read(now+100),last);clock.configure({paused:false},now+100);close(clock.read(now+200),last+.1*step);
  const jumped=clock.jump(-42,now+200);eq(jumped,true);eq(clock.state.mode,'PHYSICAL');eq(clock.state.paused,true);eq(clock.read(now+300),-42);eq(clock.jump(NaN,now+300),false);
  clock.reset(now+300);eq(clock.state,C.SKY_CLOCK_DEFAULT407);eq(clock.read(now+300),20);eq(clock.read(now+10000),20);
}
const identity={universeSeed:'s',proceduralIdentity:'local-system',generatorVersionCode:3,simulation:{epochSimulationDay:0,playbackDaysPerRealSecond:1}};
const scene=C.visualSkyClock407(identity),fiche=C.visualSkyClock407({...identity});eq(scene,fiche);scene.jump(70,0);eq(fiche.read(1),70);ok(C.visualSkyClock407({...identity,proceduralIdentity:'other'})!==scene);eq(C.visualSkyClock407({...identity,universeSeed:'other'})===scene,false);
for(const period of [.1,1,18,365,10000])for(const epoch of [0,17,90,359])for(const day of [-5000,-1,.123,79,10000]){
  const motion={id:'orbit',semiMajorAxisAu:1,eccentricity:.3,periodDays:period,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:epoch};
  for(const apo of [false,true]){const next=E.nextApsis407(motion,day,apo);ok(next>day);ok(next-day<=period*(1+1e-8));close(Math.cos((next/period+epoch/360)*Math.PI*2),apo?-1:1,1e-6);}
  eq(E.nextApsis407({...motion,eccentricity:0},day,false),null);
}
for(const period of [.04,1,40,4000])for(const offset of [.13,.37,.79]){
  const start=period*offset,fn=t=>Math.sin(t*2*Math.PI/period);
  for(const [kind,target] of [['UP',1],['DOWN',.5],['MAX',.25],['MIN',.75],['CROSS',.5]]){
    const res=E.nextSkyEvent407(fn,start,period*2,period/64,kind);let expected=target;while(expected<=offset)expected+=kind==='CROSS'?.5:1;
    close(res.day,expected*period,Math.max(1e-8,period*1e-6));
  }
}
eq(E.nextSkyEvent407(()=>1,0,10,.1,'UP').day,null);eq(E.nextSkyEvent407(()=>0,0,10,.1,'MAX').day,null);eq(E.nextSkyEvent407(t=>-((t-1)**2),0,2,.25,'UP').day,null);eq(E.nextSkyEvent407(()=>null,0,1,.1,'DOWN').day,null);
close(E.nextSkyEvent407(t=>(t-1.032)**2-.000001,0,3,.1,'CONTACT').day,1.031,1e-6);
const body=(id,kind,parts,extra={})=>({id,kind,title:`Objeto ${id}`,motionContributions:parts,sourceLuminositySolar:kind==='star'?1:null,sourceRadiusSolar:.8,physicalRadiusEarthCOLVIS1:kind==='planet'?1:undefined,surfaceStyle:'rocky',colorHex:'#777777',...extra});
const motion={id:'orbit',semiMajorAxisAu:1,eccentricity:.1,periodDays:365,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0};
const host=body('host','planet',[{motionId:'orbit',scale:1,presentationTimeScale:24}],{orbitId:'planet-orbit',orbitalHomeStarIds:['A']});
const star=body('A','star',[]),reference=[{x:-1,y:0,z:0,weight01:1,sourceStarId:'A'}];
const snapshot={stars:[star],planets:[host],motions:[motion],orbits:[{id:'planet-orbit',kind:'planetary',motionId:'orbit',anchorMotionContributions:[]}],moons:[],minorBodies:[],habitableZone:null};
const cp=P.systemScenePhysicalTime407(snapshot);eq(cp.planets[0].motionContributions[0].presentationTimeScale,1);eq(snapshot.planets[0].motionContributions[0].presentationTimeScale,24);eq(cp.motions,snapshot.motions);
const spin={rotationPeriodHours:24,axialTiltDegrees:23,isRetrograde:false,isSynchronized:false,epochPhaseDegrees:0};
const planet={planetId:'host',radiusEarth:1,spin};const basis={x:{x:1,y:0,z:0},y:{x:0,y:1,z:0},z:{x:0,y:0,z:1}};
const input={snapshot,planet,moon:null,moons:[],day:.1,event:'SUNRISE',starId:'A',moonId:'',references:reference,orientation:basis,observerBody:{x:1,y:0,z:0},observerUp:{x:1,y:0,z:0},bodyToWorld:v=>v,orbitToWorld:v=>v,spinAt:day=>C.visualSkySpin407(spin,'planet',day)};
for(const event of ['SUNRISE','SUNSET','CULMINATION','PERIAPSIS','APOAPSIS','EQUINOX','SOLSTICE']){const result=S.surfaceSkyEvent407({...input,event});ok(result.day>input.day,`${event}: ${result.message}`);}
for(const event of ['ECLIPSE','FULL','NEW','QUARTER','HOST_RISE','HOST_SET'])eq(S.surfaceSkyEvent407({...input,event}).day,null);
eq(S.surfaceSkyEvent407({...input,starId:'missing'}).day,null);
const moon={moonOrdinal:1,radiusEarth:.25,orbit:{semiMajorAxisPlanetRadii:20,orbitalPeriodDays:10,eccentricity:.05,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0},spin:{...spin,rotationPeriodHours:240,isSynchronized:true}};
for(const event of ['FULL','NEW','QUARTER']){const result=S.surfaceSkyEvent407({...input,moons:[moon],moonId:'1',event});ok(result.day>input.day,`${event}: ${result.message}`);}
// Physical host rise/set for an independently rotating satellite, plus a
// visible eclipse in a coplanar synthetic system with a resolved moon.
const freeMoon={...moon,spin:{...spin,rotationPeriodHours:12,axialTiltDegrees:0,isSynchronized:false}};
for(const event of ['HOST_RISE','HOST_SET']){const result=S.surfaceSkyEvent407({...input,moon:freeMoon,moons:[freeMoon],event,spinAt:day=>C.visualSkySpin407(freeMoon.spin,'moon',day)});ok(result.day>input.day,`${event}: ${result.message}`);}
const eclipse=S.surfaceSkyEvent407({...input,moons:[moon],event:'ECLIPSE',observerBody:{x:-1,y:0,z:0},observerUp:{x:-1,y:0,z:0}});
ok(eclipse.day>input.day,`ECLIPSE: ${eclipse.message}`);
// Confirm single-star motion follows the exact same inertial reference in the real projector.
let points=[];H.projectColsurfPlanetsHF14(snapshot,'host',0,reference,{x:0,y:0,z:0},s=>points=s,{referenceDay:0,orientation407:basis,physical407:true,starsOnly407:true});const first=points[0].direction;
H.projectColsurfPlanetsHF14(snapshot,'host',motion.periodDays/2,reference,{x:0,y:0,z:0},s=>points=s,{referenceDay:0,orientation407:basis,physical407:true,starsOnly407:true});close(first.x,-points[0].direction.x);close(first.z,-points[0].direction.z);
// HF1: use the ACTUAL lunar snapshot contract (MOON_21_4): null
// obliquity and null retrograde flag, even with a resolved physical period.
// Independent postcondition checks use the existing orbital projector at
// the returned instant, not merely a future day assertion.
const K=load('src/app/simulation/orbital/system-orbital-motion-engine.ts').SystemOrbitalMotionEngine;
const G=load('src/app/simulation/astronomy/sky-geometry-402.ts');
const lunarMotion=m=>({id:'m'+m.moonOrdinal,semiMajorAxisAu:m.orbit.semiMajorAxisPlanetRadii,eccentricity:m.orbit.eccentricity,periodDays:m.orbit.orbitalPeriodDays,rotationDegrees:m.orbit.rotationDegrees,inclinationDegrees:m.orbit.inclinationDegrees,epochMeanAnomalyDegrees:m.orbit.epochMeanAnomalyDegrees});
const pos=(m,t)=>{const p=K.positionAtSimulationDay(lunarMotion(m),t);return {x:p.xAu,y:p.yAu,z:p.zAu};};
const rotate=(v,a)=>({x:v.x*Math.cos(a)+v.z*Math.sin(a),y:v.y,z:v.z*Math.cos(a)-v.x*Math.sin(a)});
const nullSpin={...moon.spin,source:'MOON_21_4',axialTiltDegrees:null,isRetrograde:null};
const locked={...moon,spin:nullSpin};
const independent={...freeMoon,spin:{...freeMoon.spin,source:'MOON_21_4',axialTiltDegrees:null,isRetrograde:null}};
const sibling={...moon,moonOrdinal:2,orbit:{...moon.orbit,semiMajorAxisPlanetRadii:40,orbitalPeriodDays:23,epochMeanAnomalyDegrees:73}};
function makeInput(m,baseSnapshot=snapshot){
  const spinAt=t=>C.visualSkySpin407(m.spin,'moon',t,lunarMotion(m));
  return {...input,snapshot:baseSnapshot,moon:m,moons:[m,sibling],moonId:'2',spinAt,bodyToWorld:v=>rotate(v,spinAt(input.day))};
}
function geometryAt(m,t,baseSnapshot=snapshot,localUp=input.observerUp){
  const up=rotate(localUp,C.visualSkySpin407(m.spin,'moon',t,lunarMotion(m)));
  const centre=pos(m,t),observer=G.skyAdd402(centre,G.skyScale402(up,m.radiusEarth/planet.radiusEarth));
  let field=[];H.projectColsurfPlanetsHF14(baseSnapshot,'host',t,reference,G.skyScale402(observer,planet.radiusEarth*H.EARTH_RADIUS_AU_HF14),s=>field=s,{referenceDay:input.day,orientation407:basis,physical407:true,starsOnly407:true});
  const source=field.find(s=>s.id==='A');
  const h=G.skyRelative402({x:0,y:0,z:0},observer,1);
  return {elevation:Math.asin(G.skyDot402(source.direction,up)),hostContact:Math.asin(G.skyDot402(h.direction,up))+h.angularRadiusRadians};
}
let hf1=0;
for(const m of [locked,independent]){
  const fixture=makeInput(m),delta=m.spin.rotationPeriodHours/24/10000;
  for(const event of ['SUNRISE','SUNSET','CULMINATION']){
    const r=S.surfaceSkyEvent407({...fixture,event});ok(r.day>fixture.day,`${event} null lunar metadata: ${r.message}`);hf1++;
    const a=geometryAt(m,r.day-delta).elevation,b=geometryAt(m,r.day+delta).elevation,at=geometryAt(m,r.day).elevation;
    if(event==='CULMINATION')ok(at>=a&&at>=b,`culmination ${at} ${a} ${b}`);
    else{close(at,0,1e-6);ok(event==='SUNRISE'?a<0&&b>0:a>0&&b<0,`${event} wrong crossing ${a} ${b}`);}hf1++;
    ok(r.message.includes('reconstruida'));hf1++;
    const clock=new C.SkyClock407(fixture.day,.1);clock.jump(r.day,100);eq(clock.read(1000),r.day);eq(clock.state.paused,true);hf1+=2;
  }
  for(const event of ['FULL','NEW','QUARTER']){
    const r=S.surfaceSkyEvent407({...fixture,event});ok(r.day>fixture.day,`${event} missing metadata: ${r.message}`);hf1++;
    const phase=t=>{
      const centre=pos(m,t),target=pos(sibling,t);let stars=[];
      H.projectColsurfPlanetsHF14(snapshot,'host',t,reference,G.skyScale402(centre,planet.radiusEarth*H.EARTH_RADIUS_AU_HF14),s=>stars=s,{referenceDay:input.day,orientation407:basis,physical407:true,starsOnly407:true});
      const source=stars[0],sourceCentre=G.skyAdd402(centre,G.skyScale402(source.direction,source.distanceAu/(planet.radiusEarth*H.EARTH_RADIUS_AU_HF14)));
      return G.skyDot402(G.skyUnit402(G.skySub402(centre,target)),G.skyUnit402(G.skySub402(sourceCentre,target)));
    };
    const a=phase(r.day-.001),b=phase(r.day+.001),at=phase(r.day);
    if(event==='QUARTER'){close(at,0,1e-6);ok(a*b<0,'phase quarter crosses');}
    else ok(event==='FULL'?at>=a&&at>=b:at<=a&&at<=b,`phase extremum ${event} ${a} ${at} ${b}`);hf1++;
  }
}
for(const event of ['HOST_RISE','HOST_SET']){
  const r=S.surfaceSkyEvent407({...makeInput(independent),event});ok(r.day>input.day,`${event} null spin: ${r.message}`);hf1++;
  close(geometryAt(independent,r.day).hostContact,0,1e-6);
  const a=geometryAt(independent,r.day-.0001).hostContact,b=geometryAt(independent,r.day+.0001).hostContact;
  ok(event==='HOST_RISE'?a<0&&b>0:a>0&&b<0);hf1+=2;
}
for(const event of ['EQUINOX','SOLSTICE']){
  // Flat coplanar field: no invented equinox or solstice for unknown tilt.
  eq(S.surfaceSkyEvent407({...makeInput(locked),event}).day,null);hf1++;
  const inclined={...snapshot,motions:[{...motion,inclinationDegrees:17}]};
  const r=S.surfaceSkyEvent407({...makeInput(locked,inclined),event});ok(r.day>input.day,`${event} apparent: ${r.message}`);hf1++;
  ok(r.message.includes('no estación física certificada'));hf1++;
}
const missingPlanet={...planet,spin:{...spin,axialTiltDegrees:null,isRetrograde:null}};
const missingPlanetSpinAt=t=>C.visualSkySpin407(missingPlanet.spin,'planet',t);
for(const event of ['SUNRISE','SUNSET','CULMINATION','FULL','NEW','QUARTER']){
  const result=S.surfaceSkyEvent407({...input,planet:missingPlanet,moons:[moon],moonId:'1',event,spinAt:missingPlanetSpinAt,bodyToWorld:v=>rotate(v,missingPlanetSpinAt(input.day))});ok(result.day>input.day,`${event} null planet metadata: ${result.message}`);hf1++;
}
// Eclipse navigation must pause INSIDE the eclipse, not at an invisible
// mathematical first contact. The same check also covers very short events.
const syntheticContact=t=>(t-1.032)**2-.000001;
const firstContact=E.nextSkyEvent407(syntheticContact,0,3,.1,'CONTACT').day;
const interior=E.eclipseInterior407(syntheticContact,firstContact,.1,3);
close(interior,1.032,1e-7);ok(syntheticContact(interior)<0);hf1+=2;
eq(E.eclipseInterior407(()=>0,1,.1,2),null);hf1++;
const eclipseUp={x:-1,y:0,z:0},eclipseObserver=rotate(eclipseUp,C.visualSkySpin407(spin,'planet',eclipse.day)-C.visualSkySpin407(spin,'planet',input.day));
let field=[];H.projectColsurfPlanetsHF14(snapshot,'host',eclipse.day,reference,G.skyScale402(eclipseObserver,H.EARTH_RADIUS_AU_HF14),s=>field=s,{referenceDay:input.day,orientation407:basis,physical407:true,starsOnly407:true});
const occulting=G.skyRelative402(pos(moon,eclipse.day),eclipseObserver,moon.radiusEarth);
const separation=Math.acos(Math.max(-1,Math.min(1,G.skyDot402(occulting.direction,field[0].direction))));
ok(separation<occulting.angularRadiusRadians+field[0].angularRadius,'eclipse must have nonzero disc overlap');hf1++;
console.log(`GENESIS 40.7-HF1: ${hf1} controles específicos (campos lunares nulos, cruce/extremo real, pausa y eclipse interior).`);
console.log(`GENESIS 40.7: ${count} comprobaciones CPU superadas (reloj compartido, saltos, proyección real, copia orbital). No incluye Angular/WebGL.`);
