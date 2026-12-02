'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const dir=path.resolve(__dirname,'../src/app/presentation/system');
const name='system-scene-free-dolly-orbvis1.ts';
const moduleInstance={exports:{}};
new Function('module','exports',ts.transpileModule(fs.readFileSync(path.join(dir,name),'utf8'),{
 compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(moduleInstance,moduleInstance.exports);
const {freeDollyAnchor,freeDollyStep,preferFreeDollyAnchor}=moduleInstance.exports;
let count=0;
const ok=(v,m)=>{assert.ok(v,m);count++;};
const close=(a,b)=>ok(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),`${a} != ${b}`);
const origin={x:0,y:0,z:0},ray={x:0,y:0,z:-1};
const defaults={wheelPixels:-100,pivotDistance:.08,forwardCosine:1,minimumPivot:.08,maximumPivot:200000,near:.01,anchor:null};
for(const distance of [1,10,100,1000,10000])for(const radius of [.005,.04,.3])for(const angle of [0,.15,.4]){
 const d={x:Math.sin(angle),y:0,z:-Math.cos(angle)};
 const center={x:d.x*distance,y:0,z:d.z*distance};
 let camera={...origin},pivot=.08;
 for(let i=0;i<130;i++){
  const a=freeDollyAnchor(camera,d,center,radius,.01);ok(a,'body remains under ray');
  const before=a.distance;
  const step=freeDollyStep({...defaults,pivotDistance:pivot,forwardCosine:Math.cos(angle),anchor:a});
  camera={x:camera.x+d.x*step.travel,y:0,z:camera.z+d.z*step.travel};pivot=step.targetDistance;
  const after=Math.hypot(center.x-camera.x,center.z-camera.z);
  ok(after<=before+1e-9,'approach is monotonic');ok(after+1e-8>=radius+.016,'surface clearance');
  ok(pivot>=.08,'pivot floor');
 }
 const final=freeDollyAnchor(camera,d,center,radius,.01);close(final.distance,radius+.016);
 const away=freeDollyStep({...defaults,wheelPixels:100,anchor:final,pivotDistance:pivot,forwardCosine:Math.cos(angle)});
 ok(away.travel<0,'wheel out leaves surface');
}
const front=freeDollyAnchor(origin,ray,{x:0,y:0,z:-100},2,.01);
const behind=freeDollyAnchor(origin,ray,{x:0,y:0,z:-300},.1,.01);
const assist=freeDollyAnchor(origin,ray,{x:.3,y:0,z:-100},.01,.01);
ok(preferFreeDollyAnchor(behind,front)===front,'foreground body');
ok(preferFreeDollyAnchor(assist,front)===front,'solid wins');
ok(freeDollyAnchor(origin,ray,{x:0,y:0,z:100},.1,.01)===null,'behind camera');
ok(freeDollyAnchor(origin,ray,{x:10,y:0,z:-100},.1,.01)===null,'outside cursor tolerance');
let pivot=.08,travel=0;
for(let i=0;i<200;i++){const step=freeDollyStep({...defaults,pivotDistance:pivot});travel+=step.travel;pivot=step.targetDistance;}
ok(travel>1,'empty space can pass pivot');close(pivot,.08);
const controller=fs.readFileSync(path.join(dir,'system-scene-camera-controller.ts'),'utf8');
const scene=fs.readFileSync(path.join(dir,'system-scene.ts'),'utf8');
ok(controller.includes("addEventListener('wheel', this.onFreeWheel, { capture: true, passive: false })"),'wheel capture');
ok(controller.includes("removeEventListener('wheel', this.onFreeWheel, true)"),'cleanup');
ok(controller.includes('this.freeNavigationEnabled &&') && controller.includes('!this.bodyTrackingActive || (this.subsystemFreeWheel && this.bodyTrackingTransitionComplete)'),'explicit navigation eligibility; individual tracking remains native');
ok(controller.includes('this.camera.position.copy(this.freeDollyNextPosition)'),'camera moved');
ok(controller.includes('this.controls.target.copy(this.freeDollyNextTarget)'),'pivot moved');
ok(scene.includes('this.resolveFreeDollyAnchor(origin, ray, tolerance)'),'production callback');
ok(scene.includes('body.radiusScene * Math.abs(group.scale.x)'),'real rendered solid radius');
ok(scene.includes('if (!objectHierarchyVisible(group)) continue;'),'hidden bodies excluded');
console.log(`ORBVIS.1R2 zoom: ${count} comprobaciones correctas (numéricas y de integración estática).`);
