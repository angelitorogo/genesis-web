'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const dir = path.resolve(__dirname,'../src/app/presentation/system');
const file = name => fs.readFileSync(path.join(dir,name),'utf8');
const transpile = text => ts.transpileModule(text,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const moduleOptics = {exports:{}};
new Function('module','exports',transpile(file('system-scene-stellar-optics-orbvis1r3.ts')))(moduleOptics,moduleOptics.exports);
const optics = moduleOptics.exports;
const {stellarSceneUnitsPerPixelORBVIS1R3:units,stellarPointWeightORBVIS1R3:weight,
  stellarPointEnergyORBVIS1R3:energy,stellarPointTexturePixelsORBVIS1R3:pixels,
  bindStellarOpticalLayerORBVIS1R3:bind,applyStellarOpticalLayerORBVIS1R3:apply,
  stellarSphereTransmissionORBVIS1R3:transmission} = optics;
let checks=0;
function ok(v,msg){assert.ok(v,msg);checks++;}
function near(a,b,t=1e-9,msg='numeric equality'){ok(Math.abs(a-b)<=t,`${msg}: ${a} / ${b}`);}
function sprite(d,opacity,hex=0xffdbaa){return {position:{x:0,y:0,z:0},scale:{x:d,y:d,z:1,set(x,y,z){Object.assign(this,{x,y,z});}},material:{opacity,color:hex,depthTest:true,depthWrite:false,transparent:true}};}

// Check projection independently using perspective screen-coordinate differences.
const roles=['core','inner','outer','glare'];
for(const [w,h] of [[1440,900],[768,1024],[390,844],[2560,1440]]){
 for(const fov of [24,44,60,78]){
  const fy=1/Math.tan(fov*Math.PI/360),fx=fy*h/w;
  for(const z of [.1,1,100,700,5000,10000,1e7]){
   const u=units(z,fy,h);
   for(const offaxis of [0,.5,.95,1.02]){
    const centre=z*offaxis/fx;
    for(const px of [2,12,17,26,40]){
     const diameter=px*u;
     near(((centre+diameter/2)*fx/z-(centre-diameter/2)*fx/z)*w/2,px,1e-9,'CSS extent');
    }
   }
  }
 }
}
for(const [l,family] of [[1,'G'],[.00001,'BROWN_DWARF'],[.025,'M'],[.001,'WHITE_DWARF'],[10000,'O'],[null,undefined]]){
 for(const distance of [1,700,5000,10000,1e8]){
  const e=energy(l,distance,family);ok(e>=.48&&e<=1,'bounded energy');
  for(const role of roles){
   const s=sprite(.23,.37),b=bind(s,role),p=pixels(role,e);
   const u=2*distance/(2.475*900);
   apply(b,u,1,e,1);
   ok(s.scale.x>=.23&&s.scale.x>=p*u-1e-12,'minimum independent of solid radius');
   ok(s.scale.x===s.scale.y&&s.scale.z===1,'billboard is isotropic');
   ok(s.material.opacity>=0&&s.material.opacity<=1,'valid opacity');
   ok(s.material.color===0xffdbaa&&s.material.depthTest&&!s.material.depthWrite,'colour and depth unchanged');
   const first=[s.scale.x,s.material.opacity];
   apply(b,.001,0,e,1);near(s.scale.x,.23);near(s.material.opacity,.37);
   apply(b,u,1,e,0);near(s.material.opacity,0);
   apply(b,u,1,e,1);near(s.scale.x,first[0],1e-8);near(s.material.opacity,first[1]);
  }
 }
}
ok(energy(100,5000,'G')>energy(.01,5000,'G'),'brighter at same distance');
ok(energy(1,700,'G')>energy(1,5000,'G'),'nearer at same luminosity');
ok(energy(1,5000,'M')>energy(1,5000,'BROWN_DWARF'),'family tiers');
ok(weight(0)===1&&weight(1.5)===1&&weight(8)===0&&weight(30)===0,'transition endpoints');
ok(units(-1,2,900)===0&&units(Infinity,2,900)===0&&units(100,2,0)===0,'invalid depth');
for(const role of roles){
 const s=sprite(.4,.55),b=bind(s,role),e=energy(1,700,'G');
 let prev=weight(1),previous=null;
 for(let i=0;i<=10000;i++){
  const d=1+i*.0008,t=weight(d);ok(t<=prev+1e-12&&t>=0,'monotone weight');prev=t;
  apply(b,.2/d,t,e,1);
  if(previous){ok(Math.abs(s.scale.x-previous[0])<.009,'continuous size');ok(Math.abs(s.material.opacity-previous[1])<.001,'continuous opacity');}
  previous=[s.scale.x,s.material.opacity];
 }
 near(s.scale.x,.4);near(s.material.opacity,.55);
}
// Independent strip quadrature of the overlap of two angular circles.
function reference(r,d){let area=0;const n=4000,dx=2/n;
 for(let i=0;i<n;i++){
  const x=-1+(i+.5)*dx,y=Math.sqrt(Math.max(0,1-x*x));
  const q=r*r-(x-d)*(x-d);
  if(q>0) area+=2*Math.min(y,Math.sqrt(q))*dx;
 }
 return Math.max(0,Math.min(1,1-area/Math.PI));
}
const star={x:0,y:0,z:-10000};
function occ(s,r,d){const angle=d*s,depth=100;
 return transmission(star,10000,Math.sin(s)*10000,{x:Math.sin(angle)*depth,y:0,z:-Math.cos(angle)*depth},Math.sin(r*s)*depth);
}
for(const r of [.01,.1,.25,.5,1,2,4,10,50,1000]){
 for(let i=0;i<=48;i++){
  const d=Math.max(0,r-1)+(i/48)*(r+1-Math.max(0,r-1));
  const value=occ(1e-5,r,d),expected=reference(r,d);
  ok(value>=0&&value<=1,'bounded transmission');near(value,expected,.002,'independent integration');
 }
}
near(occ(1e-4,.5,0),.75,1e-10,'annular');
near(occ(1e-4,2,0),0,1e-10,'total');
near(occ(1e-4,1,3),1,1e-10,'separated');
near(transmission(star,10000,.05,{x:0,y:0,z:-12000},100),1,1e-10,'behind star');
near(transmission(star,10000,.05,{x:0,y:0,z:100},20),1,1e-10,'behind camera');
for(const ratio of [1e4,1e6,1e8]){
 const s=.1/ratio;
 near(occ(s,ratio,ratio),.5,1e-4,'large occultor tangent bisects tiny star');
 near(occ(s,ratio,ratio-2),0,1e-8,'large occultor total');
 near(occ(s,ratio,ratio+2),1,1e-8,'large occultor outside');
}

// Execute the actual runtime consumer with lightweight vector/scene doubles.
// This tests integration of the production method, not just string presence.
const sceneText=file('system-scene.ts');
const ast=ts.createSourceFile('scene.ts',sceneText,ts.ScriptTarget.Latest,true);
const klass=ast.statements.find(n=>ts.isClassDeclaration(n)&&n.name?.text==='ThreeSystemSceneRuntime');
assert.ok(klass);
const method=klass.members.find(n=>ts.isMethodDeclaration(n)&&n.name.getText(ast)==='updateStellarOpticsORBVIS1R3');
assert.ok(method?.body);
const runtimeSource=`function updateStellarOpticsORBVIS1R3() ${method.body.getText(ast)}`;
const hierarchyVisible=o=>o.visible!==false;
const update=new Function(...Object.keys(optics),'objectHierarchyVisible',transpile(runtimeSource)+'\nreturn updateStellarOpticsORBVIS1R3;')(...Object.values(optics),hierarchyVisible);
class Vec{
 constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}
 set(x,y,z){Object.assign(this,{x,y,z});return this;}
 copy(v){return this.set(v.x,v.y,v.z);}
 sub(v){return this.set(this.x-v.x,this.y-v.y,this.z-v.z);}
 length(){return Math.hypot(this.x,this.y,this.z);}
 applyMatrix4(m){return this.sub(m.origin);}
}
const group=(x,y,z,scale=1)=>({position:new Vec(x,y,z),scale,visible:true,
 getWorldPosition(out){return out.copy(this.position);},getWorldScale(out){return out.set(this.scale,this.scale,this.scale);}});
