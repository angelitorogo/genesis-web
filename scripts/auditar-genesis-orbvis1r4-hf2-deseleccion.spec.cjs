'use strict';
// ORBVIS.1R4-HF2: production dispatch, selection lifecycle and actual camera controller.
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

// Exercise actual component methods and the runtime null-pick path, not a copied policy.
function extract(k,name) {
  const m=method(k,name);assert.ok(m,name);
  return new Function(trans(`function run(${m.parameters.map(p=>p.getText(ast)).join(',')}) ${m.body.getText(ast)}`)+'\nreturn run;')();
}
const close=extract(component,'closeSelectedBodyCard');
const change=extract(component,'handleBodySelectionChange');
const follow=extract(component,'followSelectedBody');
const deselect=extract(runtime,'deselectBody');
const pick=extract(runtime,'selectBody');
const stop=extract(runtime,'stopFollowing');
const signal=initial=>{let v=initial;const f=()=>v;f.set=n=>v=n;return f;};
let releases=0,stops=0,frames=0,disposedMarkers=0,removedMarkers=0;
const events=[];
const body={bodyId:'C',kind:'star',title:'Aaras C',label:'C'};
const host={gameplaySceneControls:true,dysonRemainingRouteVisible:signal(false),selectedColonialHub:signal(null),selectionSignal:signal(null),trackingSelectionSignal:signal(null),
  focusedLaboratoryStarSignal:signal(null),bodyCardOpenSignal:signal(false),
  manualFreeWheelSignalORBVIS1R6:signal(true),isSelectionVisible:()=>true,
  startCameraDistanceORBVIS1R4(){this.telemetry=this.selectionSignal()?.bodyId??null;},
  stopCameraDistanceORBVIS1R4(){this.telemetry=null;},
  bodySelectionChange:{emit:v=>events.push(v)},handleBodySelectionChange:change};
Object.assign(actual,{selectedBodyId:null,selectionMarker:null,trackedBodyId:null,
  onSelectionChange:v=>change.call(host,v),selectBody:pick,deselectBody:deselect,
  holdTrackingFramingORBVIS1R9HF2:extract(runtime,"holdTrackingFramingORBVIS1R9HF2"),
  setManualFreeWheelORBVIS1R6:extract(runtime,"setManualFreeWheelORBVIS1R6"),
  viscorbLocalPresentation:{release(){releases++;}},renderFrame(){frames++;},
  stopFollowing(){stops++;stop.call(this);},
  followBody(id){this.trackedBodyId=id;controller.beginBodyTracking(star,.05);return true;}});
host.runtime=actual;
function selectBody(){actual.selectedBodyId=body.bodyId;actual.selectionMarker={removeFromParent(){removedMarkers++;},material:{dispose(){disposedMarkers++;}}};change.call(host,body);}
function startFollowing(){selectBody();follow.call(host);controller.updateBodyTracking(star,0);controller.updateBodyTracking(star,500);eq(host.trackingSelectionSignal(),body);eq(controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable,false);eq(wheel(-100),false);}
function assertHeld(pos,target,forward,expected){
  eq(host.selectionSignal(),null);eq(host.trackingSelectionSignal(),body);eq(host.bodyCardOpenSignal(),false);eq(host.telemetry,null);
  eq(actual.selectedBodyId,null);eq(actual.trackedBodyId,body.bodyId);eq(actual.selectionMarker,null);eq(stops,0);eq(releases,0);
  eq(removedMarkers,expected);eq(disposedMarkers,expected);eq(events.at(-1),null);eq(host.manualFreeWheelSignalORBVIS1R6(),false);
  near(camera.position.distanceTo(pos),0);near(controller.controls.target.distanceTo(target),0);near(camera.forward.distanceTo(forward),0);
  eq(controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable,false);
  controller.updateBodyTracking(star,800);near(camera.position.distanceTo(pos),0);
  const delta=new Vec(10,20,30);controller.updateBodyTracking(star.clone().add(delta),900);
  near(camera.position.distanceTo(pos.clone().add(delta)),0);near(controller.controls.target.distanceTo(target.clone().add(delta)),0);
  near(camera.forward.distanceTo(forward),0);eq(wheel(100),false);
}
setup(production);startFollowing();let pos=camera.position.clone(),target=controller.controls.target.clone(),viewDirection=camera.forward.clone();close.call(host);assertHeld(pos,target,viewDirection,1);
// Both paths hold even during an unfinished approach and with free wheel ON.
setup(production);selectBody();follow.call(host);controller.setManualFreeWheelORBVIS1R6(true);host.manualFreeWheelSignalORBVIS1R6.set(true);
controller.updateBodyTracking(star,0);controller.updateBodyTracking(star,150);
pos=camera.position.clone();target=controller.controls.target.clone();viewDirection=camera.forward.clone();pick.call(actual,null);assertHeld(pos,target,viewDirection,2);
pick.call(actual,null);eq(stops,0);eq(releases,0);
// A mere inspection must not initiate a new follow, or change the camera.
setup(production);actual.trackedBodyId=null;host.trackingSelectionSignal.set(null);selectBody();pos=camera.position.clone();target=controller.controls.target.clone();close.call(host);
eq(actual.trackedBodyId,null);eq(host.trackingSelectionSignal(),null);near(camera.position.distanceTo(pos),0);near(controller.controls.target.distanceTo(target),0);
// Lab's close action retains its previous inspection-only semantics.
host.gameplaySceneControls=false;setup(lab);startFollowing();close.call(host);eq(host.bodyCardOpenSignal(),false);eq(host.selectionSignal(),body);eq(host.trackingSelectionSignal(),body);eq(stops,0);eq(controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable,false);
controller.dispose();eq(listeners.has('wheel'),false);
console.log(`ORBVIS.1R4-HF2: ${count} comprobaciones correctas; selección, cierre, clic vacío, conservación del seguimiento y rueda (dobles de Three.js).`);
