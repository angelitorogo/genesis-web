'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const dir=path.resolve(__dirname,'../src/app/presentation/system');
const m={exports:{}};
new Function('module','exports',ts.transpileModule(fs.readFileSync(path.join(dir,'system-scene-free-dolly-orbvis1.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(m,m.exports);
const {freeDollyNavigationDepth:depth,freeDollyStep:step,freeDollyAnchor:anchor}=m.exports;
let checks=0;
const ok=(v,msg)=>{assert.ok(v,msg);checks++;};
const base={wheelPixels:-100,pivotDistance:.08,forwardCosine:1,minimumPivot:.08,maximumPivot:1e6,near:.01,anchor:null};
for(const extent of [10,50,500,5000,10000])for(const start of [.08,.5,2])for(const wheel of [-50,-100,-240]){
 let position=0,pivot=.08, ticks=0;
 for(;ticks<400 && position<extent;ticks++){
  const nearest=Math.min(position+start,Math.hypot(extent-position,extent*.05));
  const navigationDepth=depth(pivot,extent,.08,null,nearest);
  const s=step({...base,pivotDistance:pivot,wheelPixels:wheel,navigationDepth});
  ok(s.travel>0,'never stalls after pivot reaches minimum');
  position+=s.travel;pivot=s.targetDistance;
  ok(pivot===.08,'translation is independent of the pivot');
 }
 ok(position>=extent,`traverses ${extent} in ${ticks} ticks`);
}
for(const distance of [10,100,1000,10000]){
 const s=step({...base,navigationDepth:depth(.08,distance,.08,distance,1)});
 ok(s.travel>distance*.15,'wide cone navigation travels at region scale');
 ok(s.targetDistance===.08,'region is not a snap target');
 const out=step({...base,wheelPixels:100,navigationDepth:distance});
 ok(out.travel<0,'reverse wheel travels');
 let z=0,pivot=.08;
 const ray={x:0,y:0,z:-1},center={x:0,y:0,z:-distance};
 for(let i=0;i<200 && distance+z>2;i++){
  const s=step({...base,pivotDistance:pivot,navigationDepth:depth(pivot,distance,.08,null,distance+z)});
  z-=s.travel;pivot=s.targetDistance;
 }
 ok(distance+z>0 && distance+z<=2,'empty route reaches local precision');
 for(let i=0;i<80;i++){
  const hit=anchor({x:0,y:0,z},ray,center,.3,.01);
  ok(hit,'disc reachable after missed hits');
  const s=step({...base,pivotDistance:pivot,anchor:hit});z-=s.travel;pivot=s.targetDistance;
 }
 ok(Math.abs(distance+z-.316)<1e-8,'same final collision clearance');
}
// HF4: actual free-wheel sensitivity halves unclamped travel, including empty space.
for(const distance of [1,10,100,1000,10000])for(const wheelPixels of [-240,-100,-16,16,100,240]){
 for(const a of [null,anchor({x:0,y:0,z:0},{x:0,y:0,z:-1},{x:0,y:0,z:-distance},.05,.01)]){
  const input={...base,wheelPixels,anchor:a,navigationDepth:distance};
  const full=step(input),half=step({...input,travelScale:.5});
  ok(Math.abs(half.travel-full.travel*.5)<1e-10,'half travel');
 }
}
for(const extent of [50,500,5000,10000]){
 let position=0,pivot=.08;
 for(let ticks=0;ticks<1000&&position<extent;ticks++){
  const navigationDepth=depth(pivot,extent,.08,null,Math.min(position+.1,Math.hypot(extent-position,extent*.05)));
  const half=step({...base,pivotDistance:pivot,navigationDepth,travelScale:.5});
  ok(half.travel>0,'half speed remains free at pivot floor');
  position+=half.travel;pivot=half.targetDistance;
 }
 ok(position>=extent,'half speed crosses full extent');
 ok(pivot===.08,'unchanged pivot floor');
}
const controller=fs.readFileSync(path.join(dir,'system-scene-camera-controller.ts'),'utf8');
const scene=fs.readFileSync(path.join(dir,'system-scene.ts'),'utf8');
ok(controller.includes('context?.regionDepth ?? null, context?.nearestDistance ?? Infinity'),'live context wired');
ok(controller.includes('navigationDepth,\n      travelScale: FREE_WHEEL_TRAVEL_SCALE,\n      minimumPivot'),'live step wired');
ok(scene.includes('radius, tolerance * 6'),'broad cone supplied');
ok(scene.includes('candidate.intersects || candidate.angularError <= tolerance'),'narrow collision/assist remains independent');
ok(scene.includes('return {anchor: best, regionDepth: region?.distance ?? null, nearestDistance};'),'complete navigation context');
console.log(`ORBVIS.1R2-HF1: ${checks} comprobaciones numéricas y de integración estática correctas.`);
