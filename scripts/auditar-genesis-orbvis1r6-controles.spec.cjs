'use strict';
// R6: actual controller, component dispatch and planet navigation methods.
// The only substitutes are DOM, Three vectors and OrbitControls; no WebGL claim.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const dir = path.resolve(__dirname, '../src/app/presentation/system');
const read = file => fs.readFileSync(path.join(dir,file),'utf8');
const trans = code => ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
function load(code, dependencies={}) {
  const mod={exports:{}};
  new Function('module','exports','require',trans(code))(mod,mod.exports,id=>{
    assert.ok(Object.hasOwn(dependencies,id),`dependency ${id}`);return dependencies[id];
  });
  return mod.exports;
}
class Vec {
  constructor(x=0,y=0,z=0){this.set(x,y,z);}
  set(x,y,z){Object.assign(this,{x,y,z});return this;}
  copy(v){return this.set(v.x,v.y,v.z);}
  clone(){return new Vec().copy(this);}
  sub(v){return this.set(this.x-v.x,this.y-v.y,this.z-v.z);}
  add(v){return this.set(this.x+v.x,this.y+v.y,this.z+v.z);}
  addScaledVector(v,k){return this.set(this.x+v.x*k,this.y+v.y*k,this.z+v.z*k);}
  multiplyScalar(k){return this.set(this.x*k,this.y*k,this.z*k);}
  length(){return Math.hypot(this.x,this.y,this.z);}
  lengthSq(){return this.dot(this);}
  dot(v){return this.x*v.x+this.y*v.y+this.z*v.z;}
  normalize(){return this.multiplyScalar(1/(this.length()||1));}
  distanceTo(v){return this.clone().sub(v).length();}
  lerpVectors(a,b,t){return this.copy(a).multiplyScalar(1-t).addScaledVector(b,t);}
  // Tests use the center of the viewport, where this is the perspective ray.
  unproject(camera){assert.equal(this.x,0);assert.equal(this.y,0);return this.copy(camera.position).addScaledVector(camera.forward,1);}
}
class Camera {
  position=new Vec(); forward=new Vec(0,0,-1); near=.003;
  lookAt(x,y,z){const target=typeof x==='number'?new Vec(x,y,z):x;this.forward.copy(target).sub(this.position).normalize();}
  getWorldDirection(out){return out.copy(this.forward);}
  getEffectiveFOV(){return 44;}
  updateMatrixWorld(){}
}
class Controls {
  constructor(camera){this.camera=camera;this.target=new Vec();this.cursor=new Vec();this.mouseButtons={};this.touches={};this.enabled=true;this.minDistance=0;this.maxDistance=Infinity;this.maxTargetRadius=Infinity;}
  addEventListener(){} removeEventListener(){} dispose(){}
  update(){const offset=this.camera.position.clone().sub(this.target);const r=offset.length();if(r){this.camera.position.copy(this.target).addScaledVector(offset,Math.max(this.minDistance,Math.min(this.maxDistance,r))/r);}this.camera.lookAt(this.target);return false;}
  saveState(){this.savedPosition=this.camera.position.clone();this.savedTarget=this.target.clone();}
  reset(){this.camera.position.copy(this.savedPosition);this.target.copy(this.savedTarget);this.update();}
}
const math=load(read('system-scene-free-dolly-orbvis1.ts'));
const {SystemSceneCameraController}=load(read('system-scene-camera-controller.ts'),{
  three:{Vector3:Vec,MathUtils:{degToRad:v=>v*Math.PI/180},MOUSE:{ROTATE:0,DOLLY:1,PAN:2},TOUCH:{ROTATE:0,DOLLY_PAN:1}},
  'three/addons/controls/OrbitControls.js':{OrbitControls:Controls},'./system-scene-free-dolly-orbvis1':math,
});
const source=read('system-scene.ts');
const ast=ts.createSourceFile('scene.ts',source,ts.ScriptTarget.Latest,true);
const klass=name=>ast.statements.find(n=>ts.isClassDeclaration(n)&&n.name?.text===name);
const method=(k,name)=>k.members.find(n=>ts.isMethodDeclaration(n)&&n.name.getText(ast)===name);
const component=klass('SystemScene'), runtime=klass('ThreeSystemSceneRuntime');
let dispatch;
function find(n){if(ts.isVariableDeclaration(n)&&n.name.getText(ast)==='info')dispatch=n.initializer;else ts.forEachChild(n,find);}
find(method(component,'renderSnapshot'));
assert.ok(dispatch);
const invoke=new Function('return function(){return '+dispatch.getText(ast)+';}')();
const render=method(runtime,'render');
// Extract the actual frameSystem call and evaluate its parameter forwarding.
let frame;
function findFrame(n){if(ts.isCallExpression(n)&&n.expression.getText(ast)==='this.cameraController.frameSystem')frame=n;else ts.forEachChild(n,findFrame);}
findFrame(render);assert.ok(frame);
const forward=new Function(trans(`function run(${render.parameters.map(p=>p.getText(ast)).join(',')}) {const layout={overviewRadiusScene:1000};const presentationOuterScene=1000;const navigationRadius=6000;${frame.getText(ast)};} `)+'\nreturn run;')();
const focus=method(runtime,'focusLaboratorySystem');
const runFocus=new Function(trans(`function run(${focus.parameters.map(p=>p.getText(ast)).join(',')}) ${focus.body.getText(ast)}`)+'\nreturn run;')();
let count=0;
function eq(a,b){assert.deepEqual(a,b);count++;}
function near(a,b,t=1e-8){assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);count++;}
function ok(v,msg){assert.ok(v,msg);count++;}
function flags(file){const tag=fs.readFileSync(file,'utf8').match(/<app-system-scene\b[^>]*>/s)?.[0];assert.ok(tag);return Object.fromEntries(['gameplaySceneControls','laboratoryCloseZoom','laboratoryOrbitControls','laboratoryMultipleControls'].map(k=>[k,tag.includes(`[${k}]="true"`)]));}
const production=flags(path.join(dir,'system.html'));
const lab=flags(path.resolve(dir,'../laboratory/stellar-systems/stellar-system-laboratory.html'));
const star=new Vec(5000,0,0),snapshot={stars:[{id:'C',radiusScene:.05}]};
const camera=new Camera(); const listeners=new Map();
const canvas={addEventListener:(name,cb)=>listeners.set(name,cb),removeEventListener:(name)=>listeners.delete(name),getBoundingClientRect:()=>({left:0,top:0,width:1200,height:600})};
let resolutions=0;
const controller=new SystemSceneCameraController(camera,canvas,()=>{},()=>{},(o,r,t)=>{resolutions++;return math.freeDollyAnchor(o,r,star,.05,t);});
const actual={currentSnapshot:snapshot,assertAlive(){},scene:{updateMatrixWorld(){}},animatedBodies:new Map([['C',{getWorldPosition:o=>o.copy(star)}]]),trackedWorldPosition:new Vec(),viscorbLocalPresentation:{release(){}},cameraController:controller,updateAnimationLoop(){},renderFrame(){}};
function setup(hostFlags){invoke.call({snapshot,...hostFlags,runtime:{render(...args){forward.apply(actual,args);}}});}
function wheel(deltaY){let stopped=false;listeners.get('wheel')({deltaY,deltaMode:0,clientX:600,clientY:300,preventDefault(){},stopImmediatePropagation(){stopped=true;}});return stopped;}
function focusHost(){eq(runFocus.call(actual,'C',18.402042/1.12),true);controller.updateBodyTracking(star,0);controller.updateBodyTracking(star,500);}
// Execute the actual production post-render configuration, not a manually
// toggled camera alone. It must not depend on selection or tracking.
function extract(k,name){const m=method(k,name);assert.ok(m,name);return new Function(trans(`function run(${m.parameters.map(p=>p.getText(ast)).join(',')}) ${m.body.getText(ast)}`)+'\nreturn run;')();}
let configure;
function findManual(n){if(ts.isCallExpression(n)&&n.expression.getText(ast)==='this.runtime.setManualFreeWheelORBVIS1R6') configure=n;else ts.forEachChild(n,findManual);}
findManual(method(component,'renderSnapshot'));ok(configure,'actual post-render configuration');
const applyManual=new Function('return function(){'+configure.getText(ast)+';}')();
const setManual=extract(runtime,'setManualFreeWheelORBVIS1R6');
actual.setManualFreeWheelORBVIS1R6=setManual;
const signal=initial=>{let v=initial;const f=()=>v;f.set=n=>v=n;f.update=fn=>v=fn(v);return f;};
const manual=signal(true),dist=signal(false),list=signal(false),track=signal(null),selected=signal(null),card=signal(false),focused=signal(null),visible=signal(false);
const host={...production,runtime:actual,manualFreeWheelSignalORBVIS1R6:manual,manualFreeWheelORBVIS1R6:manual,
  stellarDistancesVisibleSignalORBVIS1R6:dist,planetNavigatorOpenSignalORBVIS1R6:list,planetNavigatorOpenORBVIS1R6:list,
  planetsVisibleSignal:visible,planetsVisible:visible,trackingSelectionSignal:track,focusedLaboratoryStarSignal:focused,
  dysonRemainingRouteVisible:signal(false),selectedColonialHub:signal(null),selectionSignal:selected,bodyCardOpenSignal:card,bodySelectionChange:{emit(){}},startCameraDistanceORBVIS1R4(){},
  stellarDistanceControlsAvailable:()=>true,isSelectionVisible:()=>true,planetCount:()=>1,navigatorEntriesORBVIS2:()=>[{id:"p"}],applyLayerVisibility(){this.layerApplied=true;}};
