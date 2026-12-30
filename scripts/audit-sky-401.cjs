'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),cache=new Map();
function load(relative){
  const filename=path.resolve(root,relative);if(cache.has(filename))return cache.get(filename);
  const source=fs.readFileSync(filename,'utf8'),result=ts.transpileModule(source,{fileName:filename,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
  assert.equal(result.diagnostics?.length??0,0,filename);
  const module={exports:{}};cache.set(filename,module.exports);
  new Function('module','exports','require',result.outputText)(module,module.exports,id=>{
    assert.ok(id.startsWith('.'),'No external or persistence dependencies in astronomy: '+id);
    return load(path.relative(root,path.resolve(path.dirname(filename),id+'.ts')));
  });return module.exports;
}
const {skyModel401:model,skySolarCycle401:cycle,skyDaylight401:daylight,skyHorizon401:horizon}=load('src/app/simulation/astronomy/sky-model-401.ts');
const {skyPanel401:panel,skyReference401:ref,skyDuration401:duration,skyClockSummary401:clockSummary}=load('src/app/presentation/scientific-body-preview/sky-panel-401.ts');
const {hf12AdvanceClock:advance,HF12_SPEEDS:speeds}=load('src/app/presentation/infrastructure/colsurf-n2-hf12-clock.ts');
const {SystemOrbitalMotionEngine:orbit}=load('src/app/simulation/orbital/system-orbital-motion-engine.ts');
let count=0;const check=(v,label)=>{assert.ok(v,label);count++;};const close=(a,b,tol=1e-8)=>check(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),`${a} != ${b}`);
const spin=(r,retro=false,tilt=0,synchronized=false)=>({rotationPeriodHours:r,isRetrograde:retro,axialTiltDegrees:tilt,isSynchronized:synchronized});
const source=(o,d={x:-1,y:0,z:0},id='a',uniformCycle=true)=>({id,direction:d,luminous:true,resolution:'CALCULATED',stellarOrbitHours:o,uniformCycle,meanCycle:!uniformCycle});
const input=(patch={})=>({spin:spin(24),kind:'planet',orbitalPeriodHours:8760,latitudeDegrees:0,longitudeDegrees:0,altitudeMeters:0,radiusMeters:6371000,instantDays:0,referenceId:'a',sources:[source(8760)],completeSources:true,...patch});
for(const [r,o,retro,expected] of [[23.9344696,365.25636*24,false,24],[243.025*24,224.701*24,true,116.752*24],[58.646*24,87.969*24,false,175.938*24],[27.321661*24,365.25636*24,false,29.530588*24]])close(cycle(spin(r,retro),source(o,undefined,'a',false)).hours,expected,1e-5);
const moon=model(input({kind:'moon',spin:spin(27.321661*24,false,6.68,true),orbitalPeriodHours:27.321661*24,sources:[source(365.25636*24,undefined,'a',false)]}));close(moon.reference.cycle.hours/24,29.530588,1e-6);close(moon.orbitalHours/24,27.321661);
for(const r of [.001,4,10,24,49,318.913,2400,1e8])for(const o of [.001,8,24,48,8760,1e7])for(const retro of [false,true]){
  const c=cycle(spin(r,retro),source(o));
  if(!retro&&r===o){check(c.kind==='STATIONARY'&&c.hours===null,'uniform sync');continue;}
  close(c.hours,1/Math.abs((retro?-1:1)/r-1/o));
  for(const lat of [-90,-80,-67,-45,0,45,67,80,90])for(const dec of [-90,-70,-23,0,23,70,90])for(const height of [0,1000,100000]){
    const h=horizon(6371000,height),d=daylight(lat,dec,h,c);
    if(d.fraction===null){check(d.coverage==='TANGENT','undefined polar tangent');continue;}
    check(d.fraction>=0&&d.fraction<=1,'fraction range');close(d.lightHours+d.darkHours,c.hours);
    close(d.lightHours/c.hours,d.fraction);
    // Independent sampling check for the geometric fraction; avoid a costly
    // inner loop for every period, as the fraction is independent of period.
    if(r===24&&o===8760&&!retro){let lit=0;const n=3600;
      for(let j=0;j<n;j++){const v=Math.sin(lat*Math.PI/180)*Math.sin(dec*Math.PI/180)+Math.cos(lat*Math.PI/180)*Math.cos(dec*Math.PI/180)*Math.cos(2*Math.PI*(j+.5)/n);if(v>Math.sin(h*Math.PI/180))lit++;}
      if(d.coverage!=='TANGENT')close(lit/n,d.fraction,2/n+1e-9);
    }
  }
}
for(const r of [null,NaN,Infinity,-1,0,1e-320])check(cycle(spin(r),source(8760)).hours===null,'invalid period');
check(cycle(spin(24,null,null,true),source(8760)).hours===null,'unknown direction');
check(cycle(spin(24,false,30,true),source(24,undefined,'a',false)).kind==='COMPLEX','sync not stationary when complex');
check(cycle(spin(24,false),source(24+1e-12)).kind==='COMPLEX','near resonance not stationary');
for(const lon of [0,90,-90,180,-180]){const m=model(input({longitudeDegrees:lon}));check(Number.isFinite(m.reference.elevationDegrees),'elevation');check(m.reference.cycleProgress01>=0&&m.reference.cycleProgress01<1,'progress');}
check(model(input({longitudeDegrees:90})).reference.state==='SUNSET','dusk');check(model(input({longitudeDegrees:-90})).reference.state==='SUNRISE','dawn');
check(model(input({latitudeDegrees:90})).reference.cycleProgress01===null,'polar singularity');
check(model(input({spin:spin(24,false,0,true),sources:[source(24)]})).globalDaylight.coverage==='CONTINUOUS_LIGHT','stationary day');
check(model(input({spin:spin(24,false,0,true),longitudeDegrees:180,sources:[source(24)]})).globalDaylight.coverage==='CONTINUOUS_DARK','stationary dark');
const a={...source(8760,{x:1,y:0,z:0}),visualWeight01:.9,directTransmission01:0};const b={...source(null,{x:-1,y:0,z:0},'b'),visualWeight01:.1,directTransmission01:1};
for(const ss of [[a,b],[a,b,source(null,{x:0,y:1,z:0},'c')]]){const m=model(input({sources:ss}));check(m.state==='DAY'&&m.reference.id==='a'&&m.dominantVisualId==='b'&&m.globalDaylight.fraction===null,'multihost reference and no false sum');}
check(model(input({sources:[{...a,luminous:false}]})).state==='UNRESOLVED','no invented source');check(model(input({sources:[a],completeSources:false})).state==='UNRESOLVED','partial dark');
// Consume a direction derived from the actual Keplerian authority, not a
// duplicate orbital solver. Repeated/reversed instants are deterministic.
for(const eccentricity of [0,.03,.3,.8])for(const inclinationDegrees of [0,23,80,179]){
 const motion={id:'ref',semiMajorAxisAu:1,eccentricity,periodDays:365,rotationDegrees:21,inclinationDegrees,epochMeanAnomalyDegrees:47};
 for(const instantDays of [-100,0,1,77,365,10000]){
  const sample=()=>{const p=orbit.positionAtSimulationDay(motion,instantDays);return model(input({instantDays,sources:[source(8760,{x:-p.xAu,y:-p.yAu,z:-p.zAu},'a',false)]}));};
  const first=sample();check(JSON.stringify(first)===JSON.stringify(sample()),'orbital determinism');check(Math.abs(first.reference.elevationDegrees)<=90,'bounded direction');
 }
}
for(const scale of [120,2880,38269.56,288000,3600])for(let i=0;i<speeds.length;i++)for(const fps of [30,60,144]){
 let t=7;for(let j=0;j<fps;j++)t=advance(t,1/fps,i,false,1,scale).astronomicalSeconds;close((t-7)*scale,speeds[i].factor,1e-7);
 for(let j=0;j<fps;j++)t=advance(t,1/fps,i,false,-1,scale).astronomicalSeconds;close(t,7,1e-10);
 check(advance(t,1,i,true,1,scale).astronomicalSeconds===t,'pause');check(advance(t,60,i,false,1,scale).astronomicalSeconds===t,'suspension');
}
const snapshot={planets:[{id:'p',orbitId:'o',orbitalHomeStarIds:['s'],motionContributions:[{motionId:'m',scale:1}]}],stars:[{id:'s',title:'Estrella confirmada',sourceLuminositySolar:1,motionContributions:[]}],orbits:[{id:'o',kind:'planetary',motionId:'m'}],motions:[{id:'m',periodDays:365,eccentricity:.01,inclinationDegrees:0}]};
const options={spin:spin(24),kind:'planet',orbitalHours:8760,reference:ref(snapshot,'p'),sources:[{source:{sourceStarId:'s',sourceLuminositySolar:1,physicallyResolved:true,weight01:1,directTransmissionHF14:.8},direction:{x:-1,y:0,z:0}}],latitude:0,longitude:0,altitudeLabel:'500 m',instantDays:5,mode:'INSPECTION',factor:1,direction:1,paused:false,visualState:'DAY'};
const ui=panel(options);check(ui.stars[0].label==='Estrella confirmada'&&ui.visualState==='Día','confirmed name');close(ui.lightPercent,50);check(ui.progressPercent===null,'no fabricated phase');check(!/\b\d{1,2}:\d{2}\b/.test(JSON.stringify(ui)),'no artificial time');check(duration(31.4)==='31 h 24 min','duration');
const unresolved=panel({...options,reference:ref(null,null),sources:[{...options.sources[0],source:{...options.sources[0].source,sourceStarId:'technical-id',physicallyResolved:false}}]});check(unresolved.stars.length===0&&unresolved.visualState==='No resuelto'&&!JSON.stringify(unresolved).includes('technical-id'),'no fill light');
const binary={...snapshot,stars:[{...snapshot.stars[0],motionContributions:[{motionId:'binary',scale:-.5}]},{id:'b',title:'Otra estrella',sourceLuminositySolar:1,motionContributions:[{motionId:'binary',scale:.5}]}],planets:[{...snapshot.planets[0],motionContributions:[{motionId:'binary',scale:-.5},{motionId:'m',scale:1}]}]};
check(ref(binary,'p').simple,'S type relative orbit');check(!ref({...binary,planets:[{...binary.planets[0],orbitalHomeStarIds:['s','b']}]},'p').simple,'P type no arbitrary reference');check(panel({...options,reference:ref(binary,'p')}).lightPercent===null,'incomplete multisource');
const lunar=panel({...options,kind:'moon',orbitalHours:300,spin:spin(300,null,null,true)});check(lunar.rows.find(r=>r.label==='Ciclo solar').value==='No resuelto','lunar unknown spin sign');check(lunar.rows.find(r=>r.label==='Órbita alrededor del anfitrión').value==='300 h','separate lunar orbit');
// HF2: the adapter distinguishes complex cycles from absent data without
// changing the scientific model. Verify the values and the UI contract.
const row=(p,label)=>p.rows.find(r=>r.label===label)?.value;
const complex={...options,reference:ref({...binary,planets:[{...binary.planets[0],orbitalHomeStarIds:['s','b']}]},'p'),sources:[...options.sources,{source:{...options.sources[0].source,sourceStarId:'b',directTransmissionHF14:0},direction:{x:1,y:0,z:0}}],spin:spin(20+1/3,false,.3,true)};
const cUI=panel(complex);check(row(cUI,'Ciclo solar')==='Sin ciclo simple determinado','complex cycle label');check(row(cUI,'Período de rotación')==='20 h 20 min','sideral duration retained');
check(cUI.lightPercent===null&&cUI.daylightNote.includes('varias estrellas'),'global multi-star note');check(!row(cUI,'Iluminación estimada')&&!row(cUI,'Oscuridad estimada'),'omit unresolved durations');
check(cUI.stars.every(s=>s.solarDay===null),'omit repeated unresolved cycles');check(row(panel({...complex,spin:spin(null)}),'Ciclo solar')==='No resuelto','missing rotation distinct');
check(panel({...options,spin:spin(8760,false,0,true)}).daylightNote.includes('Sin un ciclo solar simple'),'no stationary claim for reconstructed synchronous spin');
check(ui.daylightNote===null&&row(ui,'Iluminación estimada')&&row(ui,'Oscuridad estimada'),'valid durations retained');
check(row(ui,'Modo temporal')==='Ritmo de exploración · ×1 (avance)','advance label');check(row(panel({...options,mode:'PHYSICAL',direction:-1}),'Modo temporal')==='Tiempo físico · ×1 (retroceso)','reverse label');check(row(panel({...options,paused:true}),'Modo temporal')==='Ritmo de exploración · En pausa','pause label');
for(const elevation of [-90,-70,-35.6,0,53.9,70,90]){
  const angle=elevation*Math.PI/180;
  const p=panel({...options,sources:[{...options.sources[0],direction:{x:-Math.sin(angle),y:0,z:Math.cos(angle)}}]});
  close(p.stars[0].elevationPercent,(elevation+90)/1.8);check(p.stars[0].aboveHorizon===(elevation>=0),'marker horizon sign');
}
const template=fs.readFileSync(path.resolve(root,'src/app/presentation/scientific-body-preview/scientific-body-preview.html'),'utf8');
check(template.includes('data-testid="sky-panel-details-401"')&&template.includes('[style.left.%]="star.elevationPercent"'),'foldable technical note and geometric elevation marker');
// HF3: both modes share the same summary and preserve the signed playback contract.
for(const mode of ['INSPECTION','PHYSICAL'])for(const {factor} of speeds)for(const direction of [-1,1])for(const paused of [false,true]){
  const expected=(mode==='PHYSICAL'?'Tiempo físico':'Ritmo de exploración')+' · '+(paused?'En pausa':`×${factor} (${direction===-1?'retroceso':'avance'})`);
  check(clockSummary(mode,factor,direction,paused)===expected,'clock summary');
  check(row(panel({...options,mode,factor,direction,paused}),'Modo temporal')===expected,'panel clock summary parity');
}
check(template.includes('>Ritmo de exploración</button>')&&template.includes('>Tiempo físico</button>'),'explicit modes');
check(template.includes("colonyTimeDirectionHF15()===-1 ? '−' : ''")&&template.includes("colonyAnimationPausedN2()?'Velocidad en pausa':'Velocidad de reproducción'")&&template.includes('[attr.aria-pressed]="colonyTimeDirectionHF15()===-1"'),'direction and pause display');
check(template.includes('data-testid="sky-clock-mode-help-401"')&&template.includes('data-testid="sky-clock-rate-401"'),'mode explanation and selected rate');
console.log(`GENESIS 40.1: ${count} comprobaciones numéricas y de contratos superadas. No incluye validación WebGL/Angular.`);
