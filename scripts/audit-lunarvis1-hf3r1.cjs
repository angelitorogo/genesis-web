'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),infra='src/app/presentation/infrastructure/';
let checks=0;
const ok=(v,m)=>{assert.ok(v,m);checks++},eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++};
const text=name=>fs.readFileSync(path.join(root,infra+name),'utf8');
const filename='colsurf-n1-local-night.ts';
const source=text(filename);
const ast=ts.createSourceFile(filename,source,ts.ScriptTarget.Latest,true);
for(const [name,fields] of Object.entries({ColsurfN1Source:['atmosphereDirect404','eclipse403','geometry403','atmosphereRay404','dynamicDirection403'],ColsurfN1Moon:['visualDirectionWorldHF6','parallaxRadians402','ringReferenceDistance405HF2','requestedHostAngularRadius405HF1'],ColsurfN1NightBinding:['atmosphereFrame404','inspectionAtmosphereFrame404HF1','dayState401','physicalAtmosphereRay404HF1','hostRingObserver405HF1','hostRingOpticalObserver405HF2','hostPhases405','hostOpticalAngle405HF1']})){
 const iface=ast.statements.find(s=>ts.isInterfaceDeclaration(s)&&s.name.text===name);ok(iface,name);
 for(const field of fields)ok(iface.members.some(m=>m.name?.getText(ast)===field),name+'.'+field);
 if(name==='ColsurfN1NightBinding'){const params=iface.members.find(m=>m.name?.getText(ast)==='update').parameters;eq(params.length,14);eq(params.slice(0,13).map(p=>p.name.getText(ast)),['camera','sources','moons','viewportHeightPx','dysonSky','planets','observerHorizonHF15','orbitalFillSourcesHF4','hostObserverHorizonHF5R3','observerEarthRadii402','extraOccluders403','observerHeight404','observerUp404']);eq(params[13].name.getText(ast),'megaHF5');ok(params[13].questionToken);}
}
eq(ast.statements.find(s=>ts.isFunctionDeclaration(s)&&s.name?.text==='attachColsurfN1LocalNight').parameters.length,10);
function compile(source,file){const result=ts.transpileModule(source,{fileName:file,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});eq((result.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0,file);return result.outputText;}
compile(source,filename);
const mod={exports:{}};new Function('module','exports',compile(text('colsurf-lunarvis1-hf3-remote-stars.ts'),'optics.ts'))(mod,mod.exports);
const {colsurfLunarvis1HF3NearestDistance:nearest,colsurfLunarvis1HF3RemoteStarOptics:optics}=mod.exports;
const star=(d,a,w=1)=>({weight01:w,dynamicDirection403:true,physicallyResolved:true,geometry403:{distanceAu:d,angularRadius:a}});
for(const base of [.01,.1,1,3,20])for(const angle of [.00001,.0001,.001,.005,.02])for(const floor of [8,12,16]){
 const primary=star(base,.004),local=optics(primary,base,floor,.004);
 eq(local,{angularRadius:.004,floorPx:floor,haloFloorFactor:1});
 let prev=1;
 for(const ratio of [1,1.5,2.5,3,4,5,8,12,20,30,100]){
  const secondary=star(base*ratio,angle,.1),sources=[secondary,primary],before=JSON.stringify(sources);
  eq(nearest(sources),base);const r=optics(secondary,base,floor,.004);
  ok(r.floorPx>=2.75&&r.floorPx<=floor);ok(r.angularRadius<=.004+1e-14);ok(r.angularRadius>=Math.min(angle,.004)-1e-14);
  ok(r.haloFloorFactor<=prev+1e-14&&r.haloFloorFactor>=.42-1e-14);prev=r.haloFloorFactor;
  if(ratio<=2.5)eq(r,local);
  if(ratio>=20){ok(Math.abs(r.floorPx-floor*.42)<1e-10);ok(Math.abs(r.angularRadius-Math.min(angle,.004))<1e-10);}
  eq(JSON.stringify(sources),before);eq(optics(secondary,base,floor,.004),r);
 }
 for(const s of [{...primary,geometry403:undefined},{...star(base*100,.00001),sourceCompactKind:'PULSAR'},{...star(base*100,.00001),dynamicDirection403:false}])eq(optics(s,base,floor,.004),local);
}
ok(source.includes('remoteOpticsHF3.map(optics=>hf14VisualStarRadius(optics.angularRadius,'),'Máscara óptica común');
ok(source.includes('remoteHF3.floorPx);'),'Disco usa el suelo óptico común');
ok(source.includes('presentation.renderedDiameter/presentation.renderedPixels*remoteHF3.haloFloorFactor'),'Halo canónico');
ok(source.includes('let diameter=presentation.renderedDiameter*dyson.projection.extentInStars;'),'Proporción de proyección Dyson');
console.log(`GENESIS LUNARVIS.1-HF3R1: ${checks} comprobaciones CPU y de contratos superadas; no certificación Angular/WebGL.`);
