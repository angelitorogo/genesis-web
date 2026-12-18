'use strict';
/** Production optical/clock modules and compositor pass order. No GPU claim. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),app=path.join(root,'src/app'),dir='presentation/infrastructure/';
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'genesis-hf15r1-'));
let n=0;const check=(condition,label)=>{assert.ok(condition,label);n++;};
const close=(a,b,label,epsilon=1e-10)=>check(Math.abs(a-b)<=epsilon,`${label}: ${a} / ${b}`);
const read=f=>fs.readFileSync(path.join(app,f),'utf8');
try{
 const files=['colsurf-n2-hf13-stellar-optics.ts','colsurf-n2-hf12-clock.ts','colsurf-n2-hf14-eclipses.ts','colsurf-n2-hf11r4-optics.ts','colsurf-n2-hf11r5-optics.ts'];
 const program=ts.createProgram(files.map(f=>path.join(app,dir+f)),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,strict:true,skipLibCheck:true,types:[],rootDir:app,outDir:tmp,noEmitOnError:true});
 const result=program.emit(),diagnostics=ts.getPreEmitDiagnostics(program).concat(result.diagnostics);
 assert.equal(diagnostics.length,0,ts.formatDiagnosticsWithColorAndContext(diagnostics,{getCanonicalFileName:f=>f,getCurrentDirectory:()=>root,getNewLine:()=> '\n'}));
 const compiled=f=>require(path.join(tmp,dir+f+'.js'));
 const {hf13StellarOptics:optics}=compiled('colsurf-n2-hf13-stellar-optics');
 const {hf12AdvanceClock:advance,HF12_SPEEDS:speeds,hf12RelativeSpeed:rate}=compiled('colsurf-n2-hf12-clock');
 const {hf14Snapshot:snapshot}=compiled('colsurf-n2-hf14-eclipses');
 const star={weight01:1,sourceStarvisFamily:'G'},keys=['innerOpacity','outerOpacity','glareOpacity'];
 const base=(altitude,atm,eclipse,terrain)=>optics(star,.2,10,.012,840,altitude,.004,atm,eclipse,terrain);
 // Both modes agree away from the contact. Native topography owns the mask;
 // it must not be multiplied by a second, flat geometric fade.
 for(const a of [-Math.PI/2,-.4,-.08,-.03,-.005,0,.005,.03,.5,Math.PI/2])for(const atm of [.35,.66,.88,1])for(const e of [0,.15,.5,1]){
  const p=base(a,atm,e,true),full=base(.5,atm,e,false),legacy=base(a,atm,e,false);
  for(const key of keys){close(p[key],full[key],'Topografía sin factor de recorte tangente');check(p[key]>=legacy[key]-1e-12,'Sin atenuación geométrica adicional');}
  for(const key of ['innerDiameter','outerDiameter','glareDiameter'])close(p[key],legacy[key],'Diámetros ópticos HF13 intactos');
  close(p.transmission,atm*e,'Transmisiones atmósfera y eclipse intactas');
 }
 // Independent CPU reference of perspective rays crossing opaque terrain at
 // z=-1. This is a geometric reference, NOT a GPU test. The negative crest
 // specifically reproduces the visible gap between tangent and actual terrain.
 const projected=(altitude,azimuth,diameter,crest)=>{
  const D=10,centre={x:D*Math.cos(altitude)*Math.sin(azimuth),y:D*Math.sin(altitude),z:-D*Math.cos(altitude)*Math.cos(azimuth)};
  let total=0,clear=0;
  for(let i=0;i<80;i++)for(let j=0;j<80;j++){
   const x=(i+.5)/40-1,y=(j+.5)/40-1;if(x*x+y*y>=1)continue;
   const px=(centre.x+x*diameter/2)/(-centre.z),py=(centre.y+y*diameter/2)/(-centre.z);
   total++;if(py>crest(px))clear++;
  }
  return clear/total;
 };
 const relief=x=>x>.18&&x<.45?.06:-.03;
 const samples=[];
 for(let i=0;i<=120;i++){
  const a=-.09+i*.001,p=base(a,1,1,true),fraction=projected(a,0,.2,relief);
  samples.push(fraction);check(p.glareOpacity>0,'Sin apagado prematuro del sprite');
  if(i)check(fraction>=samples[i-1],'Disco emerge progresivamente detrás de la depresión');
 }
 close(samples[0],0,'Completamente oculto');close(samples.at(-1),1,'Completamente visible');
 check(projected(-.03,0,.2,relief)>.4&&projected(-.03,0,.2,relief)<.6,'Contacto parcial bajo horizonte geométrico');
 close(projected(.018,.3,.2,relief),0,'Cresta oculta estrella sobre horizonte geométrico');
 for(const d of [.2,base(-.4,1,1,true).innerDiameter,base(-.4,1,1,true).outerDiameter,base(-.4,1,1,true).glareDiameter])close(projected(-.4,0,d,relief),0,'Relieve oculta envolvente profunda');
 // Same signed time => same optical profile and geometric coverage. No
 // directional hysteresis or separate optical clock was introduced.
 for(let index=0;index<speeds.length;index++){
  const start=-2*rate(index),history=[];let time=start;
  const sample=t=>{const alt=-.03+t*.015;return [base(alt,.88,.7,true).glareOpacity,projected(alt,0,.2,relief)];};
  history.push(sample(time));for(let j=0;j<16;j++){time=advance(time,.25,index,false,1).astronomicalSeconds;history.push(sample(time));}
  for(let j=0;j<6;j++){const frozen=advance(time,.3,j,true,-1).astronomicalSeconds;close(frozen,time,'Pausa conserva instante',0);assert.deepEqual(sample(frozen),history.at(-1));n++;}
  for(let j=15;j>=0;j--){time=advance(time,.25,index,false,-1).astronomicalSeconds;const state=sample(time);close(state[0],history[j][0],'Óptica reversible');close(state[1],history[j][1],'Máscara geométrica reversible',1e-3);}
  close(time,start,'Retorno temporal');
 }
 // Actual eclipse engine remains independent of the optical terrain mode.
 const source={x:0,y:0,z:-1,weight01:1,angularRadiusRadians:.004,distanceAuHF14:1,sourceStarId:'A'};
 const host={id:'host',direction:{x:0,y:0,z:-1},physicalAngle:.001,visualAngle:.1,distance:10};
 const up={x:0,y:1,z:0};
 const e=snapshot([source],[host],up,[.01])[0];close(e.transmission,0,'Eclipse óptico total HF14');
 for(const key of keys)close(base(-.03,1,e.transmission,true)[key],0,'Eclipse total anula el efecto óptico');
 // Exercise the real compositor using a reversible scene graph + renderer
 // spy. The new star layers may not be rendered on top of the opaque terrain.
 class Node{constructor(name=''){this.name=name;this.children=[];this.parent=null;this.visible=true;}add(...nodes){for(const x of nodes){x.parent?.remove(x);this.children.push(x);x.parent=this;}}remove(...nodes){for(const x of nodes){const i=this.children.indexOf(x);if(i>=0){this.children.splice(i,1);x.parent=null;}}}}
 class Scene extends Node{constructor(){super();this.background=null;}}
 class PerspectiveCamera{};class Vector3{};class Matrix4{};class Sphere{};
 const threeSpy={Scene,PerspectiveCamera,Vector3,Matrix4,Sphere},orbitalDepth={};
 vm.runInNewContext(ts.transpileModule(read(dir+'surface-orbital-depth-39.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,{exports:orbitalDepth,require:name=>name==='three'?threeSpy:(()=>{throw Error(name)})()});
 const exports={};const compositorSource=read(dir+'colsurf-n2-hf11r4-sky-compositor.ts');
 vm.runInNewContext(ts.transpileModule(compositorSource,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,{exports,require:name=>name==='three'?threeSpy:name==='./colsurf-n2-hf11r4-optics'?compiled('colsurf-n2-hf11r4-optics'):name==='./colsurf-n2-hf11r5-optics'?compiled('colsurf-n2-hf11r5-optics'):name==='./surface-orbital-depth-39'?orbitalDepth:(()=>{throw Error(name)})()});
 const scene=new Scene(),background=['firmament','outerHalo','innerHalo','glare','core'].map(x=>new Node(x)),planet=new Node('host'),terrain=new Node('relief'),original={color:0};
 scene.background=original;scene.add(...background,planet,terrain);
 const calls=[],renderer={autoClear:true,localClippingEnabled:false,info:{autoReset:true,reset(){}},clearDepth(){calls.push('depth');},render(s){calls.push(s.children.map(o=>o.name).join(','));}};
 exports.hf11r4SkyCompositor().render(renderer,scene,{},background,[{id:'host',object:planet,distancePlanetRadii:20,direction:up,visualAngle:.2,inFrame:true}]);
 assert.deepEqual(calls,['firmament,outerHalo,innerHalo,glare,core','depth','host','depth','relief']);n++;
 check(scene.background===original&&[...background,planet,terrain].every(o=>o.parent===scene)&&renderer.autoClear&&!renderer.localClippingEnabled,'Restauración de recursos y estado del compositor');
 const night=read(dir+'colsurf-n1-local-night.ts'),preview=read('presentation/scientific-body-preview/scientific-body-preview.ts');
 check(night.includes('nativeSurfaceHF15R1?:THREE.Mesh')&&night.includes('topographicOcclusionHF15R1=nativeSurfaceHF15R1!==undefined')&&preview.includes('this.colonyLightingHF10!==null,entry.surfaceMesh'),'Superficie nativa conectada en producción');
 check(!night.includes('sun.horizon')&&!night.includes('sun.opticalHorizon')&&!night.includes('clippingPlanes')&&!night.includes('hf11r4BindHorizon(core)'),'No hay planos artificiales en el disco y las capas');
 check(night.includes('hf4OpticalStarState(eclipses[index],altitude>-radius,topographicOcclusionHF15R1)')&&night.includes('eclipse,topographicOcclusionHF15R1)'),'Sin culling ni fade geométrico prematuro cuando existe terreno');
 check(night.includes('sun.core.visible=opticalStateHF4.coreVisible')&&night.includes('const eclipse=opticalStateHF4.haloTransmission'),'Totalidad HF14 conserva su supresión óptica');
 check(night.includes('if(!topographicOcclusionHF15R1)instance.horizon=hf11r5BindHorizon(instance.object)')&&night.includes('hf11r5UpdateHorizon(instance.horizon,cameraPosition,normal)'),'Planetas/lunas: plano HF11R5 únicamente sin relieve nativo');
 check(night.includes('background.push(sun.outerHalo,sun.halo,sun.glare,sun.core)')&&night.includes('compositor.render(renderer,scene,camera,background,skyDraws,localOrbitalRoots39)'),'Orden óptico de producción');
 check(night.includes('colsurfN1EvaluateDaylight(normal,localSources')&&night.includes('colsurfN2HF6CloudLightRGB(localSources')&&night.includes('planetshine.intensity=reflectedGains.directional'),'Iluminación, nubes y planetshine conservados');
 for(const f of [dir+'colsurf-n1-local-night.ts',dir+'colsurf-n2-hf13-stellar-optics.ts',dir+'colsurf-n2-hf15r1-topographic-horizon.spec.ts','presentation/scientific-body-preview/scientific-body-preview.ts']){
  const ast=ts.createSourceFile(f,read(f),ts.ScriptTarget.ES2022,true,ts.ScriptKind.TS);check(ast.parseDiagnostics.length===0,'Sintaxis '+f);
 }
 console.log(`GENESIS COLSURF.N2-HF15R1: ${n}/${n} comprobaciones correctas (óptica/reloj/eclipse reales, referencia CPU de silueta y compositor con renderer simulado).`);
 console.log('Pendiente: Vitest con Three.js real, Angular y validación de píxeles WebGL.');
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
