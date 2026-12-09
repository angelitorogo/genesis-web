/* Portable numerical and water mesh contract audit; does not execute WebGL. */
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const ts=require('typescript');
const dir=path.join(__dirname,'../src/app/presentation/infrastructure');
let count=0;const check=(condition,message)=>{assert.ok(condition,message);count++;};
const near=(a,b,tol=1e-10)=>check(Math.abs(a-b)<=tol,`${a} != ${b}`);
const cache=new Map();
function load(name){if(cache.has(name))return cache.get(name);const mod={exports:{}};cache.set(name,mod.exports);const source=fs.readFileSync(path.join(dir,name+'.ts'),'utf8');const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});assert.equal(compiled.diagnostics.length,0);new Function('module','exports','require',compiled.outputText)(mod,mod.exports,id=>id==='three'?three:load(id.replace(/^\.\//,'')));return mod.exports;}
class Vector3{constructor(x=0,y=0,z=0){this.set(x,y,z);}set(x,y,z){Object.assign(this,{x,y,z});return this;}length(){return Math.hypot(this.x,this.y,this.z);}applyMatrix4(m){this.x+=m.x||0;this.y+=m.y||0;this.z+=m.z||0;return this;}}
class Attr{constructor(values,size){this.array=Float32Array.from(values);this.itemSize=size;this.count=values.length/size;}getX(i){return this.array[i*this.itemSize];}getY(i){return this.array[i*this.itemSize+1];}getZ(i){return this.array[i*this.itemSize+2];}clone(){return new Attr(this.array,this.itemSize);}}
class Geometry{constructor(){this.attrs={};this.index=null;}setAttribute(n,v){this.attrs[n]=v;return this;}getAttribute(n){return this.attrs[n];}setIndex(i){this.index=Array.isArray(i)?new Attr(i,1):i;return this;}getIndex(){return this.index;}computeVertexNormals(){this.normals=true;}dispose(){this.disposed=true;}}
class Color{constructor(v){this.value=v;}lerp(){return this;}copy(c){this.value=c.value;return this;}set(v){this.value=v;return this;}}
class Material{constructor(options){Object.assign(this,options);}dispose(){this.disposed=true;}}
class Mesh{constructor(geometry,material){Object.assign(this,{geometry,material});}}
const three={Vector3,BufferGeometry:Geometry,Float32BufferAttribute:Attr,Color,MeshStandardMaterial:Material,Mesh,FrontSide:0,MathUtils:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))}};
const f=load('colsurf-aqua1-field'),w=load('colsurf-aqua1-water');
const width=65,height=32,mask=Uint8Array.from({length:64*height},(_,i)=>i%64<32?1:2),full=Uint8Array.from({length:width*height},(_,i)=>i%width%64<32?1:2);
const a=f.aqua1AtlasSampler({width,height,mask}),b=f.aqua1AtlasSampler({width,height,mask:full});check(a(.25,.5)>0);check(a(.75,.5)<0);check(!f.aqua1AtlasSampler({width,height,mask:new Uint8Array(width*height).fill(2)}));
for(let i=0;i<256;i++){const u=i/256;near(a(u,.5),b(u,.5));near(a(u,.5),a(u+1,.5));}
check(f.aqua1AtlasRegion({width,height,mask},.25,.5)==='OPEN_WATER');
for(let i=0;i<300;i++){const x=i*.001,l=f.aqua1SeaLevel(x,0,{x:0,y:-1,z:0},1,0);near(x*x+(l+1)**2,1);check(f.aqua1BedHeight(l,2,i,.001)<l);check(f.aqua1BedHeight(l,-2,i,.001)>l);near(f.aqua1BedHeight(l,0,i,.001),l);}
check(f.aqua1Classify(1,[-1,1])==='MIXED');check(f.aqua1Classify(3,[3,4])==='DEEP');
const bounds={minX:-1,maxX:1,minZ:-.5,maxZ:.5,minY:0};const bed=(x,z)=>-2+x*.1+z*.1;
const d=f.aqua1Deck(bounds,1,()=>0,bed,true);check(d.top>0);near(d.lift,d.top);for(const s of d.supports){check(s.bottom<=bed(s.x,s.z));near(s.top,d.top-d.thickness);}
const deep=f.aqua1Deck(bounds,1,()=>0,()=>-9,true);check(deep.floating);check(deep.supports.every(s=>s.bottom<0&&s.bottom>-9));check(f.aqua1Deck(bounds,1,()=>0,()=>null,true)===null);
check(f.aqua1WetFootprint(bounds,x=>x-.7));check(!f.aqua1WetFootprint(bounds,()=>-1));const tiles=f.aqua1DeckTiles([{...bounds,minX:.5}],d,1,true);check(tiles.length>0&&tiles.every(t=>t.maxX>.475));
near(f.aqua1Opacity(0,1),0);check(f.aqua1Opacity(4,1)>.99);check(f.aqua1Opacity(.1,.2)>f.aqua1Opacity(.1,1));near(f.aqua1TimePhase(-1),86399);near(f.aqua1TimePhase(86401),1);
// Actual geography & water module, using deliberately minimal Three doubles.
const map={userData:{genesisAqua1ClassAtlas:{width,height,mask:new Uint8Array(width*height).fill(1)}},image:{data:new Uint8Array(width*height*4).fill(180),width,height},flipY:true};
const geo=w.aqua1Geography(map,{y:1},new Vector3(0,-1,0),1,.001);check(geo.centreWet);check(geo.colorAt(0,0)==='#b4b4b4');
const terrain=new Geometry().setAttribute('position',new Attr([0,-.01,0,.01,-.02,0,0,.01,.01],3)).setIndex(new Attr([0,2,1],1));
const site={children:[],add(m){this.children.push(m);},remove(m){this.children=this.children.filter(x=>x!==m);}};
const water=w.aqua1Water(terrain,geo,.001,site,'#226699',true);check(site.children[0]===water.mesh);check(water.mesh.geometry!==terrain);
const inland=w.aqua1Water(terrain,{...geo,hydrologyAt39:()=>({kind:'INLAND_WATER',waterAreaFraction01:.001})},.001,site,'#226699',true);
const ia=inland.mesh.geometry,oa=water.mesh.geometry;
check(Array.from(ia.getIndex().array).join(',')===Array.from(oa.getIndex().array).join(','),'39.3: identical indices');
check(Array.from(ia.getAttribute('position').array).join(',')===Array.from(oa.getAttribute('position').array).join(','),'39.3: identical positions');
check(Array.from(ia.getAttribute('aquaDepth').array).join(',')===Array.from(oa.getAttribute('aquaDepth').array).join(','),'39.3: identical depths');
for(const i of ia.getIndex().array)near(ia.getAttribute('aquaExposure39').getX(i),.42,1e-6);
inland.dispose();check(site.children.length===1,'39.3: inland mesh disposed');
const p=water.mesh.geometry.getAttribute('position'),depth=water.mesh.geometry.getAttribute('aquaDepth');for(let i=0;i<3;i++)near(p.getY(i),geo.level(p.getX(i),p.getZ(i)),1e-8);check(depth.getX(0)>0&&depth.getX(1)>0&&depth.getX(2)<0);check(p.count===5,"two shared shore intersections");check(water.mesh.geometry.getIndex().array.every(i=>depth.getX(i)>=0),"no dry vertex in the rendered indices");
const shader={uniforms:{},vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>\n#include <normal_fragment_maps>\n#include <opaque_fragment>'};water.mesh.material.onBeforeCompile(shader);check(shader.fragmentShader.includes('discard'));check(shader.fragmentShader.includes('outgoingLight'));check(shader.vertexShader.includes('position.xz/aquaFootprint'));
const before=Array.from(p.array);water.update(12,new Color('#123456'));const time=shader.uniforms.aquaTime.value;water.update(86412,new Color('#123456'));near(time,shader.uniforms.aquaTime.value);water.update(-12,null);check(shader.uniforms.aquaTime.value>time);check(shader.uniforms.aquaSky.value.value===0);check(before.every((v,i)=>v===p.array[i]));water.dispose();water.dispose();check(site.children.length===0&&water.mesh.geometry.disposed&&water.mesh.material.disposed);
// HF1R1: a full native polar mesh, with the same ring/sector counts as
// colsurf6-native-patch. Fail immediately if water starts a raycast.
three.Raycaster=class {constructor(){throw new Error('Forbidden water construction raycaster');}};
const rings=126,sectors=168,vertices=[0,-.004,0],triangles=[];
for(let r=1;r<=rings;r++)for(let j=0;j<sectors;j++){
 const a=j*2*Math.PI/sectors,rad=r*.001;
 vertices.push(rad*Math.cos(a),-.004+.002*Math.sin(a),rad*Math.sin(a));
}
for(let j=0;j<sectors;j++)triangles.push(0,1+(j+1)%sectors,1+j);
for(let r=0;r<rings-1;r++)for(let j=0;j<sectors;j++){
 const a=1+r*sectors+j,b=1+r*sectors+(j+1)%sectors,c=a+sectors,d=b+sectors;
 triangles.push(a,b,c,b,d,c);
}
let accesses=0,levelCalls=0;
class CountedAttr extends Attr{
 getX(i){accesses++;return super.getX(i);}
 getY(i){accesses++;return super.getY(i);}
 getZ(i){accesses++;return super.getZ(i);}
}
const native=new Geometry().setAttribute('position',new CountedAttr(vertices,3)).setIndex(new Attr(triangles,1));
const n=vertices.length/3,fullGeo={...geo,level(x,z){levelCalls++;return -.1*(x*x+z*z);}};
const t0=performance.now();const big=w.aqua1Water(native,fullGeo,.001,site,'#226699',true);const elapsed=performance.now()-t0;
check(big.mesh.geometry.getAttribute('position').count===n,'native vertex count preserved');
check(big.mesh.geometry.getIndex().count===triangles.length,'native triangle count preserved');
check(accesses===3*n,'exactly three coordinate reads per vertex');check(levelCalls===n,'one water level evaluation per vertex');
check(big.mesh.geometry.getIndex().array.every((v,i)=>v===triangles[i]),'exact topology preserved');
const opt={uniforms:{},vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>\n#include <normal_fragment_maps>\n#include <opaque_fragment>'};big.mesh.material.onBeforeCompile(opt);
check(opt.fragmentShader.includes('fwidth(phase)'),'screen-space wave attenuation');
check(opt.fragmentShader.indexOf('aquaSlopeHF1R1=')<opt.fragmentShader.indexOf('discard;'),'derivatives evaluated before discard');
check(!opt.fragmentShader.includes('dFdx(h)'),'no aliased finite differences of height');

console.log(`HF1R1: ${n} vertices, ${triangles.length/3} triangles, ${accesses} reads, ${levelCalls} levels, zero raycasts. CPU double: ${elapsed.toFixed(2)} ms (not WebGL).`);
console.log(`COLSURF.AQUA.1: ${count} comprobaciones superadas (matemáticas y dobles de geometría/material; no GPU).`);

// HF1R2: optical filtering, using the actual injected source and an independent
// numeric reference of the slope-variance and highlight transfer functions.
const patch={uniforms:{},vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <normal_fragment_maps>\n#include <opaque_fragment>'};
big.mesh.material.onBeforeCompile(patch);
const glsl=patch.fragmentShader;
check(glsl.includes('lostVariance+=.5*amplitude*amplitude*(1.0-band*band)'),'unresolved waves retain slope variance');
check(glsl.includes('roughnessFactor=aquaFilteredRoughness(max(.24,roughnessFactor),aquaLostVariance)'),'variance connected to actual PBR roughness');
check(glsl.includes('alpha*alpha+8.0*max(0.0,lostVariance)'),'roughness equation contract');
check(glsl.includes('outgoingLight+=aquaSpecularShoulder(reflectedLight.directSpecular)-reflectedLight.directSpecular;'),'only direct specular compressed');
check(glsl.includes('excess/(1.0+excess/1.5)'),'continuous shoulder equation');
const amplitudes=[...glsl.matchAll(/aquaSlope\(aq,vec2\([^)]+\),[-\d.]+,(\.[\d]+),aquaLostVariance\)/g)].map(m=>Number(m[1]));
check(amplitudes.length===7,'all seven bands contribute');
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const base=.24,total=amplitudes.reduce((v,a)=>v+.5*a*a,0);
let last=base;
for(let i=0;i<=1000;i++){
 const w=1-smooth(.35,2.4,i*3/1000);
 const retained=total*w*w,missing=total*(1-w*w);
 near(retained+missing,total);
 const r=Math.min(.48,Math.sqrt(Math.sqrt(base**4+8*missing)));
 check(Number.isFinite(r)&&r>=last-1e-12&&r<=.48,'continuous monotonic roughness');
 check(r-last<.002,'no abrupt change when bands fade');last=r;
}
check(last>.35,'unresolved water keeps perceptible roughness');
const shoulder=p=>Math.min(p,1)+Math.max(p-1,0)/(1+Math.max(p-1,0)/1.5);
let prev=0;
for(let i=0;i<=1000;i++){
 const p=i*.05,q=shoulder(p);
 check(q>=prev&&q<=p+1e-12&&q<2.5,'bounded monotonic specular response');
 if(p<=1)near(q,p);prev=q;
}
near((shoulder(1+1e-6)-shoulder(1))/1e-6,1,1e-5);
big.dispose();check(site.children.length===0);
console.log(`HF1R2: roughness ${base.toFixed(3)} -> ${last.toFixed(3)}; all AQUA numerical/source checks: ${count}. No GLSL/WebGL execution.`);

// HF1R3-HF1: finite-disc visibility and strict optional angular radius cases.
const horizon=height=>({elevations:new Float64Array(64).fill(height),minimum:height,maximum:height,elevationAt:()=>height});
const star={x:0,y:Math.sin(.055),z:Math.cos(.055),weight01:1,directTransmissionHF14:1,angularRadiusRadians:.02};
const exposure=w.aqua1ReflectionExposure;
near(exposure(horizon(.2),[star]).direct,0);
near(exposure(horizon(-.2),[star]).direct,1);
const partial=exposure(horizon(.05),[star]).direct;check(partial>0&&partial<1,'partial disc');
for(const angularRadiusRadians of [undefined,null,NaN,0,-1,Infinity]){
 const unknown={...star,angularRadiusRadians};near(exposure(horizon(.2),[unknown]).direct,0);near(exposure(horizon(-.2),[unknown]).direct,1);
}
const hidden=exposure(horizon(.2),[star]);near(hidden.diffuse,0);
const context=fs.readFileSync(path.join(dir,'colvis3-native-terrain-t7i.ts'),'utf8');
check(context.includes('applyQuaternion(inverseSite)')&&context.includes('aqua.water.update(seconds,sky,localSources,observerHorizonHF1R3())'),'observer profile and directions share site frame');
check(glsl.includes('aquaSpecularShoulder(reflectedLight.directSpecular)*(1.0-aquaDirectVisibility)'),'observer mask reaches the actual direct specular output');
console.log(`HF1R3-HF1: ${count} comprobaciones acumuladas.`);
