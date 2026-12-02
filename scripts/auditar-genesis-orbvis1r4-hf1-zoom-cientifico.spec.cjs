'use strict';
// Production dispatch, actual runtime host-focus method and actual camera controller.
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
// With the real laboratory host, retain its existing floor and native wheel.
setup(lab);focusHost();near(controller.readDistanceDiagnosticsORBVIS1R4().minimumPivotDistanceScene,18.402042);eq(controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable,false);eq(wheel(-100),false);
// SystemPage opts in independently of close zoom. Centering C must not recreate its old floor.
setup(production);eq(controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable,true);
// Approach directly from the default overview without selecting or centering C.
const originalStar=star.clone();star.copy(camera.position).addScaledVector(camera.forward,4000);
const initialDistance=camera.position.distanceTo(star);
const initialPivot=camera.position.distanceTo(controller.controls.target);
const expectedFullStep=math.freeDollyStep({wheelPixels:-100,pivotDistance:initialPivot,forwardCosine:1,minimumPivot:.006,maximumPivot:controller.controls.maxDistance,near:camera.near,anchor:math.freeDollyAnchor(camera.position,camera.forward,star,.05,.01)});
eq(wheel(-100),true);near(initialDistance-camera.position.distanceTo(star),expectedFullStep.travel*.5);
const beforeAway=camera.position.distanceTo(star);
eq(wheel(100),true);near(camera.position.distanceTo(star)-beforeAway,beforeAway*Math.expm1(.18)*.5);
for(let i=0;i<200;i++){eq(wheel(-100),true);}
near(camera.position.distanceTo(star),.0548);eq(resolutions,202);
star.copy(originalStar);resolutions=0;setup(production);
focusHost();near(controller.readDistanceDiagnosticsORBVIS1R4().minimumPivotDistanceScene,.006);eq(controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable,true);
let last=camera.position.distanceTo(star);ok(last>18.402042,'initial framing includes the subsystem');
for(let i=0;i<200;i++){eq(wheel(-100),true);const d=camera.position.distanceTo(star);ok(d<=last+1e-9,'approach is monotonic');ok(d>=.0548-1e-9,'solid surface clearance');last=d;}
near(last,.0548);eq(resolutions,200);
const relative=camera.position.clone().sub(star);star.add(new Vec(2,1,-1));controller.updateBodyTracking(star,600);near(camera.position.clone().sub(star).distanceTo(relative),0);eq(wheel(100),true);ok(camera.position.distanceTo(star)>.0548,'wheel out');
controller.stopBodyTracking();eq(controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable,true);
controller.beginBodyTracking(star,.05);controller.updateBodyTracking(star,700);controller.updateBodyTracking(star,1200);eq(controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable,false);near(controller.readDistanceDiagnosticsORBVIS1R4().minimumPivotDistanceScene,.056);eq(wheel(-100),false);
controller.resetView();eq(controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable,true);near(controller.readDistanceDiagnosticsORBVIS1R4().minimumPivotDistanceScene,.006);
controller.dispose();eq(listeners.has('wheel'),false);
console.log(`ORBVIS.1R4-HF1: ${count} comprobaciones correctas; plantilla real, configuración, centrado y rueda con dobles de Three.js.`);
