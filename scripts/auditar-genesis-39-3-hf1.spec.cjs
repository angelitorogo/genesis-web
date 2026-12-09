/** Numerical and shared production-controller audit. Does not certify WebGL. */
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const root='src/app/presentation/';
const paths=['infrastructure/surface-aerial-camera-39.ts','infrastructure/surface-aerial-envelope-three-39.ts','infrastructure/colvis3-native-terrain-t7i.ts','scientific-body-preview/scientific-body-preview.ts','surface-scene/surface-scene.ts','infrastructure/surface-aerial-camera-39.spec.ts','infrastructure/surface-aerial-envelope-three-39.spec.ts','scientific-body-preview/scientific-body-preview-surface-aerial-hf1.spec.ts'];
let count=0;const ok=(a,label)=>{assert.ok(a,label);count++;},eq=(a,b)=>{assert.deepEqual(a,b);count++;},near=(a,b,tol=1e-11)=>ok(Math.abs(a-b)<=tol,`${a} != ${b}`);
const transpile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true},reportDiagnostics:true});
for(const p of paths){const r=transpile(fs.readFileSync(root+p,'utf8'));eq(r.diagnostics.length,0);}
const A={};new Function('exports',transpile(fs.readFileSync(root+paths[0],'utf8')).outputText)(A);
const {aerialDistance39:distance,aerialElevation39:elevation,aerialZoom39:zoom,aerialPose39:pose,aerialNear39:nearClip,createAerialEnvelope39:envelope,AERIAL_ZOOM_MIN_39:zMin,AERIAL_ZOOM_MAX_39:zMax,AERIAL_ELEVATION_MIN_39:eMin,AERIAL_ELEVATION_MAX_39:eMax}=A;
const plane=(r,a,b,c)=>{const p=[[-r,-r],[r,-r],[r,r],[-r,r]].flatMap(([x,z])=>[x,a*x+b*z+c,z]);return {positions:p,indices:[0,1,2,0,2,3]};};
// Closed-form linear height independent of the code under test.
for(const r of [.0001,.001,.05,1,20])for(const fraction of [.00001,.00015,.002,.025]){
 const f=r*fraction,base=distance(f,r,1),lo=distance(f,r,zMin),hi=distance(f,r,zMax);
 near(base,Math.min(120*f,.14*r));near(lo,.25*f);near(hi,Math.min(4*base,.36*r));
 let z=1,last=base;while(z>zMin){z=zoom(z/1.18);const d=distance(f,r,z);ok(d<last,'no dead zoom step approaching ground');last=d;}
 near(last,lo);while(z<zMax){z=zoom(z*1.18);const d=distance(f,r,z);ok(d>last,'no dead zoom step retreating');last=d;}
 near(last,hi);
 for(const a of [-3,-.4,0,.7,3])for(const b of [-2,0,2]){
  const ground=plane(r,a,b,-.02*r),water=plane(r,0,0,.015*r),e=envelope([ground,water],r);
  for(const z of [-3,zMin,.01,.3,1,2,zMax,500])for(const el of [-999,eMin,.82,eMax,999])for(const yaw of [0,.5,1.7,3.8,6.1]){
   const target={x:r*.03,y:.015*r+.12*f,z:-r*.02};
   const p=pose(target,f,r,z,yaw,el,e.upperAt,e.maximumY),c=p.clearance;
   const actualTop=Math.max(a*p.eye.x+b*p.eye.z-.02*r+(Math.abs(a)+Math.abs(b))*c,.015*r);
   near(e.upperAt(p.eye.x,p.eye.z,c),actualTop,r*1e-12+1e-15);
   ok(p.eye.y>=actualTop+c-r*1e-12,'eye clears sloped ground and water');ok(p.eye.y>target.y,'positive orbit elevation');
   for(const aspect of [.4,1,2.4,5]){
    const n=nearClip(Math.max(.02*f,p.distance*.001),c,54,aspect),corner=n*Math.hypot(1,Math.tan(54*Math.PI/360),aspect*Math.tan(54*Math.PI/360));
    ok(n>0&&corner<=c*.25+r*1e-12,'near-plane corners cannot enter geometry');
   }
  }
 }
}
eq(elevation(-99),eMin);eq(elevation(99),eMax);eq(elevation(NaN),.82);eq(zoom(-1),zMin);eq(zoom(999),zMax);eq(zoom(NaN),1);
const native={...plane(2,0,0,20),nativeCut:{radius:4,centreY:-1}},water={positions:[-2,2,-2,2,2,-2,2,2,2,-2,2,2,0,99,0],indices:[0,1,2,0,2,3]};
const masked=envelope([native,plane(2,0,0,-1),water],0);eq(masked.maximumY,2);eq(masked.upperAt(0,0,.1),2);eq(masked.upperAt(99,99,0),2);
const peak={positions:[0,0,0,1,10,0,0,0,1],indices:[0,1,2]},e=envelope([plane(2,0,0,-2),peak],0);near(e.upperAt(.2,.2,.1),3);near(e.upperAt(.2,.2,0),2);near(e.upperAt(-1,-1,.1),-2);
const partial={positions:[-4,10,0,4,10,0,0,10,4],indices:[0,1,2],nativeCut:{radius:3,centreY:0}};
const rim=envelope([partial,plane(5,0,0,1)],0);eq(rim.upperAt(0,0,.1),1);eq(rim.upperAt(3.2,0,.1),10);
const empty=envelope([],7);eq(empty.upperAt(0,0,0),7);const missing=pose({x:0,y:0,z:0},.001,1,1,0,.3,()=>NaN,7);ok(missing.eye.y>7,'invalid sample cannot be treated as zero');
// Multi-cell grid, same exact analytic plane on a realistically dense mesh.
const N=330,points=[],triangles=[];
for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const x=i/N-.5,z=j/N-.5;points.push(x,.7*x-.4*z+.02,z);}
for(let i=0;i<N;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;triangles.push(a,b,a+1,b,b+1,a+1);}
const start=performance.now(),dense=envelope([{positions:Float64Array.from(points),indices:Uint32Array.from(triangles)}],1),buildMs=performance.now()-start,times=[];
for(let i=0;i<500;i++){const x=Math.sin(i*1.73)*.44,z=Math.cos(i*.91)*.44,p=.00001+(i%11)*.002,t=performance.now();const height=dense.upperAt(x,z,p);times.push(performance.now()-t);near(height,.7*x-.4*z+.02+1.1*p,1e-12);}
times.sort((a,b)=>a-b);console.log(`Dense synthetic envelope: ${triangles.length/3} triangles, build ${buildMs.toFixed(1)} ms, query P95 ${times[475].toFixed(3)} ms (CPU only).`);
// Actual production methods, using lightweight Three/DOM doubles. Verify input paths
// and the local-frame cache, not merely a parallel reimplementation of the controller.
const preview=fs.readFileSync(root+paths[3],'utf8'),ast=ts.createSourceFile('preview.ts',preview,ts.ScriptTarget.ES2022,true),klass=ast.statements.find(n=>ts.isClassDeclaration(n)&&n.name?.text==='ScientificBodyPreview');
const methods=['updateColonyInspectionCameraCOLVIS2','onWheel','onPointerMove','onKeyDown'].map(name=>{const member=klass.members.find(m=>m.name?.getText(ast)===name);ok(member,name);return member.getText(ast);}).join('\n');
class V{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}copy(v){Object.assign(this,v);return this;}clone(){return new V(this.x,this.y,this.z);}add(v){this.x+=v.x;this.y+=v.y;this.z+=v.z;return this;}applyQuaternion(){return this;}normalize(){return this;}transformDirection(){return this;}distanceTo(v){return Math.hypot(this.x-v.x,this.y-v.y,this.z-v.z);}}
const deps={...A,THREE:{Vector3:V,Quaternion:class{}},clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),COLVIS3_MAX_INSPECTION_ZOOM_T7E:4,colvis3ColonyOpticalFramingT7m:()=>({framing:{nearScene:.0001,farScene:8}}),aerialWorldClearance39:(_site,c)=>c,aerialEnvelopeFromMeshes39:()=>{throw new Error('unexpected fallback');},colsurfN2LocalForward:()=>new V(0,0,1)};
const Harness=new Function(...Object.keys(deps),transpile(`class Harness{${methods}}`).outputText+'\nreturn Harness;')(...Object.values(deps));
for(const index of [-2,0])for(const f of [.00015,.002,.025]){
 const h=new Harness(),ground=envelope([plane(1,.7,.5,.005)],1);let constructions=0,samples=0,frames=0,mode='ORBIT',translation=0;
 const site={matrixWorld:{},localToWorld:v=>{v.y+=translation;return v;},updateWorldMatrix(){},getWorldQuaternion:()=>({})};
 const camera={position:new V(),up:new V(),zoom:1,near:.001,far:8,fov:54,aspect:1.5,lookAt(){},updateProjectionMatrix(){}};
 Object.assign(h,{camera,scene:{updateMatrixWorld(){}},root:{},colonyInspectionIndexCOLVIS2:()=>index,colonyCameraModeN2:()=>mode,activeSurfaceSite39:()=>({site,footprintScene:f,bodyRadiusScene:1}),colonySurfaceContextT7e:{aerialEnvelope39:()=>{constructions++;return ground;},sampleGroundAt:(x,z)=>{samples++;return ground.upperAt(x,z,0);},setZoom(){},updateFrame(){frames++;}},surfaceObserverLocal39:new V(.01,0,-.02),colonyInspectionZoomCOLVIS2:1,colonyOrbitAzimuthT7n:0,colonyOrbitElevationT7n:.82,aerialPoseCacheHF1:null,pointerId:1,pointerX:0,pointerY:0,pointerStartXT7c:0,pointerStartYT7c:0});
 const safe=()=>{const p=camera.position,c=h.aerialPoseCacheHF1.pose.clearance;ok(p.y-translation>=ground.upperAt(p.x,p.z,c)+c-1e-12,'controller safe against slope');eq(camera.zoom,1);};
 h.updateColonyInspectionCameraCOLVIS2();safe();const far=h.aerialPoseCacheHF1.pose.distance;
 for(let i=0;i<80;i++){h.onWheel({deltaY:-1,preventDefault(){}});safe();}
 eq(h.colonyInspectionZoomCOLVIS2,zMin);ok(h.aerialPoseCacheHF1.pose.distance<far,'wheel moves eye, not projection');
 h.onPointerMove({pointerId:1,clientX:800,clientY:-100000});eq(h.colonyOrbitElevationT7n,eMin);safe();
 h.onPointerMove({pointerId:1,clientX:-800,clientY:100000});eq(h.colonyOrbitElevationT7n,eMax);safe();
 for(let i=0;i<80;i++){h.onKeyDown({key:'-',preventDefault(){}});safe();}
 eq(h.colonyInspectionZoomCOLVIS2,zMax);
 for(let i=0;i<80;i++){h.onKeyDown({key:'+',preventDefault(){}});safe();}
 eq(h.colonyInspectionZoomCOLVIS2,zMin);eq(constructions,1);eq(samples,1);
 const previous=h.aerialPoseCacheHF1.pose;translation=5;h.updateColonyInspectionCameraCOLVIS2();safe();eq(h.aerialPoseCacheHF1.pose,previous);ok(frames>240);
 // The separate ground-level camera keeps its optical zoom and anchored eye.
 mode='FREE';h.colonyFreeEyeLocalN2=new V(.1,.2,.3);h.colonyFreeYawN2=0;h.colonyFreePitchN2=0;h.colonyFreeZoomN2=3;
 h.updateColonyInspectionCameraCOLVIS2();eq(camera.zoom,3);near(camera.position.y,5.2);eq(camera.position.x,.1);eq(camera.position.z,.3);
}
const context=fs.readFileSync(root+paths[2],'utf8'),legacy=fs.readFileSync(root+paths[4],'utf8');
for(const token of ['[surface,planetPatch?.terrain,landscape?.terrain,aqua?.water.mesh],nativeCut39','platform?.descriptor39.deckTop','aerialEnvelopeHF1'])ok(context.includes(token),token);
for(const token of ['aerialPose39(target,this.footprint,1','aerialElevation39(AERIAL_ELEVATION_DEFAULT_39+this.pitch','aerialZoom39(this.zoom','camera.zoom=this.view()===\'FREE\'?this.zoom:1'])ok(legacy.includes(token),token);
console.log(`GENESIS 39.3-HF1: ${count.toLocaleString('en-US')} numeric, controller-double and static checks passed. Real Three.js/Vitest/WebGL pending.`);
