'use strict';
/** Geometric and production-dispatch audit, without WebGL. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir='src/app/presentation/infrastructure/',cache=new Map();
function transpile(source,file){const result=ts.transpileModule(source,{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(result.diagnostics?.length??0,0,file);return result.outputText;}
function load(relative){const file=path.resolve(root,relative);if(cache.has(file))return cache.get(file);const module={exports:{}};cache.set(file,module.exports);new Function('module','exports','require',transpile(fs.readFileSync(file,'utf8'),file))(module,module.exports,id=>load(path.resolve(path.dirname(file),id+'.ts')));return module.exports;}
const H=load(dir+'colsurf-host-ring-local-405-hf1.ts'),V=load(dir+'colsurf-hostvis-hf1-optics.ts'),P=load(dir+'colsurf-n2-hf11r1-host-projection.ts'),R=load(dir+'colsurf-ringvis1-hf4-optics.ts'),B=load(dir+'colsurf-n2-hf11r4-optics.ts'),D=load(dir+'colsurf-n2-hf11r5-optics.ts');
let count=0;const ok=(x,msg)=>{assert.ok(x,msg);count++},eq=(a,b)=>{assert.deepEqual(a,b);count++},close=(a,b,tol=1e-9)=>ok(Math.abs(a-b)<=tol,`${a} != ${b}`);
const v=(x,y,z)=>({x,y,z}),norm=a=>Math.hypot(a.x,a.y,a.z),mul=(a,s)=>v(a.x*s,a.y*s,a.z*s),sub=(a,b)=>v(a.x-b.x,a.y-b.y,a.z-b.z),unit=a=>mul(a,1/norm(a)),dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const bands=[{inner:1.4,outer:2.4,profile:Uint8Array.from([0,0,0,180])},{inner:2.8,outer:4.4,profile:Uint8Array.from([0,0,0,120])}];
const layers=[{extentRadius:4.4,stableRingHF1:true,enabled:true},{extentRadius:1.03,enabled:true},{extentRadius:3.1,stableRingHF1:true,enabled:true}];
const proj=(d,near=.01,sky=50,angle=.7,ls=layers)=>H.hostRingProjection405HF1(near,sky,angle,1,1,ls,d,4.4);
const rot=(p,a)=>v(p.x,p.y*Math.cos(a)-p.z*Math.sin(a),p.y*Math.sin(a)+p.z*Math.cos(a));
for(const r of [1.2,1.8,2.6,3.3,4.3])for(const y of [-.04,-.003,.003,.04])for(const tilt of [-1.4,-.7,0,.7,1.4]){
  const eye=rot(v(r,y,0),tilt),normal=rot(v(0,1,0),tilt),d=norm(eye),p=proj(d);
  ok(p.local405HF1,'Proyección local');close(p.distance/p.scale,d);eq(p.included,[true,true,true]);ok(p.distance+p.scale*4.4<50,'Volumen en la bóveda');
  const state=H.hostRingObserver405HF1(eye,normal,bands);close(state.radial,r);close(state.height,y);
  eq(state.region,r<1.4?'inner':r<2.4?'band':r<2.8?'gap':'band');eq(state.bandIndex,r>=1.4&&r<2.4?1:r>=2.8?2:null);
  const physical={centre:mul(eye,-1),normal,bands},visual={centre:mul(unit(physical.centre),p.distance/p.scale),normal,bands};
  for(const radial of [1.2,1.7,2.2,2.6,3.2,4.1,4.8])for(let i=0;i<32;i++){
    const a=2*Math.PI*i/32,hit=rot(v(radial*Math.cos(a),0,radial*Math.sin(a)),tilt),ray=unit(sub(hit,eye));
    const pRay=R.hf4RingRay(physical,ray),vRay=R.hf4RingRay(visual,ray);
    eq(vRay.region,pRay.region);close(vRay.radius,pRay.radius);close(vRay.transmission,pRay.transmission);close(vRay.radius,radial);
  }
}
// Inside a band, a ray toward the external ring may point away from the globe.
const eye=v(1.8,.03,0),out=unit(sub(v(3.5,0,0),eye)),local=proj(norm(eye)),legacy=V.hostSkyProjectionHF1(.01,50,.7,1,1,layers);
ok(dot(out,unit(mul(eye,-1)))<0,'Mirada contraria al planeta');eq(R.hf4RingRay({centre:mul(unit(eye),-local.distance/local.scale),normal:v(0,1,0),bands},out).region,'band');
eq(R.hf4RingRay({centre:mul(unit(eye),-legacy.distance/legacy.scale),normal:v(0,1,0),bands},out).region,'outside');
for(const near of [.00001,.001,.1])for(const sky of [10,100])for(const angle of [.15,.4,.7]){
  for(const boundary of [4.4,5.5]){
    const a=proj(boundary-1e-8,near,sky,angle),b=proj(boundary+1e-8,near,sky,angle);
    close(a.distance,b.distance,1e-6);close(a.scale,b.scale,1e-6);close(a.distance/a.scale,b.distance/b.scale,1e-6);
  }
  eq(proj(10,near,sky,angle),V.hostSkyProjectionHF1(near,sky,angle,1,1,layers));
  eq(proj(2,near,sky,angle,layers.map((l,i)=>i===2?{...l,enabled:false}:l)),proj(2,near,sky,angle));
}
for(const height of [0,1e-10,1e-5,.01,.5]){
  const state=H.hostRingObserver405HF1(v(1.8,height,0),v(0,1,0),bands);close(state.nearest,height);const near=H.hostRingNear405HF1(.01,50,5,state.nearest);ok(near>0&&near<=.01,'Near positivo y acotado');
}
eq(H.hostRingObserver405HF1(v(2.6,.03,0),v(0,1,0),bands).region,'gap');eq(H.hostRingObserver405HF1(v(5,.03,0),v(0,1,0),bands).region,'outer');
eq(H.hostRingObserver405HF1(v(2,0,0),v(0,0,0),bands),null);
// Exercise the actual production closure, not just a copy of the proposed math.
const nightFile=dir+'colsurf-n1-local-night.ts',night=fs.readFileSync(path.join(root,nightFile),'utf8'),ast=ts.createSourceFile(nightFile,night,ts.ScriptTarget.Latest,true);
let projection;function visit(node){if(ts.isVariableDeclaration(node)&&node.name.getText(ast)==='projectionHF4')projection=node.initializer.getText(ast);ts.forEachChild(node,visit);}visit(ast);ok(projection,'Ruta de producción encontrada');
const fn=new Function('hostRingProjection405HF1','hostSkyProjectionHF1','hf11r1HostSkyProjection',transpile('return '+projection,nightFile))(H.hostRingProjection405HF1,V.hostSkyProjectionHF1,P.hf11r1HostSkyProjection);
const ring={},instance={nativeRadius:1,coreExtentRadius:1,naturalRingsHF4:{object:ring,bands},optionalSkyLayers:[{object:ring,extentRadius:4.4,stableRingHF1:true}]};
for(const distance of [1.8,2.6,3.3,4.39,4.5,5.5,12]){
  const host={id:'host-planet',visualAngularRadiusRadians:.7,distancePlanetRadii:distance,reflectionHF11R4:{}};
  const actual=fn(host,instance,.01,50),expected=H.hostRingProjection405HF1(.01,50,.7,1,1,[layers[0]],distance,4.4);eq(actual,expected);
  eq(fn({...host,visualAngularRadiusRadians:.15,requestedHostAngularRadius405HF1:.7},instance,.01,50),actual);
  eq(fn({...host,reflectionHF11R4:undefined},instance,.01,50),V.hostSkyProjectionHF1(.01,50,.7,1,1,[layers[0]]));
}
// Run the actual compositor with a reversible scene graph and a camera double.
class Node{constructor(name=''){this.name=name;this.visible=true;this.parent=null;this.children=[];}add(...nodes){for(const x of nodes){x.parent?.remove(x);this.children.push(x);x.parent=this;}}remove(...nodes){for(const x of nodes){const i=this.children.indexOf(x);if(i>=0){this.children.splice(i,1);x.parent=null;}}}}
class Scene extends Node{constructor(){super();this.background=null;}}
class PerspectiveCamera{constructor(){this.near=.01;this.far=80;this.projectionMatrixInverse={};this.matrixWorld={decompose(){}};this.position={};this.quaternion={};this.scale={};}copy(c){this.near=c.near;this.far=c.far;return this;}updateWorldMatrix(){}updateMatrixWorld(){}updateProjectionMatrix(){}}
class Vector3{constructor(x,y,z){this.x=x;this.y=y;this.z=z;}applyMatrix4(){this.z=-1;return this;}normalize(){const n=norm(this);this.x/=n;this.y/=n;this.z/=n;return this;}}
const three={Scene,PerspectiveCamera,Vector3},mod={exports:{}};
const compFile=dir+'colsurf-n2-hf11r4-sky-compositor.ts';new Function('module','exports','require',transpile(fs.readFileSync(path.join(root,compFile),'utf8'),compFile))(mod,mod.exports,id=>id==='three'?three:id==='./colsurf-n2-hf11r4-optics'?B:id==='./colsurf-n2-hf11r5-optics'?D:id==='./surface-orbital-depth-39'?{createLocalOrbitalDepthPass39:()=>({render:()=>false})}:(()=>{throw Error(id)})());
const camera=new PerspectiveCamera(),scene=new Scene(),host=new Node('host'),terrain=new Node('terrain'),stars=new Node('stars');scene.add(host,terrain,stars);scene.background={color:0};const calls=[];
const renderer={autoClear:true,localClippingEnabled:false,info:{autoReset:true,reset(){}},clearDepth(){},render(s,c){calls.push({names:s.children.map(o=>o.name),near:c.near,far:c.far,c});}};
mod.exports.hf11r4SkyCompositor().render(renderer,scene,camera,[stars],[{id:'host',object:host,direction:v(-1,0,0),visualAngle:Math.PI,inFrame:true,distancePlanetRadii:1.8,renderDistance:local.distance,renderRadius:4.4*local.scale,near405HF1:.0001}]);
eq(calls.map(c=>c.names),[['stars'],['host'],['terrain']]);ok(calls[1].c!==camera&&calls[1].near<camera.near&&calls[1].far<camera.far,'Near exclusivo del pase de anillos');eq(camera.near,.01);eq(camera.far,80);eq(calls[2].c,camera);ok([host,terrain,stars].every(o=>o.parent===scene),'Restauración de escena');
for(const file of [nightFile,compFile,'src/app/presentation/scientific-body-preview/scientific-body-preview.ts',dir+'colsurf-host-ring-local-405-hf1.spec.ts'])transpile(fs.readFileSync(path.join(root,file),'utf8'),file);
ok(night.includes('const inFrame=enclosing405HF1||frustum.intersectsSphere(sphere)'),'No descarta el volumen envolvente');
console.log(`GENESIS 40.5-HF1: ${count} comprobaciones geométricas y del consumidor real con dobles superadas. Pendiente WebGL.`);