const toggle=extract(component,'toggleManualFreeWheelORBVIS1R6'),toggleDistances=extract(component,'toggleStellarDistancesORBVIS1R6'),toggleList=extract(component,'togglePlanetNavigatorORBVIS1R6');
const change=extract(component,'handleBodySelectionChange'),navigate=extract(component,'navigateToPlanetORBVIS1R6');
const runNavigate=extract(runtime,'navigateToPlanetORBVIS1R6');
const active=()=>controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable;
setup(production);applyManual.call(host);eq(active(),true);
controller.beginBodyTracking(star,.05);controller.updateBodyTracking(star,0);eq(active(),true);
const before=camera.position.clone();eq(wheel(-100),true);ok(camera.position.distanceTo(before)>0,'manual wheel interrupts auto approach');
const after=camera.position.clone();controller.updateBodyTracking(star,100);near(camera.position.distanceTo(after),0);
const delta=new Vec(1,2,3);star.add(delta);controller.updateBodyTracking(star,600);near(camera.position.distanceTo(after.clone().add(delta)),0);
toggle.call(host);eq(manual(),false);eq(active(),false);eq(wheel(-100),false);
controller.stopBodyTracking();eq(active(),false);controller.resetView();eq(active(),false);
focusHost();eq(active(),false);toggle.call(host);eq(active(),true);eq(wheel(-100),true);
controller.stopBodyTracking();eq(active(),true);
// Selecting from the list goes through actual runtime navigation -> selection -> component tracking.
const planet={id:'p',kind:'planet',label:'C-4',title:'Aaras C-4'};
host.snapshot={planets:[planet]};
Object.assign(actual,{bodySnapshotById:new Map([['p',planet],['C',{kind:'star'}]]),navigateToPlanetORBVIS1R6:runNavigate,
  followBody(id){eq(id,'p');controller.beginBodyTracking(star,.05);return true;},selectBody(id){change.call(host,{bodyId:id,kind:'planet',label:planet.label,title:planet.title});},stopFollowing(){controller.stopBodyTracking();}});
