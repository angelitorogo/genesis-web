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
const bindings={MIN_CAMERA_DISTANCE:min,MAX_CAMERA_DISTANCE:max,clamp,aerialZoom39:v=>v,ScientificBodyPreviewKind:{PLANET:'PLANET',MOON:'MOON'},scientificPreviewDaylightCameraT7s:()=>({x:-1,y:0,z:0})};
function extract(name){const m=klass.members.find(n=>ts.isMethodDeclaration(n)&&n.name.getText(ast)===name);assert.ok(m,name);const code=`function method(${m.parameters.map(p=>p.getText(ast)).join(',')}) ${m.body.getText(ast)}`;const r=ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(r.diagnostics.length,0);return new Function(...Object.keys(bindings),r.outputText+'\nreturn method;')(...Object.values(bindings));}
const methods=Object.fromEntries(['onPointerMove','onWheel','onKeyDown','zoomOrbitalCamera407HF2','applyCameraDistance'].map(n=>[n,extract(n)]));
class V{constructor(x,y,z){Object.assign(this,{x,y,z});}set(x,y,z){Object.assign(this,{x,y,z});return this;}multiplyScalar(s){return this.set(this.x*s,this.y*s,this.z*s);}len(){return Math.hypot(this.x,this.y,this.z);}unit(){return [this.x,this.y,this.z].map(x=>x/this.len());}}
let count=0;const eq=(a,b)=>{assert.deepEqual(a,b);count++;},close=(a,b)=>{assert.ok(Math.abs(a-b)<1e-10,`${a} vs ${b}`);count++;};
function fixture(kind,pick,dir){let samples=0,look=0;const camera={position:new V(...dir).multiplyScalar(5/Math.hypot(...dir)),up:new V(0,1,0),quaternion:{x:.1,y:.3,z:.2,w:.9},updateMatrixWorld(){},lookAt(){look++;}};const c={...methods,camera,model:{kind},root:{rotation:{x:-.14,y:.42}},cameraDistance:5,surfacePickMode39:()=>pick,colonyInspectionIndexCOLVIS2:()=>null,navigationExtent39:()=>0,pointerId:3,pointerX:0,pointerY:0,pointerStartXT7c:0,pointerStartYT7c:0,previewStellarSources(){samples++;return [];}};return {c,camera,samples:()=>samples,look:()=>look};}
const wheel=(c,y)=>c.onWheel({deltaY:y,preventDefault(){}}),key=(c,k)=>c.onKeyDown({key:k,preventDefault(){}});
for(const pick of [false,true])for(const kind of ['PLANET','MOON'])for(const dir of [[1,2,3],[-1,0,0],[0,1,0],[0,0,-1]]){
 const {c,camera,samples,look}=fixture(kind,pick,dir);c.onPointerMove({pointerId:3,clientX:103,clientY:-58});const rot={...c.root.rotation},u=camera.position.unit(),q={...camera.quaternion},up={...camera.up};
 for(const [action,factor] of [[()=>wheel(c,-1),.91],[()=>wheel(c,1),1.10],[()=>key(c,'+'),.91],[()=>key(c,'='),.91],[()=>key(c,'-'),1.10],[()=>key(c,'_'),1.10],...Array.from({length:100},()=>[()=>wheel(c,-1),.91]),...Array.from({length:100},()=>[()=>key(c,'-'),1.10])]){
  const old=c.cameraDistance;action();close(c.cameraDistance,clamp(old*factor,min,max));close(camera.position.len(),c.cameraDistance);camera.position.unit().forEach((v,i)=>close(v,u[i]));eq(c.root.rotation,rot);eq(camera.quaternion,q);eq({...camera.up},up);
 }
 eq(samples(),0);eq(look(),0);eq(c.cameraDistance,max);
 const fitted=fixture(kind,pick,dir);fitted.c.applyCameraDistance();eq(fitted.samples(),1);eq(fitted.look(),1);close(fitted.camera.position.x,-5);wheel(fitted.c,-1);eq(fitted.samples(),1);eq(fitted.look(),1);close(fitted.camera.position.x,-4.55);
}
const spec=fs.readFileSync(file.replace(/\.ts$/,'-surface-zoom-407-hf2.spec.ts'),'utf8');for(const code of [source,spec])eq(ts.transpileModule(code,{reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).diagnostics.length,0);
console.log(`PASS GENESIS 40.7-HF2/HF3: ${count} comprobaciones (métodos reales, dobles de cámara; sin WebGL).`);