function binding(id,x,z,lum,family){const g=group(x,0,z),s=roles.map(role=>bind(sprite(.2,.35),role));
 return {star:Object.freeze({id,radiusScene:.05,sourceLuminositySolar:lum,starvisFamily:family}),group:g,layers:s,tier:1};}
const origin=new Vec();const fy=1/Math.tan(44*Math.PI/360);
const runtime={stellarOpticsEnabledORBVIS1R3:true,camera:{near:.01,far:1e6,projectionMatrix:{elements:[fy/1.6,0,0,0,0,fy]},matrixWorldInverse:{origin},
 updateMatrixWorld(){},getWorldPosition(out){return out.copy(origin);}},viewportHeightPixels:900,
 stellarOpticsORBVIS1R3:[binding('A',0,-5000,1,'G'),binding('B',400,-4700,.02,'M'),binding('C',-.5,-3,.5,'K')],
 stellarOpticsCameraORBVIS1R3:new Vec(),stellarOpticsDirectionORBVIS1R3:new Vec(),stellarOpticsViewORBVIS1R3:new Vec(),
 stellarOpticsOccultorORBVIS1R3:new Vec(),stellarOpticsScaleORBVIS1R3:new Vec(),bodyLodBindings:new Map(),bodySnapshotById:new Map(),animatedBodies:new Map(),
 layerVisibility:{orbits:true,planets:true},isBodySnapshotVisible(b){return b.kind!=='planet'||this.layerVisibility.planets;}};
