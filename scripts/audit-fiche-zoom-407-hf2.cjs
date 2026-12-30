'use strict';
// CPU regression: execute actual component handlers with lightweight doubles.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const file=path.resolve(__dirname,'../src/app/presentation/scientific-body-preview/scientific-body-preview.ts');
const source=fs.readFileSync(file,'utf8'),ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true);
const klass=ast.statements.find(n=>ts.isClassDeclaration(n)&&n.name?.text==='ScientificBodyPreview');
const constants=ast.statements.filter(ts.isVariableStatement).flatMap(n=>[...n.declarationList.declarations]);
const min=Number(constants.find(n=>n.name.getText(ast)==='MIN_CAMERA_DISTANCE').initializer.getText(ast));
const max=Number(constants.find(n=>n.name.getText(ast)==='MAX_CAMERA_DISTANCE').initializer.getText(ast));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const helperFile=path.join(path.dirname(file),'fiche-controls-4013-hf5.ts');
const helperModule={exports:{}};new Function('exports','module',ts.transpileModule(fs.readFileSync(helperFile,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText)(helperModule.exports,helperModule);
const helpers=helperModule.exports;
const bindings={...helpers,MIN_CAMERA_DISTANCE:min,MAX_CAMERA_DISTANCE:max,clamp,aerialZoom39:v=>v,ScientificBodyPreviewKind:{PLANET:'PLANET',MOON:'MOON'},scientificPreviewDaylightCameraT7s:()=>({x:-1,y:0,z:0})};
function extract(name){const m=klass.members.find(n=>ts.isMethodDeclaration(n)&&n.name.getText(ast)===name);assert.ok(m,name);const code=`function method(${m.parameters.map(p=>p.getText(ast)).join(',')}) ${m.body.getText(ast)}`;const r=ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(r.diagnostics.length,0);return new Function(...Object.keys(bindings),r.outputText+'\nreturn method;')(...Object.values(bindings));}
const methods=Object.fromEntries(['onPointerDown','onPointerMove','onWheel','onKeyDown','zoomOrbitalCamera407HF2','applyCameraDistance','isPlanetaryFiche4013HF5','rotatePlanetaryFiche4013HF5','clearSurfaceNavigation39','onSurfaceNavigationBlur39'].map(n=>[n,extract(n)]));
class V{constructor(x,y,z){Object.assign(this,{x,y,z});}set(x,y,z){Object.assign(this,{x,y,z});return this;}multiplyScalar(s){return this.set(this.x*s,this.y*s,this.z*s);}len(){return Math.hypot(this.x,this.y,this.z);}unit(){return [this.x,this.y,this.z].map(x=>x/this.len());}}
let count=0;const eq=(a,b)=>{assert.deepEqual(a,b);count++;},close=(a,b)=>{assert.ok(Math.abs(a-b)<1e-10,`${a} vs ${b}`);count++;};
function fixture(kind,pick,dir){let samples=0,look=0;const camera={position:new V(...dir).multiplyScalar(5/Math.hypot(...dir)),up:new V(0,1,0),quaternion:{x:.1,y:.3,z:.2,w:.9},updateMatrixWorld(){},lookAt(){look++;}};const c={...methods,camera,model:{kind},root:{rotation:{x:-.14,y:.42},quaternion:{x:0,y:0,z:0,w:1,set(x,y,z,w){Object.assign(this,{x,y,z,w});}}},cameraDistance:5,surfacePickMode39:()=>pick,colonyInspectionIndexCOLVIS2:()=>null,navigationExtent39:()=>0,pointerId:3,pointerX:0,pointerY:0,pointerStartXT7c:0,pointerStartYT7c:0,previewStellarSources(){samples++;return [];}};return {c,camera,samples:()=>samples,look:()=>look};}
const wheel=(c,y)=>c.onWheel({deltaY:y,deltaMode:0,preventDefault(){}}),key=(c,k)=>c.onKeyDown({key:k,preventDefault(){}});
for(const pick of [false,true])for(const kind of ['PLANET','MOON'])for(const dir of [[1,2,3],[-1,0,0],[0,1,0],[0,0,-1]]){
 const {c,camera,samples,look}=fixture(kind,pick,dir);c.onPointerMove({pointerId:3,clientX:103,clientY:-58});const rot={...c.root.quaternion},u=camera.position.unit(),q={...camera.quaternion},up={...camera.up};
 for(const [action,factor] of [[()=>wheel(c,-100),1/1.10],[()=>wheel(c,100),1.10],[()=>key(c,'+'),1/1.10],[()=>key(c,'='),1/1.10],[()=>key(c,'-'),1.10],[()=>key(c,'_'),1.10],...Array.from({length:100},()=>[()=>wheel(c,-100),1/1.10]),...Array.from({length:100},()=>[()=>key(c,'-'),1.10])]){
  const old=c.cameraDistance;action();close(c.cameraDistance,clamp(old*factor,min,max));close(camera.position.len(),c.cameraDistance);camera.position.unit().forEach((v,i)=>close(v,u[i]));eq(c.root.quaternion,rot);eq(camera.quaternion,q);eq({...camera.up},up);
 }
 eq(samples(),0);eq(look(),0);eq(c.cameraDistance,max);
 const fitted=fixture(kind,pick,dir);fitted.c.applyCameraDistance();eq(fitted.samples(),1);eq(fitted.look(),1);close(fitted.camera.position.x,-5);wheel(fitted.c,-100);eq(fitted.samples(),1);eq(fitted.look(),1);close(fitted.camera.position.x,-5/1.1);
}
const spec=fs.readFileSync(file.replace(/\.ts$/,'-surface-zoom-407-hf2.spec.ts'),'utf8');for(const code of [source,spec,fs.readFileSync(helperFile,'utf8'),fs.readFileSync(helperFile.replace(/\.ts$/,'.spec.ts'),'utf8')])eq(ts.transpileModule(code,{reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).diagnostics.length,0);
// Independent vector/quaternion check: Rodrigues formula on a pole in the
// camera frame, then compare the real controller's rotation in world space.
const id={x:0,y:0,z:0,w:1},norm=v=>{const n=Math.hypot(...v);return v.map(x=>x/n);};
function vec(q,v){const n=Math.hypot(q.x,q.y,q.z,q.w),u=[q.x/n,q.y/n,q.z/n],w=q.w/n;const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const t=cross(u,v).map(x=>2*x),d=cross(u,t);return v.map((x,i)=>x+w*t[i]+d[i]);}
const inverse=q=>({x:-q.x,y:-q.y,z:-q.z,w:q.w});
for(const picking of [false,true])for(const kind of ['PLANET','MOON'])for(const cq of [id,{x:.5,y:.5,z:.5,w:.5},{x:Math.SQRT1_2,y:0,z:0,w:Math.SQRT1_2},{x:.2,y:.5,z:.1,w:.8}])for(const tilt of [0,23.44,90,135,180])for(const sign of [1,-1]){
  const {c,camera}=fixture(kind,picking,[1,2,3]);camera.quaternion=cq;
  const q0={x:.2,y:.4,z:.1,w:Math.sqrt(.79)};c.root.quaternion.set(q0.x,q0.y,q0.z,q0.w);
  const pole=[-sign*Math.sin(tilt*Math.PI/180),sign*Math.cos(tilt*Math.PI/180),0];
  const p=vec(inverse(cq),vec(q0,pole)),angle=Math.acos(Math.max(-1,Math.min(1,p[2]))),axis=Math.hypot(p[0],p[1])<1e-10?[1,0,0]:norm([p[1],-p[0],0]);
  for(let i=1;i<=16;i++)c.onPointerMove({pointerId:3,clientX:axis[1]*angle/helpers.FICHE_ROTATION_PER_PIXEL4013HF5*i/16,clientY:axis[0]*angle/helpers.FICHE_ROTATION_PER_PIXEL4013HF5*i/16});
  const end=vec(inverse(cq),vec(c.root.quaternion,pole));end.forEach((v,i)=>close(v,[0,0,1][i]));
  close(Math.hypot(c.root.quaternion.x,c.root.quaternion.y,c.root.quaternion.z,c.root.quaternion.w),1);
  const before={...c.root.quaternion};wheel(c,-100);eq(c.root.quaternion,before);wheel(c,100);close(c.cameraDistance,5);
}
let q=id;for(let i=0;i<3000;i++){const next=helpers.rotateFiche4013HF5(q,{x:.2,y:.5,z:.1,w:.8},Math.sin(i)*.07,Math.cos(i*.3)*.06);close(Math.hypot(next.x,next.y,next.z,next.w),1);q=next;}
for(const [v,mode] of [[100,0],[3,1],[1,2]])close(helpers.ficheWheelFactor4013HF5(v,mode),1.1);
close(helpers.ficheWheelFactor4013HF5(5)**20,1.1);eq(helpers.ficheWheelFactor4013HF5(0),1);
for(const v of [.001,1,100,10000])close(helpers.ficheWheelFactor4013HF5(v)*helpers.ficheWheelFactor4013HF5(-v),1);
const {c}=fixture('PLANET',false,[1,2,3]);let captured=null,focus=0;Object.assign(c,{pointerId:null,canvasRef:{nativeElement:{focus(){focus++;},setPointerCapture(id){captured=id;},hasPointerCapture(id){return captured===id;},releasePointerCapture(){captured=null;}}}});
c.onPointerDown({pointerId:4,button:0,clientX:0,clientY:0});c.onPointerDown({pointerId:5,button:0,clientX:0,clientY:0});eq(captured,4);eq(focus,1);c.onSurfaceNavigationBlur39();eq(captured,null);eq(c.pointerId,null);c.onPointerDown({pointerId:5,button:0,clientX:0,clientY:0});eq(captured,5);
console.log(`PASS GENESIS 40.7-HF2/HF3 + 40.13-HF5: ${count} comprobaciones (métodos reales, matemáticas y dobles de cámara; sin WebGL).`);
