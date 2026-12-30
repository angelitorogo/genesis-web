'use strict';
// CPU regression audit. Real camera math, atmospheric adapter, ATM-VIS,
// frame/ray core, and exact frame-update block from the local sky consumer.
// Does not execute Angular, Three.js rendering or make GPU timing claims.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),cache=new Map();
function load(relative){
  const file=path.resolve(root,relative);if(cache.has(file))return cache.get(file);
  const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
  assert.equal(out.diagnostics?.length??0,0,file);const module={exports:{}};cache.set(file,module.exports);
  new Function('module','exports','require',out.outputText)(module,module.exports,id=>{
    if(id==='three')return {}; // only the pure safe-eye height function is used
    assert.ok(id.startsWith('.'),id);return load(path.relative(root,path.resolve(path.dirname(file),id+'.ts')));
  });return module.exports;
}
const infra='src/app/presentation/infrastructure/',sim='src/app/simulation/astronomy/';
const A=load(infra+'colsurf-atmosphere-404.ts'),S=load(sim+'sky-atmosphere-404.ts'),C=load(infra+'surface-aerial-camera-39.ts'),F=load(infra+'colsurf-n2-free-camera.ts');
const gas=load('src/app/domain/planetary/atmosphere-gas.ts').AtmosphereGas;
const P=load('src/app/presentation/system/system-scene-planet-surface-presentation.ts');
const G=load('src/app/presentation/infrastructure/colsurf4-colonial-atmosphere.ts');
const composition=[{gas:gas.NITROGEN,moleFraction01:.79},{gas:gas.OXYGEN,moleFraction01:.21}];
const fixture=P.buildSystemScenePlanetSurfacePresentationV1({retainedSurfacePressurePascal:101325,meanSurfaceTemperatureKelvin:288,
  retainedGasComposition:composition,waterInventoryIndex01:.7,surfaceLiquidWaterCoverageFraction01:.65,surfaceIceCoverageFraction01:.2,
  waterVaporFraction01:null,retainedAtmosphericWaterVaporMoleFraction01:0,climateStabilityIndex01:null,geologicalActivityIndex01:null,volcanismIndex01:null,
  surfaceWaterRegime:'OCEANS',volcanismRegime:'MODERATE'});
const env={moon:false,surfaceStyle:'rocky',iceCoverage01:.2,baseColorHex:'#999999',pressurePascal:101325,temperatureKelvin:288,
  atmospherePresent:true,atmosphereTintHex:'#7aa4d0',function:'RECONSTRUCTION',cloudCoverageFraction01:.8};