const state=()=>runtime.stellarOpticsORBVIS1R3.map(b=>b.layers.map(l=>[l.sprite.scale.x,l.sprite.material.opacity]));
update.call(runtime);const initial=state();
ok(initial[0][0][0]>.2&&initial[1][0][0]>.2,'A and B distant from C visible');
near(initial[2][0][0],.2);near(initial[2][0][1],.35);
runtime.layerVisibility.orbits=false;update.call(runtime);assert.deepEqual(state(),initial);checks++;
const blocker=group(0,0,-10);
runtime.bodyLodBindings.set('planet',{mesh:blocker,radiusScene:.3,kind:'planet'});
runtime.bodySnapshotById.set('planet',{kind:'planet'});runtime.animatedBodies.set('planet',blocker);
update.call(runtime);ok(state()[0].every(a=>a[1]===0),'runtime total blocks A');ok(state()[1].every(a=>a[1]>0),'B still visible');
runtime.layerVisibility.planets=false;update.call(runtime);assert.deepEqual(state(),initial);checks++;
runtime.layerVisibility.planets=true;blocker.position.z=-7000;update.call(runtime);assert.deepEqual(state(),initial);checks++;
origin.z=-4999;update.call(runtime);near(state()[0][0][0],.2);near(state()[0][0][1],.35);
origin.z=0;update.call(runtime);assert.deepEqual(state(),initial);checks++;
// Behind camera: restore base optical extent, never create a foreground sprite.
origin.z=-6000;update.call(runtime);near(state()[0][0][0],.2);near(state()[0][0][1],.35);
origin.z=0;update.call(runtime);assert.deepEqual(state(),initial);checks++;
// The dedicated lab remains on its original STARVIS path.
runtime.stellarOpticsEnabledORBVIS1R3=false;origin.z=-4999;update.call(runtime);
assert.deepEqual(state(),initial);checks++;
for(const b of runtime.stellarOpticsORBVIS1R3){ok(b.star.radiusScene===.05,'frozen solid radius');ok(b.group.scale===1,'group scale unchanged');}
// Explicit integration/ownership checks in addition to the numerical runtime test.
const addStar=klass.members.find(n=>ts.isMethodDeclaration(n)&&n.name.getText(ast)==='addStar').getText(ast);
const frame=klass.members.find(n=>ts.isMethodDeclaration(n)&&n.name.getText(ast)==='renderFrame').getText(ast);
const clear=klass.members.find(n=>ts.isMethodDeclaration(n)&&n.name.getText(ast)==='clearFrameObjects').getText(ast);
ok(addStar.includes("bindStellarOpticalLayerORBVIS1R3(bloom,'core')")&&addStar.includes("bindStellarOpticalLayerORBVIS1R3(glare,'glare')"),'same STARVIS textures bound');
ok(addStar.includes('if (compactTier.glareOpacity > 0)')&&addStar.includes('star.compactHostKind !== undefined'),'no new BH glow');
ok(frame.indexOf('this.updateStellarOpticsORBVIS1R3()')>frame.indexOf('this.updateBodyLod()'),'current positions before render');
ok(clear.includes('this.stellarOpticsORBVIS1R3.length = 0')&&clear.includes('this.frameDisposables'),'bindings released with frame');
ok(!method.getText(ast).includes('layerVisibility.orbits'),'not conditional on orbital guides');
console.log(`ORBVIS.1R3: ${checks} comprobaciones correctas (proyección, transición, ocultación, consumidor real con dobles y contratos estáticos).`);
