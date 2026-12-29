'use strict';
// CPU integration: execute the real runtime frame, camera callback and local /
// fleet preparation methods with deterministic renderer/scene doubles.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const file=path.join(__dirname,'../src/app/presentation/system/system-scene.ts');
const ast=ts.createSourceFile(file,fs.readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true);
const klass=ast.statements.find(n=>ts.isClassDeclaration(n)&&n.name?.text==='ThreeSystemSceneRuntime');
let count=0;
const eq=(a,b,m)=>{assert.deepEqual(a,b,m);count++;};
const ok=(a,m)=>{assert.ok(a,m);count++;};
function compile(source){const out=ts.transpileModule(source,{reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});eq((out.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);return out.outputText;}
const property=name=>klass.members.find(n=>ts.isPropertyDeclaration(n)&&n.name.getText(ast)===name);
function extract(name,params){const node=klass.members.find(n=>ts.isMethodDeclaration(n)&&n.name.getText(ast)===name);ok(node,`missing ${name}`);return new Function(compile(`function call(${params})${node.body.getText(ast)}`)+';return call;')();}
const frameFactory=new Function(compile('function frame(){return '+property('onAnimationFrame').initializer.getText(ast)+';}')+';return frame;')();
const ctor=klass.members.find(ts.isConstructorDeclaration);
let callback;
function find(n){if(ts.isNewExpression(n)&&n.expression.getText(ast)==='SystemSceneCameraController')callback=n.arguments[2];ts.forEachChild(n,find);}
find(ctor);ok(callback,'camera change callback');
const callbackFactory=new Function(compile('function callback(){return '+callback.getText(ast)+';}')+';return callback;')();
const local=extract('prepareLocalFrameHF5','');
const traffic=extract('prepareTrafficFrameHF9','continuous,localPrepared=false,deferPresentation=false');
// A real renderer's renderFrame calls prepareTrafficFrameHF9 only if the
// pose was not already prepared. Assert this contract is still wired.
const render=klass.members.find(n=>ts.isMethodDeclaration(n)&&n.name.getText(ast)==='renderFrame');
ok(/if\s*\(!trafficPrepared\)\s*this\.prepareTrafficFrameHF9\(continuousTraffic\)/.test(render.body.getText(ast)),'render preparation contract');
for(const hasFleet of [false,true])for(const target of [null,'planet','moon','star','minor','station',...(hasFleet?['ship']:[])])for(const mode of ['PHYSICAL','INSPECTION']){
 const events=[],draws=[];let day=5,decorDay=90,moonPose=0,localDay=null,shipPose=0,cameraPose=0,localCount=0,fleetCount=0;
 const rt={pageVisible:true,currentSnapshot:{},simulationClock:{},activeTime:{project:t=>t},visualClock407:{read:()=>day},decorativeClock407:{read:()=>decorDay},trackedBodyId:target,camera:{},canvas:{clientHeight:100},lastTelemetryTimestamp:-Infinity,trafficFrameInProgressHF9:false,
   trafficDay407(){return this.decorativeDay407;},prepareLocalFrameHF5:local,prepareTrafficFrameHF9:traffic,
   viscorbLocalPresentation:{update(d){events.push('local');localCount++;localDay=d;moonPose=d*3+12;}},
   applySimulationDay(d){events.push('global');this.lightingSimulationDay=d;moonPose=d*3;},
   updateTrackedBodyCamera(){events.push('camera');eq(localDay,day,'local pose before tracking');eq(moonPose,day*3+12,'no transient global moon pose');if(target==='ship')eq(shipPose,decorDay*2,'new ship pose before tracking');cameraPose=target==='moon'?moonPose:target==='ship'?shipPose:day; if(target!==null)cameraChanged();},
   renderFrame(prepared=false,continuous=false){if(!prepared)this.prepareTrafficFrameHF9(continuous);events.push('render');draws.push({day:this.lightingSimulationDay,moonPose,cameraPose,shipPose});},
   onSimulationDay(d){events.push('telemetry');eq(d,day);eq(draws.at(-1).day,d);}
 };
 if(hasFleet)rt.dysonTraffic={readShip:id=>id==='ship'?{}:null,update(d,_c,_h,_i,continuous,defer){events.push('fleet');fleetCount++;eq(d,decorDay);eq(continuous,true);eq(defer,target==='ship');shipPose=d*2;},present(){events.push('present');eq(cameraPose,shipPose,'presentation uses final camera');}};
 const cameraChanged=callbackFactory.call(rt),frame=frameFactory.call(rt);
 // Forward, paused, reverse, accelerated and reset/jump with repeated days.
 for(const [i,delta] of [0,1,1,0,-1,-1,240,0,-240,-20].entries()){
   day+=delta*(mode==='PHYSICAL'?1/86400:.03);decorDay+=Math.sign(delta)*Math.min(Math.abs(delta),10);events.length=0;const lc=localCount,fc=fleetCount,dc=draws.length;
   frame(1000+i*300);eq(localCount-lc,1,'local layout once per RAF');eq(fleetCount-fc,hasFleet?1:0,'fleet once per RAF');eq(draws.length-dc,1,'exactly one render per RAF even with synchronous camera change');eq(rt.trafficFrameInProgressHF9,false);
   eq(events,['global','local',...(target==='ship'?['fleet','camera','present']:['camera',...(hasFleet?['fleet']:[])]),'render','telemetry']);eq(draws.at(-1).moonPose,day*3+12);
   if(target==='moon')eq(draws.at(-1).cameraPose,draws.at(-1).moonPose);
   if(target==='ship')eq(draws.at(-1).cameraPose,draws.at(-1).shipPose);
 }
 // An independent input/resize render remains functional outside RAF.
 rt.dysonTraffic=undefined;const before=localCount,dc=draws.length;cameraChanged();eq(draws.length-dc,1);eq(localCount-before,1);
 // Exception safety: subsequent input must not remain blocked.
 rt.updateTrackedBodyCamera=()=>{throw new Error('test');};assert.throws(()=>frame(5000),/test/);count++;eq(rt.trafficFrameInProgressHF9,false);cameraChanged();eq(draws.length-dc,2);
}
console.log(`GENESIS 40.7-HF5: ${count} comprobaciones CPU superadas (orden de fotograma, seguimiento, callback síncrono, flota opcional y render fuera de RAF). Sin WebGL.`);
