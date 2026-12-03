'use strict';
// ORBVIS.3: CPU and extracted production renderer with explicit Three doubles. No GPU claim.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const dir = path.resolve(__dirname, '../src/app/presentation/system');
const read = name => fs.readFileSync(path.join(dir,name),'utf8');
let count = 0;
const ok = (v,msg) => {assert.ok(v,msg);count++;};
const eq = (a,b) => {assert.deepEqual(a,b);count++;};
const near = (a,b,eps=1e-9) => {assert.ok(Math.abs(a-b)<=eps*Math.max(1,Math.abs(a),Math.abs(b)),`${a} != ${b}`);count++;};
class Vec {
  constructor(x=0,y=0,z=0){this.set(x,y,z);}
  set(x,y,z=0){Object.assign(this,{x,y,z});return this;}
  setComponent(i,v){this[['x','y','z'][i]]=v;return this;}
  copy(v){return this.set(v.x,v.y,v.z);}
  clone(){return new Vec().copy(this);}
  sub(v){return this.set(this.x-v.x,this.y-v.y,this.z-v.z);}
  subVectors(a,b){return this.copy(a).sub(b);}
  lengthSq(){return this.x**2+this.y**2+this.z**2;}
  length(){return Math.sqrt(this.lengthSq());}
  normalize(){const r=this.length()||1;return this.set(this.x/r,this.y/r,this.z/r);}
  transformDirection(m){return m.sign===-1?this.set(-this.x,this.y,-this.z).normalize():this.normalize();}
  applyMatrix4(){return this;}
  toArray(){return [this.x,this.y,this.z];}
}
class Color {
  constructor(r=1,g=1,b=1){if(typeof r==='string')this.setRGB(...[1,3,5].map(i=>parseInt(r.slice(i,i+2),16)/255));else this.setRGB(r,g,b);}
  setRGB(r,g,b){Object.assign(this,{r,g,b});return this;}
  copy(c){return this.setRGB(c.r,c.g,c.b);}
  getHexString(){return [this.r,this.g,this.b].map(v=>Math.round(v*255).toString(16).padStart(2,"0")).join("");}
}
class Material {
  constructor(){this.userData={};this.onBeforeCompile=()=>{};this.customProgramCacheKey=()=> 'original';}
}
class Mesh {constructor(material){this.material=material;}}
class ShaderMaterial extends Material {constructor(name,fragmentShader){super();Object.assign(this,{name,fragmentShader,uniforms:{}});}}
const chunk = `vec3 geometryPosition = -vViewPosition;\nIncidentLight directLight;\n#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )\ngetPointLightInfo(pointLights[0], geometryPosition, directLight);\n#endif\n#if defined( RE_IndirectDiffuse )\nvec3 irradiance = vec3(0.0);\n#endif`;
const three = {Vector3:Vec,Vector2:Vec,Color,Mesh,MeshStandardMaterial:Material,ShaderMaterial,ShaderChunk:{lights_fragment_begin:chunk}};
const oldLoad=Module._load, oldTs=require.extensions['.ts'];
const transpile = (source,filename='module.ts')=>{
  const out=ts.transpileModule(source,{fileName:filename,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});
  assert.equal((out.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0,filename);
  return out.outputText;
};
Module._load=function(name,...args){if(name==='three')return three;return oldLoad.call(this,name,...args);};
require.extensions['.ts']=(mod,filename)=>mod._compile(transpile(fs.readFileSync(filename,'utf8'),filename),filename);
try {
  const r7=require(path.join(dir,'system-scene-multistellar-light-orbvis1r7.ts'));
  const atm=require(path.join(dir,'system-scene-atmosphere-material.ts'));
  const v2=require(path.join(dir,'system-scene-v2-body-lighting.ts'));
  const legacy=require(path.join(dir,'system-scene-orbital-host-light-starvis2r5l.ts'));
  const {v2PhysicalPositionAu}=require(path.join(dir,'system-scene-v2-comet-stellar-flux.ts'));
  const {projectSystemSceneMotionContributions:project}=require(path.join(dir,'system-scene-motion-projection.ts'));
  const {patchOrbitalSurfaceShadowShaderVISCIV6n}=require(path.join(dir,'system-scene-orbital-surface-shadow-visciv6n.ts'));
  const motion=(id,a,p,e=0,phase=0)=>Object.freeze({id,semiMajorAxisAu:a,periodDays:p,eccentricity:e,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:phase});
  const motions=Object.freeze([motion('AB',600,1e6),motion('ABC',5000,8e6,0,90),motion('p',2,800),motion('m',.002,3),motion('minor',10,1000,.4,35),motion('p2',1300,40000,0,90)]);
  const part=(id,scale,linearScenePerAu=1,presentationTimeScale=1)=>Object.freeze({motionId:id,scale,linearScenePerAu,presentationTimeScale});
  const A=[part('AB',-.5,.2,.05)], B=[part('AB',.5,.2,.05)];
  const ABouter=part('ABC',-.25,.15,.025), Couter=part('ABC',.75,.15,.025);
  const makeStar=(id,parts,L,extra={})=>Object.freeze({id,label:id,kind:'star',sourceLuminositySolar:L,sourceRadiusSolar:1,sourceEffectiveTemperatureKelvin:5772,motionContributions:Object.freeze(parts),...extra});
  const fixture=n=>{
    const aa=n===1?[]:n===2?A:[ABouter,...A], bb=n===2?B:[ABouter,...B];
    const stars=[makeStar('A',aa,1),...(n>1?[makeStar('B',bb,1)]:[]),...(n>2?[makeStar('C',[Couter],4)]:[])];
    const body=(id,kind,parts)=>Object.freeze({id,kind,motionContributions:Object.freeze(parts)});
    const planets=[body('p','planet',[...aa,part('p',1,5)]),...(n>1?[body('pAB','planet',[...(n>2?[ABouter]:[]),part('p2',1,.15)])]:[])];
    const moons=[body('m','moon',[...planets[0].motionContributions,part('m',1,50)])];
    const minorBodies=[body('asteroid','minor-body',[...aa,part('minor',1,5)]),body('comet','minor-body',[...aa,part('minor',1,5)]),body('tno','minor-body',[...aa,part('p2',1,.15)]),body('captured','minor-body',[...aa,part('minor',1,5)])];
    return {stars,planets,moons,minorBodies,motions,generatorVersionCode:3,multiplicityName:['SINGLE','BINARY','TRIPLE'][n-1],orbitalLayoutORBVIS1:{overviewRadiusScene:1000,navigationRadiusScene:2000}};
  };
  const scaleSnapshot=(base,k)=>{
    const convert=body=>({...body,motionContributions:body.motionContributions.map(p=>({...p,linearScenePerAu:p.linearScenePerAu*k,postProjectionScale:1/k}))});
    return {...base,stars:base.stars.map(convert),planets:base.planets.map(convert),moons:base.moons.map(convert),minorBodies:base.minorBodies.map(convert)};
  };
  const sceneText=read('system-scene.ts');const ast=ts.createSourceFile('scene.ts',sceneText,ts.ScriptTarget.Latest,true);
  const klass=ast.statements.find(n=>ts.isClassDeclaration(n)&&n.name?.text==='ThreeSystemSceneRuntime');
  function method(name){const node=klass.members.find(n=>ts.isMethodDeclaration(n)&&n.name.getText(ast)===name);ok(node,name);return node;}
  function extract(name,deps){const node=method(name);return new Function(...Object.keys(deps),transpile(`function run(${node.parameters.map(p=>p.getText(ast)).join(',')}) ${node.body.getText(ast)}`)+'\nreturn run;')(...Object.values(deps));}
  const funcs={};for(const name of ['insertTopPlanetLightContribution','assignPlanetLightBindingView']){
    const node=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text===name);ok(node,name);funcs[name]=new Function(transpile(node.getText(ast))+`\nreturn ${name};`)();
  }
  const update=extract('updateBodyLightDirections',{...r7,...v2,...legacy,...funcs});
  const diag=extract('readStellarLightingORBVIS1R7',{THREE:three,ORBVIS1R7_DIRECT_IRRADIANCE:atm.ORBVIS1R7_DIRECT_IRRADIANCE});
  const colors={A:new Color(1,.8,.5),B:new Color(.4,.7,1),C:new Color(1,.3,.2)};
  const makeRuntime=(snapshot,day,visualScale=1,sign=1)=>{
    const bodies=[...snapshot.planets,...snapshot.moons,...snapshot.minorBodies];
    const position=body=>project(body.motionContributions.map(p=>({...p,linearScenePerAu:p.linearScenePerAu*(p.motionId==='AB'||p.motionId==='ABC'?visualScale:1)})),id=>motions.find(m=>m.id===id),day,{outerRadiusAu:5000,orbitScaleScenePerAu:1,targetOuterRadiusScene:5000});
    const objects=new Map([...snapshot.stars,...bodies].map(b=>[b.id,{getWorldPosition:out=>out.copy(position(b))}]));
    const matrix={sign,copy(v){this.sign=v.sign;return this;},invert(){return this;}};
    return {currentSnapshot:snapshot,lightingSimulationDay:day,orbvis1r7PhysicalDay:NaN,orbvis1r7PhysicalSources:[],orbvis1r7PhysicalByBody:new Map(),
      scene:{updateMatrixWorld(){}},camera:{updateMatrixWorld(){},matrixWorld:{sign},matrixWorldInverse:matrix},
      lightingTargets389:bodies,bodyLightBindings:new Map(bodies.map(b=>[b.id,v2.createV2BodyLightBinding(r7.usesPhysicalMultistellarLightingORBVIS1R7(snapshot))])),animatedBodies:objects,
      planetLightPlanetWorldPosition:new Vec(),planetLightStarWorldPosition:new Vec(),planetLightDirectionScratch:new Vec(),planetOrbitHomeDirectionScratch:new Vec(),
      planetLightTopFluxes:[0,0,0],planetLightTopDirections:[new Vec(),new Vec(),new Vec()],planetLightTopColors:[new Color(),new Color(),new Color()],
      orbitalHomeStars389:new Map(bodies.map(b=>[b.id,['A']])),starsById389:new Map(snapshot.stars.map(s=>[s.id,s])),
      stellarIlluminators389:new Map(snapshot.stars.map(s=>[s.id,{color:colors[s.id],scale:1,compactReference:0}])),
      hasCompactLightingHost389:false,viscorbLocalPresentation:{physicalMoonPosition:()=>null},presentationRoot:{matrixWorld:matrix}};
  };
  const preview=require(path.join(dir,'../scientific-body-preview/compact-preview-stellar-light-orbvis3.ts'));
  const geom=require(path.join(dir,'system-scene-eclipses-orbvis1r8.ts'));
  const compactKinds=['NEUTRON_STAR','PULSAR','MILLISECOND_PULSAR','MAGNETAR','STELLAR_MASS_BLACK_HOLE'];
  for(const kind of compactKinds) for(const n of [1,2,3]) {
    const base=fixture(n);
    const stars=base.stars.map((star,i)=>Object.freeze({...star,colorHex:'#bcdfff',...(i===0?{
      compactHostKind:kind,sourceLuminositySolar:null,sourceRadiusSolar:0.00002,
      compactHostHasOrbitingPlanets:true,compactHostInspectionLightFlux:kind==='STELLAR_MASS_BLACK_HOLE'?1.1:0,
    }:{})}));
    const snap={...base,stars,simulation:{epochSimulationDay:0}};
    ok(r7.usesPhysicalMultistellarLightingORBVIS1R7(snap));
    for(const day of [0,7,100,-4]) {
      const ref=makeRuntime(snap,day);ref.hasCompactLightingHost389=true;update.call(ref);
      for(const scale of [.25,1,5,50]) {
        const scaled=scaleSnapshot(snap,scale);const other=makeRuntime(scaled,day,scale,-1);other.hasCompactLightingHost389=true;update.call(other);
        for(const body of ref.lightingTargets389){
          const rows=ref.orbvis1r7PhysicalByBody.get(body.id), a=rows.find(row=>row.starId==='A');
          eq(a.fluxEarth,0);eq(a.luminositySolar,0);ok(a.inspectionFluxORBVIS3>0);ok(a.visualWeight>0&&a.visualWeight<=1);
          eq(other.orbvis1r7PhysicalByBody.get(body.id),rows);
          eq(other.bodyLightBindings.get(body.id).lightWeightsView.toArray(),ref.bodyLightBindings.get(body.id).lightWeightsView.toArray());
          const slot=rows.findIndex(row=>row.starId==='A');near(ref.bodyLightBindings.get(body.id).lightWeightsView.toArray()[slot],a.visualWeight);
          const same=preview.compactPreviewStellarSourcesORBVIS3({...snap,simulation:{epochSimulationDay:day}},body);
          const light=same.find(row=>row.sourceStarId==='A');near(light.weight01,a.visualWeight);eq(light.presentationOnlyORBVIS3,true);eq(light.sourceLuminositySolar,null);
          near(light.distanceAuHF14,a.distanceAu);near(Math.hypot(light.x,light.y,light.z),1);
        }
      }
      const oldCache=ref.orbvis1r7PhysicalByBody.get('p');update.call(ref);eq(ref.orbvis1r7PhysicalByBody.get('p'),oldCache);
    }
  }
  const base=fixture(1), quiet=Object.freeze({...base.stars[0],colorHex:'#141a20',compactHostKind:'STELLAR_MASS_BLACK_HOLE',compactHostHasOrbitingPlanets:false,compactHostInspectionLightFlux:12,sourceLuminositySolar:null});
  const dark={...base,stars:[quiet],simulation:{epochSimulationDay:0}};
  eq(r7.compactInspectionReferenceORBVIS3(quiet),0);
  const rt=makeRuntime(dark,0);rt.hasCompactLightingHost389=true;update.call(rt);
  for(const body of rt.lightingTargets389){
    eq(rt.bodyLightBindings.get(body.id).lightWeightsView.toArray(),[0,0,0]);
    eq(preview.compactPreviewStellarSourcesORBVIS3(dark,body)[0].weight01,0);
  }
  const active={...quiet,compactHostHasOrbitingPlanets:true,compactHostAccretionLuminositySolar:2};
  eq(r7.physicalLuminosityORBVIS1R7(active),2);
  eq(preview.compactPreviewStellarSourcesORBVIS3({...base,simulation:{epochSimulationDay:0}},base.planets[0]),undefined);
  eq(r7.usesPhysicalMultistellarLightingORBVIS1R7(base),false);
  const white={...base.stars[0],starvisFamily:'WHITE_DWARF',colorHex:'#e9f4ff',sourceLuminositySolar:0.001};
  const wd={...base,stars:[white],simulation:{epochSimulationDay:0}};
  ok(r7.usesPhysicalMultistellarLightingORBVIS1R7(wd));
  const wdRuntime=makeRuntime(wd,0);update.call(wdRuntime);
  for(const body of wdRuntime.lightingTargets389){
    const row=wdRuntime.orbvis1r7PhysicalByBody.get(body.id)[0];
    ok(row.fluxEarth>0);eq(row.inspectionFluxORBVIS3,undefined);
    const light=preview.compactPreviewStellarSourcesORBVIS3(wd,body)[0];
    near(light.weight01,row.visualWeight);eq(light.presentationOnlyORBVIS3,false);
  }
  // HF2: historical minor-body fiche and incomplete compact photosphere projections.
  for(const kind of ['asteroid','comet','tno']) {
    eq(preview.compactPreviewStellarSourcesORBVIS3({minorBodies:[{kind}]},{kind}),undefined);
  }
  eq(preview.compactPreviewStellarSourcesORBVIS3({stars:[]},{}),undefined);
  const compact={...base.stars[0],compactHostKind:'NEUTRON_STAR',sourceLuminositySolar:null};
  const complete={...base,stars:[compact],simulation:{epochSimulationDay:0}};
  const without=(obj,key)=>{const copy={...obj};delete copy[key];return copy;};
  for(const [snap,body] of [
    [{...complete,stars:[without(compact,'motionContributions')]},base.planets[0]],
    [complete,without(base.planets[0],'motionContributions')],
    [without(complete,'motions'),base.planets[0]],
    [without(complete,'simulation'),base.planets[0]],
    [{...complete,simulation:{epochSimulationDay:NaN}},base.planets[0]],
    [{...complete,motions:[]},base.planets[0]],
    [{...complete,stars:[without(quiet,'motionContributions')]},base.planets[0]],
  ]) {
    const before=JSON.stringify([snap,body]);
    const rows=preview.compactPreviewStellarSourcesORBVIS3(snap,body);
    eq(rows.length,1);eq(rows[0].sourceStarId,'A');eq(rows[0].weight01,0);
    eq(rows[0].compactFieldORBVIS3,true);eq(rows[0].physicallyResolved,false);
    eq(rows[0].presentationOnlyORBVIS3,false);eq(rows[0].sourceLuminositySolar,null);
    eq(rows[0].distanceAuHF14,undefined);eq(rows[0].angularRadiusRadians,undefined);
    eq(JSON.stringify([snap,body]),before);
  }
  ok(preview.compactPreviewStellarSourcesORBVIS3(complete,base.planets[0])[0].weight01>0);
  // Numerical eclipse geometry from R8: do not normalize the surviving companion.
  const star={id:'A',center:[100,0,0],radius:1}, companion={id:'B',center:[0,100,0],radius:1}, occ={id:'p',center:[50,0,0],radius:3};
  eq(geom.eclipseTransmissionR8([0,0,0],star,[occ]).transmission,0);
  eq(geom.eclipseTransmissionR8([0,0,0],companion,[occ]).transmission,1);
  const partial=geom.eclipseTransmissionR8([0,6,0],star,[occ]).transmission;ok(partial>0&&partial<1);
  const blocked=r7.orbvis1r7BodyContributions(base.planets[0].motionContributions,motions,r7.orbvis1r7Sources({...base,stars:[active]},0),0)[0].visualWeight;
  eq(blocked*geom.eclipseTransmissionR8([0,0,0],star,[occ]).transmission,0);
  console.log(`ORBVIS.3: ${count} comprobaciones CPU y controlador de producción con dobles superadas`);
} finally {Module._load=oldLoad;if(oldTs)require.extensions['.ts']=oldTs;else delete require.extensions['.ts'];}
