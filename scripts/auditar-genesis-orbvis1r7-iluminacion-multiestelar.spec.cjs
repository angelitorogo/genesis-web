'use strict';
// CPU + production method + shader hook with explicit doubles. No WebGL claim.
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
  for(const n of [1,2,3]){
    const base=fixture(n);eq(r7.usesPhysicalMultistellarLightingORBVIS1R7(base),n>1);
    eq(r7.usesPhysicalMultistellarLightingORBVIS1R7({...base,orbitalLayoutORBVIS1:undefined}),false);
    eq(r7.usesPhysicalMultistellarLightingORBVIS1R7({...base,generatorVersionCode:1}),false);
    for(const day of [0,1,7,17,100,1000,-100,1e5]){
      const sources=r7.orbvis1r7Sources(base,day);
      for(const body of [...base.planets,...base.moons,...base.minorBodies]){
        const rows=r7.orbvis1r7BodyContributions(body.motionContributions,motions,sources,day);
        const bodyAu=v2PhysicalPositionAu(body.motionContributions,motions,day);
        for(const row of rows){
          const star=base.stars.find(s=>s.id===row.starId);const starAu=v2PhysicalPositionAu(star.motionContributions,motions,day);
          const d=Math.hypot(...bodyAu.map((x,i)=>x-starAu[i]));near(row.distanceAu,d);near(row.fluxEarth,star.sourceLuminositySolar/Math.max(.00465047,d)**2);
          ok(row.visualWeight>=0&&row.visualWeight<=1);
        }
        for(const k of [.25,.5,1,2,5,10,100]){
          const changed=scaleSnapshot(base,k);
          const changedBody=[...changed.planets,...changed.moons,...changed.minorBodies].find(b=>b.id===body.id);
          eq(r7.orbvis1r7BodyContributions(changedBody.motionContributions,motions,r7.orbvis1r7Sources(changed,day),day),rows);
        }
      }
    }
  }
  // Analytic reference: two equal Suns, one at 2 AU and one 598 AU.
  const base=fixture(2), sources=r7.orbvis1r7Sources(base,0);
  const binaryRows=r7.orbvis1r7BodyContributions(base.planets[0].motionContributions,motions,sources,0);
  near(binaryRows[0].distanceAu,2);near(binaryRows[1].distanceAu,598);
  near(binaryRows[0].visualWeight,1);ok(binaryRows[1].visualWeight>.05&&binaryRows[1].visualWeight<.1,'companion is optically legible without being dominant');
  let prev=0;
  for(let i=0;i<=1000;i++){
    const w=r7.orbvis1r7VisualWeight(10**(-30+i*.03),1);ok(w>=prev&&w<=1);prev=w;
  }
  eq(r7.orbvis1r7VisualWeight(0,1),0);eq(r7.orbvis1r7VisualWeight(1,0),0);
  eq(r7.physicalLuminosityORBVIS1R7(makeStar('dark',[],0)),0);
  eq(r7.physicalLuminosityORBVIS1R7(makeStar('BH',[],.01,{compactHostKind:'STELLAR_MASS_BLACK_HOLE',compactHostInspectionLightFlux:12})),0);
  eq(r7.physicalLuminosityORBVIS1R7(makeStar('BH',[],0,{compactHostKind:'STELLAR_MASS_BLACK_HOLE',compactHostAccretionLuminositySolar:2})),2);
  // Run the real renderer method, not just the numerical helper.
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
  for(const n of [2,3]){
    const snap=fixture(n);
    for(const day of [0,7,100]){
      const ref=makeRuntime(snap,day);update.call(ref);
      for(const k of [.25,.5,1,2,5,10,100]){
        const actual=makeRuntime(snap,day,k);update.call(actual);
        for(const body of actual.lightingTargets389){
          const bind=actual.bodyLightBindings.get(body.id),expected=ref.bodyLightBindings.get(body.id);
          eq(bind.lightWeightsView.toArray(),expected.lightWeightsView.toArray());
          const rows=actual.orbvis1r7PhysicalByBody.get(body.id);
          ok(rows.length===n,'actual update supplies all disclosed stars');
          for(let i=0;i<n;i++){
            const st=actual.animatedBodies.get(rows[i].starId),b=actual.animatedBodies.get(body.id);
            const direction=st.getWorldPosition(new Vec()).sub(b.getWorldPosition(new Vec())).normalize();
            for(const [j,value] of direction.toArray().entries())near(bind.lightDirectionsView[i].toArray()[j],value);
            eq(bind.lightColorsView[i],colors[rows[i].starId]);
          }
        }
      }
      const before=ref.bodyLightBindings.get('p').lightWeightsView.toArray();
      const previousDirections=ref.bodyLightBindings.get('p').lightDirectionsView.map(v=>v.toArray());
      ref.camera.matrixWorld.sign=-1;update.call(ref);
      eq(ref.bodyLightBindings.get('p').lightWeightsView.toArray(),before);
      near(ref.bodyLightBindings.get('p').lightDirectionsView[0].x,-previousDirections[0][0]);
      const cache=ref.orbvis1r7PhysicalByBody.get('p');update.call(ref);eq(ref.orbvis1r7PhysicalByBody.get('p'),cache);
      // Removal of a projected object never renormalizes the other emitters.
      const star=cache[0].starId;ref.animatedBodies.delete(star);update.call(ref);
      eq(ref.bodyLightBindings.get('p').lightWeightsView.x,0);
      near(ref.bodyLightBindings.get('p').lightWeightsView.y,before[1]);
    }
  }
  const physical=makeRuntime(base,0);update.call(physical);
  ok(physical.bodyLightBindings.get('p').lightWeightsView.y>.05);
  const diagnostic=diag.call(physical,'p');near(diagnostic[1].presentationIrradiance,binaryRows[1].visualWeight*atm.ORBVIS1R7_DIRECT_IRRADIANCE);
  // This is the actual old binary path, retained for the non-scientific/lab snapshot.
  const oldSnap={...base,orbitalLayoutORBVIS1:undefined};
  const oldSmall=makeRuntime(oldSnap,0,.25),oldHuge=makeRuntime(oldSnap,0,100);update.call(oldSmall);update.call(oldHuge);
  ok(oldSmall.bodyLightBindings.get('p').lightWeightsView.y>oldHuge.bodyLightBindings.get('p').lightWeightsView.y,'old visual-distance regression reproduced');
  // Real material installation function, stub material + GLSL chunk. Tests composition, not GPU pixels.
  const profile=v2.v2SmallBodyDayNightProfile(true);
  const frag='#include <common>\nvoid main(){\n#include <lights_fragment_begin>\n#include <lights_fragment_end>\n#include <opaque_fragment>\n}';
  const vert='#include <common>\n#include <defaultnormal_vertex>';
  for(const enabled of [false,true])for(const city of [false,true]){
    const binding=v2.createV2BodyLightBinding(enabled),mat=new Material();
    atm.installSystemSceneDayNightMaterialV1(mat,profile,binding,city?{}:null);
    const shader={uniforms:{},fragmentShader:frag,vertexShader:vert};mat.onBeforeCompile(shader,{});
    eq(shader.uniforms.uGenesisLightWeights.value,binding.lightWeightsView);
    eq(shader.uniforms.uGenesisLightColors.value,binding.lightColorsView);
    eq(shader.fragmentShader.includes('RE_Direct(genesisR7Light'),enabled);
    eq(shader.fragmentShader.includes('#if 0 // ORBVIS.1R7'),enabled);
    eq(mat.customProgramCacheKey().includes('ORBVIS1R7-PBR'),enabled);
    if(enabled){
      ok(shader.fragmentShader.includes('reflectedLight.indirectDiffuse *= genesisR7Indirect'));
      ok(shader.fragmentShader.includes('genesisNightVisibility = 1.0;'));
      ok(!shader.fragmentShader.includes('#include <lights_fragment_begin>'));
    }
    const shadowed=patchOrbitalSurfaceShadowShaderVISCIV6n(shader.fragmentShader);
    ok(shadowed.includes('outgoingLight *= (1.0 - 0.93 * occlusion)'));
    if(city)ok(shadowed.indexOf('outgoingLight *= (1.0 - 0.93 * occlusion)')<shadowed.indexOf('outgoingLight += genesisUrbanEmission'));
  }
  const reflected=new Material(), emission={};
  const root={traverse(fn){fn(new Mesh(reflected));fn(new Mesh(reflected));fn(new Mesh(emission));}};
  eq(v2.installV2BodyLightingOnSurfaces(root,v2.createV2BodyLightBinding(true)),1);
  ok(reflected.customProgramCacheKey().includes('ORBVIS1R7-PBR'));eq(Object.keys(emission).length,0);
  // Actual production snapshot transform + material call sites, checked via AST and template.
  ok(read('system.ts').includes('slowScientificStellarCadenceORBVIS1R5(expandSystemSceneOrbitalSpacingORBVIS1(disclosed))'));
  ok(read('system.html').includes('[gameplaySceneControls]="true"'));
  ok(method('addPlanet').body.getText(ast).includes('usesPhysicalMultistellarLightingORBVIS1R7(this.currentSnapshot)'));
  ok(method('addMoon').body.getText(ast).includes('usesPhysicalMultistellarLightingORBVIS1R7(this.currentSnapshot)'));
  ok(method('addMinorBody').body.getText(ast).includes('usesPhysicalMultistellarLightingORBVIS1R7(this.currentSnapshot)'));
  ok(method('addPlanet').body.getText(ast).includes('installV2BodyLightingOnSurfaces(artificialSatellites.group, appearance.lightBinding)'));
  ok(method('clearFrameObjects').body.getText(ast).includes('this.orbvis1r7PhysicalByBody.clear()'));
  console.log(`ORBVIS.1R7: ${count} comprobaciones CPU, controlador y composición GLSL con dobles superadas`);
  console.log(`Ejemplo sintético: secundario ${100*binaryRows[1].relativePhysicalFlux}% físico -> ${(100*binaryRows[1].visualWeight).toFixed(2)}% óptico`);
}finally{Module._load=oldLoad;if(oldTs)require.extensions['.ts']=oldTs;else delete require.extensions['.ts'];}
