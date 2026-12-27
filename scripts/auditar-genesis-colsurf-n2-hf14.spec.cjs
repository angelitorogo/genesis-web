'use strict';
/** Executable geometry and real production lighting consumers; renderer/Three
 * primitives are simulated here, full Three/Vitest and WebGL are separate. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir='src/app/presentation/infrastructure/';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'genesis-hf14-'));
let n=0;const check=(x,m)=>{assert.ok(x,m);n++;};const close=(a,b,m,t=1e-10)=>check(Math.abs(a-b)<=t,`${m}: ${a} / ${b}`);
const v=(x,y,z)=>({x,y,z}),dirAt=(a,b=0)=>v(Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b),Math.cos(a));
const disc=(id,r,angle=0,distance=10,azimuth=0)=>({id,angularRadius:r,direction:dirAt(angle,azimuth),distance});
function load(p,req){const exports={};const out=ts.transpileModule(read(p),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});assert.equal(out.diagnostics.length,0);vm.runInNewContext(out.outputText,{exports,require:req});return exports;}
try{
 const entry=path.join(root,dir+'colsurf-n2-hf14-eclipses.ts');
 const program=ts.createProgram([entry],{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,strict:true,noImplicitReturns:true,skipLibCheck:true,types:[],outDir:tmp,rootDir:path.join(root,'src/app'),noEmitOnError:true});
 const emitted=program.emit();const diagnostics=ts.getPreEmitDiagnostics(program).concat(emitted.diagnostics);
 assert.equal(diagnostics.length,0,ts.formatDiagnosticsWithColorAndContext(diagnostics,{getCanonicalFileName:f=>f,getCurrentDirectory:()=>root,getNewLine:()=> '\n'}));
 const {hf14Eclipse:eclipse,hf14Snapshot:snapshot,hf14VisualStarRadius:visualRadius,hf14PhysicalStar:physicalStar}=require(path.join(tmp,'presentation/infrastructure/colsurf-n2-hf14-eclipses.js'));
 // Independent planar analytic comparison, only in its small-angle domain.
 function equalDiscTransmission(k){if(k>=2)return 1;if(k<=0)return 0;return 1-(2*Math.acos(k/2)-k/2*Math.sqrt(4-k*k))/Math.PI;}
 for(const r of [1e-9,1e-7,1e-5,.0001,.001,.005,.01,.03,.09,.3]){
  const s=disc('sun',r,0,1e5);let last=-1;
  for(let i=0;i<=200;i++){
   const k=i/100,b=disc('moon',r,k*r),a=eclipse(s,[b]);
   check(Number.isFinite(a.transmission)&&a.transmission>=0&&a.transmission<=1,'Transmisión acotada');
   check(a.transmission>=last-1e-7,'Entrada/salida monótona');last=a.transmission;
   if(r<=.01)close(a.transmission,equalDiscTransmission(k),'Contraste analítico de discos pequeños',1.3e-4);
   close(eclipse(s,[b,{...b,id:'clone'}]).transmission,a.transmission,'Unión idempotente');
   close(eclipse(s,[{...b,distance:2e5}]).transmission,1,'Ocultador detrás de la estrella');
  }
  for(const ratio of [.05,.2,.5,.9]){
   const a=eclipse(s,[disc('moon',r*ratio)]);close(a.transmission,1-(Math.sin(r*ratio)/Math.sin(r))**2,'Anular proyectado',1e-10);check(a.kind==='ANNULAR','Clasificación anular');
  }
  close(eclipse(s,[disc('host',Math.max(r,.95))]).transmission,0,'Totalidad, incluido anfitrión de 109°');
 }
 // Independent projected-area grid, not the polar-arc union implementation.
 const grid=(s,bs)=>{let blocked=0,total=0;const R=Math.sin(s.angularRadius),N=360;for(let i=0;i<N;i++)for(let j=0;j<N;j++){
   const x=(2*(i+.5)/N-1)*R,y=(2*(j+.5)/N-1)*R;if(x*x+y*y>R*R)continue;total++;
   const z=Math.sqrt(1-x*x-y*y);if(bs.some(b=>x*b.direction.x+y*b.direction.y+z*b.direction.z>Math.cos(b.angularRadius)))blocked++;
  }return 1-blocked/total;};
 for(const r of [.005,.03,.09])for(const offset of [.1,.4,.7,1]){
  const s=disc('sun',r,0,1000),bs=[disc('a',r*.8,r*offset,10,0),disc('b',r*.8,r*offset,12,Math.PI*.75),disc('c',r*.4,r*.6,14,2.4)];
  const t=eclipse(s,bs).transmission;close(t,grid(s,bs),'Contraste de unión mediante malla independiente',.0018);
  close(t,eclipse(s,[...bs].reverse()).transmission,'Independencia de orden');
  check(t<=Math.min(...bs.map(b=>eclipse(s,[b]).transmission))+1e-10,'Unión nunca ilumina más que ocultador individual');
 }
 // Large host limb, direct horizon conditioning, tiny discs and parallax.
 for(const radius of [1e-6,.001,.02,.08]){
  const s=disc('sun',radius,0,1000),h=disc('host',.95,.95);const t=eclipse(s,[h]).transmission;
  check(t>.45&&t<.55,'Limbo grande, eclipse parcial');
  const below=disc('under',radius*.3,radius*.6,10,-Math.PI/2);
  const above=disc('over',radius*.3,radius*.6,10,Math.PI/2);
  close(eclipse(s,[below],v(0,1,0)).directTransmission,1,'No descontar doble horizonte');
  check(eclipse(s,[above],v(0,1,0)).directTransmission<eclipse(s,[above]).transmission,'Sombra sobre fracción visible');
 }
 const p=physicalStar(v(0,0,1),.01,1,v(0,0,100));check(p.calibrated&&p.angularRadius>.01,'Paralaje calibrado');
 check(physicalStar(v(0,0,1),undefined,undefined).distance===Infinity,'Distancia sin datos no inventada');
 const up=v(0,0,1),a={...up,weight01:.8,angularRadiusRadians:.002,distanceAuHF14:1,sourceStarId:'A',sourceStarColorHex:'#aabbff'},b={...dirAt(.24),weight01:.2,angularRadiusRadians:.002,distanceAuHF14:1,sourceStarId:'B',sourceStarColorHex:'#ffb080'};
 const host=(angle,physicalAngle=.005,visualAngle=.08)=>({id:'host',direction:dirAt(angle),distance:100,physicalAngle,visualAngle});
 const radii=[visualRadius(.002,15,38,840),visualRadius(.002,11,38,840)];
 let states=snapshot([a,b],[host(.03)],up,radii);
 close(states[0].physical.transmission,1,'Separación física/óptica');close(states[0].transmission,0,'Ocultación magnificada efectiva');close(states[1].transmission,1,'Secundaria independiente');
 close(snapshot([a,b],[host(.03,.005,.005)],up,radii)[0].physical.transmission,states[0].physical.transmission,'Magnificación no altera eclipse físico');
 close(snapshot([{...a,transmission01:.5}],[host(.03)],up,radii)[0].transmission,0,'Transmisión histórica no duplicada');
 close(snapshot([{...a,transmission01:.5}],[],up,radii)[0].transmission,.5,'Transmisión histórica preservada');
 // Actual source gate and cloud gain functions using a small Three.js double.
 class Vector3{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}lengthSq(){return this.x**2+this.y**2+this.z**2;}}
 class Color{constructor(r=1,g=1,b=1){if(typeof r==='string'){this.set(r);}else Object.assign(this,{r,g,b});}set(h){const n=parseInt(h.slice(1),16);const lin=x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;};return this.setRGB(lin(n>>16&255),lin(n>>8&255),lin(n&255));}setRGB(r,g,b){Object.assign(this,{r,g,b});return this;}clone(){return new Color(this.r,this.g,this.b);}copy(c){return this.setRGB(c.r,c.g,c.b);}multiplyScalar(x){return this.setRGB(this.r*x,this.g*x,this.b*x);}add(c){return this.setRGB(this.r+c.r,this.g+c.g,this.b+c.b);}multiply(c){return this.setRGB(this.r*c.r,this.g*c.g,this.b*c.b);}}
 class DirectionalLight{constructor(intensity){this.intensity=intensity;this.color=new Color();}}
 class HemisphereLight{constructor(intensity){this.intensity=intensity;this.color=new Color();this.groundColor=new Color(.2,.2,.2);}}
 const clouds=load(dir+'colsurf-n2-hf6-cloud-light.ts',()=>{throw Error('unexpected');});
 const gate=load(dir+'colsurf-n2-stellar-horizon-occlusion.ts',name=>name==='three'?{Vector3,Color,DirectionalLight,HemisphereLight,MathUtils:{degToRad:x=>x*Math.PI/180}}:name==='./colsurf-n2-hf6-cloud-light'?clouds:(()=>{throw Error(name)})());
 const hf10=read(dir+'colsurf-n2-hf10-colony-lighting.ts'),sf=ts.createSourceFile('hf10.ts',hf10,ts.ScriptTarget.ES2022,true),fn=sf.statements.find(s=>ts.isFunctionDeclaration(s)&&s.name?.text==='colsurfN2HF10Activity');assert.ok(fn);
 const context={exports:{}};vm.runInNewContext(ts.transpileModule(fn.getText(sf),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,context);const activity=context.exports.colsurfN2HF10Activity;
 const first=new DirectionalLight(.8),second=new DirectionalLight(.2),ambient=new HemisphereLight(.28),U=new Vector3(0,0,1);
 const binding=gate.colsurfN2CreateStellarHorizonGate([first,second,ambient],[a,b]);
 let prev=0;
 for(const [ta,tb,expected] of [[1,1,1],[.5,1,.6],[0,1,.2],[0,.5,.1],[0,0,0],[1,0,.8],[1,1,1]]){
  const sources=[{...a,transmission01:ta,directTransmissionHF14:ta},{...b,transmission01:tb,directTransmissionHF14:tb}];
  binding.update(U,sources);close(first.intensity+second.intensity,expected,'Contribución direccional de producción');
  const exposure=gate.colsurfN2HF7Exposure(U,sources);close(exposure,expected,'Exposición HF7 no renormalizada');
  close(ambient.intensity,.0025+(.28-.0025)*expected,'Ambiente de producción');
  close(activity(exposure),.08+.92*(1-expected)**2*(3-2*(1-expected)),'Luces HF10 reales');
  const c=clouds.colsurfN2HF6CloudLightRGB(sources.map(s=>({weight01:s.weight01,direct01:s.directTransmissionHF14,diffuse01:s.transmission01,r:1,g:1,b:1})));
  close(c.r,.0025+.9975*expected,'Nube real: ganancia y residual');prev=exposure;
 }
 close(prev,1,'Recuperación');binding.update(null);close(first.intensity,.8,'Restauración ficha');close(ambient.intensity,.28,'Restauración ambiente');
 // End-to-end numerical connection: synthetic binary, derived eclipse
 // factors actually fed into the production gate, rather than hand-set masks.
 for(const [bodies,expected] of [[[],1],[[host(0)],.2],[[host(0,.005,.35)],0],[[host(.24)],.8],[[],1]]){
  const eclipses=snapshot([a,b],bodies,up,radii);
  const effective=[a,b].map((s,i)=>({...s,transmission01:eclipses[i].transmission,directTransmissionHF14:eclipses[i].directTransmission}));
  binding.update(U,effective);close(first.intensity+second.intensity,expected,'Geometría → fuentes → focos de producción');
  close(gate.colsurfN2HF7Exposure(U,effective),expected,'Geometría → exposición colonial');
 }
 const c={...dirAt(.5),weight01:.1,angularRadiusRadians:.002,distanceAuHF14:2,sourceStarId:'C'};
 const triple=snapshot([{...a,weight01:.6},{...b,weight01:.3},c],[host(.24)],up,radii.concat(.004));
 close(triple[0].transmission,1,'Triple A independiente');close(triple[1].transmission,0,'Triple B eclipsada');close(triple[2].transmission,1,'Triple C independiente');
 const preview=read('src/app/presentation/scientific-body-preview/scientific-body-preview.ts'),night=read(dir+'colsurf-n1-local-night.ts'),html=read('src/app/presentation/scientific-body-preview/scientific-body-preview.html');
 check(night.includes('const eclipses=hf14Snapshot(sources,bodies,normal,opticalRadii,observerEarth,')&&night.includes('...hf4LocalIllumination(eclipse,source.transmission01,'),'Conexión de la instantánea a fuentes locales');
 check(night.includes('const reflectedLights=host?hostLights(host,sources):[]')&&night.includes('hf9LunarLights(sources,moon.centrePlanetRadiiWorld'),'Planetshine y otros cuerpos conservan iluminación propia');
 check(night.includes('colsurfN1EvaluateDaylight(normal,localSources')&&night.includes('colsurfN2HF6CloudLightRGB(localSources')&&night.includes('const eclipse=opticalStateHF4.haloTransmission'),'Cielo, nube y óptica comparten instantánea');
 check(preview.includes('const localSources=this.colonyNightN1?.localSourcesHF11R4()')&&preview.includes('gate.update(localUp,localSources)')&&preview.includes('this.colonyLightingHF10?.update(this.colonyNightN1?.localSourcesHF11R4()'),'Consumidores del fotograma real');
 check(!preview.includes('.slice(0,this.colonyInspectedMoonHF11R1?undefined:10)'),'Todas las lunas disponibles participan');
 check(html.includes('colsurf-n2-hf14-diagnostic')&&preview.includes('now-this.colonyEclipseDiagnosticTickHF14<250'),'Diagnóstico limitado a 4 Hz');
 for(const [p,s] of [[dir+'colsurf-n1-local-night.ts',night],['preview.ts',preview],[dir+'colsurf-n2-hf14-eclipses.spec.ts',read(dir+'colsurf-n2-hf14-eclipses.spec.ts')]])check(ts.createSourceFile(p,s,ts.ScriptTarget.ES2022,true).parseDiagnostics.length===0,'Sintaxis '+p);
 console.log(`GENESIS COLSURF.N2-HF14: ${n}/${n} comprobaciones correctas (geometría, contraste independiente, consumidores de producción con dobles de Three.js y contratos estáticos).`);
 console.log('Pendiente: Vitest/Three.js real, Angular, WebGL y datos locales de Chakos A-8 VI.');
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