const optics=A.colsurfAtmosphere404(env,6371000,fixture,9.80665,1,5772),base=optics.column;
let n=0;const check=(x,m)=>{assert.ok(x,m);n++;},close=(a,b,tol=1e-10)=>check(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),`${a} != ${b}`),equal=(a,b,m)=>{assert.deepEqual(a,b,m);n++;};
check(fixture.solidSurfaceAvailable&&base.status==='MOLECULAR','fixture completo y óptica resuelta');
const white={at450Nm:1,at550Nm:1,at650Nm:1};
const footprint=.00015,freeEye=F.colsurfN2SafeEyeHeight(0,footprint),height=y=>C.aerialAltitudeMetersHF4i(y,0,1,1);
const defaultPose=C.aerialPose39({x:0,y:0,z:0},footprint,1,1,0,.82,()=>0,0);
const free=A.colsurfAtmosphereFrames404HF1(base,height(freeEye),1,footprint,1,freeEye);
const aerial=A.colsurfAtmosphereFrames404HF1(base,height(defaultPose.eye.y),1,footprint,1,freeEye);
check(aerial.physical.molecularFraction<.001,'reproducción del cielo casi negro de 40.4');
check(aerial.inspection.skyFraction>free.inspection.skyFraction*.91,'paridad de cielo local en pose aérea de referencia');
check(aerial.inspection.skyFraction>.70,'cielo no negro');
check(aerial.inspection.heightMeters>free.inspection.heightMeters,'ascenso no congelado');
console.log(`Caso representativo de radio terrestre, no partida real: altura geométrica ${(aerial.physical.heightMeters/1000).toFixed(2)} km; fracción de cielo anterior ${aerial.physical.skyFraction.toFixed(5)}, mirada libre ${free.inspection.skyFraction.toFixed(5)}, aérea corregida ${aerial.inspection.skyFraction.toFixed(5)}.`);
for(const radiusMeters of [1e4,1e6,6371000,2e7,7e7])for(const scaleHeightMeters of [10,100,1000,8000,80000,1e6])for(const ratio of [.00001,.00015,.001,.005]){
  const column={...base,radiusMeters,scaleHeightMeters},r=1.5,f=r*ratio,eye=F.colsurfN2SafeEyeHeight(0,f);
  const h=y=>C.aerialAltitudeMetersHF4i(y,0,r,radiusMeters/6371000);
  const frames=y=>A.colsurfAtmosphereFrames404HF1(column,h(y),.7,f,r,eye);
  const low=frames(eye),nominal=C.aerialDistance39(f,r,1),limit=C.aerialDistance39(f,r,4),top=frames(limit);
  let previousHeight=-1,previousSky=2;
  for(let i=0;i<=100;i++){
    const y=limit*i/100,x=frames(y);
    equal(x.physical,S.skyAtmosphereFrame404(column,h(y),.7),'modelo físico no modificado');
    check(Number.isFinite(x.inspection.heightMeters)&&x.inspection.heightMeters>=previousHeight-1e-12,'monotonía altura');
    check(x.inspection.heightMeters<=x.physical.heightMeters+1e-9,'no ascenso óptico inventado');
    check(x.inspection.skyFraction<=previousSky+1e-12&&x.inspection.skyFraction>=0,'continuidad de columna');
    check(x.inspection.density01>=x.physical.density01-1e-12,'columna de inspección no se extingue prematuramente');
    previousHeight=x.inspection.heightMeters;previousSky=x.inspection.skyFraction;
  }
  const near=frames(eye*(1-1e-8)),above=frames(eye*(1+1e-8));
  close(near.inspection.skyFraction,above.inspection.skyFraction,1e-7);
  check(frames(nominal).inspection.skyFraction>=low.inspection.skyFraction*Math.exp(-.08)-1e-12,'distancia nominal mantiene cielo local');
  check(top.inspection.skyFraction>.5,'rango aéreo local sin caída al vacío');
  equal(frames(eye),low,'retorno determinista');
  const ray=S.skyAtmosphereRay404(top.physical,Math.PI/2,white),visual=S.skyAtmosphereRay404(top.inspection,Math.PI/2,white);
  check(ray.estimatedTransmission01>=visual.estimatedTransmission01-1e-12,'transmisión científica no se confunde con inspección');
}
for(const column of [A.colsurfAtmosphere404({...env,pressurePascal:0},6371000).column,A.colsurfAtmosphere404({...env,pressurePascal:null},6371000).column,base]){
  const physical=S.skyAtmosphereFrame404(column,80000,1),withoutRig=A.colsurfAtmosphereFrames404HF1(column,80000,1,footprint,undefined,freeEye);
  equal(withoutRig.physical,physical,'consumidor físico original');check(withoutRig.physical===withoutRig.inspection,'sin calibración no duplica cálculo');
  const unknown=A.colsurfAtmosphereFrames404HF1(column,null,1,footprint,1,freeEye);check(unknown.physical===unknown.inspection,'altura desconocida no inventada');
  if(column.status!=='MOLECULAR'){const local=A.colsurfAtmosphereFrames404HF1(column,80000,1,footprint,1,freeEye);check(local.physical===local.inspection,'vacío/no resuelto sin cambio');}
}
// Exercise the real frame-update statements, not a reconstruction of them.
const nightPath=path.join(root,infra+'colsurf-n1-local-night.ts'),night=ts.createSourceFile(nightPath,fs.readFileSync(nightPath,'utf8'),ts.ScriptTarget.Latest,true);
let block;
function walk(node){if(ts.isIfStatement(node)&&node.expression.getText(night)==='physicalAtmosphereFrame404HF1.heightMeters!==observerHeight404')block=node.getText(night);ts.forEachChild(node,walk);}
walk(night);check(!!block,'bloque de actualización real');
const harness=ts.transpileModule(`let physicalAtmosphereFrame404HF1=skyAtmosphereFrame404(optical404.column,null,sky.opticalDensity01);let atmosphereFrame404=physicalAtmosphereFrame404HF1;return(observerHeight404)=>{${block};return {physical:physicalAtmosphereFrame404HF1,inspection:atmosphereFrame404};}`,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
const update=new Function('skyAtmosphereFrame404','colsurfAtmosphereFrames404HF1','optical404','sky','footprint','bodyRadiusScene404HF1','freeEyeScene404HF1',harness)(S.skyAtmosphereFrame404,A.colsurfAtmosphereFrames404HF1,optics,{opticalDensity01:1},footprint,1,freeEye);
const u=update(height(defaultPose.eye.y));equal(u,aerial,'consumidor usa las dos columnas');check(update(height(defaultPose.eye.y)).inspection===u.inspection,'misma pose no recalcula');equal(update(height(freeEye)),free,'alternancia de altura');equal(update(height(defaultPose.eye.y)),aerial,'reentrada determinista');
const preview=fs.readFileSync(path.join(root,'src/app/presentation/scientific-body-preview/scientific-body-preview.ts'),'utf8');check(preview.includes('this.colonySurfaceContextT7e?.horizonHF16(),optical404,site.bodyRadiusScene);'),'visor suministra radio de escena');
check(/this\.skyObserverSample402\?\.altitudeMeters\?\?this\.skyObserverSample402\?\.heightMeters\?\?null,this\.skyObserverOffsetWorld402(?:,|\))/.test(preview),'altura original y paralaje conservados, incluso con canales adicionales');
check(G.colsurf4SkyProfile(env).hasAtmosphere,'atmósfera original conservada');
console.log(`GENESIS 40.4-HF1: ${n} comprobaciones CPU superadas; no certificación WebGL.`);
