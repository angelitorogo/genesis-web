'use strict';
// CPU + actual composed ring GLSL. Optional isolated WebGL2 execution:
// node scripts/auditar-genesis-39-4-hf2r5.spec.cjs --chromium=/path/to/chromium
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const base=path.join(__dirname,'../src/app/presentation/system');let checks=0;
const ok=(x,m)=>{assert.ok(x,m);checks++;};const eq=(a,b)=>{assert.deepEqual(a,b);checks++;};
const cache=new Map();function load(n){if(cache.has(n))return cache.get(n);const m={exports:{}};cache.set(n,m.exports);const js=ts.transpileModule(fs.readFileSync(path.join(base,n+'.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;new Function('require','exports','module',js)(id=>['./system-scene-eclipses-orbvis1r8','./system-scene-orbital-irradiance-hf2r3'].includes(id)?load(id.slice(2)):{},m.exports,m);return m.exports;}
const r8=load('system-scene-eclipses-orbvis1r8'),hf=load('system-scene-orbital-hull-light-hf2r2'),atm=load('system-scene-atmosphere-material'),bind=load('system-scene-eclipse-binding-orbvis1r8');
const scene=fs.readFileSync(path.join(base,'system-scene.ts'),'utf8');
// Execute the actual ranking function from the scene (not a reimplementation).
const rankSource=scene.slice(scene.indexOf('function insertTopPlanetLightContribution('),scene.indexOf('function assignPlanetLightBindingView('));
const rank=new Function(ts.transpileModule(rankSource,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText+'\nreturn insertTopPlanetLightContribution;')();
const vec=()=>({value:null,copy(x){this.value=x.value;return this;}});
const flux=[0,0,0],dirs=[vec(),vec(),vec()],colors=[vec(),vec(),vec()],ids=['','',''];
for(const [id,f] of [['B',.2],['C',.1],['A',.8],['D',.3]])rank(flux,dirs,f,{value:id},colors,{value:'color-'+id},ids,id);
eq(ids,['A','D','B']);eq(dirs.map(v=>v.value),ids);eq(colors.map(v=>v.value),ids.map(id=>'color-'+id));
ok(scene.includes('this.planetLightTopColors, visualIlluminator?.color, rankedIdsHF2R5, star.id)'));
ok(scene.includes('const ringIds=rows?.map(row=>row.starId)??this.ringSourceSlotsHF2R5.get(id)??ids'));
ok(scene.includes('const source=byId.get(starId)'));
ok(scene.includes('updateEclipseBindingR8(eclipse,receiver,sources,index,this.camera.matrixWorldInverse,homes,false,rings);'));
ok(scene.includes('shadow.update(this.camera, this.layerVisibility.artificialSatellites);'));
const fragment='#include <common>\nvoid main(){\n#include <lights_fragment_begin>\n#include <lights_fragment_end>\n#include <opaque_fragment>\n}';
const chunk='IncidentLight directLight;\n#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )\npoint();\n#endif\n#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )\ndirectional();\n#endif';
const compose=(input,face)=>hf.patchOrbitalHullFragmentHF2R3(hf.patchOrbitalHullFragmentHF2R2(bind.patchEclipseStandardFragmentR8(atm.patchOrbvis1r7DirectLighting(atm.patchSystemSceneDayNightFragmentShaderV1(input),chunk),true,chunk)),face);
const metal=compose(fragment,2),lamp=hf.patchOrbitalLampFragmentHF2R3(fragment);
ok(metal.includes('genesisR8Transmissions(vHF2R5HullView)'));ok(metal.includes('weight *= genesisR8T[genesisR7Index];'));ok(metal.includes('if(uGenesisR8Sources[genesisR7Index].w<=0.0)weight=0.0;'));ok(metal.includes('outgoingLight-totalEmissiveRadiance'));ok(!metal.includes('float hf2r3Activation ='));ok(metal.includes('outgoingLight+=hf2r3Tint*hf2r3Radiance+hf2r3Bounce;'));
ok(lamp.includes('genesisR8Transmissions(vHF2R3LampView)'));ok(!lamp.includes('outgoingLight *'));ok(!lamp.includes('genesisHF2R3Activation('));
const sphere=(id,x,y,z,radius)=>({id,center:[x,y,z],radius});const host=sphere('host',0,0,0,1),a=sphere('A',100,0,0,1),b=sphere('B',-100,0,0,1),c=sphere('C',0,0,100,1),moon=sphere('moon',4,0,0,.2);
const tr=(point,star,occ=[host])=>r8.eclipseTransmissionR8(point,star,occ).transmission;
eq(tr([2,0,0],a),1);eq(tr([-2,0,0],a),0);eq(tr([-1.1,1.3,0],a),1);eq(tr([-2,0,0],b),1);eq(tr([-2,0,0],c),1);eq(tr([2,0,0],a,[host,moon]),0);
const testCases=[];
function testCase(label,p,n,stars,occ=[host],weights=[1,0,0]){testCases.push({label,p,n,stars,occ,weights,t:stars.map(s=>tr(p,s,occ))});}
testCase('direct', [2,0,0],[1,0,0],[a]);testCase('umbra',[-2,0,0],[1,0,0],[a]);testCase('night hemisphere outside shadow',[-1.1,1.3,0],[1,0,0],[a]);testCase('back face',[2,0,0],[-1,0,0],[a]);testCase('lunar eclipse',[2,0,0],[1,0,0],[a],[host,moon]);testCase('binary A blocked B visible',[-2,0,0],[-1,0,0],[a,b],[host],[.7,.3,0]);testCase('polar source',[-2,0,0],[0,0,1],[c]);testCase('no source',[2,0,0],[1,0,0],[],[host]);
for(const r of [1.5,2,3]){let umbra=0;for(let i=0;i<7200;i++){const angle=i*Math.PI/3600,p=[r*Math.cos(angle),r*Math.sin(angle),0];const t=tr(p,a);ok(t>=0&&t<=1);if(t===0)umbra++;}ok(umbra>0&&umbra<3600);}
for(let i=0;i<201;i++){const p=[-2,.94+i*.0006,0],t=tr(p,a);if(t>.04&&t<.96){testCase('penumbra',p,[1,0,0],[a]);break;}}
ok(testCases.some(t=>t.label==='penumbra'));
// Validate the composed shader's actual ring-specific code on a minimal BRDF
// surrogate. No Three.js or application render is implied by this optional test.
const chromium=process.argv.find(s=>s.startsWith('--chromium='))?.slice(11);
if(chromium){
 const os=require('node:os'),cp=require('node:child_process');
 const pre=`#version 300 es\nprecision highp float; precision highp int;\nout vec4 pixel; uniform int mode; uniform mat4 viewMatrix;\nstruct IncidentLight {vec3 color;vec3 direction;bool visible;};\nstruct ReflectedLight {vec3 directDiffuse;vec3 directSpecular;vec3 indirectDiffuse;vec3 indirectSpecular;};\nvoid RE_Direct(IncidentLight l,vec3 p,vec3 n,vec3 v,vec3 cc,vec3 material,inout ReflectedLight r){r.directDiffuse+=l.color*material*max(0.0,dot(n,l.direction));}\n`;
 const input=`#include <common>\nvoid main(){\nvec3 normal=normalize(vGenesisGeometricNormalView),vViewPosition=-vHF2R5HullView;\nvec3 geometryPosition=vec3(999.0),geometryNormal=normal,geometryViewDir=normalize(vViewPosition),geometryClearcoatNormal=normal,material=vec3(.11);\nvec4 diffuseColor=vec4(.22,.24,.26,1);\nReflectedLight reflectedLight=ReflectedLight(vec3(0),vec3(0),vec3(.05),vec3(.05));\n#include <lights_fragment_begin>\n#include <lights_fragment_end>\nvec3 totalEmissiveRadiance=vec3(.2);vec3 outgoingLight=reflectedLight.directDiffuse+reflectedLight.directSpecular+reflectedLight.indirectDiffuse+reflectedLight.indirectSpecular+totalEmissiveRadiance;\n#include <opaque_fragment>\n}`;
 const commonVertex=`#version 300 es\nprecision highp float;\nuniform vec3 testPoint,testNormal;\nout vec3 vHF2R5HullView,vGenesisGeometricNormalView,vHF2R3HullNormal,vHF2R3LampView;out vec2 vHF2R3HullUV;\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.0:-1.0,gl_VertexID==2?3.0:-1.0);gl_Position=vec4(p,0,1);vHF2R5HullView=testPoint;vGenesisGeometricNormalView=testNormal;vHF2R3HullNormal=vec3(0,1,0);vHF2R3HullUV=vec2(.5);vHF2R3LampView=testPoint;}`;
 const gpuMetal=pre+compose(input,2).replaceAll('varying ','in ').replace('#include <common>','').replace('#include <lights_fragment_end>','').replace('#include <opaque_fragment>','pixel=vec4(mode==1?genesisR8T:outgoingLight,1);');
 const gpuLamp=pre+hf.patchOrbitalLampFragmentHF2R3('#include <common>\nvoid main(){vec3 outgoingLight=vec3(.65,.75,.85);\n#include <opaque_fragment>\n}').replaceAll('varying ','in ').replace('#include <common>','').replace('#include <opaque_fragment>','pixel=vec4(outgoingLight,1);');
 const js=`const cases=${JSON.stringify(testCases)}, vs=${JSON.stringify(commonVertex)}, mf=${JSON.stringify(gpuMetal)},lf=${JSON.stringify(gpuLamp)};\n`+String.raw`
 try { const gl=document.querySelector('canvas').getContext('webgl2',{antialias:false});if(!gl)throw Error('WebGL2 unavailable');
 function compile(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 function program(f){const p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,vs));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
 const m=program(mf),l=program(lf);let count=0;const results={};
 function sample(p,c,mode,rot=false){gl.useProgram(p);const loc=n=>gl.getUniformLocation(p,n), v3=(n,v)=>gl.uniform3fv(loc(n),v),v4=(n,v)=>gl.uniform4fv(loc(n),v),f=(n,x)=>gl.uniform1f(loc(n),x);const rot3=v=>rot?[-v[1],v[0],v[2]]:v;
 const center=[0,0,-10],spheres=(s)=>[...rot3(s.center),s.radius];v3('testPoint',rot3(c.p).map((x,i)=>x+center[i]));v3('testNormal',rot3(c.n));v3('uGenesisR8CenterView',center);v3('uGenesisLightWeights',c.weights);v3('uHF2R3Irradiance',c.weights);gl.uniform1i(loc('mode'),mode);
 const source=[],occ=[],counts=[],directions=[],colors=[];
 for(let i=0;i<3;i++){const s=c.stars[i];source.push(...(s?spheres(s):[0,0,0,0]));counts.push(s?c.occ.length:0);for(let j=0;j<8;j++)occ.push(...(s&&c.occ[j]?spheres(c.occ[j]):[0,0,0,0]));directions.push(...(s?rot3(s.center):[1,0,0]));colors.push(1,1,1);}
 v4('uGenesisR8Sources[0]',source);v4('uGenesisR8Occultors[0]',occ);v3('uGenesisR8Counts',counts);f('uGenesisR8RingCount',0);v3('uGenesisLightDirectionsView[0]',directions);v3('uGenesisLightColors[0]',colors);v3('uHF2R3LampDirections[0]',directions);v3('uHF2R3LampColors[0]',colors);f('uGenesisNightFloor',.012);f('uGenesisTerminatorSoftness',.022);
 gl.uniformMatrix4fv(loc('viewMatrix'),false,rot?[0,1,0,0,-1,0,0,0,0,0,1,0,0,0,0,1]:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);gl.drawArrays(gl.TRIANGLES,0,3);const pix=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pix);if(gl.getError()!==0)throw Error('WebGL error');return Array.from(pix).slice(0,3).map(x=>x/255);}
 for(const c of cases){const a=sample(m,c,1),b=sample(m,c,1,true);for(let i=0;i<c.t.length;i++){if(Math.abs(a[i]-c.t[i])>.015||Math.abs(b[i]-c.t[i])>.015)throw Error(c.label+': GPU transmission '+a+' vs CPU '+c.t);count+=2;}results[c.label]={metal:sample(m,c,0),lamp:sample(l,c,0)};}
 const peak=v=>Math.max(...v);if(peak(results.direct.metal)<3*peak(results.umbra.metal))throw Error('insufficient metal contrast');if(peak(results.umbra.metal)>.075)throw Error('shadow metal too bright');if(peak(results['lunar eclipse'].metal)>.075)throw Error('moon shadow too bright');if(peak(results['no source'].metal)>.075)throw Error('missing source created a fake sun');if(peak(results['binary A blocked B visible'].metal)<=peak(results.umbra.metal))throw Error('secondary star lost');for(const r of Object.values(results))if(Math.abs(r.lamp[0]-.65)>.01||Math.abs(r.lamp[2]-.85)>.01)throw Error('intrinsic lamp changed');count+=5+Object.keys(results).length;
 document.body.textContent='HF2R5_GPU_OK '+JSON.stringify({count,results});
 }catch(e){document.body.textContent='HF2R5_GPU_FAIL '+e.message;}`;
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hf2r5-'));try{const file=path.join(dir,'test.html');fs.writeFileSync(file,`<canvas width="1" height="1"></canvas><script>${js}</script>`);const run=cp.spawnSync(chromium,['--headless','--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--dump-dom',file],{encoding:'utf8',timeout:45000,maxBuffer:4e6});const match=run.stdout?.match(/HF2R5_GPU_OK (\{[^<]+\})/);if(!match)throw Error(run.stdout+'\n'+run.stderr);console.log('WebGL2 aislado: '+match[1]);}finally{fs.rmSync(dir,{recursive:true,force:true});}
}
console.log(`HF2R5: ${checks} comprobaciones CPU y de composición de shaders. ${chromium?'WebGL2 aislado ejecutado.':'WebGL2 opcional no ejecutado.'} Angular/Three.js completos requieren el proyecto instalado.`);
