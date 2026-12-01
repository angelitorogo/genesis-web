'use strict';
/** Executable pure numerical and source integration audit, not a WebGL test. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ts=require('typescript');
const dir='src/app/presentation/infrastructure/';
const previewPath='src/app/presentation/scientific-body-preview/scientific-body-preview.ts';
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
let count=0;
function check(ok,label){assert.ok(ok,label);count++;}
function eq(a,b,label){assert.equal(a,b,label);count++;}
function close(a,b,label,tol=1e-10){check(Math.abs(a-b)<=tol,label);}
function pure(name){const source=read(dir+name);const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;const ctx={exports:{}};vm.runInNewContext(js,ctx);return ctx.exports;}
for(const name of ['colsurf-n2-hf11r1-host-projection.ts','colsurf-n2-hf11r1-orbital-context.ts','colsurf-n2-hf11r1-lunar-parity.spec.ts','colsurf6-native-patch.ts','colsurf6-heightfield.ts','colvis3-native-terrain-t7i.ts','colsurf-n1-local-night.ts','colsurf-n2-hf9-lunar-material.ts'].map(n=>dir+n).concat(previewPath)){
 const ast=ts.createSourceFile(name,read(name),ts.ScriptTarget.ES2022,true,ts.ScriptKind.TS);
 eq(ast.parseDiagnostics.length,0,'Sintaxis '+name);
}
const {hf11r1HostGeometry:geometry,hf11r1HostSkyProjection:project}=pure('colsurf-n2-hf11r1-host-projection.ts');
for(const distance of [2,3,5,10,20,60,200])for(const moonRadius of [.01,.1,.25,.5])for(const orientation of [-1,1]){
 const geom=geometry({x:distance,y:0,z:0},{x:orientation,y:0,z:0},moonRadius,1);
 check(geom!==null,'Anfitrión real');
 close(geom.distancePlanetRadii,distance+orientation*moonRadius,'Paralaje del enclave');
 close(geom.angularRadiusRadians,Math.asin(1/(distance+orientation*moonRadius)),'Radio angular');
 close(Math.hypot(geom.direction.x,geom.direction.y,geom.direction.z),1,'Dirección unitaria');
 for(const sky of [.1,1,10,100]){
  const p=project(sky/100000,sky,geom.angularRadiusRadians,1,1,[1.03,1.08,2.7]);
  check(p!==null,'Proyección con escala positiva');
  close(Math.asin(p.scale/p.distance),geom.angularRadiusRadians,'Conservación del ángulo');
  const extent=Math.max(1,...[1.03,1.08,2.7].filter((_,i)=>p.included[i]));
  check(p.distance+p.scale*extent<sky,'Volumen antes de la bóveda de fondo');
  check(p.distance-p.scale*extent>sky/100000,'No encierra observador ni near');
  check(p.included.every((value,i)=>!value||[1.03,1.08,2.7][i]*Math.sin(geom.angularRadiusRadians)<1),'Capas seguras');
 }
}
eq(geometry({x:0,y:0,z:0},{x:1,y:0,z:0},.2,1),null,'No inventa planeta si la geometría es inválida');
eq(project(.001,10,.6,1,1,[3]).included[0],false,'Anillos que envolverían observador no dibujados');
eq(project(.001,10,.1,1,1,[3]).included[0],true,'Anillos seguros conservados');
console.log('Geometría angular, distancias, paralaje, límites de capas: OK');
const {colsurf6SampleTerrain:terrain}=pure('colsurf6-heightfield.ts');
for(const radius of [18,42,110,400])for(const style of ['ROCKY','ICY','VOLCANIC','MIXED'])for(const kind of ['GENERAL','CRATER_RIM','CRATER_INTERIOR','HIGHLAND','PLAIN']){
 const config={seed:147,radius,lunar:true,surfaceStyle:style,iceFraction01:style==='ICY'?.9:0,landform:kind};
 const samples=[];
 for(let i=0;i<16;i++)for(let j=1;j<=6;j++){
  const r=radius*j/7,a=i*Math.PI/8,x=r*Math.cos(a),z=r*Math.sin(a),s=terrain(x,z,config);
  samples.push(s.height);
  check(Number.isFinite(s.height)&&s.height>=0,'Relieve lunar finito, sobre corteza');
  eq(s.height,terrain(x,z,config).height,'Determinismo del relieve');
 }
 eq(terrain(0,0,config).height,0,'Explanación central');
 eq(terrain(radius,0,config).height,0,'Continuidad al borde');
 check(Math.max(...samples)>.1,'Relieve no plano');
 check(new Set(samples.map(x=>x.toFixed(2))).size>6,'Múltiples cotas');
}
console.log('Campo lunar compacto/amplio y geología diferenciada: OK');
// A small graph double tests the reversible visibility contract without Three.js.
const {hf11r1HideOrbitalContext:hide}=pure('colsurf-n2-hf11r1-orbital-context.ts');
function obj(name='',visible=true){return {name,visible,parent:null,children:[],add(...children){for(const c of children){this.children.push(c);c.parent=this;}},traverse(fn){fn(this);for(const c of this.children)c.traverse(fn);}};}
const root=obj(),body=obj(),site=obj(),halo=obj('GENESIS selected moon scientific context halo'),orbit=obj(),host=obj(),hidden=obj('',false);
root.add(body,orbit,host,hidden);body.add(site,halo);const previous=new Map();hide(root,site,previous);hide(root,site,previous);
check(body.visible&&site.visible&&!halo.visible&&!orbit.visible&&!host.visible&&!hidden.visible,'Solo cuerpo inspeccionado');
for(const [o,v] of previous)o.visible=v;
check(halo.visible&&orbit.visible&&host.visible&&!hidden.visible,'Restauración exacta');
const preview=read(previewPath),night=read(dir+'colsurf-n1-local-night.ts'),native=read(dir+'colsurf6-native-patch.ts'),integration=read(dir+'colvis3-native-terrain-t7i.ts');
check(integration.includes('const planetPatch=geology?attachColsurf6NativePatch(')&&!native.includes('if(environment.moon||'),'Mismo motor conectado a luna y planeta');
check(integration.includes('legacyMoonDetail=moon&&!planetPatch'),'Material rico compartido cuando hay terreno nativo');
check(integration.includes('attachColsurf6IColonyStability')&&native.includes('sampleSurfaceAt(x*footprint,z*footprint)'),'Rocas y colonia apoyadas');
check(native.includes('INCOMPLETE_LUNAR_NATIVE_SUPPORT'),'No dibuja geometría sin apoyo lunar');
check(native.includes('geometry.dispose();terrain.material.dispose();'),'Libera material realmente asignado');
check(preview.includes('hf11r1HideOrbitalContext(this.root,colony.site,this.colonyOverlayVisibilityPreviousCOLSURF5)')&&preview.includes('overlay.visible=visible;'),'Elimina y restaura guías');
check(preview.includes('const activeMoon=this.colonyInspectedMoonHF11R1')&&preview.includes('hf11r1HostGeometry(physicalCentre'),'Proyección usa luna inspeccionada');
check(night.includes('hf11r1HostSkyProjection(camera.near,skyDistance')&&night.includes('projection.included[i]===true'),'Capas del anfitrión acotadas');
check(preview.includes('binding.lightWeightsView.setComponent(i,light?.gain??0)')&&night.includes('instance.updateOptics?.(lunarLights,camera)'),'Atmósfera con iluminación independiente');
check(preview.includes('this.colonyBodySpinOffsetsHF11R1.set(spin,lastSkyAngle-baseline)'),'Restitución de fase por cuerpo');
check(preview.includes('this.updateColonyMoonProjectionN2();')&&preview.includes('this.updateColonyMoonTrackingN2(wallElapsedSeconds);'),'Seguimiento HF8 conservado');
check(preview.includes('this.colonyLightingHF10?.update(this.previewStellarSources()??[])'),'Iluminación HF10 conservada');
check(night.includes('hf9LunarLights(sources,moon.centrePlanetRadiiWorld,moon.hostRadiusEarth)'),'Fases y eclipses HF9 conservados');
console.log(`GENESIS COLSURF.N2-HF11R1: ${count}/${count} comprobaciones puras y estáticas correctas.`);
console.log('Angular/Vitest/Three.js/WebGL requieren la instalación completa del proyecto.');
