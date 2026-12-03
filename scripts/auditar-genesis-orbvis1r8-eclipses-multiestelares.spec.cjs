'use strict';
// CPU, actual production method and shader assembly with explicit doubles.
// This is NOT a GPU shader compilation or a measurement of WebGL performance.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');
const dir=path.resolve(__dirname,'../src/app/presentation/system');let count=0;
const ok=(x,msg)=>{assert.ok(x,msg);count++},eq=(x,y)=>{assert.deepEqual(x,y);count++},near=(x,y,e=1e-8)=>ok(Math.abs(x-y)<=e,`${x} != ${y}`);
const transpile=(src,file='audit.ts')=>{const out=ts.transpileModule(src,{fileName:file,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});eq((out.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);return out.outputText;};
class Vec {constructor(x=0,y=0,z=0,w=0){this.set(x,y,z,w)}set(x,y,z=0,w=0){Object.assign(this,{x,y,z,w});return this}copy(v){return this.set(v.x,v.y,v.z,v.w)}setComponent(i,v){this[['x','y','z','w'][i]]=v;return this}getComponent(i){return this[['x','y','z','w'][i]]}toArray(){return [this.x,this.y,this.z]}applyMatrix4(m){const e=m.elements,x=this.x,y=this.y,z=this.z;return this.set(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14])}transformDirection(m){const e=m.elements,x=this.x,y=this.y,z=this.z;this.set(e[0]*x+e[4]*y+e[8]*z,e[1]*x+e[5]*y+e[9]*z,e[2]*x+e[6]*y+e[10]*z);const l=Math.hypot(this.x,this.y,this.z)||1;return this.set(this.x/l,this.y/l,this.z/l)}}
class Color {constructor(...v){this.v=v}}
class Material{constructor(options={}){Object.assign(this,options);this.userData={};this.onBeforeCompile=()=>{};this.customProgramCacheKey=()=> 'original';}}
const chunk=`vec3 geometryPosition = -vViewPosition;\nIncidentLight directLight;\n#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )\ngetPointLightInfo(pointLights[0], geometryPosition, directLight);\n#endif`;
const three={Vector2:Vec,Vector3:Vec,Vector4:Vec,Color,ShaderMaterial:Material,MeshStandardMaterial:Material,ShaderChunk:{lights_fragment_begin:chunk}};
const old=Module._load,oldExt=require.extensions['.ts'];Module._load=function(name,...args){return name==='three'?three:old.call(this,name,...args)};require.extensions['.ts']=(mod,file)=>mod._compile(transpile(fs.readFileSync(file,'utf8'),file),file);
try{
 const geom=require(path.join(dir,'system-scene-eclipses-orbvis1r8.ts')),bind=require(path.join(dir,'system-scene-eclipse-binding-orbvis1r8.ts')),atm=require(path.join(dir,'system-scene-atmosphere-material.ts')),v2=require(path.join(dir,'system-scene-v2-body-lighting.ts'));
 const sphere=(id,x,y,z,radius)=>({id,center:[x,y,z],radius});
 const A=sphere('A',100,0,0,2),B=sphere('B',0,100,0,2),C=sphere('C',0,0,100,2),p=sphere('p',50,0,0,3),m=sphere('m',0,0,0,1),identity={elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]};
 const T=(point,src=A,occ=[p])=>geom.eclipseTransmissionR8(point,src,occ).transmission;
 eq(T(m.center),0);eq(T([0,12,0]),1);ok(T([0,6,0])>0&&T([0,6,0])<1);eq(T(m.center,A,[sphere('back',110,0,0,3)]),1);eq(T(m.center,A,[sphere('back',-20,0,0,3)]),1);
 eq(T(m.center,B),1);eq(T(m.center,C),1);eq(geom.eclipseTransmissionR8(m.center,A,[sphere('small',50,0,0,.2)]).kind,'ANNULAR');
 for(let k=0;k<200;k++){const y=k/10,t=T([0,y,0]);ok(t>=0&&t<=1);near(t,T([0,-y,0]));if(k>0)ok(t+1e-8>=T([0,(k-1)/10,0]));}
 // Localized penumbra on a planetary disk, not a whole-body multiplier.
 const small=sphere('moon',50,0,0,.4);ok(T([0,0,0],A,[small])<T([0,2,0],A,[small]));
 const occ=sphere('o',50,.5,0,.7),dup={...occ,id:'dup'},separate=sphere('other',50,-.5,0,.7);
 const single=T(m.center,A,[occ]);near(T(m.center,A,[occ,dup]),single,.005);eq(T(m.center,A,[occ,separate]),T(m.center,A,[separate,occ]));ok(T(m.center,A,[occ,separate])<=single);
 const starZ=sphere('Z',0,0,100,.001),ring={...sphere('r',0,0,50,5),normal:[0,0,1],bands:[{inner:1,outer:2,opacity:.6}]};
 near(geom.eclipseRingTransmissionR8([3,0,0],starZ,[ring]),.4);eq(geom.eclipseRingTransmissionR8([0,0,0],starZ,[ring]),1);
 for(const k of [.001,.25,1,10,1e6]){const scaled=b=>({...b,center:b.center.map(x=>x*k),radius:b.radius*k});near(T([0,6*k,0],scaled(A),[scaled(p)]),T([0,6,0]));}
 const objects=Array.from({length:350},(_,i)=>sphere(String(i),i%101,Math.sin(i)*50,Math.cos(i)*20,1+i%3));const index=new geom.EclipseIndexR8(objects);
 for(let i=0;i<80;i++){const r=sphere('receiver',i,i%8,i%11,1+i%3);eq(geom.eclipseCandidatesR8(r,A,index.query(r,A)),geom.eclipseCandidatesR8(r,A,objects));}
 const binding=bind.createEclipseBindingR8(),all=[A,B,C,p,m];bind.updateEclipseBindingR8(binding,m,[A,B,C],new geom.EclipseIndexR8(all),identity,['A']);
 const before=new Vec(1,.08,.03),after=bind.eclipsePointWeightsR8(binding,new Vec(),before,new Vec());eq(after.toArray(),[0,.08,.03]);eq(before.toArray(),[1,.08,.03]);eq(binding.homeSlots.x,0);
 const rotated={elements:[0,1,0,0,-1,0,0,0,0,0,1,0,100,-50,20,1]};bind.updateEclipseBindingR8(binding,m,[A,B,C],all,rotated,['A']);eq(bind.eclipsePointWeightsR8(binding,new Vec(100,-50,20),before,new Vec()).toArray(),after.toArray());
 // Actual production update (extracted method, test-only Three doubles).
 const src=fs.readFileSync(path.join(dir,'system-scene.ts'),'utf8'),ast=ts.createSourceFile('scene.ts',src,ts.ScriptTarget.Latest,true),klass=ast.statements.find(n=>ts.isClassDeclaration(n)&&n.name?.text==='ThreeSystemSceneRuntime');
 const method=name=>{const n=klass.members.find(n=>ts.isMethodDeclaration(n)&&n.name.getText(ast)===name);ok(n,`production method ${name}`);return n};
 const run=new Function('THREE','EclipseIndexR8','updateEclipseBindingR8',transpile(`function update(){${method('updateEclipsesORBVIS1R8').body.getText(ast).slice(1,-1)}}`)+ ';return update;')(three,geom.EclipseIndexR8,bind.updateEclipseBindingR8);
 const runtime={layerVisibility:{moons:true},eclipseEnabledORBVIS1R8:()=>true,currentSnapshot:{stars:[A,B,C]},eclipseSceneSpheresR8:()=>all,bodyLightBindings:new Map([['m',{eclipseORBVIS1R8:binding}]]),orbvis1r7PhysicalByBody:new Map([['m',[{starId:'A'},{starId:'B'},{starId:'C'}]]]),orbitalHomeStars389:new Map([['m',['A']]]),camera:{matrixWorldInverse:identity},eclipseRingBindingsR8:new Map(),eclipseArtificialBindingsR8:new Map()};run.call(runtime);eq(binding.centerTransmission.toArray(),[0,1,1]);
 const frag='#include <common>\nvoid main(){\n#include <lights_fragment_begin>\n#include <lights_fragment_end>\n#include <opaque_fragment>\n}',vert='#include <common>\n#include <defaultnormal_vertex>';
 for(const multiple of [false,true])for(const city of [false,true]){
  const light=v2.createV2BodyLightBinding(multiple,true),mat=new Material();atm.installSystemSceneDayNightMaterialV1(mat,v2.v2SmallBodyDayNightProfile(true),light,city?{}:null);
  const shader={uniforms:{},fragmentShader:frag,vertexShader:vert};mat.onBeforeCompile(shader,{});ok(shader.fragmentShader.includes('genesisR8Transmissions(geometryPosition)'));ok(shader.fragmentShader.includes(multiple?'weight *= genesisR8T[genesisR7Index]':'directLight.color *= genesisR8T.x'));eq(shader.uniforms.uGenesisR8Counts.value,light.eclipseORBVIS1R8.counts);ok(mat.customProgramCacheKey().includes('ORBVIS1R8-ECLIPSE'));if(city)ok(shader.fragmentShader.includes('genesisHomeDay0 *= genesisR8T'));
  const atmosphere=new Material({vertexShader:atm.ATMOSPHERE_VERTEX_SHADER_V1,fragmentShader:atm.ATMOSPHERE_FRAGMENT_SHADER_V1,uniforms:{}});bind.installEclipseAtmosphereR8(atmosphere,light.eclipseORBVIS1R8);ok(atmosphere.fragmentShader.includes('genesisR8Weights'));ok(atmosphere.vertexShader.includes('vGenesisR8Position=genesisViewPosition.xyz'));
 }
 const large=sphere('large',10,0,0,5),annular=sphere('near',5,0,0,1);
 const cap=geom.eclipseTransmissionR8([0,0,0],large,[annular]);near(cap.transmission,1-(1-Math.cos(Math.asin(.2)))/(1-Math.cos(Math.asin(.5))));
 const overfull=Array.from({length:20},(_,i)=>sphere('crowd'+i,50,(i-10)*.15,0,.7));bind.updateEclipseBindingR8(binding,m,[A],overfull,identity,['A']);eq(binding.counts.x,geom.ECLIPSE_MAX_OCCULTORS_R8);eq(binding.diagnostics[0].discardedCount,12);
 const legacy=v2.createV2BodyLightBinding(true,false),legacyMat=new Material(),legacyShader={uniforms:{},fragmentShader:frag,vertexShader:vert};atm.installSystemSceneDayNightMaterialV1(legacyMat,v2.v2SmallBodyDayNightProfile(),legacy);legacyMat.onBeforeCompile(legacyShader,{});ok(!legacyShader.fragmentShader.includes('genesisR8T'),'R7 path lacks the eclipse multiplier');
 const patchRing=require(path.join(dir,'system-scene-orbital-surface-shadow-visciv6n.ts')).patchOrbitalSurfaceShadowShaderVISCIV6n;
 const eclipseLight=v2.createV2BodyLightBinding(true,true),eclipseMat=new Material(),eclipseShader={uniforms:{},fragmentShader:frag,vertexShader:vert};atm.installSystemSceneDayNightMaterialV1(eclipseMat,v2.v2SmallBodyDayNightProfile(),eclipseLight,{});eclipseMat.onBeforeCompile(eclipseShader,{});const patchedRing=patchRing(eclipseShader.fragmentShader);ok(patchedRing.includes('genesisR8T[iRingR8] *= 1.0 - 0.93'));ok(!patchedRing.includes('outgoingLight *= (1.0 - 0.93 * occlusion)'));
 const noEclipse=v2.createV2BodyLightBinding(false);eq(noEclipse.eclipseORBVIS1R8,undefined);ok(method('renderFrame').body.getText(ast).includes('this.updateEclipsesORBVIS1R8()'));ok(method('eclipseEnabledORBVIS1R8').body.getText(ast).includes('orbitalLayoutORBVIS1'));ok(method('addPlanet').body.getText(ast).includes('this.eclipseEnabledORBVIS1R8()'));ok(method('addMoon').body.getText(ast).includes('this.eclipseEnabledORBVIS1R8()'));ok(method('addMinorBody').body.getText(ast).includes('this.eclipseEnabledORBVIS1R8()'));
 console.log(`ORBVIS.1R8: ${count} comprobaciones CPU, índice espacial, controlador y ensamblado GLSL con dobles superadas.`);
}finally{Module._load=old;if(oldExt)require.extensions['.ts']=oldExt;else delete require.extensions['.ts'];}
