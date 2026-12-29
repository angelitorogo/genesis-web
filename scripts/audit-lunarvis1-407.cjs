'use strict';
// CPU: execute the real layout, controller, geometry, and fiche dispatch.
// Three/DOM doubles do not certify GPU rendering.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),system='src/app/presentation/system/',infra='src/app/presentation/infrastructure/';
let count=0;
const ok=(v,m)=>{assert.ok(v,m);count++},eq=(a,b,m)=>{assert.deepEqual(a,b,m);count++};
const close=(a,b,m)=>ok(Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(a),Math.abs(b)),`${m}: ${a} != ${b}`);
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
function compile(source,file='audit.ts'){
 const result=ts.transpileModule(source,{fileName:file,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});
 eq((result.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0,file);return result.outputText;
}
function load(file,deps={}){const m={exports:{}};new Function('module','exports','require',compile(read(file),file))(m,m.exports,id=>{assert.ok(id in deps,id);return deps[id]});return m.exports;}
class Vector3{constructor(x=0,y=0,z=0){this.set(x,y,z)}set(x,y,z){Object.assign(this,{x,y,z});return this}copy(v){return this.set(v.x,v.y,v.z)}clone(){return new Vector3(this.x,this.y,this.z)}sub(v){return this.set(this.x-v.x,this.y-v.y,this.z-v.z)}add(v){return this.set(this.x+v.x,this.y+v.y,this.z+v.z)}multiplyScalar(s){return this.set(this.x*s,this.y*s,this.z*s)}setScalar(s){return this.set(s,s,s)}length(){return Math.hypot(this.x,this.y,this.z)}lengthSq(){return this.length()**2}normalize(){return this.multiplyScalar(1/this.length())}applyQuaternion(){return this}angleTo(v){return Math.acos(Math.max(-1,Math.min(1,(this.x*v.x+this.y*v.y+this.z*v.z)/(this.length()*v.length()))))}cross(v){return this.set(this.y*v.z-this.z*v.y,this.z*v.x-this.x*v.z,this.x*v.y-this.y*v.x)}applyAxisAngle(){return this}}
class Quaternion{clone(){return new Quaternion()}invert(){return this}multiply(){return this}setFromAxisAngle(){return this}}
class Color{constructor(r,g,b){Object.assign(this,{r:typeof r==='number'?r:.4,g:g??.4,b:b??.4})}multiplyScalar(v){this.r*=v;this.g*=v;this.b*=v;return this}lerp(c,t){this.r+=(c.r-this.r)*t;this.g+=(c.g-this.g)*t;this.b+=(c.b-this.b)*t;return this}}
class LineBasicMaterial{constructor(){this.opacity=.32}}
const THREE={Vector3,Quaternion,Color,LineBasicMaterial,MathUtils:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))}};
const L=load(system+'viscorb-local-orbit-projection.ts');
const {ViscorbSystemLocalPresentationV1:Controller}=load(system+'viscorb-system-local-presentation.ts',{'three':THREE,'./viscorb-local-orbit-projection':L});
const G=load('src/app/simulation/astronomy/sky-geometry-402.ts');
const H=load(infra+'colsurf-n2-hf11r1-host-projection.ts');
const M=load(infra+'colsurf-n2-hf11r2-magnification.ts');
const S=load(infra+'colsurf-n2-hf11r6-sibling-orbit-coherence.ts');
const O=load('src/app/simulation/orbital/system-orbital-motion-engine.ts').SystemOrbitalMotionEngine;
const orbvis=load(system+'system-scene-moon-scale-orbvis2.ts').orbvis2MoonScale;
const earthAu=6371/149597870.7;
for(const style of ['rocky','oceanic','icy','volcanic']){
 eq(L.lunarvisSolidHostRadius(style,null,1.3),1.3);
 for(const regime of ['GAS_GIANT','ICE_GIANT','MINI_NEPTUNE'])eq(L.lunarvisSolidHostRadius(style,{regime},1.3),undefined);
}
eq(L.lunarvisSolidHostRadius('gaseous',null,1),undefined);eq(L.lunarvisSolidHostRadius('rocky',null,NaN),undefined);
for(const host of [.15,.6,1,1.7,3])for(const axis of [2,3,7,30,80,150,500])for(const ecc of [0,.03,.18,.4]){
 if(axis*(1-ecc)<=1.4)continue;
 const moons=[{periapsisPlanetRadii:axis*(1-ecc),apoapsisPlanetRadii:axis*(1+ecc),radiusEarth:host*.08},
 {periapsisPlanetRadii:axis*3*(1-.2),apoapsisPlanetRadii:axis*3*(1+.2),radiusEarth:host*.004}];
 const original=JSON.stringify(moons);const layout=L.viscorbLocalOrbitLayoutV1(moons,1,host);
 eq(layout.solidHostRadiusEarthLunarvis1,host);eq(JSON.stringify(moons),original);
 for(const [i,m] of moons.entries()){
  const a=(m.periapsisPlanetRadii+m.apoapsisPlanetRadii)/2,b=(m.apoapsisPlanetRadii-m.periapsisPlanetRadii)/2;
  const k=10+i*780;const native=L.lunarvisNativeOrbit(a*host*earthAu*k,b*host*earthAu*k,k,host,m.radiusEarth);
  close(native.periapsisPlanetRadii,m.periapsisPlanetRadii,'native periapsis');close(native.apoapsisPlanetRadii,m.apoapsisPlanetRadii,'native apoapsis');
  const radius=L.viscorbPresentedMoonRadiusV1(layout,m.radiusEarth);
  close(radius/layout.scenePerPlanetRadius,m.radiusEarth/host,'disc radius');
  close(radius/(a*layout.scenePerPlanetRadius),m.radiusEarth/(a*host),'angular invariant');
  ok(layout.planetRadius+radius<=m.periapsisPlanetRadii*layout.scenePerPlanetRadius,'clearance');
  close(L.lunarvisOverviewRadius(1,m.radiusEarth,k),m.radiusEarth*earthAu*k,'overview radius');
  for(const d of [m.periapsisPlanetRadii,a,m.apoapsisPlanetRadii]){
   const mr=m.radiusEarth/host;
   const fromPlanet=G.skyRelative402({x:d,y:0,z:0},{x:1,y:0,z:0},mr);
   const fromMoon=H.hf11r1HostGeometry({x:d,y:0,z:0},{x:-1,y:0,z:0},m.radiusEarth,host);
   close(fromPlanet.angularRadiusRadians,Math.asin(mr/(d-1)),'planet observer');
   close(fromMoon.angularRadiusRadians,Math.asin(1/(d-mr)),'moon observer');
   for(const angle of [fromPlanet.angularRadiusRadians,fromMoon.angularRadiusRadians]){
    const p=H.hf11r1HostSkyProjection(.001,400,angle,1,1,[1.02]);ok(p,'whole volume');close(Math.asin(p.scale/p.distance),angle,'exact solid sky projection');
   }
  }
 }
 close(L.viscorbPresentedMoonRadiusV1(layout,1e-9),layout.scenePerPlanetRadius*1e-9/host,'no size floor');
}
const raw=[{periapsisPlanetRadii:5,apoapsisPlanetRadii:7,radiusEarth:.16},{periapsisPlanetRadii:21,apoapsisPlanetRadii:39,radiusEarth:.024}];
const layout=L.viscorbLocalOrbitLayoutV1(raw,1,1);
const legacy=L.viscorbLocalOrbitLayoutV1(raw,1);
eq(L.viscorbPresentedMoonRadiusV1(legacy,1e-8),.0187);eq(L.lunarvisNativeOrbit(1,1,5,1,.1),null);
// Follow a real two-moon frame with two deliberately different overview rulers.
for(const fps of [15,30,60,144,240]){
 const p={id:'host',kind:'planet',surfaceStyle:'rocky',giantAtmosphere:null,physicalRadiusEarthCOLVIS1:1,radiusScene:.25,specialPresentation:null};
 const group=()=>({position:new Vector3(),scale:new Vector3(1,1,1)});const host=group();host.position.x=100;
 const objects=new Map([[p.id,host]]),lines=new Map(),moons=[],orbits=[];
 for(const [i,m] of raw.entries()){
  const a=(m.periapsisPlanetRadii+m.apoapsisPlanetRadii)/2,e=(m.apoapsisPlanetRadii-m.periapsisPlanetRadii)/(2*a),k=400+i*60,global=a*earthAu*k;
  const moon={id:'m'+i,hostPlanetId:p.id,orbitId:'o'+i,radiusScene:L.lunarvisOverviewRadius(.1,m.radiusEarth,k),motionContributions:[{id:'m'+i,a:global,e}],visualPresentation:{sourceRadiusEarth:m.radiusEarth}};
  const orbit={id:'o'+i,kind:'moon',semiMajorScene:global,focusOffsetScene:global*e,linearScenePerAu:k,anchorMotionContributions:[{a:0,e:0}]};
  const v=Array.from({length:80},(_,j)=>[global*(Math.cos(j*Math.PI/40)-e),0,global*Math.sqrt(1-e*e)*Math.sin(j*Math.PI/40)]);
  const geometry={getAttribute:()=>({count:v.length,getX:j=>v[j][0],getY:j=>v[j][1],getZ:j=>v[j][2]})};
  moons.push(moon);orbits.push(orbit);objects.set(moon.id,group());lines.set(orbit.id,{...group(),geometry,material:new LineBasicMaterial()});
 }
 const original=JSON.stringify({moons,orbits});const ctl=new Controller();const extent=ctl.begin(p,[p],moons,orbits,{},objects,lines);
 close(extent,p.radiusScene*layout.outermostRadiusScene/layout.planetRadius,'local framing');
 const project=(c,day)=>new Vector3(host.position.x+c[0].a*(Math.cos(day)-c[0].e),0,c[0].a*Math.sqrt(1-c[0].e*c[0].e)*Math.sin(day));
 let t=0;for(let i=0;i<fps*1.5;i++){t+=1000/fps;ctl.update(0,t,project)}
 for(const dir of [1,0,-1])for(let i=0;i<fps;i++){
  t+=1000/fps;const day=dir*i/fps;host.position.x=100+day;ctl.update(day,t,project);
  for(const [j,m] of moons.entries()){
   const o=objects.get(m.id),line=lines.get(m.orbitId),target=p.radiusScene/layout.planetRadius;
   close(o.scale.x*m.radiusScene,L.viscorbPresentedMoonRadiusV1(layout,raw[j].radiusEarth)*target,'fiche/scene disc ratio');
   close(line.scale.x*orbits[j].semiMajorScene,(raw[j].periapsisPlanetRadii+raw[j].apoapsisPlanetRadii)*.5*layout.scenePerPlanetRadius*target,'fiche/scene semimajor ratio');
   close(o.position.x-host.position.x,(project(m.motionContributions,day).x-host.position.x)*line.scale.x,'line/disc sync');
   close(ctl.calibratedMoonRadiusLunarvis1(m.id),o.scale.x*m.radiusScene,'picking input');
  }
 }
 ctl.release();for(let i=0;i<fps*1.5;i++){t+=1000/fps;ctl.update(0,t,project)}
 eq(ctl.hostId,null);eq(ctl.calibratedMoonRadiusLunarvis1('m0'),undefined);eq(JSON.stringify({moons,orbits}),original);
 for(const m of moons){eq(objects.get(m.id).scale.x,1);eq(lines.get(m.orbitId).scale.x,1);eq(lines.get(m.orbitId).material.opacity,.32)}
}
// Actual production methods, not a second implementation of their branches.
const file='src/app/presentation/scientific-body-preview/scientific-body-preview.ts',source=read(file);
const ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true),cls=ast.statements.find(s=>ts.isClassDeclaration(s)&&s.name?.text==='ScientificBodyPreview');
const method=name=>cls.members.find(m=>ts.isMethodDeclaration(m)&&m.name.getText(ast)===name).getText(ast);
const helper=name=>ast.statements.find(s=>ts.isFunctionDeclaration(s)&&s.name?.text===name).getText(ast).replace(/^export /,'');
const deps={THREE,ScientificBodyPreviewKind:{PLANET:'PLANET',MOON:'MOON'},SystemOrbitalMotionEngine:O,orbvis2MoonScale:orbvis,
 ...L,...G,...H,...M,...S,scientificMoonDaysPerRealSecondV3:()=>1,systemSceneBodyAxialTiltRadians:()=>0,hf11r3Horizon:()=>null,
 hf11r4LinearHex:()=>({r:.3,g:.4,b:.5}),moonPresentation:m=>m,colsurfN2HF8MoonTargets:(m,n)=>n,hostRingFicheDistance405HF2:()=>undefined};
