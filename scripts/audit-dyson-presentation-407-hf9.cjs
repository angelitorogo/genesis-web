'use strict';
// CPU regression: execute the actual presentation closure with Float32
// instance storage and a deterministic camera. No Angular or GPU required.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),system='src/app/presentation/system/',preview='src/app/presentation/scientific-body-preview/';
const read=file=>fs.readFileSync(path.join(root,file),'utf8');let count=0;
const ok=(v,m)=>{assert.ok(v,m);count++;},eq=(a,b,m)=>{assert.deepEqual(a,b,m);count++;};
const near=(a,b,tol=1e-8,m)=>ok(Math.abs(a-b)<=tol,m??`${a} != ${b}`);
const source=read(system+'system-scene-dyson-traffic-visual.ts'),ast=ts.createSourceFile('traffic.ts',source,ts.ScriptTarget.Latest,true);
let presentation;function visit(n){if(ts.isVariableDeclaration(n)&&n.name.getText(ast)==='present')presentation=n.initializer;ts.forEachChild(n,visit);}visit(ast);ok(presentation,'separate presentation stage');
const compiled=ts.transpileModule(`const present=${presentation.getText(ast)};`,{reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});eq((compiled.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
class V{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}copy(v){Object.assign(this,{x:v.x,y:v.y,z:v.z});return this;}sub(v){this.x-=v.x;this.y-=v.y;this.z-=v.z;return this;}distanceTo(v){return Math.hypot(this.x-v.x,this.y-v.y,this.z-v.z);}}
const makeMesh=()=>({position:new V(),instanceMatrix:{needsUpdate:false},matrices:[],updateMatrix(){},setMatrixAt(i,m){this.matrices[i]={x:Math.fround(m.x),y:Math.fround(m.y),z:Math.fround(m.z),scale:Math.fround(m.scale),orientation:m.orientation};}});
const hidden={x:0,y:0,z:0,scale:0};
const dummy={position:new V(),quaternion:{copy(v){this.value=v.value;}},scale:{setScalar(s){this.value=s;}},updateMatrix(){this.matrix={...this.position,scale:this.scale.value,orientation:this.quaternion.value};}};
const cameraLocal=new V(),presentationOrigin=new V(),cameraPosition=new V(),camera={getWorldPosition(out){out.copy(cameraPosition);},projectionMatrix:{elements:[0,0,0,0,0,1.8]}};
const body=makeMesh(),engine=makeMesh(),renderMeshes=[body,engine];
const routes=[{size:.0001,mission:'PASSENGER'},{size:.0001,mission:'CONSTRUCTION'}];
const poses=routes.map((_,i)=>({position:new V(),orientation:{value:i+1},originRadius:.01,originDistance:1,originSize:.0001,dockDistance:1,thrust:1}));
const markers=routes.map(()=>({visible:true})),sizes=[0,0],routeBatches=routes.map((_,index)=>[{mesh:body,index,propulsion:false},{mesh:engine,index,propulsion:true}]);
const exhaustMatrix={multiplyMatrices(m,local){Object.assign(this,m,{scale:m.scale*local.thrust});}},exhaustLocal={},dysonShipExhaustTransform=(thrust,out)=>Object.assign(out,{thrust});
const parent={worldToLocal:v=>v},disposed=false;
const dependencies={disposed,cameraLocal,parent,presentationOrigin,renderMeshes,routes,markers,routeBatches,hidden,poses,sizes,dummy,exhaustMatrix,dysonShipExhaustTransform,exhaustLocal};
const present=new Function(...Object.keys(dependencies),compiled.outputText+';return present;')(...Object.values(dependencies));
const meshPosition=(m,i)=>new V(m.position.x+m.matrices[i].x,m.position.y+m.matrices[i].y,m.position.z+m.matrices[i].z);
// Reproduce the former mismatch: stale camera .5 scene units away, final
// camera at ship-scale distance. At x1 the prior implementation could use
// the far size for the near view. No elapsed time is needed to present again.
poses[0].position.copy(new V(5,2,-1));poses[1].position.copy(new V(5.1,2,-1));
cameraPosition.copy(new V(4.5,2,-1));present(camera,900);near(sizes[0],.00015);const far=sizes[0];
cameraPosition.copy(new V(5,2,-.99955));present(camera,900);near(sizes[0],.0001);ok(far>sizes[0]);
for(const fps of [15,30,60,90,120,144,240])for(const direction of [-1,0,1])for(const speed of [1,2,10]){
  // Variable frame times and distance travelled, fixed tracking zoom.
  for(let i=0;i<120;i++){
    const t=i/fps;
    const x=5+direction*speed*t*.09,y=2+Math.sin(direction*t)*.001,z=-1+Math.cos(direction*t)*.00001;
    poses[0].position.copy(new V(x,y,z));poses[1].position.copy(new V(x+.001,y,z));
    poses[0].thrust=i%9===0?0:1;const expected={...poses[0].position};
    cameraPosition.copy(new V(x+.000031,y-.000025,z+.00045));present(camera,900);
    near(sizes[0],.0001);near(meshPosition(body,0).distanceTo(poses[0].position),0,1e-10,'precise close-up');
    near(meshPosition(body,1).distanceTo(poses[1].position),0,1e-10,'another ship in same batch');
    eq(poses[0].position,new V(expected.x,expected.y,expected.z),'no movement on presentation');
    eq(body.matrices[0].orientation,1);eq(body.matrices[1].orientation,2);
    if(poses[0].thrust){eq(engine.matrices[0],body.matrices[0]);}else eq(engine.matrices[0].scale,0);
    ok(body.instanceMatrix.needsUpdate&&engine.instanceMatrix.needsUpdate);
  }
}
// Do not rebase a partial update: this would move the rest of the batch.
const before={...body.position},other={...body.matrices[1]};cameraPosition.copy(new V(9,8,7));present(camera,900,0);
eq({...body.position},before);eq(body.matrices[1],other);markers[0].visible=false;present(camera,900);eq(body.matrices[0].scale,0);eq(engine.matrices[0].scale,0);
// The production flight pose remains authoritative and presentation never calls the cursor.
ok(!presentation.getText(ast).includes('advanceDysonFlightCursor'));ok(source.includes('if(!deferPresentation)present(camera,height,onlyIndex)'));
ok(source.includes('marker.x=pose.position.x;marker.y=pose.position.y;marker.z=pose.position.z;'));
// Check the actual UI help interpolation and the updated test expectations.
const html=read(preview+'scientific-body-preview.html'),spec=read(preview+'scientific-body-preview.spec.ts');
const help=html.match(/data-testid="sky-clock-mode-help-401">\s*\{\{([\s\S]*?)\}\}/)[1];
const actual=new Function('skyTimeMode401','return '+help)(()=> 'INSPECTION');
for(const literal of [...spec.matchAll(/expect\(modeHelp\)\.toContain\('([^']+)'\)/g)].map(m=>m[1]))ok(actual.includes(literal),literal);
ok(!spec.includes(".toContain('independiente del período físico')"));
for(const file of [system+'system-scene.ts',system+'system-scene-dyson-traffic-visual.ts',system+'system-scene-dyson-traffic-visual.spec.ts',preview+'scientific-body-preview.spec.ts']){
 const result=ts.transpileModule(read(file),{fileName:file,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});eq((result.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
}
console.log(`GENESIS 40.7-HF9: ${count} comprobaciones CPU superadas (presentación real con dobles, precisión Float32, cámara definitiva, actualización parcial y texto de ayuda). Sin Angular/WebGL.`);
