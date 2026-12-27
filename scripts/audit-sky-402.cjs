'use strict';
// Executable numeric and real consumer integration audit, no Angular or GPU.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),cache=new Map();
function load(relative){
  const file=path.resolve(root,relative);if(cache.has(file))return cache.get(file);
  const source=fs.readFileSync(file,'utf8'),result=ts.transpileModule(source,{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
  assert.equal(result.diagnostics?.length??0,0,file);
  const module={exports:{}};cache.set(file,module.exports);
  new Function('module','exports','require',result.outputText)(module,module.exports,id=>{
    assert.ok(id.startsWith('.'),'No external dependency in geometric audit: '+id);
    return load(path.relative(root,path.resolve(path.dirname(file),id+'.ts')));
  });return module.exports;
}
const G=load('src/app/simulation/astronomy/sky-geometry-402.ts');
const {skyModel401}=load('src/app/simulation/astronomy/sky-model-401.ts');
const {skyBodyDetails402}=load('src/app/presentation/scientific-body-preview/sky-panel-402.ts');
const {projectColsurfPlanetsHF14:project,EARTH_RADIUS_AU_HF14:earthAu}=load('src/app/presentation/infrastructure/colsurf-hf14-planet-sky.ts');
const {SystemOrbitalMotionEngine:orbit}=load('src/app/simulation/orbital/system-orbital-motion-engine.ts');
const {hf11r1HostGeometry:legacyHost}=load('src/app/presentation/infrastructure/colsurf-n2-hf11r1-host-projection.ts');
const {hf11r6SiblingSeparation:projectSibling}=load('src/app/presentation/infrastructure/colsurf-n2-hf11r6-sibling-orbit-coherence.ts');
const v=(x,y,z)=>({x,y,z}),zero=v(0,0,0),deg=a=>a*180/Math.PI,len=a=>Math.hypot(a.x,a.y,a.z),sub=G.skySub402;
let n=0;const check=(x,m)=>{assert.ok(x,m);n++;};const close=(a,b,tol=1e-10)=>check(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),`${a} != ${b}`);
const frame=G.skyFrame402(0,0);
for(const [direction,az] of [[v(0,1,0),0],[v(0,0,1),90],[v(0,-1,0),180],[v(0,0,-1),270]]){const a=G.skyAngles402(direction,frame);close(deg(a.azimuthRadians),az);close(a.elevationRadians,0);}
for(const lat of [-90,-89.999,-80,-45,0,45,80,89.999,90])for(const lon of [-540,-180,-179.999,-90,0,90,179.999,180,540]){
  const f=G.skyFrame402(lat,lon);close(len(f.up),1);close(G.skyFrameFromDirection402(f.up).latitudeDegrees,lat,1e-8);
  if(Math.abs(lat)===90){check(f.east===null&&f.north===null,'Polos');continue;}
  close(G.skyDot402(f.up,f.north),0);close(G.skyDot402(f.up,f.east),0);close(G.skyDot402(f.east,f.north),0);
  for(const a of [v(1,0,0),v(0,1,0),v(0,0,1),v(.3,.4,.5)])close(len(sub(a,G.skyFromLocal402(G.skyToLocal402(a,f),f))),0);
  for(const d of [f.up,G.skyScale402(f.up,-1)])check(G.skyAngles402(d,f).azimuthRadians===null,'Cénit/nadir');
  for(const radius of [10,1000,6371000,7e7])for(const h of [0,.001,100,10000]){
    const obs=G.skyObserver402(f,radius,0,h);close(len(obs.positionBodyRadii),1+h/radius);close(obs.altitudeMeters,h);
    close(Math.cos(G.skyHorizonDepression402(radius,h)),radius/(radius+h));
    const unknown=G.skyObserver402(f,radius,null,h);check(unknown.altitudeMeters===null,'No datum inventado');
  }
}
const earthMoon=G.skyRelative402(v(384400,0,0),v(0,6371,0),1737.4,zero);
close(deg(earthMoon.parallaxRadians),Math.atan2(6371,384400)*180/Math.PI);close(earthMoon.distance,Math.hypot(384400,6371));
close(deg(2*G.skyRelative402(v(G.SKY_AU_KM_402,0,0),zero,695700).angularRadiusRadians),.53291,1e-4);
check(G.skyRelative402(zero,zero,1)===null,'Observador dentro del cuerpo');
check(G.skyRelative402(v(1,0,0),zero,null).angularRadiusRadians===null,'Radio desconocido');
// Real Keplerian consumer, old host projection and new relative geometry agree
// at the same observer. Different height and longitude change the parallax.
for(const e of [0,.05,.3,.75])for(const inclinationDegrees of [0,19,80,179]){
 const motion={id:'m',semiMajorAxisAu:8,eccentricity:e,periodDays:7,rotationDegrees:21,inclinationDegrees,epochMeanAnomalyDegrees:47};
 for(const day of [-100,0,1,2.5,7,10000]){
  const p=orbit.positionAtSimulationDay(motion,day),centre=v(p.xAu,p.yAu,p.zAu);
  for(const lat of [-80,0,80])for(const lon of [-180,-30,45,180]){
   const f=G.skyFrame402(lat,lon),h=legacyHost(centre,f.up,.2,1);if(!h)continue;
   const g=G.skyRelative402(zero,h.observer,1,centre);close(g.distance,h.distancePlanetRadii);close(g.angularRadiusRadians,h.angularRadiusRadians);close(len(sub(g.direction,h.direction)),0);
   const t=G.skyObserver402(f,1e6,null,1000),next=legacyHost(centre,t.positionBodyRadii,.2*len(t.positionBodyRadii),1);
   check(next!==null&&Number.isFinite(next.distancePlanetRadii),'Altura en consumidor anfitrión');
   const again=legacyHost(centre,f.up,.2,1);check(JSON.stringify(again)===JSON.stringify(h),'Muestra reversible');
  }
 }
}
for(const h of [-.3,0,.3])for(const r of [.001,.01,.1]){
 check(G.skyContact402(h-r-.01,r,h)==='BELOW','Antes del contacto');check(G.skyContact402(h-r,r,h)==='TANGENT','Tangencia');
 check(G.skyContact402(h,r,h)==='PARTIAL','Parcial');check(G.skyContact402(h+r+.01,r,h)==='ABOVE','Completo');
}
for(const angle of [1e-11,1e-5,.01,.1,.4,Math.PI/4,Math.PI/2])for(const a of [0,.4,1,2,Math.PI])for(const gain of [0,.1,.7,1]){
 const s=v(Math.sin(a)*Math.cos(angle),Math.sin(angle),Math.cos(a)*Math.cos(angle)),shadow=G.skyShadow402(s,v(0,1,0),gain);
 check(shadow.projectedContribution01>=0&&shadow.projectedContribution01<=gain,'Ganancia sombra acotada');
 if(shadow.direction){close(G.skyDot402(shadow.direction,v(0,1,0)),0);check(G.skyDot402(shadow.direction,s)<0,'Sombra opuesta');}
 if(gain===0)check(shadow.direction===null,'Eclipse no produce sombra');
}
// Actual HF14 planetary projection, with real orbital contribution sampling.
const motion=(id,a,periodDays,anomaly)=>({id,semiMajorAxisAu:a,periodDays,eccentricity:0,epochMeanAnomalyDegrees:anomaly,rotationDegrees:0,inclinationDegrees:0});
const part=(motionId,scale=1)=>({motionId,scale,linearScenePerAu:9999,presentationTimeScale:73});
const planet=(id,m,radius=1)=>({id,title:'Planeta '+id,physicalRadiusEarthCOLVIS1:radius,surfaceStyle:'rocky',colorHex:'#aabbcc',motionContributions:[part(m)],orbitalHomeStarIds:['A']});
const star=(id,lum,m=[])=>({id,title:'Estrella '+id,sourceLuminositySolar:lum,sourceRadiusSolar:1,motionContributions:m});
const scene={stars:[star('A',1),star('B',.2,[part('b')]),star('C',0,[part('c')])],planets:[planet('host','host'),planet('other','other',5)],motions:[motion('host',1,365,0),motion('other',2,800,60),motion('b',12,5000,90),motion('c',25,15000,230)]};
const refs=[{x:0,y:0,z:-1,sourceStarId:'A',weight01:1,physicallyResolved:true}];
for(const count of [1,2,3])for(const day of [0,10,200,-10]){
 const s={...scene,stars:scene.stars.slice(0,count)};let samples=[];
 const a=project(s,'host',day,refs,zero,stars=>samples=stars);check(a.length===1&&samples.length===count,'Mismo catálogo');
 const b=project(s,'host',day,refs,v(earthAu,0,0));check(b[0].distanceAu!==a[0].distanceAu,'Paralaje en consumidor HF14');
 close(len(a[0].direction),1);check(b[0].parallaxRadians402>0,'Paralaje derivado');
 const visualOnly={...s,planets:s.planets.map(p=>({...p,radiusScene:123,position:zero,motionContributions:p.motionContributions.map(q=>({...q,linearScenePerAu:.001,presentationTimeScale:500}))}))};
 check(JSON.stringify(project(visualOnly,'host',day,refs,zero))===JSON.stringify(a),'Escala de presentación no interviene');
 check(JSON.stringify(project(s,'host',day,refs,zero))===JSON.stringify(a),'Repetición orbital');
}
// Actual adapter and the existing HF16 silhouette, no mocked math.
const horizon={elevations:new Float64Array(360).fill(0),minimum:0,maximum:0,elevationAt:()=>0};
const body={id:'test',name:'Luna de prueba',kind:'Luna',physicalDirection:v(0,0,1),visualDirection:v(-.5,0,Math.sqrt(.75)),distanceKm:384400,physicalRadiusRadians:.01,visualRadiusRadians:.05,horizonDirection:v(0,0,1),horizonProfile:horizon,directGain01:.8};
const detail=skyBodyDetails402(body,frame,6371000,0),get=(label)=>detail.rows.find(r=>r.label===label)?.value;
check(get('Elevación geométrica')==='0°'&&get('Elevación representada')==='30°','Separación óptica');
check(get('Disco físico sobre el relieve (estimado)')==='50 %','Horizonte HF16');
check(get('Dirección de la sombra geométrica')==='270°','Sombra desde dirección presentada');
check(!skyBodyDetails402({...body,directGain01:0},frame,6371000,0).rows.some(r=>r.label.includes('sombra')),'Sin sombra por luz extinguida');
const sky=skyModel401({spin:{rotationPeriodHours:24,axialTiltDegrees:0,isRetrograde:false,isSynchronized:false},kind:'planet',orbitalPeriodHours:8760,latitudeDegrees:0,longitudeDegrees:0,altitudeMeters:0,radiusMeters:6371000,instantDays:0,referenceId:'A',sources:[{id:'A',direction:v(0,0,1),luminous:true,resolution:'CALCULATED',stellarOrbitHours:8760,uniformCycle:true}],completeSources:true});
close(sky.reference.elevationDegrees,G.skyAngles402(v(0,0,1),frame).elevationRadians*180/Math.PI);
for(const p of [.001,.01,.1])for(const r of [.002,.02])close(projectSibling(p+r,p,p*4,r,r*2.5),p*4+r*2.5);
// Execute the production observer adapter extracted from its actual class.
// A minimal vector/transform double is sufficient for this non-WebGL test.
const previewPath=path.join(root,'src/app/presentation/scientific-body-preview/scientific-body-preview.ts');
const source=fs.readFileSync(previewPath,'utf8'),sf=ts.createSourceFile(previewPath,source,ts.ScriptTarget.Latest,true);
const cls=sf.statements.find(s=>ts.isClassDeclaration(s)&&s.name?.text==='ScientificBodyPreview');
const method=name=>cls.members.find(m=>ts.isMethodDeclaration(m)&&m.name.getText(sf)===name).getText(sf);
const js=ts.transpileModule('export class Harness{'+method('updateSkyObserver402')+'}',{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
class Vec{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}clone(){return new Vec(this.x,this.y,this.z);}applyQuaternion(q){const x=this.x;this.x=Math.cos(q.a)*x-Math.sin(q.a)*this.y;this.y=Math.sin(q.a)*x+Math.cos(q.a)*this.y;return this;}}
const THREE={Vector3:Vec,Quaternion:class{a=0;}};
const exports2={};new Function('exports','THREE','skyFrameFromDirection402','skyObserver402','SKY_EARTH_RADIUS_KM_402','aerialAltitudeMetersHF4i',js)(exports2,THREE,G.skyFrameFromDirection402,G.skyObserver402,G.SKY_EARTH_RADIUS_KM_402,(eye,ground,r,earth)=>Math.max(0,eye-ground)/r*earth*6371000);
let rotation=0,queries=0;const site={localToWorld:p=>new Vec(-1-p.y,p.z,p.x).applyQuaternion({a:rotation})};
const mesh={worldToLocal:p=>p.applyQuaternion({a:-rotation}),getWorldQuaternion:()=>({a:rotation})};
const context={sampleGroundAt:()=>{queries++;return 0;},environmentWaterContact396:()=>({referenceY:0})};
const h=new exports2.Harness();Object.assign(h,{colonyInspectionIndexCOLVIS2:()=>0,activeSurfaceSite39:()=>({site,bodyRadiusScene:1}),activeSurfaceMesh39:()=>mesh,colonyInspectedMoonHF11R1:{radiusEarth:1},colonySurfaceContextT7e:context,colonyCameraModeN2:()=> 'FREE',colonyFreeEyeLocalN2:new Vec(0,.001,0)});
h.updateSkyObserver402();const initial=h.skyObserverSample402;close(initial.heightMeters,6371);close(len(h.skyObserverOffsetWorld402),1.001);
h.updateSkyObserver402();check(queries===1,'Reutiliza muestra de observador inmóvil');
rotation=.4;h.updateSkyObserver402();check(queries===1&&h.skyObserverSample402===initial,'Giro del cuerpo reutiliza coordenadas locales');close(len(h.skyObserverOffsetWorld402),1.001);
h.colonyFreeYawN2=2;h.updateSkyObserver402();check(queries===1,'Mirar en otra dirección no altera observador');
h.colonyFreeEyeLocalN2.x=.01;h.updateSkyObserver402();check(queries===2&&h.skyObserverSample402.frame.longitudeDegrees!==initial.frame.longitudeDegrees,'Movimiento cambia observador');
h.colonyFreeEyeLocalN2.y=.002;h.updateSkyObserver402();close(h.skyObserverSample402.heightMeters,12742);
h.colonyCameraModeN2=()=> 'ORBIT';h.aerialPoseCacheHF1={site,pose:{eye:new Vec(.02,.003,0)}};h.updateSkyObserver402();close(h.skyObserverSample402.heightMeters,19113);
h.colonySurfaceContextT7e={sampleGroundAt:()=>null};h.updateSkyObserver402();check(h.skyObserverSample402.heightMeters===null,'No inventa altura fuera del terreno');
console.log(`GENESIS 40.2: ${n} comprobaciones numéricas y de consumidores reales/dobles superadas. No incluye Angular/WebGL.`);
