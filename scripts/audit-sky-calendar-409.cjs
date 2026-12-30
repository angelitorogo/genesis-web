'use strict';
/** Executes the production calendar + geometry without Angular or WebGL. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),cache=new Map();
function load(relative){const file=path.resolve(root,relative);if(cache.has(file))return cache.get(file);const module={exports:{}};cache.set(file,module.exports);const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(out.diagnostics?.length??0,0,file);new Function('module','exports','require',out.outputText)(module,module.exports,id=>load(path.resolve(path.dirname(file),id+'.ts')));return module.exports;}
const C=load('src/app/presentation/scientific-body-preview/sky-calendar-409.ts');
const S=load('src/app/presentation/scientific-body-preview/sky-events-surface-407.ts');
const E=load('src/app/simulation/astronomy/sky-events-407.ts');
const K=load('src/app/simulation/astronomy/sky-clock-407.ts');
const G=load('src/app/simulation/astronomy/sky-geometry-402.ts');
const O=load('src/app/simulation/orbital/system-orbital-motion-engine.ts').SystemOrbitalMotionEngine;
let n=0;const ok=(x,m)=>{assert.ok(x,m);n++};const eq=(a,b)=>{assert.deepEqual(a,b);n++};const close=(a,b,tol=1e-6)=>ok(Number.isFinite(a)&&Math.abs(a-b)<tol,`${a} != ${b}`);
const spin={source:'PLANET_19_3',rotationPeriodHours:24,axialTiltDegrees:23,isRetrograde:false,isSynchronized:false,epochPhaseDegrees:0};
const motion={id:'orbit',semiMajorAxisAu:1,eccentricity:.1,periodDays:365,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0};
const inner={...motion,id:'inner',semiMajorAxisAu:.42,eccentricity:0,periodDays:100};
const host={id:'host',kind:'planet',title:'Anfitrión',orbitId:'planet-orbit',orbitalHomeStarIds:['A'],motionContributions:[{motionId:'orbit',scale:1,presentationTimeScale:24}],physicalRadiusEarthCOLVIS1:1,surfaceStyle:'rocky',colorHex:'#777777'};
const target={...host,id:'inner',title:'Interior',motionContributions:[{motionId:'inner',scale:1}],physicalRadiusEarthCOLVIS1:1};
const star={id:'A',kind:'star',title:'Estrella A',sourceLuminositySolar:1,sourceRadiusSolar:.8,motionContributions:[]};
const basis={x:{x:1,y:0,z:0},y:{x:0,y:1,z:0},z:{x:0,y:0,z:1}};
const m1={moonOrdinal:1,radiusEarth:.25,orbit:{semiMajorAxisPlanetRadii:20,orbitalPeriodDays:10,eccentricity:.05,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0},spin:{...spin,source:'MOON_21_4',rotationPeriodHours:12,axialTiltDegrees:null,isRetrograde:null,isSynchronized:false}};
const m2={...m1,moonOrdinal:2,orbit:{...m1.orbit,semiMajorAxisPlanetRadii:40,orbitalPeriodDays:23,epochMeanAnomalyDegrees:73}};
const fixture={snapshot:{stars:[star],planets:[host,target],motions:[motion,inner],orbits:[{id:'planet-orbit',kind:'planetary',motionId:'orbit'}]},planet:{planetId:'host',radiusEarth:1,spin},moon:null,moons:[m1,m2],day:.1,starId:'A',moonId:'1',secondMoonId409:'2',planetId409:'inner',references:[{x:-1,y:0,z:0,weight01:1,sourceStarId:'A'}],orientation:basis,bodyBasis:basis,observerBody:{x:1,y:0,z:0},observerUp:{x:1,y:0,z:0}};
const get=(event,input=fixture)=>C.calculateCalendarRow409(input,{event,label:event,group:'STARS'}).prediction;
const pos=(m,t)=>{const p=O.positionAtSimulationDay(S.motionFor(m),t);return {x:p.xAu,y:p.yAu,z:p.zAu};};
const turn=(v,a)=>({x:v.x*Math.cos(a)+v.z*Math.sin(a),y:v.y,z:v.z*Math.cos(a)-v.x*Math.sin(a)});
const horizon=(t)=>{const a=K.visualSkySpin407(spin,'planet',t)-K.visualSkySpin407(spin,'planet',fixture.day);const up=turn(fixture.observerUp,a);const g=G.skyRelative402(pos(m1,t),up,m1.radiusEarth);return Math.asin(G.skyDot402(g.direction,up))+g.angularRadiusRadians;};
for(const event of ['SUNRISE','SUNSET','CULMINATION','LOWER_CULMINATION','MOON_RISE','MOON_SET','FULL','NEW','QUARTER','PERIAPSIS','APOAPSIS','EQUINOX','SOLSTICE','MOON_PAIR_CONJUNCTION','MOON_PAIR_OPPOSITION','MOON_CONJUNCTION','MOON_OPPOSITION','PLANET_CONJUNCTION']){
 const p=get(event);ok(p.day>fixture.day,`${event}: ${p.message}`);eq(p.status,'FOUND');ok(p.samples<=12292);ok(p.examinedDays>=p.day-fixture.day);if(p.phaseAtEvent01!==undefined)ok(p.phaseAtEvent01>=0&&p.phaseAtEvent01<=1);if(p.separationDegrees!==undefined)ok(p.separationDegrees<=5.001||p.separationDegrees>=174.999);
}
for(const event of ['MOON_RISE','MOON_SET']){const p=get(event);close(horizon(p.day),0);ok(event==='MOON_RISE'?horizon(p.day-.00001)<0&&horizon(p.day+.00001)>0:horizon(p.day-.00001)>0&&horizon(p.day+.00001)<0);}
for(const event of ['MOON_PAIR_CONJUNCTION','MOON_PAIR_OPPOSITION']){const p=get(event),angle=Math.acos(Math.max(-1,Math.min(1,G.skyDot402(G.skyUnit402(pos(m1,p.day)),G.skyUnit402(pos(m2,p.day))))))*180/Math.PI;close(angle,p.separationDegrees);}
for(const event of ['HOST_RISE','HOST_SET','HOST_FULL','HOST_NEW','HOST_QUARTER']){const p=get(event,{...fixture,moon:m1,moonId:'2'});ok(p.day>fixture.day,`${event}: ${p.message}`);}
for(const event of ['SUNRISE','SUNSET']){const low=get(event),high=get(event,{...fixture,observerBody:{x:1.05,y:0,z:0}});eq(low.status,'FOUND');eq(high.status,'FOUND');const delta=high.day-low.day;ok(event==='SUNRISE'?delta<0:delta>0,`${event}: ${delta}`);ok(Math.abs(delta)<.25);}
const eclipse=get('ECLIPSE',{...fixture,observerBody:{x:-1,y:0,z:0},observerUp:{x:-1,y:0,z:0}});
ok(eclipse.day>fixture.day,eclipse.message);ok(eclipse.ingressDay<eclipse.day);ok(eclipse.egressDay>eclipse.day);ok(eclipse.obscuration01>0&&eclipse.obscuration01<=1);
// Known transit: a coplanar inferior planet just before a conjunction at day 0;
// face the star at the crossing. The physical radii are not enlarged.
const transitInput={...fixture,day:-.15,observerBody:{x:-1,y:0,z:0},observerUp:{x:-1,y:0,z:0},limitDays409:1};
const transit=get('PLANET_TRANSIT',transitInput);ok(transit.day!==null,transit.message);ok(transit.ingressDay<transit.day);ok(transit.egressDay>transit.day);ok(transit.obscuration01>0&&transit.obscuration01<1);
const occultation=get('MOON_OCCULTATION',{...fixture,moon:m1,moonId:'2',observerBody:{x:-1,y:0,z:0},observerUp:{x:-1,y:0,z:0}});ok(occultation.day!==null,occultation.message);ok(occultation.ingressDay<occultation.day);
for(const event of ['SUNRISE','SUNSET','MOON_RISE','ECLIPSE','PERIAPSIS','PLANET_TRANSIT','MOON_PAIR_CONJUNCTION']){const p=get(event,{...fixture,limitDays409:1e-5});eq(p.day,null);ok(p.examinedDays<=1e-5+1e-12);}
eq(get('MOON_RISE',{...fixture,moons:[]}).status,'UNRESOLVED');eq(get('HOST_FULL').status,'UNRESOLVED');eq(get('PLANET_TRANSIT',{...fixture,planetId409:'unknown'}).status,'UNRESOLVED');eq(get('MOON_PAIR_CONJUNCTION',{...fixture,secondMoonId409:'1'}).status,'UNRESOLVED');eq(get('SUNRISE',{...fixture,starId:'unknown'}).status,'UNRESOLVED');
const queries=C.calendarQueries409('A','Luna 1','Interior','Anfitrión','Luna 2');eq(new Set(queries.map(q=>q.event)).size,queries.length);ok(queries.some(q=>q.event==='PLANET_TRANSIT'));ok(queries.some(q=>q.event==='MOON_PAIR_CONJUNCTION'));ok(queries.some(q=>q.event==='HOST_FULL'));
const plain=structuredClone(fixture);const before=JSON.stringify(plain);const rows=C.calendarSort409(queries.map(q=>C.calculateCalendarRow409(plain,q)));eq(JSON.stringify(plain),before);for(let i=1;i<rows.length;i++)ok((rows[i-1].prediction.day??Infinity)<=(rows[i].prediction.day??Infinity));
const clock=new K.SkyClock407(0,.1);const original=clock.state;eq(clock.state,original);clock.jump(eclipse.day,0);eq(clock.state.paused,true);eq(clock.state.mode,'PHYSICAL');eq(clock.read(10000),eclipse.day);
eq(C.calendarDuration409(1),'1 d');eq(C.calendarDuration409(1/24),'1 h');eq(C.calendarDuration409(.01/86400),'menos de 1 s');eq(C.calendarDuration409(NaN),'No disponible');
eq(E.skyContactDetails409(.01,.02,0).contactKind,'TOTAL');close(E.skyContactDetails409(.01,.02,0).obscuration01,1);eq(E.skyContactDetails409(.02,.01,0).contactKind,'ANNULAR');close(E.skyContactDetails409(.02,.01,0).obscuration01,(Math.sin(.01)/Math.sin(.02))**2);eq(E.skyContactDetails409(.01,.01,.01).contactKind,'PARTIAL');
for(let r=.005;r<=.2;r+=.015)for(let b=.005;b<=.2;b+=.017){let prior=1;for(let i=0;i<=12;i++){const d=(r+b)*i/12,v=E.skyContactDetails409(r,b,d).obscuration01;ok(v>=0&&v<=1,JSON.stringify({r,b,d,v}));if(d<=Math.abs(r-b)){close(v,b>=r?1:(Math.sin(b)/Math.sin(r))**2*Math.cos(d),.001);}else ok(v<=prior+.001);prior=v;}}
const ui=fs.readFileSync(path.join(root,'src/app/presentation/scientific-body-preview/scientific-body-preview.ts'),'utf8');const html=fs.readFileSync(path.join(root,'src/app/presentation/scientific-body-preview/scientific-body-preview.html'),'utf8');ok(ui.includes("new Worker(new URL('./sky-calendar-409.worker',import.meta.url)"));ok(ui.includes('this.calendarWorker409?.terminate()'));ok(ui.includes('this.updateCalendar409();this.updateSkyPanel401()'));ok(html.includes('Calendario astronómico'));ok(html.includes('calendarRemaining409'));ok(html.includes('jumpCalendar409'));ok(html.includes('Tolerancia numérica objetivo'));
console.log(`GENESIS 40.9: ${n} comprobaciones CPU y de contratos superadas. No incluye Angular/WebGL.`);
