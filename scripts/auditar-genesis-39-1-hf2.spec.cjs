/** Numerical and production-method audit, not a WebGL certification. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
const base='src/app/presentation/';
const cache=new Map();
function load(relative){
  if(cache.has(relative))return cache.get(relative);
  const source=fs.readFileSync(base+relative,'utf8');
  const result=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});
  assert.equal(result.diagnostics.length,0);
  const exports={};cache.set(relative,exports);
  new Function('exports','require',result.outputText)(exports,name=>{
    const path=require('node:path').posix.normalize(require('node:path').posix.join(require('node:path').posix.dirname(relative),name+'.ts'));
    return load(path);
  });return exports;
}
const c=load('surface-scene/surface-coordinates-39.ts');
const h=load('surface-scene/surface-shared-context-39.ts');
const field=load('infrastructure/colsurf6-heightfield.ts').colsurf6SampleTerrain;
const clock=load('infrastructure/colsurf-n2-hf12-clock.ts');
const src=fs.readFileSync(base+'scientific-body-preview/scientific-body-preview.ts','utf8');
const ast=ts.createSourceFile('preview.ts',src,ts.ScriptTarget.ES2022,true);
assert.equal(ast.parseDiagnostics.length,0);
const klass=ast.statements.find(n=>ts.isClassDeclaration(n)&&n.name?.text==='ScientificBodyPreview');
let checks=0;
const equal=(a,b)=>{assert.deepEqual(a,b);checks++;};
const ok=(a,label)=>{assert.ok(a,label);checks++;};
// Execute the actual entry-point and temporal methods with minimal rendering doubles.
const names=['openSurface39','activeSurfaceKey39','saveSurfaceTemporal39','restoreSurfaceTemporal39'];
const methods=names.map(name=>{
  const member=klass.members.find(m=>m.name?.getText(ast)===name);
  assert.ok(member,name);return member.getText(ast);
}).join('\n');
const code=ts.transpileModule('class Harness {\n'+methods+'\n}',{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const Harness=new Function('surfaceCoordinateEqual39','surfaceColonyLocalDistance39','SURFACE_COLONY_NEAR_FOOTPRINTS_39','NATURAL_SURFACE_INDEX_39','SurfaceOpenPERF1',code+'\nreturn Harness;')(h.surfaceCoordinateEqual39,h.surfaceColonyLocalDistance39,h.SURFACE_COLONY_NEAR_FOOTPRINTS_39,-2,load('infrastructure/surface-perf1-timing-39.ts').SurfaceOpenPERF1);
const sig=initial=>{let v=initial;const f=()=>v;f.set=n=>{v=n;};return f;};
const reg=(lat,lon)=>c.surfaceRegion39('G1/S2/O3/B4',458,lat,lon);
for(const lat of [-90,-47,0,45,90])for(const lon of [-180,-179.9999,0,179.9999,180]){
  const region=reg(lat,lon);
  equal(h.surfaceCoordinateEqual39(region,reg(lat,lon+360)),true);
  equal(h.surfaceAngularDistance39(region,reg(lat,lon+360)),0);
  const [x,y,z]=c.surfaceDirection39(region);
  const legacy=(id)=>{
    const latitudeKey=Math.round(Math.asin(Math.max(-1,Math.min(1,y)))*100000);
    const longitudeKey=Math.round(Math.atan2(z,x)*100000);
    const idSeed=Array.from(id).reduce((hash,char)=>Math.imul(hash^char.charCodeAt(0),16777619)>>>0,2166136261);
    return (idSeed^Math.imul(latitudeKey,0x85ebca6b)^Math.imul(longitudeKey,0xc2b2ae35))>>>0;
  };
  for(const id of ['colony-1','colony-2','lunar/colonial-1']){
    const seed=h.surfaceLegacyColonySeed39(id,x,y,z);
    equal(seed,legacy(id));
    for(const surfaceClass of ['LAND','ICE','DESERT','LIQUID'])for(const lunar of [true,false])for(let u=-80;u<=80;u+=10){
      const config={seed:legacy(id),radius:120,surfaceClass,lunar};
      equal(field(u,u*.33,config),field(u,u*.33,{...config,seed}));
    }
  }
  equal(h.surfaceBackgroundSeed39(region.worldKey,region.worldVariant),h.surfaceBackgroundSeed39(reg(0,0).worldKey,458));
}
ok(h.surfaceAngularDistance39(reg(0,179.9999),reg(0,-179.9999))<.000004,'Seam distance');
equal(h.surfaceColonyLocalDistance39(reg(0,0),reg(0,0),0,1),Infinity);
for(const [target,near] of [[reg(12,30),false],[reg(12,30.0002),true]]){
  const inst=new Harness(),mesh={};let inspected=null;
  Object.assign(inst,{surfaceRegionSelected39:sig(target),surfaceHost39:{surfaceMesh:mesh},surfaceAvailable39:()=>true,
    cancelSurfacePrewarmPERF1:()=>{},surfaceColonies39:()=>[{index:7,region:reg(12,30)}],activeSurfaceSite39:()=>({footprintScene:.0001,bodyRadiusScene:1}),
    activeSurfaceRegion39:sig(null),surfaceExplorationActive39:sig(false),surfaceNearbyColony39:false,
    inspectColonyCOLVIS2:i=>{inspected=i;}});
  inst.openSurface39();equal(inspected,7);equal(inst.surfaceNearbyColony39,near);equal(inst.activeSurfaceRegion39(),target);equal(inst.surfaceExplorationActive39(),true);
}
// Exercise the real snapshot methods, with no second timer or simulated WebGL.
class V {constructor(a){this.a=a;}clone(){return new V(this.a);}copy(v){this.a=v.a;return this;}}
for(let speedIndex=0;speedIndex<clock.HF12_SPEEDS.length;speedIndex++)for(const direction of [-1,1])for(const paused of [true,false])for(const mode of ['INSPECTION','PHYSICAL']){
  const mesh={},inst=new Harness(),spin={};let orbitalCalls=0,spinCalls=0;
  const elapsed=clock.hf12AdvanceClock(15,.25,speedIndex,paused,direction).astronomicalSeconds;
  Object.assign(inst,{root:{quaternion:new V(5),updateMatrixWorld(){}},activeSurfaceMesh39:()=>mesh,
    colonyInspectionIndexCOLVIS2:sig(7),surfaceNearbyColony39:false,
    colonySkyCadenceN1:{epochSimulationDay:4},colonySkyElapsedRealSecondsN1:elapsed,
    skyTimeMode401:sig(mode),colonySpeedIndexHF12:sig(speedIndex),colonyTimeDirectionHF15:sig(direction),colonyAnimationPausedN2:sig(paused),
    localSpinSimulationDay:8,localSimulationDay:9,colonyOrbitEpochSimulationDayN1:6,
    lunarEntryPhasesHF11R3:new Map([[1,{clock:4,day:7}]]),lunarPhaseOffsetsHF11R3:new Map([[1,2]]),colonyBodySpinOffsetsHF11R1:new Map([[spin,3]]),colonySpinAnchors405:new Map([[spin,{mode,offset:.4}]]),
    colonyCameraModeN2:sig('FREE'),colonyFreeEyeLocalN2:new V(14),colonyFreeYawN2:1.2,colonyFreePitchN2:.4,colonyFreeZoomN2:2,
    colonyOrbitAzimuthT7n:.7,colonyOrbitElevationT7n:.8,colonyInspectionZoomCOLVIS2:1.3,
    updateLocalOrbitalDynamics:()=>orbitalCalls++,updateLocalSpinDynamics:()=>spinCalls++});
  inst.saveSurfaceTemporal39();inst.skyTimeMode401.set(mode==='PHYSICAL'?'INSPECTION':'PHYSICAL');inst.colonySpeedIndexHF12.set(0);inst.colonyTimeDirectionHF15.set(1);inst.colonyAnimationPausedN2.set(false);
  inst.colonyFreeEyeLocalN2.a=88;inst.root.quaternion.a=19;inst.localSimulationDay=100;inst.lunarEntryPhasesHF11R3.clear();inst.colonyBodySpinOffsetsHF11R1.clear();inst.colonySpinAnchors405.clear();
  inst.restoreSurfaceTemporal39(7);
  equal(inst.skyTimeMode401(),mode);equal(inst.colonySpeedIndexHF12(),speedIndex);equal(inst.colonyTimeDirectionHF15(),direction);equal(inst.colonyAnimationPausedN2(),paused);
  equal(inst.colonySkyElapsedRealSecondsN1,elapsed);equal(inst.localSimulationDay,9);equal(inst.localSpinSimulationDay,8);
  equal(inst.colonyFreeEyeLocalN2.a,14);equal(inst.root.quaternion.a,5);equal(inst.lunarEntryPhasesHF11R3.get(1),{clock:4,day:7});equal(inst.colonyBodySpinOffsetsHF11R1.get(spin),3);equal(inst.colonySpinAnchors405.get(spin),{mode,offset:.4});
  equal(inst.colonyClockBoundaryHF12,true);equal(orbitalCalls,1);equal(spinCalls,1);
}
const html=fs.readFileSync(base+'scientific-body-preview/scientific-body-preview.html','utf8');
ok(!html.includes('<app-surface-scene'),'No second active renderer');
ok(html.includes('surface-colony-coordinate-39'),'Explicit real colony coordinate selector');
ok(src.includes('this.attachColonySurfaceContextT7e(index);'),'Common terrain attachment');
console.log(`GENESIS 39.1-HF2: ${checks} comprobaciones numéricas, de métodos reales con dobles e integración estática correctas.`);
console.log('Pendiente: WebGL/Angular real, continuidad global entre parcelas heredadas y paridad visual en Xephus B-6.');