toggle.call(host);eq(active(),false);toggleList.call(host);eq(list(),true);
navigate.call(host,'unknown');eq(list(),true);eq(visible(),false);eq(runNavigate.call(actual,'C'),false);
navigate.call(host,'p');eq(visible(),true);eq(host.layerApplied,true);eq(list(),false);eq(selected().bodyId,'p');eq(track().bodyId,'p');eq(active(),false);
actual.holdTrackingFramingORBVIS1R9HF2=extract(runtime,'holdTrackingFramingORBVIS1R9HF2');
change.call(host,null);eq(track().bodyId,'p');eq(active(),false);toggle.call(host);eq(active(),true);
toggleDistances.call(host);eq(dist(),true);toggleDistances.call(host);eq(dist(),false);
// Snapshot rebuild restores the same user choice; laboratory retains legacy handling.
toggle.call(host);setup(production);applyManual.call(host);eq(active(),false);
setup(lab);host.gameplaySceneControls=false;applyManual.call(host);eq(active(),false);toggle.call(host);eq(manual(),false);
// R9-HF1: exercise the production runtime and the real controller through
// a planet-to-star handoff, at different zoom levels and in both wheel modes.
const orientHost=extract(runtime,'orientSystemAfterPlanetORBVIS1R9');
for(const mode of [true,false]) for(const radius of [.03,2,100,1200]) {
  setup(production);controller.setManualFreeWheelORBVIS1R6(mode);
  const planet=star.clone().add(new Vec(3,4,50));
  controller.beginBodyTracking(planet,.05);
  controller.updateBodyTracking(planet,0);controller.updateBodyTracking(planet,500);
  camera.position.copy(planet).add(new Vec(radius*.4,radius*.3,radius));
  controller.controls.target.copy(planet);controller.controls.update();
  const before=camera.position.clone();
  const forward=star.clone().sub(before).normalize();
  eq(orientHost.call(actual,'C'),true);
  near(camera.position.distanceTo(before),0);near(camera.forward.distanceTo(forward),0);
  near(controller.controls.target.distanceTo(star),0);eq(actual.trackedBodyId,'C');eq(active(),mode);
  controller.updateBodyTracking(star,800);controller.updateBodyTracking(star,1800);
  near(camera.position.distanceTo(before),0);
  const moved=star.clone().add(new Vec(1,2,-3));controller.updateBodyTracking(moved,1900);
  near(camera.position.distanceTo(before.clone().add(new Vec(1,2,-3))),0);
  const prior=camera.position.clone();eq(orientHost.call(actual,null),true);
  near(camera.position.distanceTo(prior),0);near(camera.forward.distanceTo(prior.clone().multiplyScalar(-1).normalize()),0);
  eq(actual.trackedBodyId,null);eq(active(),mode);
  eq(orientHost.call(actual,'unknown'),false);near(camera.position.distanceTo(prior),0);
}
controller.dispose();
// Actual pure group builder: all known worlds, actual host ids, radial order,
// no duplicate ids or invented host relationships.
const {systemScenePlanetNavigationGroupsORBVIS1R6:groups}=load(read('system-scene-planet-navigator-orbvis1r6.ts'));
const stars=['A','B','C'].map(id=>({id,label:id,title:'Aaras '+id,motionContributions:[]}));
const p=(id,homes,a)=>({id,title:id,orbitalHomeStarIds:homes,orbitId:id,a});
const planets=[p('A-2',['A'],3),p('C-1',['C'],.4),p('A-1',['A'],.1),p('AB-1',['B','A'],30),p('B-1',['B'],1),p('missing',['A','X'],2)];
const fixture={stars,planets,pulsarPlanetVisuals:[planets[0],p('C-2',['C'],1)],orbits:planets.map(p=>({id:p.id,motionId:p.id,semiMajorScene:p.a,anchorMotionContributions:[]})),motions:planets.map(p=>({id:p.id,semiMajorAxisAu:p.a}))};
const g=groups(fixture);eq(g.map(x=>x.title),['Aaras A','Aaras B','Aaras C','Circumbinarios · A–B','Anfitrión no resuelto']);
eq(g.map(x=>x.planets.map(p=>p.id)),[['A-1','A-2'],['B-1'],['C-1','C-2'],['AB-1'],['missing']]);
eq(groups({...fixture,stars:stars.slice(0,1),planets:[p('single',undefined,2)],pulsarPlanetVisuals:[]})[0].id,'star:A');
eq(groups({...fixture,planets:[],pulsarPlanetVisuals:[]}),[]);
const html=read('system-scene.html');for(const id of ['system-scene-free-wheel-toggle','system-scene-stellar-distances-toggle','system-scene-planet-navigator-toggle','system-scene-planet-destination'])ok(html.includes(id),id);
ok(html.includes('stellarDistanceControlsAvailable() && (!gameplaySceneControls || stellarDistancesVisibleORBVIS1R6())'),'visibility gate');
console.log(`ORBVIS.1R6: ${count} comprobaciones correctas; controlador real con dobles, navegación, estados y agrupación.`);
