'use strict';
// CPU contracts and actual GLSL assembly with explicit Three doubles. No WebGL requirement.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');
const dir=path.resolve(__dirname,'../src/app/presentation/system');let count=0;
const ok=(x,m)=>{assert.ok(x,m);count++},eq=(x,y)=>{assert.deepEqual(x,y);count++},near=(x,y,e=1e-8)=>ok(Math.abs(x-y)<=e,`${x} != ${y}`);
const compile=(s,file)=>{const r=ts.transpileModule(s,{fileName:file,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});eq((r.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);return r.outputText};
class Vec{constructor(x=0,y=0,z=0,w=0){this.set(x,y,z,w)}set(x,y,z,w=0){Object.assign(this,{x,y,z,w});return this}setComponent(i,v){this[['x','y','z','w'][i]]=v;return this}getComponent(i){return this[['x','y','z','w'][i]]}applyMatrix4(m){const e=m.elements,x=this.x,y=this.y,z=this.z;return this.set(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14])}}
class Color{constructor(...v){this.v=v}}
class Material{constructor(options={}){Object.assign(this,options);this.userData={};this.onBeforeCompile=()=>{};this.customProgramCacheKey=()=> 'original';}}
const chunk=`vec3 geometryPosition = -vViewPosition;\nIncidentLight directLight;\n#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )\ngetPointLightInfo(pointLights[0], geometryPosition, directLight);\n#endif`;
const three={Vector2:Vec,Vector3:Vec,Vector4:Vec,Color,ShaderMaterial:Material,MeshStandardMaterial:Material,ShaderChunk:{lights_fragment_begin:chunk}};
const old=Module._load,oldExt=require.extensions['.ts'];Module._load=function(name,...args){return name==='three'?three:old.call(this,name,...args)};require.extensions['.ts']=(mod,file)=>mod._compile(compile(fs.readFileSync(file,'utf8'),file),file);
try{
 const bind=require(path.join(dir,'system-scene-eclipse-binding-orbvis1r8.ts')),atm=require(path.join(dir,'system-scene-atmosphere-material.ts')),geo=require(path.join(dir,'system-scene-eclipses-orbvis1r8.ts')),v2=require(path.join(dir,'system-scene-v2-body-lighting.ts'));
 const binding=bind.createEclipseBindingR8();const sphere=(id,center,radius)=>({id,center,radius});const planet=sphere('p',[0,0,-10],1),star=sphere('A',[100,0,90],.1),moon=sphere('m',[5,0,-4],.13),starB=sphere('B',[-100,0,-10],.1),starC=sphere('C',[0,100,-10],.1);
 const I={elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]};
 bind.updateEclipseBindingR8(binding,planet,[star,starB,starC],[planet,moon],I,[]);eq(binding.receiverRadius.value,1);
 const shell=new Material({vertexShader:atm.ATMOSPHERE_VERTEX_SHADER_V1,fragmentShader:atm.ATMOSPHERE_FRAGMENT_SHADER_V1,uniforms:{}});bind.installEclipseAtmosphereR8(shell,binding);
 eq(shell.uniforms.uGenesisR8ReceiverRadius,binding.receiverRadius);ok(shell.fragmentShader.includes('genesisR8Transmissions(genesisHF2OpticalPoint(vGenesisR8Position))'));ok(shell.fragmentShader.includes('genesisTint *= genesisAlpha / hf2CompositeAlpha;'));ok(shell.fragmentShader.includes('any(lessThan(genesisR8Weights, uGenesisLightWeights))'));ok(shell.fragmentShader.includes('smoothstep(hf2Radius, hf2Radius*1.025, hf2Impact)'));ok(shell.fragmentShader.includes('uGenesisLightDirectionsView[2]'));ok(shell.fragmentShader.includes('genesisRayDepth'));eq(shell.fragmentShader.match(/genesisR8Transmissions\(genesisHF2OpticalPoint/g).length,1);
 bind.updateEclipseBindingR8(binding,{...planet,radius:2},[star],[moon],I,[]);eq(shell.uniforms.uGenesisR8ReceiverRadius.value,2);
 const moonShell=new Material({vertexShader:atm.ATMOSPHERE_VERTEX_SHADER_V1,fragmentShader:'uniform vec3 uGenesisLightWeights;\nvoid main() { float genesisMoonDay=0.0; float genesisAlpha=mix(0.08, 1.0, genesisMoonDay); gl_FragColor=vec4(genesisAlpha); }',uniforms:{}});bind.installEclipseAtmosphereR8(moonShell,binding);ok(moonShell.fragmentShader.includes('genesisR8Transmissions(vGenesisR8Position)'));ok(!moonShell.fragmentShader.includes('genesisHF2OpticalPoint'));ok(!('uGenesisR8ReceiverRadius' in moonShell.uniforms));
 const frag='#include <common>\nvoid main(){\n#include <lights_fragment_begin>\n#include <lights_fragment_end>\n#include <opaque_fragment>\n}',vert='#include <common>\n#include <defaultnormal_vertex>';
 for(const multiple of [false,true])for(const optical of [false,true])for(const enabled of [false,true]){
  const light={...v2.createV2BodyLightBinding(multiple,enabled),planetOpticalLayerHF2:optical},mat=new Material(),shader={uniforms:{},fragmentShader:frag,vertexShader:vert};atm.installSystemSceneDayNightMaterialV1(mat,v2.v2SmallBodyDayNightProfile(true),light);mat.onBeforeCompile(shader,{});
  eq(shader.fragmentShader.includes('genesisHF2OpticalPoint'),optical&&enabled);eq('uGenesisR8ReceiverRadius' in shader.uniforms,optical&&enabled);eq(mat.customProgramCacheKey().includes('HF2-OPTICAL'),optical&&enabled);
  if(enabled){ok(shader.fragmentShader.includes(optical?'genesisR8Transmissions(genesisHF2OpticalPoint(geometryPosition))':'genesisR8Transmissions(geometryPosition)'));ok(shader.fragmentShader.includes(multiple?'weight *= genesisR8T[genesisR7Index]':'directLight.color *= genesisR8T.x'));}
 }
 // Independent ray-sphere reference: verify both shell faces / different radii
 // agree at the visible core; tangent extension continuous at the silhouette.
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),mul=(a,k)=>a.map(x=>x*k),sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),norm=a=>Math.hypot(...a),unit=a=>mul(a,1/norm(a));
 const point=(p,c,r)=>{const ray=unit(p),along=dot(ray,c),offset=sub(mul(ray,along),c),impact=norm(offset);return impact<=r?sub(add(c,offset),mul(ray,Math.sqrt(Math.max(0,(r-impact)*(r+impact))))):add(c,mul(offset,r/impact));};
 for(const distance of [2,10,100,10000])for(const radius of [.1,1])for(const fraction of [0,.2,.6,.999,1,1.001,1.025]){
  const c=[0,0,-distance],theta=Math.asin(radius*fraction/distance),ray=[Math.sin(theta),0,-Math.cos(theta)],p=point(ray,c,radius);near(norm(sub(p,c)),radius,1e-8);const other=point(mul(ray,distance+radius),c,radius);for(let i=0;i<3;i++)near(p[i],other[i],1e-6);if(fraction<=1){near(dot(unit(p),ray),1);ok(dot(p,ray)<=dot(c,ray)+1e-6);}
 }
 // Extinction cannot expose the base image; attenuated premultiplied scatter
 // remains identical after the alpha compensation, for each RGB component.
 for(const a of [.05,.2,.7,.82])for(const t of [0,.1,.5,1])for(const disk of [0,.25,1]){const e=a*t,composite=e+(a-e)*disk;const color=.8,after=composite>e?color*e/composite:color;near(after*composite,color*e);ok(composite>=e);if(t===1){eq(composite,a);eq(after,color);}}
 const scene=fs.readFileSync(path.join(dir,'system-scene.ts'),'utf8');const clouds=scene.slice(scene.indexOf('function cloudLayerMeshOrNull('),scene.indexOf('function atmosphereLayerMeshOrNull('));eq((clouds.match(/planetOpticalLayerHF2: true/g)||[]).length,2);eq((scene.match(/planetOpticalLayerHF2: true/g)||[]).length,2);
 if(process.env.GENESIS_HF2_SHADER_DUMP)fs.writeFileSync(process.env.GENESIS_HF2_SHADER_DUMP,JSON.stringify({vertex:shell.vertexShader,fragment:shell.fragmentShader,baseVertex:atm.ATMOSPHERE_VERTEX_SHADER_V1,baseFragment:atm.ATMOSPHERE_FRAGMENT_SHADER_V1,projection:bind.ECLIPSE_OPTICAL_PROJECTION_GLSL_HF2,eclipse:geo.ECLIPSE_GLSL_R8}));
 console.log(`ORBVIS.2-HF2: ${count} comprobaciones CPU y ensamblado GLSL con dobles superadas.`);
}finally{Module._load=old;if(oldExt)require.extensions['.ts']=oldExt;else delete require.extensions['.ts'];}
