/** CPU-only verification of the actual camera optics and production wiring. */
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const root='src/app/presentation/',infra=root+'infrastructure/',preview=root+'scientific-body-preview/',surface=root+'surface-scene/';
const files=[infra+'surface-aerial-camera-39.ts',infra+'surface-aerial-camera-39.spec.ts',preview+'scientific-body-preview.ts',preview+'scientific-body-preview-surface-aerial-hf1.spec.ts',surface+'surface-scene.ts'];
let count=0;
const ok=(v,msg)=>{assert.ok(v,msg);count++;},eq=(a,b)=>{assert.deepEqual(a,b);count++;},near=(a,b,tol=1e-10)=>ok(Math.abs(a-b)<=tol,`${a} != ${b}`);
const transpile=(s)=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true},reportDiagnostics:true});
const read=p=>fs.readFileSync(p,'utf8');
for(const f of files){const diagnostics=transpile(read(f)).diagnostics;eq(diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);}
const A={};new Function('exports',transpile(read(files[0])).outputText)(A);
const {aerialCameraZoom409HF1:zoom,aerialHeightRatio409HF1:ratio,aerialOpticalZoomHF4e:legacy,aerialDistance39:distance,aerialPose39:pose,aerialNear39:nearClip}=A;
const rad=Math.PI/180,eff=(f,z)=>2*Math.atan(Math.tan(f*rad/2)/z)/rad;
const r=306.74/5901.74;
near(ratio(306.74,0,5901.74),r);near(ratio(.30674,0,5.90174),r);eq(ratio(1,null,1),null);eq(ratio(1,0,0),null);eq(ratio(NaN,0,1),null);
const sample=eff(38,zoom(38,1445/838,r,.6));ok(sample<37&&sample>34);ok(eff(38,.6)>59);
for(const fov of [38,45,54])for(const aspect of [.4,.46,.75,1,1.73,2.4,3.5,4])for(const height of [null,0,.001,.025,.052,.09,.12,.36])for(const factor of [.002,.02,.1,.5,1,2,4]){
 const requested=legacy(factor),optical=zoom(fov,aspect,height,requested),v=eff(fov,optical),h=2*Math.atan(aspect*Math.tan(v*rad/2))/rad;
 ok(optical>=Math.max(1,requested));ok(v<=38+1e-10);ok(h<=66+1e-10);
 const near=nearClip(1,.01,v,aspect);ok(near*Math.hypot(1,Math.tan(v*rad/2),aspect*Math.tan(v*rad/2))<=.0025+1e-12);
}
for(const footprint of [.00001,.00015,.002,.025])for(const aspect of [.45,1.73,3.5])for(const radius of [.001,.2,1,20]){
 let last=0;
 for(let i=0;i<=120;i++){
  const step=.002*Math.pow(4/.002,i/120),p=pose({x:0,y:0,z:0},footprint*radius,radius,step,0,.82,()=>0,0);
  const z=zoom(38,aspect,ratio(p.eye.y,0,radius),legacy(step)),width=distance(footprint*radius,radius,step)*Math.tan(38*rad/2)/z;
  ok(width>last,'monotone framing');last=width;
  ok(p.eye.y>=p.clearance);near(ratio(p.eye.y,0,radius),p.eye.y/radius);
 }
}
// Exercise the actual production method using small Three/camera doubles.
const source=read(files[2]),ast=ts.createSourceFile('preview.ts',source,ts.ScriptTarget.ES2022,true),klass=ast.statements.find(n=>ts.isClassDeclaration(n)&&n.name?.text==='ScientificBodyPreview');
const method=klass.members.find(m=>m.name?.getText(ast)==='updateColonyInspectionCameraCOLVIS2');ok(method);
class V{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}copy(v){Object.assign(this,v);return this;}clone(){return new V(this.x,this.y,this.z);}add(v){this.x+=v.x;this.y+=v.y;this.z+=v.z;return this;}applyQuaternion(){return this;}normalize(){return this;}transformDirection(){return this;}distanceTo(v){return Math.hypot(this.x-v.x,this.y-v.y,this.z-v.z);}}
const deps={...A,THREE:{Vector3:V,Quaternion:class{}},clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),COLVIS3_MAX_INSPECTION_ZOOM_T7E:4,colvis3ColonyOpticalFramingT7m:()=>({framing:{nearScene:.0001,farScene:8}}),aerialWorldClearance39:(_site,c)=>c,aerialEnvelopeFromMeshes39:()=>{throw new Error('unexpected fallback');},colsurfN2LocalForward:()=>new V(0,0,1)};
const Harness=new Function(...Object.keys(deps),transpile(`class Harness{${method.getText(ast)}}`).outputText+'\nreturn Harness;')(...Object.values(deps));
for(const index of [-2,0])for(const radius of [.02,1,10]){
 let mode='ORBIT',samples=0,labels=0,lastLabel=null;const camera={position:new V(),up:new V(),fov:38,aspect:1.73,zoom:1,lookAt(){},updateProjectionMatrix(){},getEffectiveFOV(){return eff(this.fov,this.zoom);}};
 const site={matrixWorld:{},localToWorld:v=>v,updateWorldMatrix(){},getWorldQuaternion:()=>({})},envelope={maximumY:0,upperAt:()=>0,sampleAt:()=>{samples++;return 0;}};
 const h=new Harness();Object.assign(h,{camera,scene:{updateMatrixWorld(){}},colonyInspectionIndexCOLVIS2:()=>index,colonyCameraModeN2:()=>mode,activeSurfaceSite39:()=>({site,footprintScene:radius*.00015,bodyRadiusScene:radius}),colonySurfaceContextT7e:{aerialEnvelope39:()=>envelope,sampleGroundAt:()=>0,setZoom(){},updateFrame(){}},surfaceObserverLocal39:new V(),colonyInspectionZoomCOLVIS2:1,colonyOrbitAzimuthT7n:0,colonyOrbitElevationT7n:.82,aerialPoseCacheHF1:null,colonyInspectedMoonHF11R1:index===0?{radiusEarth:.25}:null,colonyInspectedPlanetHF11R1:{radiusEarth:1},aerialAltitudeLabelHF4i:{set(v){labels++;lastLabel=v;}}});
 for(const factor of [1,.002,.1,1,2,4]){
  h.colonyInspectionZoomCOLVIS2=factor;h.updateColonyInspectionCameraCOLVIS2();const p=h.aerialPoseCacheHF1.pose;near(camera.position.y,p.eye.y);near(camera.zoom,zoom(38,1.73,p.eye.y/radius,legacy(factor)));eq(lastLabel,A.formatAerialAltitudeHF4i(A.aerialAltitudeMetersHF4i(p.eye.y,0,radius,index===0?.25:1)));
 }
 const previous=h.aerialPoseCacheHF1.pose,beforeSamples=samples,beforeLabels=labels,beforeZoom=camera.zoom;
 camera.aspect=3.5;h.updateColonyInspectionCameraCOLVIS2();ok(camera.zoom>beforeZoom);eq(h.aerialPoseCacheHF1.pose,previous);eq(samples,beforeSamples);eq(labels,beforeLabels);near(camera.position.y,previous.eye.y);
 mode='FREE';h.colonyFreeEyeLocalN2=new V(.01,.02,.03);h.colonyFreeYawN2=0;h.colonyFreePitchN2=0;h.colonyFreeZoomN2=.8;h.updateColonyInspectionCameraCOLVIS2();eq(camera.zoom,.8);eq(camera.fov,38);near(camera.position.y,.02);
 mode='ORBIT';h.updateColonyInspectionCameraCOLVIS2();near(camera.position.y,previous.eye.y);near(camera.zoom,zoom(38,3.5,previous.eye.y/radius,legacy(4)));
}
const standalone=read(files[4]);for(const token of ['aerialCameraZoom409HF1(camera.fov,camera.aspect,this.aerialCache.heightRatio409HF1,1)','aerialHeightRatio409HF1(pose.eye.y,groundBelow,1)','camera.zoom=this.zoom;','camera.getEffectiveFOV()'])ok(standalone.includes(token),token);
console.log(`GENESIS 40.9-HF1: ${count} CPU and production-controller-double checks passed. Yamum example: ${sample.toFixed(2)}° vertical maximum. Vitest/WebGL pending.`);
