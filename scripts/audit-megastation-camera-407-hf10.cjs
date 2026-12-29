'use strict';
// HF10: actual controller and selection lifecycle, with deterministic Three/DOM doubles.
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
  updateMatrixWorld(){} updateProjectionMatrix(){}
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
let count=0;
const eq=(a,b,m)=>{assert.deepEqual(a,b,m);count++;};
const near=(a,b,m,t=1e-8)=>{assert.ok(Math.abs(a-b)<t,m??`${a} != ${b}`);count++;};
const extract=(k,name)=>{const m=method(k,name);assert.ok(m,name);return new Function('objectHierarchyVisible',trans(`function run(${m.parameters.map(p=>p.getText(ast)).join(',')}) ${m.body.getText(ast)}`)+';return run;')(o=>o.visible);};
const signal=v=>{const f=()=>v;f.set=n=>v=n;return f;};
const entry={id:'p:infra:11',kind:'artificial',category:'Megaestaciones orbitales',title:'Xephus A-3 · Megaestación 12',label:'Megaestación',host:'Xephus A-3'};
const selection={bodyId:entry.id,kind:entry.kind,title:entry.title,label:entry.label};
for(const radius of [1e-5,.001,.02,.1])for(const path of ['direct','navigator'])for(const fps of [15,30,60,144]){
  const camera=new Camera();camera.near=.01;
  const canvas={addEventListener(){},removeEventListener(){},getBoundingClientRect:()=>({left:0,top:0,width:1200,height:600})};
  const controller=new SystemSceneCameraController(camera,canvas,()=>{},()=>{},()=>null);
  controller.frameSystem(100,false,100,true);controller.setManualFreeWheelORBVIS1R6(true);
  const station=new Vec(12,-4,8);const asset={entry,group:{visible:true,getWorldPosition:o=>o.copy(station)},radius};
  const host={gameplaySceneControls:true,navigatorEntriesORBVIS2:()=>[entry],planetsVisibleSignal:signal(true),artificialSatellitesVisibleSignal:signal(true),planetNavigatorOpenSignalORBVIS1R6:signal(true),selectionSignal:signal(null),bodyCardOpenSignal:signal(false),dysonRemainingRouteVisible:signal(false),selectedColonialHub:signal(null),trackingSelectionSignal:signal(null),focusedLaboratoryStarSignal:signal(null),manualFreeWheelSignalORBVIS1R6:signal(true),bodySelectionChange:{emit(){}},startCameraDistanceORBVIS1R4(){},isSelectionVisible:()=>true,applyLayerVisibility(){},handleBodySelectionChange:extract(component,'handleBodySelectionChange')};
  let holds=0;
  const rt={assertAlive(){},artificialObjectsORBVIS2:new Map([[entry.id,asset]]),animatedBodies:new Map(),viscorbLocalPresentation:{hostId:null},scene:{updateMatrixWorld(){}},trackedWorldPosition:new Vec(),cameraController:controller,updateAnimationLoop(){},renderFrame(){},readColonialHubVISCIV7:id=>id===entry.id?{}:null,followBody:extract(runtime,'followBody'),updateTrackedBodyCamera:extract(runtime,'updateTrackedBodyCamera'),navigateToObjectORBVIS2:extract(runtime,'navigateToObjectORBVIS2'),selectBody(){host.handleBodySelectionChange(selection);},deselectBody(){host.handleBodySelectionChange(null);},setManualFreeWheelORBVIS1R6:extract(runtime,'setManualFreeWheelORBVIS1R6'),holdTrackingFramingORBVIS1R9HF2(){holds++;controller.holdTrackingFramingORBVIS1R9HF2();}};
  host.runtime=rt;
  if(path==='direct'){host.handleBodySelectionChange(selection);extract(component,'followSelectedBody').call(host);}else extract(component,'navigateToObjectORBVIS2').call(host,entry.id);
  extract(component,'closeSelectedBodyCard').call(host);
  eq(holds,0,'closing the station modal must not cancel explicit centering');
  eq(host.trackingSelectionSignal().bodyId,entry.id);eq(host.manualFreeWheelSignalORBVIS1R6(),false);
  for(let i=0;i<Math.ceil(fps*.7);i++){station.add(new Vec(.001,-.002,.003));rt.updateTrackedBodyCamera(i*1000/fps);}
  near(controller.controls.target.distanceTo(station),0,'world pivot');
  near(camera.position.distanceTo(station)/radius,4.5,'scaled framing',1e-7);
  near(controller.controls.minDistance/radius,1.6,'scaled floor');eq(controller.controls.zoomToCursor,false);
  assert.ok(camera.near<=radius*.2);count++;
  // Re-orient around the station, then translate it across multiple frames.
  for(let i=0;i<20;i++){
    const a=i*Math.PI/10,offset=new Vec(Math.cos(a)*radius*4.5,0,Math.sin(a)*radius*4.5);
    camera.position.copy(station).add(offset);controller.controls.update();station.add(new Vec(.01,.02,-.01));rt.updateTrackedBodyCamera(1000+i*1000/fps);
    near(controller.controls.target.distanceTo(station),0);near(camera.position.clone().sub(station).distanceTo(offset),0);
  }
  controller.beginBodyTracking(station,.3);eq(controller.controls.zoomToCursor,true);eq(camera.near,.01);
  controller.beginOrbitalStationTracking(station,radius);controller.stopBodyTracking();eq(controller.controls.zoomToCursor,true);eq(camera.near,.01);
  controller.dispose();
}
console.log(`GENESIS 40.7-HF10: ${count} comprobaciones CPU superadas (modal, navegación, pivote móvil, encuadre y restauración; dobles de Three/DOM).`);
