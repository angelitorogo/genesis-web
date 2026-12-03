'use strict';
// CPU regression: execute the actual preview methods with renderer doubles.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const dir = path.resolve(__dirname, '../src/app/presentation');
const file = path.join(dir,'scientific-body-preview/scientific-body-preview.ts');
let count=0;
const eq=(a,b)=>{assert.deepEqual(a,b);count++};
const compile=(source,fileName='audit.ts')=>{
  const result=ts.transpileModule(source,{fileName,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});
  eq((result.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
  return result.outputText;
};
const previous=require.extensions['.ts'];
require.extensions['.ts']=(mod,filename)=>mod._compile(compile(fs.readFileSync(filename,'utf8'),filename),filename);
try {
  const {orbvis2MoonScale}=require(path.join(dir,'system/system-scene-moon-scale-orbvis2.ts'));
  const {viscorbLocalOrbitLayoutV1,viscorbPresentedMoonRadiusV1}=require(path.join(dir,'system/viscorb-local-orbit-projection.ts'));
  const source=fs.readFileSync(file,'utf8');compile(source,file);
  const ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true);
  const klass=ast.statements.find(n=>ts.isClassDeclaration(n)&&n.name?.text==='ScientificBodyPreview');
  const methods=['buildPlanetaryContext','applyPreviewMoonScaleORBVIS2','rebuildScene','toggleContext'];
  const classText='class Preview {\n'+methods.map(name=>klass.members.find(m=>ts.isMethodDeclaration(m)&&m.name.getText(ast)===name).getText(ast)).join('\n')+'\n}';
  const helpers=['localScientificMoonMotion','scientificBodyPreviewMoonSelectionHaloV1'].map(name=>ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text===name).getText(ast).replace(/^export /,'')).join('\n');
  class Vector3 {constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}}
  class Group {constructor(){this.rotation={set:()=>{}};this.updates=0;this.userData={};}updateMatrixWorld(){this.updates++;}}
  const ScientificBodyPreviewKind={PLANET:'PLANET',MOON:'MOON',ASTEROID:'ASTEROID',COMET:'COMET'};
  const Preview=new Function('orbvis2MoonScale','viscorbLocalOrbitLayoutV1','viscorbPresentedMoonRadiusV1','THREE','ScientificBodyPreviewKind','SystemOrbitalMotionEngine','scientificMoonDaysPerRealSecondV3','genesisVisualTrace388',compile(helpers+'\n'+classText)+'\nreturn Preview;')(orbvis2MoonScale,viscorbLocalOrbitLayoutV1,viscorbPresentedMoonRadiusV1,{Group,Vector3},ScientificBodyPreviewKind,{positionAtSimulationDay:(motion,day)=>({xAu:motion.semiMajorAxisAu,yAu:day,zAu:motion.eccentricity})},(period,axis)=>period/axis,(kind,label)=>({kind,label}));
  const moons=Object.freeze([1,2,3].map(i=>Object.freeze({moonOrdinal:i,radiusEarth:i*.1,orbit:Object.freeze({periapsisPlanetRadii:3*i,apoapsisPlanetRadii:5*i,semiMajorAxisPlanetRadii:4*i,eccentricity:.25,orbitalPeriodDays:10*i,rotationDegrees:i,inclinationDegrees:2*i,epochMeanAnomalyDegrees:3*i})})));
  const signal=initial=>{let value=initial;const fn=()=>value;fn.set=v=>{value=v;};fn.update=f=>{value=f(value);};return fn;};
  function make(model){
    const p=new Preview();Object.assign(p,{model,scene:{add(){},remove(){}},root:null,camera:null,contextEnabled:signal(false),colonyInspectionIndexCOLVIS2:signal(null),colonyAnimationPausedN2:signal(false),detachColonySurfaceContextT7e(){},unlockBackgroundScrollT7d(){},contextAvailable:()=>true,fitCurrentModelCamera(){},disposeSceneResources(){this.localMoonBindings=[];this.rendered=[];this.guides=[];this.planets=[];},addPlanet(planet,radius,position){this.planets.push({planet,radius,position});},addOrbitGuide(motion){this.guides.push(motion);},addMoon(moon,radius,position,selected){const axialPivot={position,scale:{value:1,setScalar(v){this.value=v;}}};const spinPivot={};this.rendered.push({moon,radius,position,selected,axialPivot,spinPivot});return {axialPivot,spinPivot};}});p.rebuildScene();return p;
  }
  const measure=p=>p.rendered.map(m=>m.radius*m.axialPivot.scale.value);
  const positions=p=>p.rendered.map(m=>m.position);
  for(const [regime,factor] of [['GAS_GIANT',.125],['ICE_GIANT',.125],['MINI_NEPTUNE',.5],['ROCKY',1],['SUPER_EARTH',1],['OCEAN',1],['ICE',1],['DESERT',1],['VOLCANIC',1],[null,1],['UNKNOWN',1]]){
    const host=Object.freeze({giantAtmosphere:regime===null?null:Object.freeze({regime}),ring:null});
    const common={moons,epochSimulationDay:4,spinPlaybackDaysPerRealSecond:1};
    const moon=make({...common,kind:'MOON',primary:moons[1],hostPlanet:host});
    const planet=make({...common,kind:'PLANET',primary:host});
    const layout=viscorbLocalOrbitLayoutV1(moons.map(m=>({...m.orbit,radiusEarth:m.radiusEarth})));
    const original=moons.map(m=>viscorbPresentedMoonRadiusV1(layout,m.radiusEarth));
    const expected=original.map(r=>r*factor);
    eq(measure(moon),[1]);eq(moon.localMoonBindings.length,0);eq(moon.rendered[0].selected,false);
    eq(planet.rendered.length,0);planet.toggleContext();eq(measure(planet),expected);
    for(let i=0;i<3;i++){
      moon.toggleContext();eq(moon.contextEnabled(),true);eq(measure(moon),expected);
      eq(measure(moon),measure(planet));eq(positions(moon),positions(planet));eq(moon.guides,planet.guides);eq(moon.planets,planet.planets);
      eq(moon.localMoonBindings.map(b=>b.orbitalDaysPerRealSecond),planet.localMoonBindings.map(b=>b.orbitalDaysPerRealSecond));
      eq(moon.rendered.map(m=>m.selected),[false,true,false]);
      const pos=positions(moon);const guides=moon.guides;
      moon.applyPreviewMoonScaleORBVIS2(true);eq(measure(moon),original);
      moon.applyPreviewMoonScaleORBVIS2(false);eq(measure(moon),expected);
      moon.applyPreviewMoonScaleORBVIS2(false);eq(measure(moon),expected);eq(positions(moon),pos);eq(moon.guides,guides);
      moon.toggleContext();eq(moon.contextEnabled(),false);eq(measure(moon),[1]);eq(moon.localMoonBindings.length,0);
    }
  }
  const noHost=make({kind:'MOON',primary:moons[0],hostPlanet:null,moons,epochSimulationDay:4,spinPlaybackDaysPerRealSecond:1});
  noHost.toggleContext();eq(measure(noHost),[1]);eq(noHost.localMoonBindings.length,0);
  console.log(`ORBVIS.2-HF3: ${count} comprobaciones CPU y métodos de producción con dobles superadas.`);
}finally{if(previous)require.extensions['.ts']=previous;else delete require.extensions['.ts'];}
