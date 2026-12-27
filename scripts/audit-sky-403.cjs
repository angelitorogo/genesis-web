'use strict';
/** Executable numerical audit of real HF14, HF16, RINGVIS and orbital consumers.
 * No Angular/WebGL claim. The production lighting gate is exercised by the
 * historical HF14 auditor and the new Vitest integration test. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),cache=new Map();
function load(relative){
  const file=path.resolve(root,relative);if(cache.has(file))return cache.get(file);
  const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
  assert.equal(out.diagnostics?.length??0,0,file);
  const module={exports:{}};cache.set(file,module.exports);
  new Function('module','exports','require',out.outputText)(module,module.exports,id=>{
    assert.ok(id.startsWith('.'),'Dependencia inesperada: '+id);return load(path.relative(root,path.resolve(path.dirname(file),id+'.ts')));
  });return module.exports;
}
const S=load('src/app/simulation/astronomy/sky-stellar-403.ts');
const G=load('src/app/simulation/astronomy/sky-geometry-402.ts');
const H=load('src/app/presentation/infrastructure/colsurf-n2-hf14-eclipses.ts');
const T=load('src/app/presentation/infrastructure/colsurf-n2-hf16-topographic-horizon.ts');
const R=load('src/app/presentation/infrastructure/colsurf-ringvis1-hf4-optics.ts');
const P=load('src/app/presentation/infrastructure/colsurf-hf14-planet-sky.ts');
const O=load('src/app/simulation/orbital/system-orbital-motion-engine.ts').SystemOrbitalMotionEngine;
const v=(x,y,z)=>({x,y,z}),zero=v(0,0,0),dir=a=>v(Math.sin(a),0,Math.cos(a));
let n=0;const check=(x,m)=>{assert.ok(x,m);n++;};const close=(a,b,tol=1e-10)=>check(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),`${a} != ${b}`);
const motion=(id,a,periodDays,eccentricity,epochMeanAnomalyDegrees,inclinationDegrees=0)=>({id,semiMajorAxisAu:a,periodDays,eccentricity,epochMeanAnomalyDegrees,rotationDegrees:21,inclinationDegrees});
const part=(motionId,scale=1)=>({motionId,scale,linearScenePerAu:9999,presentationTimeScale:73});
const star=(id,lum,m=[])=>({id,title:'Estrella '+id,sourceLuminositySolar:lum,sourceRadiusSolar:1,motionContributions:m});
const ref=[{...dir(0),sourceStarId:'A',weight01:.7,physicallyResolved:true,angularRadiusRadians:.01},{...dir(.4),sourceStarId:'B',weight01:.2,physicallyResolved:true,angularRadiusRadians:.008},{...dir(-.3),sourceStarId:'C',weight01:.1,physicallyResolved:true,angularRadiusRadians:.006}];
const point=(p)=>v(p.xAu,p.yAu,p.zAu);
const bodyPos=(b,motions,day)=>b.motionContributions.reduce((sum,c)=>G.skyAdd402(sum,G.skyScale402(point(O.positionAtSimulationDay(motions.find(m=>m.id===c.motionId),day)),c.scale)),zero);
for(const count of [1,2,3])for(const e of [0,.15,.55])for(const inc of [0,30,89.9]){
  const host={id:'host',title:'Host',physicalRadiusEarthCOLVIS1:1,surfaceStyle:'rocky',colorHex:'#777777',orbitalHomeStarIds:['A'],motionContributions:[part('binary',-.4),part('host')]};
  const scene={stars:[star('A',1,[part('binary',-.4)]),star('B',.2,[part('binary',.6)]),star('C',0,[part('outer')])].slice(0,count),planets:[host],motions:[motion('binary',4,300,e,35,inc),motion('host',.9,45,e,12),motion('outer',22,5000,e,270,inc)]};
  let frame=null;
  const sample=(day,offset=zero)=>{let stars=[];P.projectColsurfPlanetsHF14(scene,'host',day,ref.slice(0,count),offset,s=>{stars=s;},{referenceDay:3,previous:frame,onFrame:f=>{frame=f;}});return stars;};
  const start=sample(3);
  check(start.length===count,'Catálogo completo');
  for(const day of [-100,0,3,13,150,500,3]){
    const stars=sample(day);const hostPos=bodyPos(host,scene.motions,day);
    for(let i=0;i<count;i++){
      const p=stars[i],b=scene.stars[i],physical=G.skySub402(bodyPos(b,scene.motions,day),hostPos);
      close(p.distanceAu,Math.hypot(physical.x,physical.y,physical.z));close(p.fluxEarth,b.sourceLuminositySolar/p.distanceAu**2);
      close(Math.hypot(p.direction.x,p.direction.y,p.direction.z),1);
      if(count>1)for(let j=0;j<i;j++){
        const other=G.skyUnit402(G.skySub402(bodyPos(scene.stars[j],scene.motions,day),hostPos));
        close(G.skyDot402(p.direction,stars[j].direction),G.skyDot402(G.skyUnit402(physical),other));
      }
    }
    const dynamic=S.skyDynamicSources403(ref.slice(0,count),stars,count);
    check(dynamic.length===count,'No nuevas luces');
    for(let i=0;i<count;i++){
      close(dynamic[i].weight01,ref[i].weight01);close(dynamic[i].angularRadiusRadians,ref[i].angularRadiusRadians);
      check(dynamic[i].sourceStarId===ref[i].sourceStarId,'Identidad estable');
      if(count>1)close(G.skyDot402(dynamic[i],stars[i].direction),1);
      else close(G.skyDot402(dynamic[i],ref[i]),1);
    }
    const shifted=sample(day,v(0,P.EARTH_RADIUS_AU_HF14,0));
    check(shifted.some((s,i)=>s.distanceAu!==stars[i].distanceAu),'Paralaje del observador');
  }
  check(JSON.stringify(sample(3))===JSON.stringify(start),'Muestra reversible exacta');
  if(count>1)check(G.skyDot402(sample(13)[0].direction,start[0].direction)<.999,'La primaria también evoluciona con el marco fijo');
}
const budget=S.skyDirectBudget403([{weight:.7,horizon:1,conditional:0},{weight:.2,horizon:1,conditional:1},{weight:.1,horizon:1,conditional:.5}]);close(budget.fraction,.25);close(budget.remaining,.25);
check(S.skyDirectBudget403([]).fraction===null,'Sin fuente no inventar porcentaje');check(S.skyFlux403(null,1)===null,'Luminosidad desconocida');close(S.skyFlux403(0,1),0);
const geom=(direction,distanceAu,angularRadius)=>({direction,distanceAu,angularRadius,hostDirection:direction,hostDistanceAu:distanceAu,hostAngularRadius:angularRadius,fluxEarth:1,luminositySolar:1});
const source=(id,d,r,distance,weight)=>({...d,sourceStarId:id,weight01:weight,physicallyResolved:true,geometry403:geom(d,distance,r),dynamicDirection403:true,angularRadiusRadians:r});
const flat={elevations:new Float64Array(360),minimum:0,maximum:0,elevationAt:()=>0};
const profile=(s,oc,t)=>T.hf16DiscVisibility(s,oc,flat,t);
const up=v(0,1,0),high=v(0,1,0);
for(const radius of [1e-5,.001,.02,.08])for(const ratio of [.1,.4,.7,.95,1.1]){
  const a=source('A',high,radius,2,.7),b=source('B',dir(.5),radius,1,.2),c=source('C',dir(-.5),radius,3,.1);
  const transit={id:'planet:p',direction:high,physicalAngle:radius*ratio,visualAngle:0,distance:10,physicalOnly403:true};
  const st=H.hf14Snapshot([a,b,c],[transit],up,[.1,.1,.1],v(999,999,999),profile,true);
  close(st[0].physicalRadius,radius);close(st[0].distance,2/P.EARTH_RADIUS_AU_HF14);
  close(st[0].physical.transmission,ratio>=1?0:1-(Math.sin(radius*ratio)/Math.sin(radius))**2);
  close(st[0].optical.transmission,1);close(R.hf4LocalIllumination(st[0],undefined).transmission01,st[0].physical.transmission);
  close(st[1].physical.transmission,1);close(st[2].physical.transmission,1);
  const rear=H.hf14Snapshot([a],[{...transit,distance:1e9}],up,[.1],undefined,profile,true);close(rear[0].physical.transmission,1);
  const twice=H.hf14Snapshot([a],[transit,{...transit,id:'planet:duplicate'}],up,[.1],undefined,profile,true);close(twice[0].physical.transmission,st[0].physical.transmission);
}
// Magnified overlapping stars: compositing may overlap but physical irradiance does not.
const a=source('A',dir(0),.001,2,.7),b=source('B',dir(.02),.001,1,.2);
const overlap=H.hf14Snapshot([a,b],[],v(0,0,1),[.05,.05],undefined,undefined,true);
check(overlap[0].optical.transmission<1,'Solape óptico real');close(overlap[0].physical.transmission,1);close(R.hf4LocalIllumination(overlap[0],undefined).transmission01,1);
const dark=source('dark',dir(0),.002,1,0),total=H.hf14Snapshot([a,dark],[],v(0,0,1),[.05,.05],undefined,undefined,true);
close(total[0].physical.transmission,0);check(total[1]===null,'Ocultador oscuro no genera luz');
// Terrain already hides the bottom half: an occultor confined to it is not counted twice.
const starDisc={id:'star',direction:dir(0),angularRadius:.02,distance:100};
const below={id:'below',direction:v(0,-Math.sin(.011),Math.cos(.011)),angularRadius:.006,distance:10};
const e=H.hf14Eclipse(starDisc,[below]);const horizon=profile(starDisc,[below],e.transmission);
close(horizon.available,.5,2e-3);close(horizon.conditional,1,2e-3);
const band={inner:1,outer:5,profile:new Uint8Array([0,0,0,180,0,0,0,180])};
const ring=R.hf4RingDisc({centre:v(3,0,10),normal:v(0,0,1),bands:[band]},starDisc,100,ray=>R.hf4PhysicalRaySurvives(ray,starDisc,[below]));
check(ring.transmission>=0&&ring.transmission<=1&&ring.sampleCount>0,'Anillo condicionado a rayos no ocultados');
const hidden=R.hf4RingDisc({centre:v(3,0,10),normal:v(0,0,1),bands:[band]},starDisc,100,()=>false);close(hidden.transmission,1);close(hidden.sampleCount,0);
// Host direction must be derived separately, never from attenuated local light.
const different={...a,geometry403:{...a.geometry403,hostDirection:dir(.3),hostDistanceAu:2.1,hostAngularRadius:.002},directTransmissionHF14:0};
const hostSource=S.skyHostSources403([different])[0];close(G.skyDot402(hostSource,dir(.3)),1);close(hostSource.weight01,a.weight01);
check(S.skyDynamicSources403(ref,[],3)===ref,'Campo incompleto no inventa posiciones');
console.log(`GENESIS 40.3: ${n} comprobaciones numéricas superadas (motor orbital, HF14, HF16, RINGVIS y contrato luminoso).`);
