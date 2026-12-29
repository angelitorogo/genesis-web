'use strict';
// CPU regression: actual shader composers (no WebGL), projected scale math,
// and scope/order contracts in the production code. Not a visual certification.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),p=path.join(root,'src/app/presentation');
const read=name=>fs.readFileSync(path.join(p,name),'utf8');
let checks=0;
const ok=(v,m)=>{assert.ok(v,m);checks++};const eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++};
const near=(a,b)=>ok(Math.abs(a-b)<1e-10*Math.max(1,Math.abs(a),Math.abs(b)),`${a} != ${b}`);
function ast(s){return ts.createSourceFile('audit.ts',s,ts.ScriptTarget.Latest,true);}
function compile(s){const o=ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});eq(o.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);return o.outputText;}
function load(s,stub){const m={exports:{}};new Function('require','exports','module',compile(s))(stub,m.exports,m);return m.exports;}
const material=read('infrastructure/colsurf-n2-hf9-lunar-material.ts');
const sky=read('infrastructure/colsurf-n1-local-night.ts');
const preview=read('scientific-body-preview/scientific-body-preview.ts');
const infra=read('infrastructure/vida38-infrastructure-render-38-6.ts');
const dayNight=read('system/system-scene-atmosphere-material.ts');
const parsed=ast(dayNight),patch=parsed.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='patchSystemSceneDayNightFragmentShaderV1');
ok(patch);
const day=load("const GLSL_COMMON_MARKER='#include <common>';const GLSL_OPAQUE_MARKER='#include <opaque_fragment>';"+patch.getText(parsed),()=>{throw Error('unexpected import')});
class Vector3{set(){return this;}}
class Color{set(){return this;}multiplyScalar(){return this;}setRGB(){return this;}copy(){return this;}}
class MeshStandardMaterial{constructor(){this.userData={};this.onBeforeCompile=()=>{};this.customProgramCacheKey=()=> 'baseline';}}
class Mesh{constructor(material){this.material=material;}traverse(f){f(this);}}
class ShaderMaterial{}
const three={Vector3,Color,MeshStandardMaterial,Mesh,ShaderMaterial};
const {hf9BindLunarMaterial}=load(material,name=>{eq(name,'three');return three;});
const term='genesisUrbanEmission * genesisUrbanVisibility * 2.30';
function fragment(host,city,skip=false){const m=new MeshStandardMaterial();if(skip)m.userData.genesisOrbitalHullLightHF2R2=true;
 m.onBeforeCompile=s=>{s.fragmentShader=day.patchSystemSceneDayNightFragmentShaderV1(s.fragmentShader,city)};
 hf9BindLunarMaterial(new Mesh(m),host);const s={uniforms:{},fragmentShader:'#include <common>\nvoid main(){\n#include <opaque_fragment>\n}'};m.onBeforeCompile(s,null);return {shader:s.fragmentShader,key:m.customProgramCacheKey()};}
for(const city of [true,false]){const original=fragment(false,city),host=fragment(true,city);
 eq(host.shader.replace('+'+term,''),original.shader,'Only urban contribution restored');
 ok(host.key!==original.key);eq(host.shader.includes('totalEmissiveRadiance+'+term),city);
 eq(original.shader.includes('totalEmissiveRadiance+'+term),false);
 eq(fragment(true,city,true),fragment(false,city,true),'Orbital hull material unchanged');
 if(city)ok(host.shader.indexOf('float genesisUrbanVisibility')<host.shader.indexOf('outgoingLight=hf9Contrast('));}
const visibility=load(read('infrastructure/vida38-colonial-night-visibility-38bis-t7r.ts'),()=>{});
// Extract the actual production scale expressions, and test that reprojecting
// the same body at different artificial sky depths preserves apparent pixels.
const parsedInfra=ast(infra);let update;
function walk(n){if(ts.isVariableDeclaration(n)&&n.name.getText(parsedInfra)==='updateColonialNightLighting386c3')update=n;ts.forEachChild(n,walk);}
walk(parsedInfra);ok(update&&update.initializer&&ts.isArrowFunction(update.initializer));
const lines=update.initializer.body.getText(parsedInfra);
const scale=lines.match(/const scaleHF4=[^;]+;/)[0],zoom=lines.match(/const zoomHF4=[^;]+;/)[0];
const body=lines.match(/const bodyPixels=[\s\S]*?;/)[0],sprite=lines.match(/sprite\.scale\.set\([^;]+;/)[0];
const sample=new Function('presentationScaleHF4','camera','bodyRadiusScene','heightPixelsT7r','distance','visibility','colonialNightGlowSceneSizeT7r',`${scale}${zoom}${body} const size=colonialNightGlowSceneSizeT7r(visibility.diameterPixels,distance,camera.fov,heightPixelsT7r);let local;const sprite={scale:{set(v){local=v;}}};${sprite}return {bodyPixels,local};`);
for(const viewport of [390,720,900,1440])for(const fov of [30,50,80])for(const zoom of [1,2,5])for(const d of [4,20,100])for(const s of [.00001,.001,.1,1,100,10000]){
 const camera={fov,zoom},vis=visibility.colonialNightVisibilityT7r(0,1,100);
 const projected=sample(s,camera,1,viewport,d*s,vis,visibility.colonialNightGlowSceneSizeT7r);
 near(projected.bodyPixels,viewport*zoom/(d*Math.tan(fov*Math.PI/360)));
 near(projected.local*s*viewport*zoom/(2*d*s*Math.tan(fov*Math.PI/360)),vis.diameterPixels);
 const legacy=sample(undefined,camera,1,viewport,d,vis,visibility.colonialNightGlowSceneSizeT7r);
 near(legacy.bodyPixels,viewport/(d*Math.tan(fov*Math.PI/360)));
 near(legacy.local,visibility.colonialNightGlowSceneSizeT7r(vis.diameterPixels,d,fov,viewport));
}
for(const exposure of [0,.25,.5,.75,1]){
 eq(visibility.colonialNightVisibilityT7r(exposure,-1,100).opacity,0);
 const v=visibility.colonialNightVisibilityT7r(exposure,1,100);ok(v.opacity>=0&&v.opacity<=1);
}
ok(sky.includes("if(moon.id==='host-planet'&&moon.createVisual!==undefined)instance.lighting=hf9BindLunarMaterial(instance.object,true)"));
const method=preview.slice(preview.indexOf('private createColonyHostVisualHF11('),preview.indexOf('private colonyHostPlanetHF11R1()'));
for(const marker of ['planet.infrastructurePlans?.length','appearance.nightLightsTexture','enableUrbanNightGpuHF4g','hostCivilHF4.updateProjectedDiameterPixels(pixels)','hostCivilHF4.updateColonialNightLighting386c3','...(hostCivilHF4?.resources??[])','hostEmissionTransmissionHF4=1-hostAtmosphericVeilHF1','light.transmission,0,1','mesh.visible=false','hostRemainingWeightsHF4,object.scale.x'])ok(method.includes(marker),marker);
ok(sky.indexOf('instance.updateOptics?.(lunarLights')<sky.indexOf('instance.object.scale.setScalar(projection.scale)'));
ok(sky.indexOf('instance.object.scale.setScalar(projection.scale)')<sky.indexOf('instance.updateDetailHF3(pixels)'));
for(const s of [preview,sky,infra])compile(s);
console.log(`PASS GENESIS 40.7-LUNARVIS.1-HF4: ${checks} comprobaciones CPU y de contratos (composición de shader, profundidad/escala óptica, alcance). Sin certificación WebGL.`);