const Harness=new Function(...Object.keys(deps),compile(helper('localScientificMoonMotion')+'\n'+helper('scientificBodyPreviewMoonSelectionHaloV1')+'\nclass Harness{'+method('buildPlanetaryContext')+'\n'+method('applyPreviewMoonScaleORBVIS2')+'\n'+method('updateColonyMoonProjectionN2')+'\n}')+'\nreturn Harness;')(...Object.values(deps));
const signal=v=>{const f=()=>v;f.set=n=>v=n;return f};
const moonModels=raw.map((m,i)=>({moonOrdinal:i+1,title:'Luna '+(i+1),radiusEarth:m.radiusEarth,spin:{},orbit:{...m,semiMajorAxisPlanetRadii:(m.periapsisPlanetRadii+m.apoapsisPlanetRadii)/2,eccentricity:(m.apoapsisPlanetRadii-m.periapsisPlanetRadii)/(m.apoapsisPlanetRadii+m.periapsisPlanetRadii),orbitalPeriodDays:10+i*30,rotationDegrees:i*40,inclinationDegrees:10,epochMeanAnomalyDegrees:15}}));
for(const regime of [null,'GAS_GIANT','ICE_GIANT','MINI_NEPTUNE']){
 const planet={title:'Planeta',surfaceStyle:regime?'gaseous':'rocky',giantAtmosphere:regime?{regime,referenceBondAlbedo01:.3}:null,radiusEarth:1,ring:null,spin:{},baseColorHex:'#456789'};
 const expected=regime?legacy:layout;const a=new Harness();const discs=[],guides=[],hosts=[];
 Object.assign(a,{localMoonBindings:[],localSimulationDay:0,root:{updateMatrixWorld(){}},addPlanet:(p,r)=>hosts.push(r),addOrbitGuide:m=>guides.push(m),addMoon:(m,r,pos)=>{discs.push(r);return {axialPivot:{scale:{setScalar(){}}},spinPivot:{}}}});
 a.buildPlanetaryContext(planet,moonModels,null);close(hosts[0],expected.planetRadius,'fiche host dispatch');
 for(const [i,m] of moonModels.entries()){close(discs[i],L.viscorbPresentedMoonRadiusV1(expected,m.radiusEarth),'fiche disc dispatch');close(guides[i].semiMajorAxisAu,m.orbit.semiMajorAxisPlanetRadii*expected.scenePerPlanetRadius,'fiche guide dispatch')}
 const site={updateWorldMatrix(){},getWorldPosition:v=>v.set(1,0,0),getWorldQuaternion:q=>q};
 const b=new Harness();Object.assign(b,{surfaceOrbitalVisible39:()=>false,model:{kind:'PLANET'},colonyNightSiteN1:site,colonyNightN1:{},camera:{},root:site,naturalSurfaceSite39:{site},surfaceHost39:{surfaceMesh:{getWorldPosition:v=>v.set(0,0,0)}},updateSkyObserver402(){},skyObserverOffsetWorld402:new Vector3(1,0,0),colonyInspectedPlanetHF11R1:planet,colonyInspectedMoonHF11R1:null,colonyHostPlanetHF11R1:()=>planet,colonyMoonTargetsN2:signal([]),colonyMoonSelectedIdN2:()=>null,lunarModelsHF11R3:()=>moonModels,lunarDayHF11R3:()=>0,displaySpinRadians:()=>0});
 const motionFor=m=>({id:'m'+m.moonOrdinal,semiMajorAxisAu:m.orbit.semiMajorAxisPlanetRadii,periodDays:m.orbit.orbitalPeriodDays,eccentricity:m.orbit.eccentricity,rotationDegrees:m.orbit.rotationDegrees,inclinationDegrees:m.orbit.inclinationDegrees,epochMeanAnomalyDegrees:m.orbit.epochMeanAnomalyDegrees});
 b.colonyMoonOrbitsN1=moonModels.map(moon=>({moon,motion:motionFor(moon)}));b.updateColonyMoonProjectionN2();eq(b.colonyProjectedMoonsN2.length,2);
 for(const m of b.colonyProjectedMoonsN2){if(regime)eq(m.visualAngularRadiusRadians,undefined);else close(m.visualAngularRadiusRadians,m.angularRadiusRadians,'planet sky dispatch')}
 b.model={kind:'MOON'};b.colonyInspectedPlanetHF11R1=null;b.colonyInspectedMoonHF11R1=moonModels[0];b.colonyMoonOrbitsN1=[{moon:moonModels[1],motion:motionFor(moonModels[1])}];b.updateColonyMoonProjectionN2();eq(b.colonyProjectedMoonsN2.length,2);
 const [host,sibling]=b.colonyProjectedMoonsN2;
 // HF1 reinstated a bounded optical enlargement on solid worlds. Keep
 // the physical geometry assertions independent of that visual policy.
 close(host.angularRadiusRadians,Math.asin(1/host.distancePlanetRadii),'physical host angle');
 close(sibling.angularRadiusRadians,Math.asin(moonModels[1].radiusEarth/planet.radiusEarth/sibling.distancePlanetRadii),'physical sibling angle');
 close(host.visualAngularRadiusRadians,regime?M.hf11r2HostAngle(host.angularRadiusRadians,1,1):M.hf11r2SolidHostAngleHF1(host.angularRadiusRadians,1,1),'lunar host sky dispatch');
 close(sibling.visualAngularRadiusRadians,regime?M.hf11r2SiblingAngle(sibling.angularRadiusRadians):M.hf11r2SolidSiblingAngleHF1(sibling.angularRadiusRadians),'lunar sibling sky dispatch');
 eq(sibling.visualDirectionWorldHF6,S.hf11r6SiblingDirection(host.directionWorld,sibling.directionWorld,host.angularRadiusRadians,host.visualAngularRadiusRadians,sibling.angularRadiusRadians,sibling.visualAngularRadiusRadians));
}
for(const f of [system+'system-scene-snapshot.ts',system+'system-compact-host-scene.ts',system+'system-compact-host-secondary-scene.ts',system+'system-scene-multihost-circumbinary-projection.ts',system+'system-scene.ts',infra+'colsurf-n1-local-night.ts',file,system+'viscorb-lunarvis1.spec.ts'])compile(read(f),f);
console.log(`GENESIS 40.7-LUNARVIS.1: ${count} comprobaciones CPU superadas. Incluye geometría, controlador real y despacho de ficha/cielo con dobles. Sin WebGL ni Angular completo.`);
