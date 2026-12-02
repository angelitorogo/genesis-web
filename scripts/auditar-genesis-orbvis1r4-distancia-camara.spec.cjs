'use strict';
// Execute production telemetry methods with minimal vector and timer doubles.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const dir = path.resolve(__dirname, '../src/app/presentation/system');
const scene = fs.readFileSync(path.join(dir, 'system-scene.ts'), 'utf8');
const controller = fs.readFileSync(path.join(dir, 'system-scene-camera-controller.ts'), 'utf8');
function extract(source, className, name, bindings = {}) {
  const ast = ts.createSourceFile('scene.ts', source, ts.ScriptTarget.Latest, true);
  const klass = ast.statements.find(n => ts.isClassDeclaration(n) && n.name?.text === className);
  const m = klass.members.find(n => ts.isMethodDeclaration(n) && n.name.getText(ast) === name);
  const sourceCode = `function method(${m.parameters.map(p=>p.getText(ast)).join(',')}) ${m.body.getText(ast)}`;
  const js = ts.transpileModule(sourceCode, {compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
  return new Function(...Object.keys(bindings),js+'\nreturn method;')(...Object.values(bindings));
}
const nav = extract(controller,'SystemSceneCameraController','readDistanceDiagnosticsORBVIS1R4');
const canUseFreeWheel = extract(controller,'SystemSceneCameraController','canUseFreeWheel');
const read = extract(scene,'ThreeSystemSceneRuntime','readCameraDistanceORBVIS1R4',{objectHierarchyVisible:o=>o.visible});
class Vec { constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});} distanceTo(v){return Math.hypot(this.x-v.x,this.y-v.y,this.z-v.z);} }
const set = (out, v) => Object.assign(out,v);
let count=0;
function eq(a,b){assert.deepEqual(a,b);count++;}
const pos=new Vec(0,0,0),target=new Vec(0,0,.25),body=new Vec(3000,4000,0);
const c={camera:{position:pos},controls:{target,minDistance:.25,enabled:true,enableZoom:true},bodyTrackingActive:false,subsystemFreeWheel:false,bodyTrackingTransitionComplete:false,freeNavigationEnabled:false,canUseFreeWheel,resolveDollyAnchor:()=>null};
const object={visible:true,getWorldPosition:out=>set(out,body)};
const r={disposed:false,currentSnapshot:{},selectedBodyId:'C',animatedBodies:new Map([['C',object]]),camera:{getWorldPosition:out=>set(out,pos)},cameraDistanceCameraORBVIS1R4:new Vec(),cameraDistanceBodyORBVIS1R4:new Vec(),cameraController:{readDistanceDiagnosticsORBVIS1R4:()=>nav.call(c)}};
eq(read.call(r,'C'),{bodyId:'C',centerDistanceScene:5000,pivotDistanceScene:.25,minimumPivotDistanceScene:.25,freeWheelAvailable:false});
c.freeNavigationEnabled=true;eq(read.call(r,'C').freeWheelAvailable,true);
c.bodyTrackingActive=true;eq(read.call(r,'C').freeWheelAvailable,false);
c.bodyTrackingActive=false;
for(const distance of [10000,5000,100,1,.25,.001,1e-8,0]){
  Object.assign(pos,{x:3000+distance,y:4000,z:0});
  const measured=read.call(r,'C').centerDistanceScene;
  assert.ok(Math.abs(measured-distance)<1e-11);count++;
}
eq(read.call(r,'A'),null);object.visible=false;eq(read.call(r,'C'),null);object.visible=true;
r.disposed=true;eq(read.call(r,'C'),null);r.disposed=false;r.currentSnapshot=null;eq(read.call(r,'C'),null);
let timer=null, samples=0; const signal=initial=>{let v=initial;const f=()=>v;f.set=n=>v=n;return f;};
const timers={setInterval:(cb,ms)=>{eq(ms,200);timer=cb;return 7;},clearInterval:id=>{eq(id,7);timer=null;}};
const stop=extract(scene,'SystemScene','stopCameraDistanceORBVIS1R4',timers);
const start=extract(scene,'SystemScene','startCameraDistanceORBVIS1R4',timers);
const host={cameraDistanceTimerORBVIS1R4:null,cameraDistanceSignalORBVIS1R4:signal(null),selectionSignal:signal({bodyId:'C'}),bodyCardOpenSignal:signal(true),stopCameraDistanceORBVIS1R4(){stop.call(this);},runtime:{readCameraDistanceORBVIS1R4:id=>({bodyId:id,centerDistanceScene:++samples,pivotDistanceScene:.25,minimumPivotDistanceScene:.25,freeWheelAvailable:false})}};
start.call(host);eq(host.cameraDistanceSignalORBVIS1R4().centerDistanceScene,1);timer();eq(host.cameraDistanceSignalORBVIS1R4().centerDistanceScene,2);
host.selectionSignal.set({bodyId:'A'});start.call(host);eq(host.cameraDistanceSignalORBVIS1R4().bodyId,'A');
stop.call(host);eq(timer,null);eq(host.cameraDistanceSignalORBVIS1R4(),null);host.bodyCardOpenSignal.set(false);start.call(host);eq(timer,null);
const html=fs.readFileSync(path.join(dir,'system-scene.html'),'utf8');assert.ok(!html.includes('data-testid="system-scene-camera-distance"')&&!html.includes('distance.centerDistanceScene')&&!html.includes('distance.freeWheelAvailable'));count++;
console.log(`ORBVIS.1R4: ${count} comprobaciones correctas (métodos reales con dobles, ciclo de vida y plantilla).`);
