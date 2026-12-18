'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir='src/app/presentation/infrastructure/';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const load=(p,requireFn)=>{const exports={};const out=ts.transpileModule(read(p),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(out.diagnostics?.length??0,0);vm.runInNewContext(out.outputText,{exports,require:requireFn});return exports;};
const optics=load(dir+'colsurf-n2-hf11r4-optics.ts');
const {hf11r4FarToNear:sort,hf11r4SkyBatches:batch,hf11r4Overlap:overlap,hf11r4HorizonCutoff:cut,hf11r4VisibleFraction:fraction,hf11r4Planetshine:shine,hf11r4PhysicalWeights:weights,hf11r4HostShadow:shadow,hf11r4LambertPhase:phase,hf11r4LinearHex:linear}=optics;
const {hf11r2HostAngle:hostAngle}=load(dir+'colsurf-n2-hf11r2-magnification.ts');
let count=0;const check=(condition,label)=>{assert.ok(condition,label);count++;};const close=(a,b,label,epsilon=1e-9)=>check(Math.abs(a-b)<=epsilon,`${label}: ${a} vs ${b}`);
const v=(x,y,z)=>({x,y,z}),len=a=>Math.hypot(a.x,a.y,a.z),unit=a=>v(a.x/len(a),a.y/len(a),a.z/len(a)),Z=v(0,0,1),X=v(1,0,0),negZ=v(0,0,-1);
const body=(id,direction,distancePlanetRadii,physicalAngle,visualAngle)=>({id,direction,distancePlanetRadii,physicalAngle,visualAngle});
for(const observer of [3,5,10,20,50])for(const siblingRadius of [.5,1,2]){
 if(siblingRadius>=observer)continue;
 const host=body('host',negZ,observer,Math.asin(1/observer),hostAngle(Math.asin(1/observer),8,2));
 let front=false,behind=false;
 for(let i=0;i<=360;i++){
  const t=i*Math.PI/180,p=v(siblingRadius*Math.sin(t),0,siblingRadius*Math.cos(t)-observer),distance=len(p),a=Math.asin(.05/distance),moon=body('moon',unit(p),distance,a,Math.min(.25,Math.max(.003,a*2.5)));
  const o=overlap(host,moon);check(o!==null,'Geometría válida');
  const expected=distance<observer?'moon':'host';check(o.foreground===expected,'Profundidad física del disco');
  check(sort([moon,host])[1].id===sort([host,moon])[1].id,'Invariante al orden de creación');
  if(o.visual){check(batch([moon,host]).length===2,'Discos superpuestos, pases separados');front||=expected==='moon';behind||=expected==='host';}
  else check(batch([moon,host]).length===1,'Discos no superpuestos, un pase');
 }
 check(front&&behind,'Una órbita tiene tránsito delantero y ocultación trasera');
}
for(const physical of [.001,.004,.015,.05,.1,.25,.5])for(const visual of [physical,Math.max(physical,.4),110*Math.PI/360]){
 let prior=0;
 for(let i=0;i<=400;i++){
  const e=-physical+i*physical/200,clip=cut(e,physical,visual),visible=fraction(e-clip,visual);
  check(visible>=prior-1e-10&&visible<=1&&visible>=0,'Progresión continua');
  if(e<=0)close(visible,fraction(e,physical),'Cap visual coincide con fracción física');
  prior=visible;
 }
 close(fraction(-physical-cut(-physical,physical,visual),visual),0,'Sin salto al primer contacto');
 close(fraction(-Math.PI/2,physical),0,'Antípoda oculta');
 close(fraction(Math.PI/2,physical),1,'Cenit visible');
}
const white=linear('#ffffff'),blue=linear('#287ac6'),red=linear('#b04932');
for(const palette of [white,blue,red,linear('#b3d5ff'),linear('#c4a26c'),linear('#70a05b')])for(const albedo of [.06,.2,.4,.7])for(const d of [2,3,5,10,20,100]){
 const angular=Math.asin(1/d);let last=-1;
 for(let i=0;i<=100;i++){
  const cos=-1+2*i/100,l={direction:v(Math.sqrt(Math.max(0,1-cos*cos)),0,cos),gain:1,colorHex:'#ffffff'},r=shine(angular,1,Z,albedo,palette,[l]);
  check(r.physical01>=last-1e-10&&r.visual01<=.16&&r.physical01>=0,'Fase e intensidad acotadas');
  close(r.physical01,albedo/d**2*phase(cos),'Lambert inverso cuadrático');
  last=r.physical01;
 }
 close(shine(angular,-Math.PI/2,Z,albedo,palette,[{direction:Z,gain:1,colorHex:'#ffffff'}]).visual01,0,'Sin planetshine antipodal');
 close(shine(angular,1,Z,albedo,palette,[{direction:negZ,gain:1,colorHex:'#ffffff'}]).visual01,0,'Planeta nuevo');
 const full=shine(angular,1,Z,albedo,palette,[{direction:Z,gain:1,colorHex:'#ffffff'}]);
 const eclipsed=shine(angular,1,Z,albedo,palette,[{direction:Z,gain:.3,colorHex:'#ffffff'}]);
 close(eclipsed.physical01,full.physical01*.3,'Eclipse no renormalizado');
}
const w=weights([.8,.2]);close(w[0],.64/.68,'Descompresión de flujo');close(w[1],.04/.68,'Descompresión secundaria');
const mixed=shine(.1,1,Z,.4,white,[{direction:Z,gain:.8,colorHex:'#ff5533'},{direction:Z,gain:.2,colorHex:'#3355ff'}]);
const cool=shine(.1,1,Z,.4,white,[{direction:Z,gain:0,colorHex:'#ff5533'},{direction:Z,gain:.2,colorHex:'#3355ff'}]);
check(mixed.color.r>mixed.color.b&&cool.color.b>cool.color.r&&mixed.physical01>cool.physical01,'Mezcla RGB lineal ponderada');
for(const r of [.02,.1,.5,1])for(const a of [0,.001,.02,.1]){
 let prior=0;for(let i=0;i<=100;i++){const t=shadow(i*.04,r,a,5);check(t>=prior-1e-10&&t>=0&&t<=1,'Penumbra proyectada continua');prior=t;}
 close(shadow(20,r,a,5),1,'Sin sombra separada');
}
// Exercise the actual compositor with a reversible scene graph + renderer spy.
// This is an integration of pass order, not a WebGL pixel certification.
class Node{constructor(name=''){this.name=name;this.children=[];this.parent=null;this.visible=true;}add(...nodes){for(const node of nodes){node.parent?.remove(node);this.children.push(node);node.parent=this;}}remove(...nodes){for(const node of nodes){const i=this.children.indexOf(node);if(i>=0){this.children.splice(i,1);node.parent=null;}}}}
class Scene extends Node{constructor(){super();this.background=null;}}
const opticsR5=load(dir+'colsurf-n2-hf11r5-optics.ts',name=>name==='./colsurf-n2-hf11r4-optics'?optics:(()=>{throw new Error(name)})());
class PerspectiveCamera{};class Vector3{};class Matrix4{};class Sphere{};
const threeSpy={Scene,PerspectiveCamera,Vector3,Matrix4,Sphere};
const orbitalDepth=load(dir+'surface-orbital-depth-39.ts',name=>name==='three'?threeSpy:(()=>{throw Error(name)})());
const {hf11r4SkyCompositor:compose}=load(dir+'colsurf-n2-hf11r4-sky-compositor.ts',name=>name==='three'?threeSpy:name==='./colsurf-n2-hf11r4-optics'?optics:name==='./colsurf-n2-hf11r5-optics'?opticsR5:name==='./surface-orbital-depth-39'?orbitalDepth:(()=>{throw new Error(name)})());
const scene=new Scene(),background=new Node('sky'),host=new Node('host'),moon=new Node('moon'),terrain=new Node('terrain'),original={color:0};scene.background=original;scene.add(background,host,moon,terrain);
const events=[],renderer={autoClear:true,localClippingEnabled:false,info:{autoReset:true,reset(){events.push('reset');}},clearDepth(){events.push('depth');},render(s){events.push(s.children.map(o=>o.name).join(','));}};
const compositor=compose(),draw=(id,object,distancePlanetRadii)=>({id,object,distancePlanetRadii,direction:Z,visualAngle:.2,inFrame:true});
compositor.render(renderer,scene,{},[background],[draw('moon',moon,6),draw('host',host,10)]);
check(events.join('|')==='reset|sky|depth|host|depth|moon|depth|terrain','Tránsito: cuerpo delantero compone después');
check(scene.background===original&&[background,host,moon,terrain].every(o=>o.parent===scene)&&renderer.autoClear&&renderer.info.autoReset&&!renderer.localClippingEnabled,'Estado restaurado');
events.length=0;compositor.render(renderer,scene,{},[background],[draw('moon',moon,14),draw('host',host,10)]);
check(events.join('|')==='reset|sky|depth|moon|depth|host|depth|terrain','Ocultación: anfitrión compone después');
const preview=read('src/app/presentation/scientific-body-preview/scientific-body-preview.ts'),night=read(dir+'colsurf-n1-local-night.ts'),gate=read(dir+'colsurf-n2-stellar-horizon-occlusion.ts');
check(preview.includes('distancePlanetRadii:geometry.distancePlanetRadii')&&preview.includes('distancePlanetRadii:distance,visualAngularRadiusRadians:hf11r2SiblingAngle'),'Distancias físicas conectadas');
check(preview.includes('this.colonyNightN1.renderHF11R4(this.renderer,this.camera,roots39)')&&night.includes('compositor.render(renderer,scene,camera,background,skyDraws,localOrbitalRoots39)'),'Compositor conectado a render real');
check(night.includes('if(!topographicOcclusionHF15R1)instance.horizon=hf11r5BindHorizon(instance.object)')&&night.includes('hf11r5UpdateHorizon(instance.horizon,cameraPosition,normal)')&&!night.includes('instance.layerHorizons='),'HF11R5: plano común del sólido y capas sin relieve nativo');
check(preview.includes('new THREE.SphereGeometry(1,128,80)')&&preview.includes('material.side=THREE.FrontSide;material.depthWrite=false;material.depthTest=true'),'Teselación y óptica de capa');
check(night.includes('planetshine.intensity=reflectedGains.directional')&&night.includes('planetshineFill.intensity=reflectedGains.hemisphere')&&night.includes('hf11r4PhysicalWeights(resolved.map'),'HF11R5: reflexión física y ganancia estética direccional + difusa');
check(night.includes('const eclipses=hf14Snapshot(sources,bodies,normal,opticalRadii,observerEarth,')&&night.includes('...hf4LocalIllumination(eclipse,source.transmission01,')&&read(dir+'colsurf-n2-hf14-eclipses.ts').includes('const physical=hf14Eclipse(p,')&&preview.includes('const localSources=this.colonyNightN1?.localSourcesHF11R4()')&&preview.includes('gate.update(localUp,localSources)'),'Eclipse físico separado y transmisión óptica del enclave (HF14)');
check(gate.includes('light.color.set(source.sourceStarColorHex!)')&&gate.includes('light.color.copy(originalColors[index]!)'),'Color estelar y restitución');
check(preview.includes('this.colonyLightingHF10?.update(this.colonyNightN1?.localSourcesHF11R4()')&&!preview.includes('colonyLightingHF10?.update(reflection'),'HF10 independiente de planetshine');
for(const p of [dir+'colsurf-n2-hf11r4-optics.ts',dir+'colsurf-n2-hf11r4-sky-compositor.ts',dir+'colsurf-n2-hf11r4-optics.spec.ts',dir+'colsurf-n1-local-night.ts',dir+'colsurf-n2-stellar-horizon-occlusion.ts','src/app/presentation/scientific-body-preview/scientific-body-preview.ts']){
 const ast=ts.createSourceFile(p,read(p),ts.ScriptTarget.ES2022,true,ts.ScriptKind.TS);check(ast.parseDiagnostics.length===0,'Sintaxis '+p);
}
console.log(`GENESIS COLSURF.N2-HF11R4: ${count}/${count} comprobaciones numéricas, composición con renderer simulado e integración estática correctas.`);
console.log('Pendiente: shaders/WebGL y validación visual de los cuatro sistemas reales.');
