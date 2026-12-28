'use strict';
/** Fiche/sky projection equivalence. CPU only; does not certify WebGL. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir='src/app/presentation/infrastructure/',cache=new Map();
function transpile(source,file){const result=ts.transpileModule(source,{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(result.diagnostics?.length??0,0,file);return result.outputText;}
function load(relative){const file=path.resolve(root,relative);if(cache.has(file))return cache.get(file);const module={exports:{}};cache.set(file,module.exports);new Function('module','exports','require',transpile(fs.readFileSync(file,'utf8'),file))(module,module.exports,id=>load(path.resolve(path.dirname(file),id+'.ts')));return module.exports;}
const H=load(dir+'colsurf-host-ring-local-405-hf1.ts'),V=load(dir+'colsurf-hostvis-hf1-optics.ts'),P=load(dir+'colsurf-n2-hf11r1-host-projection.ts'),R=load(dir+'colsurf-ringvis1-hf4-optics.ts'),L=load('src/app/presentation/system/viscorb-local-orbit-projection.ts');
let count=0;const ok=(x,msg)=>{assert.ok(x,msg);count++},eq=(a,b)=>{assert.deepEqual(a,b);count++},close=(a,b,tol=1e-9)=>ok(Math.abs(a-b)<=tol,`${a} != ${b}`);
const v=(x,y,z)=>({x,y,z}),norm=a=>Math.hypot(a.x,a.y,a.z),mul=(a,s)=>v(a.x*s,a.y*s,a.z*s),sub=(a,b)=>v(a.x-b.x,a.y-b.y,a.z-b.z),unit=a=>mul(a,1/norm(a));
const bands=[{inner:1.4,outer:2.4,profile:Uint8Array.from([0,0,0,180])},{inner:2.8,outer:4.4,profile:Uint8Array.from([0,0,0,120])}],layers=[{extentRadius:4.4,stableRingHF1:true,enabled:true},{extentRadius:1.03,enabled:true}];
const moons=[{periapsisPlanetRadii:5,apoapsisPlanetRadii:6,radiusEarth:.1},{periapsisPlanetRadii:9,apoapsisPlanetRadii:10,radiusEarth:.15},{periapsisPlanetRadii:60,apoapsisPlanetRadii:65,radiusEarth:.2}];
const layout=L.viscorbLocalOrbitLayoutV1(moons,4.4),factor=L.viscorbMoonOrbitPresentationScaleV1(layout);
ok(factor<1);const normal=v(0,1,0);
const projection=(d,ref)=>H.hostRingProjection405HF1(.01,50,.7,1,1,layers,d,4.4,ref);
const legacy=V.hostSkyProjectionHF1(.01,50,.7,1,1,layers);
// Known counterexample: both physical distances lie beyond the rings, yet
// the fiche positions lie in different bands due to its native scale.
for(const [d,idx] of [[5,1],[9,2]]){
 const ref=H.hostRingFicheDistance405HF2(layout,d,d,.01,1),p=projection(d,ref);
 close(ref,d*layout.scenePerPlanetRadius/layout.planetRadius);ok(p.ficheReference405HF2);close(p.distance/p.scale,ref);
 eq(H.hostRingObserver405HF1(v(d,0,0),normal,bands).region,'outer');eq(H.hostRingObserver405HF1(v(ref,0,0),normal,bands).bandIndex,idx);
}
for(let sample=0;sample<160;sample++){
 const r=5+sample/160*5, height=(sample%2?1:-1)*(.005+sample%9*.01),theta=sample*.17;
 const physical=v(r*Math.cos(theta),height,r*Math.sin(theta)),d=norm(physical);
 const ref=H.hostRingFicheDistance405HF2(layout,d,5,.02,1);close(ref,d*factor);
 const p=projection(d,ref);ok(p.local405HF1);ok(p.ficheReference405HF2);close(p.distance/p.scale,ref);
 const eye=mul(physical,factor),drawn=mul(unit(physical),p.distance/p.scale);
 const a=H.hostRingObserver405HF1(eye,normal,bands),b=H.hostRingObserver405HF1(drawn,normal,bands);
 eq(a.region,b.region);eq(a.bandIndex,b.bandIndex);close(a.radial,b.radial);close(a.height,b.height);
 for(const radius of [1.2,1.7,2.6,3.5,4.8])for(let i=0;i<16;i++){
  const angle=i*Math.PI/8+.037,target=v(radius*Math.cos(angle),0,radius*Math.sin(angle)),ray=unit(sub(target,eye));
  const referenceRay=R.hf4RingRay({centre:mul(eye,-1),normal,bands},ray),drawnRay=R.hf4RingRay({centre:mul(drawn,-1),normal,bands},ray);
  eq(drawnRay.region,referenceRay.region);close(drawnRay.radius,radius);close(drawnRay.transmission,referenceRay.transmission);
 }
}
for(const boundary of [4.4,5.5]){const a=projection(8,boundary-1e-8),b=projection(8,boundary+1e-8);close(a.distance/a.scale,b.distance/b.scale,1e-6);close(a.scale,b.scale,1e-6);}
eq(projection(15,8),legacy);eq(projection(15,undefined),legacy);eq(projection(15,.5),legacy);eq(projection(15,NaN),legacy);
eq(H.hostRingFicheDistance405HF2(layout,5,1,.01,1),undefined);eq(H.hostRingFicheDistance405HF2(null,5,5,.01,1),undefined);
eq(H.hostRingFicheDistance405HF2(layout,5,5,NaN,1),undefined);
// Actual production closure: confirm the new optional value reaches the
// projection; old callers keep precisely the HF1 result.
const file=dir+'colsurf-n1-local-night.ts',source=fs.readFileSync(path.join(root,file),'utf8'),ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true);
let projectionSource;function visit(n){if(ts.isVariableDeclaration(n)&&n.name.getText(ast)==='projectionHF4')projectionSource=n.initializer.getText(ast);ts.forEachChild(n,visit);}visit(ast);ok(projectionSource);
const dispatch=new Function('hostRingProjection405HF1','hostSkyProjectionHF1','hf11r1HostSkyProjection',transpile('return '+projectionSource,file))(H.hostRingProjection405HF1,V.hostSkyProjectionHF1,P.hf11r1HostSkyProjection);
const ring={},instance={nativeRadius:1,coreExtentRadius:1,naturalRingsHF4:{object:ring,bands},optionalSkyLayers:[{object:ring,extentRadius:4.4,stableRingHF1:true}]};
for(const distance of [5,9,15]){
 const host={id:'host-planet',distancePlanetRadii:distance,visualAngularRadiusRadians:.7,reflectionHF11R4:{},ringReferenceDistance405HF2:distance*factor};
 const before=JSON.stringify(host);eq(dispatch(host,instance,.01,50),H.hostRingProjection405HF1(.01,50,.7,1,1,[layers[0]],distance,4.4,distance*factor));eq(JSON.stringify(host),before);
}
for(const relative of [file,dir+'colsurf-host-ring-local-405-hf1.spec.ts','src/app/presentation/scientific-body-preview/scientific-body-preview.ts'])transpile(fs.readFileSync(path.join(root,relative),'utf8'),relative);
console.log(`GENESIS 40.5-HF2: ${count} comprobaciones CPU de equivalencia ficha/cielo y despacho de producción superadas.`);
