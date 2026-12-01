'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir='src/app/presentation/infrastructure/';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const load=(p,requireFn)=>{const exports={};const out=ts.transpileModule(read(p),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(out.diagnostics?.length??0,0);vm.runInNewContext(out.outputText,{exports,require:requireFn});return exports;};
const r4=load(dir+'colsurf-n2-hf11r4-optics.ts');
const r5=load(dir+'colsurf-n2-hf11r5-optics.ts',name=>name==='./colsurf-n2-hf11r4-optics'?r4:(()=>{throw Error(name)})());
const {hf11r5Reflection:shine,hf11r5ReflectionLights:gains,hf11r5OpticalHorizon:visible,hf11r5OpticalVisibleFraction:fraction,hf11r5DepthRange:range}=r5;
let count=0;const check=(condition,label)=>{assert.ok(condition,label);count++;};const close=(a,b,label,epsilon=1e-10)=>check(Math.abs(a-b)<=epsilon,`${label}: ${a} vs ${b}`);
const v=(x,y,z)=>({x,y,z}),Z=v(0,0,1),blue=r4.hf11r4LinearHex('#287ac6');
const source=(direction=Z,gain=1,colorHex='#ffffff')=>({direction,gain,colorHex});
for(const distance of [2,3,5,10,20,50,100,200,333,1000])for(const albedo of [.06,.12,.25,.5,.75])for(const palette of [blue,r4.hf11r4LinearHex('#b04932'),r4.hf11r4LinearHex('#70a05b'),r4.hf11r4LinearHex('#ffffff')]){
 const angular=Math.asin(1/distance);
 for(const elevation of [-angular,-angular/2,0,.1,.4,1]){
  let previous=0;
  for(let i=0;i<=100;i++){
   const cos=-1+i*.02,lights=[source(v(Math.sqrt(Math.max(0,1-cos*cos)),0,cos))];
   const old=r4.hf11r4Planetshine(angular,elevation,Z,albedo,palette,lights),now=shine(angular,elevation,Z,albedo,palette,lights),g=gains(now.visual01);
   close(now.physical01,old.physical01,'Irradiancia aproximada intacta');
   check(now.visual01>=previous-1e-12&&now.visual01>=old.visual01-1e-12&&now.visual01<=.16,'Respuesta acotada y monótona');
   check(g.directional>=0&&g.directional<=.376+1e-12&&g.hemisphere>=0&&g.hemisphere<=.28+1e-12,'Presupuesto de luces');
   if(old.physical01===0)check(g.directional===0&&g.hemisphere===0,'Sin luz de planeta físico oculto, nuevo o eclipsado');
   previous=now.visual01;
  }
 }
}
const weak=shine(.003,.35,Z,.25,blue,[source()]);
check(weak.visual01>.025&&gains(weak.visual01).hemisphere>.04&&weak.color.b>weak.color.r,'Reflexión débil azul amplificada');
check(shine(.003,.35,Z,.25,blue,[source(Z,0)]).visual01===0,'Sin potencia estelar, no hay relleno');
for(const radius of [.001,.005,.05,.2,.4,110*Math.PI/360]){
 let prev=0;
 for(let i=0;i<=1000;i++){
  const e=-radius+2*radius*i/1000,f=fraction(e,radius);
  check(f>=prev-1e-12&&f-prev<.003,'Área del limbo continua');prev=f;
 }
 close(prev,1,'Final del contacto');check(!visible(-radius,radius)&&!visible(-Math.PI/2,radius)&&visible(-radius+1e-8,radius),'Límite visual, antípoda y emergencia');
}
for(const far of [1,10,80,1000])for(const minCos of [.2,.4,.7,.95,1])for(const ratio of [.005,.05,.2,.5,.82,.95]){
 const d=far*.5,r=d*ratio,n=far*1e-7,b=range(n,far,minCos,[{distance:d,radius:r}]);
 check(b!==null&&b.near>n&&b.far<=far&&b.far>b.near,'Rango de profundidad acotado');
 for(let i=0;i<=20;i++){
  const radial=d-r+2*r*i/20;
  for(const cos of [minCos,(minCos+1)/2,1])check(radial*cos>=b.near-1e-10&&radial*cos<=b.far+1e-10,'No corta un rayo dentro de la envolvente');
 }
}
check(range(.01,100,.5,[{distance:50,radius:51}])===null,'No se encierra al observador');
// CPU reference of the ray/sphere intersection in normalized local coordinates.
// This is not a GPU execution; check the same analytic equation in the shader.
for(const d of [1.01,1.2,2,10,100])for(let i=0;i<=100;i++){
 const angle=Math.asin(1/d)*i/101,ray=v(Math.sin(angle),0,-Math.cos(angle));
 const B=d*ray.z,C=d*d-1,D=B*B-C,t=-B-Math.sqrt(D);
 check(D>0&&t>0,'Intersección frontal');close(Math.hypot(ray.x*t,d+ray.z*t),1,'Normal analítica en la esfera',1e-8);
}
const sky=read(dir+'colsurf-n2-hf11r5-sky.ts'),night=read(dir+'colsurf-n1-local-night.ts'),compositor=read(dir+'colsurf-n2-hf11r4-sky-compositor.ts'),preview=read('src/app/presentation/scientific-body-preview/scientific-body-preview.ts');
check(sky.includes('return hf11r4BindHorizon(root)')&&sky.includes('plane.normal.copy(up).normalize()')&&night.includes('if(!topographicOcclusionHF15R1)instance.horizon=hf11r5BindHorizon(instance.object)')&&night.includes('hf11r5UpdateHorizon(instance.horizon,cameraPosition,normal)')&&!night.includes('instance.layerHorizons='),'Plano común fijo para llamadas sin relieve nativo');
check(sky.includes('hf11r5B*hf11r5B-hf11r5C')&&sky.includes('normalToView.getNormalMatrix(modelView)')&&preview.includes('hf11r5StabilizeAtmosphere(overlay,material,radius)'),'Normal analítica de atmósfera conectada');
check(sky.includes('material.depthWrite=false')&&sky.includes('material.polygonOffset=true')&&preview.includes('radius*(analytic?1.001:1)'),'Proxy conservador y profundidad de capa');
check(compositor.includes('renderer.render(sky,skyDepthCamera(camera,batch))')&&compositor.includes('renderer.render(scene,camera)')&&compositor.includes('hf11r4SkyBatches(bodies.filter'),'Profundidad astronómica acotada, orden físico y cámara de suelo intactos');
check(night.includes('planetshine.intensity=reflectedGains.directional')&&night.includes('planetshineFill.intensity=reflectedGains.hemisphere')&&night.includes('planetshineFill.groundColor.copy(planetshine.color)'),'Direccional y hemisferio aplicados');
check(night.includes('if(environment.moon)scene.add(planetshine,planetshine.target,planetshineFill)')&&night.includes('planetshineFill.dispose()'),'Ciclo de vida de iluminación reflejada');
check(night.includes('hf11r5Reflection(host.angularRadiusRadians,hostElevation')&&preview.includes('this.colonyLightingHF10?.update(this.colonyNightN1?.localSourcesHF11R4()'),'Independencia de magnificación e iluminación artificial');
for(const p of [dir+'colsurf-n2-hf11r5-optics.ts',dir+'colsurf-n2-hf11r5-sky.ts',dir+'colsurf-n2-hf11r5-optics.spec.ts',dir+'colsurf-n2-hf11r4-sky-compositor.ts',dir+'colsurf-n1-local-night.ts','src/app/presentation/scientific-body-preview/scientific-body-preview.ts']){
 const ast=ts.createSourceFile(p,read(p),ts.ScriptTarget.ES2022,true,ts.ScriptKind.TS);check(ast.parseDiagnostics.length===0,'Sintaxis '+p);
}
console.log(`GENESIS COLSURF.N2-HF11R5: ${count}/${count} comprobaciones numéricas y contratos de integración estática correctos.`);
console.log('Pendientes: compilación Angular completa, tests Vitest y comprobación de píxeles WebGL reales.');
