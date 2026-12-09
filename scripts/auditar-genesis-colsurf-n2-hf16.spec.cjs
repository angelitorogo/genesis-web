'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir='src/app/presentation/infrastructure/';
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const load=(name,req=()=>{throw Error('unexpected import');})=>{const exports={};const out=ts.transpileModule(read(dir+name+'.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});assert.equal(out.diagnostics.length,0);vm.runInNewContext(out.outputText,{exports,require:req});return exports;};
const {hf16CreateHorizonBuilder:builder,hf16DiscVisibility:visibility}=load('colsurf-n2-hf16-topographic-horizon');
const {hf14Snapshot:snapshot,hf14Eclipse:eclipse}=load('colsurf-n2-hf14-eclipses');
const clouds=load('colsurf-n2-hf6-cloud-light');
class Vector3{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}lengthSq(){return this.x**2+this.y**2+this.z**2;}}
class Color{constructor(r=1,g=1,b=1){Object.assign(this,{r,g,b});}set(h){const n=parseInt(h.slice(1),16);return this.setRGB((n>>16&255)/255,(n>>8&255)/255,(n&255)/255);}setRGB(r,g,b){Object.assign(this,{r,g,b});return this;}clone(){return new Color(this.r,this.g,this.b);}copy(c){return this.setRGB(c.r,c.g,c.b);}multiplyScalar(x){return this.setRGB(this.r*x,this.g*x,this.b*x);}add(c){return this.setRGB(this.r+c.r,this.g+c.g,this.b+c.b);}multiply(c){return this.setRGB(this.r*c.r,this.g*c.g,this.b*c.b);}}
class DirectionalLight{constructor(intensity){this.intensity=intensity;this.color=new Color();}}
class HemisphereLight{constructor(intensity){this.intensity=intensity;this.color=new Color();this.groundColor=new Color(.2,.2,.2);}}
const gate=load('colsurf-n2-stellar-horizon-occlusion',name=>name==='three'?{Vector3,Color,DirectionalLight,HemisphereLight,MathUtils:{degToRad:x=>x*Math.PI/180}}:name==='./colsurf-n2-hf6-cloud-light'?clouds:(()=>{throw Error(name)})());
const hf10=read(dir+'colsurf-n2-hf10-colony-lighting.ts'),sf=ts.createSourceFile('hf10.ts',hf10,ts.ScriptTarget.ES2022,true),fn=sf.statements.find(s=>ts.isFunctionDeclaration(s)&&s.name?.text==='colsurfN2HF10Activity');assert.ok(fn);
const ctx={exports:{}};vm.runInNewContext(ts.transpileModule(fn.getText(sf),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,ctx);const activity=ctx.exports.colsurfN2HF10Activity;
let n=0;const check=(v,m)=>{assert.ok(v,m);n++;};const close=(a,b,m,t=1e-8)=>check(Math.abs(a-b)<=t,`${m}: ${a} / ${b}`);
const TAU=Math.PI*2,up=new Vector3(0,1,0),direction=(e,a=0)=>({x:Math.cos(e)*Math.sin(a),y:Math.sin(e),z:Math.cos(e)*Math.cos(a)});
function ridge(h,scale=1){const b=builder({x:0,y:0,z:0}),N=2048;const points=Array.from({length:N},(_,i)=>{const a=i/N*TAU;return {x:scale*Math.sin(a),z:scale*Math.cos(a),y:scale*Math.tan(h(a))};});for(let i=0;i<N;i++)b.edge(points[i],points[(i+1)%N]);const p=b.finish();assert.ok(p);return p;}
const disc=(e,a,r=.006,id='A',distance=100)=>({id,direction:direction(e,a),angularRadius:r,distance});
for(const scale of [.00001,1,10000]){
 const p=ridge(a=>.04*Math.cos(a)-.01,scale);
 for(let k=0;k<360;k++){const a=k/360*TAU;close(p.elevationAt(a),.04*Math.cos(a)-.01,'Silueta desde aristas reales',2e-6);}
 close(p.elevationAt(-.1),p.elevationAt(TAU-.1),'Costura azimutal');
 close(visibility(disc(.015,0),[],p,1).available,0,'Montaña tapa una estrella por encima de tangente');
 close(visibility(disc(-.02,Math.PI),[],p,1).available,1,'Valle permite estrella bajo la tangente');
 const result=[];for(let i=0;i<=200;i++){const e=.02+i*.0001;result.push(visibility(disc(e,0),[],p,1).available);}
 close(result[0],0,'Inicio');close(result[100],.5,'Mitad del disco',.001);close(result.at(-1),1,'Final');
 for(let i=1;i<result.length;i++)check(result[i]>=result[i-1]-1e-9,'Amanecer progresivo');
 for(let i=200;i>=0;i--)close(visibility(disc(.02+i*.0001,0),[],p,1).available,result[i],'Reloj inverso determinista');
}
// Mesh of a sphere (independent lat/longitude triangulation), seen from
// a fixed point above its north pole. Its geometric horizon is depressed.
const sphere=builder({x:0,y:1.002,z:0}),rows=48,cols=96;
const point=(i,j)=>{const a=i/rows*Math.PI,b=j/cols*TAU;return {x:Math.sin(a)*Math.sin(b),y:Math.cos(a),z:Math.sin(a)*Math.cos(b)};};
for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
 const a=point(i,j),b=point(i,j+1),c=point(i+1,j),d=point(i+1,j+1);
 sphere.edge(a,b);sphere.edge(a,c);sphere.edge(b,c);sphere.edge(b,d);sphere.edge(c,d);
}
const sphereProfile=sphere.finish();check(!!sphereProfile,'Malla cerrada: perfil de 360° completo');
for(let i=0;i<72;i++){const h=sphereProfile.elevationAt(i/72*TAU);check(h<0&&h>-.09,'Curvatura real de la malla, horizonte deprimido');}
const incomplete=builder({x:0,y:0,z:0});incomplete.edge({x:0,y:-1,z:1},{x:1,y:-1,z:1});check(incomplete.finish()===null,'No inventar perfil incompleto');
const legacy={...direction(.01),weight01:1};check(gate.colsurfN2DirectStarTransmission(up,legacy)<1,'Contrato legado sin perfil');
const hidden={...direction(.015),weight01:1,horizonTransmissionHF16:0};
close(gate.colsurfN2DirectStarTransmission(up,hidden),0,'Sin luz directa detrás de una montaña');
check(gate.colsurfN2HF7Exposure(up,[hidden])>0,'Con atmósfera, dispersión crepuscular conservada');
close(gate.colsurfN2HF7Exposure(up,[{...hidden,horizonDiffuseHF16:0,diffuseTransmissionHF16:1}]),0,'Sin atmósfera, no existe crepúsculo independiente');
const flat=ridge(()=>0),s=disc(0,0,.01,'A',100),below=disc(-.012,0,.01,'below',10),above=disc(.012,0,.01,'above',10);
const overlap=(bodies)=>visibility(s,bodies,flat,eclipse(s,bodies).transmission);
close(overlap([below]).available,.5,'Horizonte medio');close(overlap([below]).conditional,1,'No descontar zona ya tapada por terreno');
check(overlap([above]).conditional<.6,'Eclipse de la fracción superior');
close(overlap([above,{...above,id:'duplicate'}]).conditional,overlap([above]).conditional,'Unión idempotente');
close(overlap([above,below]).conditional,overlap([below,above]).conditional,'Unión independiente del orden');
close(overlap([{...above,distance:1000}]).conditional,1,'Ocultador detrás de la estrella');
close(overlap([disc(0,0,.1,'host',10)]).conditional,0,'Eclipse total');
// Independent 2D sampling of the projected disc; tests non-flat horizon and
// the union of foreground occultors against HF16's analytic meridian slices.
function reference(star,bodies,p){
 const d=star.direction,a=Math.atan2(d.x,d.z),e=Math.asin(d.y),east=direction(0,a+Math.PI/2),north=direction(e+Math.PI/2,a),R=Math.sin(star.angularRadius),N=360;
 let all=0,visible=0,clear=0;for(let i=0;i<N;i++)for(let j=0;j<N;j++){
  const x=(2*(i+.5)/N-1)*R,y=(2*(j+.5)/N-1)*R;if(x*x+y*y>=R*R)continue;all++;
  const z=Math.sqrt(1-x*x-y*y),v={x:d.x*z+east.x*x+north.x*y,y:d.y*z+east.y*x+north.y*y,z:d.z*z+east.z*x+north.z*y};
  if(Math.asin(v.y)<p.elevationAt(Math.atan2(v.x,v.z)))continue;visible++;
  if(!bodies.some(b=>b.distance<star.distance&&v.x*b.direction.x+v.y*b.direction.y+v.z*b.direction.z>=Math.cos(b.angularRadius)))clear++;
 }
 return {available:visible/all,conditional:visible?clear/visible:0};
}
for(const e of [-.006,-.003,0,.003,.006])for(const a of [0,.3,Math.PI/2]){
 const p=ridge(a=>.009*Math.sin(a*7)),st=disc(e,a,.012,'s',100),bs=[disc(e+.006,a+.004,.008,'m',20),disc(e-.003,a-.004,.006,'n',30)];
 const expected=reference(st,bs,p),actual=visibility(st,bs,p,eclipse(st,bs).transmission);
 close(actual.available,expected.available,'Contraste independiente disco proyectado',.005);
 if(expected.available>.03)close(actual.conditional,expected.conditional,'Contraste unión horizonte/eclipse',.012);
}
// Exercise actual HF14 snapshot and actual light gate (not duplicated logic).
const p=ridge(a=>.03*Math.cos(a)),sources=[{...direction(.03,0),sourceStarId:'A',weight01:.7,angularRadiusRadians:.006,distanceAuHF14:1},{...direction(-.01,Math.PI),sourceStarId:'B',weight01:.2,angularRadiusRadians:.006,distanceAuHF14:2},{...direction(-.02,0),sourceStarId:'C',weight01:.1,angularRadiusRadians:.006,distanceAuHF14:3}];
const radii=[.006,.006,.006],lights=sources.map(s=>new DirectionalLight(s.weight01)),ambient=new HemisphereLight(.28),binding=gate.colsurfN2CreateStellarHorizonGate([...lights,ambient],sources);
for(let count=1;count<=3;count++){
 const src=sources.slice(0,count),samples=snapshot(src,[],up,radii,undefined,(st,bs,t)=>visibility(st,bs,p,t));
 const old=snapshot(src,[],up,radii);
 for(let i=0;i<count;i++){close(samples[i].physical.transmission,old[i].physical.transmission,'Eclipse físico intacto');close(samples[i].transmission,old[i].transmission,'Óptica HF14 intacta');}
 const effective=src.map((s,i)=>({...s,horizonTransmissionHF16:samples[i].horizonTransmissionHF16,directTransmissionHF14:samples[i].directTransmission,horizonDiffuseHF16:samples[i].horizonTransmissionHF16,diffuseTransmissionHF16:samples[i].directTransmission}));
 binding.update(up,effective);const expected=.35+(count>=2?.2:0);
 close(lights.reduce((sum,l)=>sum+l.intensity,0),expected,'Focos reales sin renormalizar',.001);
 const exposure=gate.colsurfN2HF7Exposure(up,effective);close(exposure,expected,'Exposición real HF7',.001);
 close(ambient.intensity,.0025+(.28-.0025)*exposure,'Relleno real');
 close(activity(exposure),.08+.92*(1-exposure)**2*(3-2*(1-exposure)),'Luces artificiales HF10');
 const c=clouds.colsurfN2HF6CloudLightRGB(effective.map(s=>({weight01:s.weight01,direct01:gate.colsurfN2DirectStarTransmission(up,s)*s.directTransmissionHF14,diffuse01:gate.colsurfN2TwilightDiffuseTransmission(up,[s])*s.diffuseTransmissionHF16,r:1,g:1,b:1})));
 close(c.r,.0025+.9975*exposure,'Nubes reales HF6');
}
binding.update(null);close(lights[0].intensity,.7,'Restauración orbital');close(ambient.intensity,.28,'Restauración relleno');
const night=read(dir+'colsurf-n1-local-night.ts'),terrain=read(dir+'colvis3-native-terrain-t7i.ts'),preview=read('src/app/presentation/scientific-body-preview/scientific-body-preview.ts');
// AQUA.1 replaces the original globe with the actual water mesh when present.
check(terrain.includes('const meshes:(THREE.Mesh|undefined)[]=[surface,planetPatchTerrain,landscapeTerrain]')&&terrain.includes('surfaceVisibleNativeEdges39(p,ix,nativeCut.radius,nativeCut.centreY)')&&terrain.includes('if(waterMesh)meshes.push(waterMesh);')&&terrain.includes('builder.edge(a,b);builder.edge(b,c);builder.edge(c,a)'),'Mallas reales de producción y sustitución del globo por agua cuando procede');
check(terrain.includes('colvis3BuildHF16Horizon({x:0,y:eyeY,z:0},colonySite,surface,planetPatch?.terrain,landscape?.terrain,aqua?.water.mesh,nativeCut39)'),'Integración real del terreno y agua en el perfil HF16');
check(terrain.includes('if(horizonHF16!==undefined)return horizonHF16;')&&preview.includes('this.colonySurfaceContextT7e?.horizonHF16()'),'Perfil fijo cacheado conectado al visor');
check(night.includes('hf16DiscVisibility(localDiscHF16(star)')&&night.includes('horizonTransmissionHF16:eclipse.horizonTransmissionHF16'),'Conexión HF16 → HF14 → fuentes');
check(night.includes('!sky.hasAtmosphere&&eclipse.horizonTransmissionHF16!==undefined'),'Crepúsculo atmosférico conservado');
check(night.includes('const reflectedLights=host?hostLights(host,sources):[]'),'Planetshine conservado');
console.log(`GENESIS HF16: ${n} comprobaciones geométricas, numéricas, de consumidores con dobles e integración estática correctas.`);

// DYSON.6-HF15: two eyes at different heights over the same real triangles.
// A fixed central profile would incorrectly give the same result to both.
const {aquaHorizonHF1R4}=load('colsurf-aqua1-hf1r4-horizon');
const ridgeMesh={positions:new Float64Array([-10,0,10,10,0,10,-10,2,10,10,2,10]),indices:new Uint32Array([0,1,2,1,3,2])};
const observerIndex=aquaHorizonHF1R4([ridgeMesh],{x:0,y:0,z:0});
assert.ok(observerIndex);
let extra=0;
const eq=(a,b,t=1e-9)=>{assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);extra++;};
const observe=(e,eye)=>{
 observerIndex.setEye(eye);
 const source={...direction(e),sourceStarId:'A',weight01:1,angularRadiusRadians:.006,distanceAuHF14:1};
 const result=snapshot([source],[],up,[.006],undefined,(s,o,t)=>visibility(s,o,observerIndex.profile,t))[0];
 const effective={...source,horizonTransmissionHF16:result.horizonTransmissionHF16,directTransmissionHF14:result.directTransmission,horizonDiffuseHF16:result.horizonTransmissionHF16,diffuseTransmissionHF16:result.directTransmission};
 const l=new DirectionalLight(.8),a=new HemisphereLight(.28),g=gate.colsurfN2CreateStellarHorizonGate([l,a],[source]);
 g.update(up,[effective]);
 const exposure=gate.colsurfN2HF7Exposure(up,[effective]);
 eq(l.intensity,.8*exposure);eq(a.intensity,.0025+(.28-.0025)*exposure);
 return exposure;
};
const lowEye={x:0,y:0,z:0},highEye={x:0,y:2.5,z:0};
eq(observe(.1,lowEye),0);eq(observe(.1,highEye),1);eq(observe(.1,lowEye),0);
const sunrise=Array.from({length:121},(_,i)=>observe(.17+i*.0005,lowEye));
eq(sunrise[0],0);eq(sunrise.at(-1),1);
for(let i=1;i<sunrise.length;i++){assert.ok(sunrise[i]>=sunrise[i-1]-1e-10);extra++;}
const eyeChanges=observerIndex.stats.eyeChanges;
for(let i=120;i>=0;i--)eq(observe(.17+i*.0005,lowEye),sunrise[i]);
eq(observerIndex.stats.eyeChanges,eyeChanges);
assert.ok(terrain.includes('observerHorizonIndexHF15=aquaHorizonHF1R4(meshes,eye)')&&terrain.includes('observerHorizonIndexHF15?.setEye(eye)'));
assert.ok(preview.includes("this.colonyCameraModeN2()==='FREE'?this.colonyFreeEyeLocalN2:null")&&preview.includes('this.colonySurfaceContextT7e?.horizonHF16(eye)')&&preview.includes('this.colonyProjectedPlanetsHF14,observerHorizonHF15'));
assert.ok(night.includes('observerHorizonHF15??horizonHF16')&&night.includes('occluders.map(localDiscHF16),activeHorizonHF15,transmission)')&&night.includes('const horizon=activeHorizonHF15?.elevationAt('));
console.log(`DYSON.6-HF15: ${extra} comprobaciones adicionales de horizonte del observador, transición y transmisión directa/difusa en vacío; 3 contratos de integración estática.`);
