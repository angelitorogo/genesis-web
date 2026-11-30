/** GENESIS COLSURF.4R1 — estabilidad del terreno y coherencia local. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const ts=require('typescript');
const read=f=>fs.readFileSync(path.resolve(f),'utf8');
const infra='src/app/presentation/infrastructure/';
const files=[
 `${infra}colsurf3-colonial-geology.ts`,
 `${infra}colsurf3-colony-landscape.ts`,
 `${infra}colvis3-native-terrain-t7i.ts`,
 `${infra}colsurf4-colony-locality.ts`,
 `${infra}colsurf4-colony-locality.spec.ts`,
 'src/app/presentation/scientific-body-preview/scientific-body-preview.ts',
];
let checks=0;
const check=(pass,message)=>{assert.ok(pass,message);checks++;};
for(const file of files){
 const src=read(file),ast=ts.createSourceFile(file,src,ts.ScriptTarget.ES2022,true);
 check(ast.parseDiagnostics.length===0,`Error TS: ${file}`);
}
const transpile=(filename)=>{
 const out=ts.transpileModule(read(filename),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const context={exports:{},Math,Object,Array,Set,Number,parseInt};
 vm.runInNewContext(out,context,{timeout:2000});
 return context.exports;
};
const g=transpile(files[0]),l=transpile(files[3]);
const craterCtx=l.colsurf4LocalityContextFromSources({siteDescription:'borde de crater principal',craterRim01:.8});
check(craterCtx.localityKind==='CRATER_RIM','Detecta borde de cráter desde texto');
const coastCtx=l.colsurf4LocalityContextFromSources({terrainDescription:'costa rocosa',nearWater01:.9});
check(coastCtx.localityKind==='COAST' && coastCtx.waterPresence01===.9,'Detecta costa y agua cercana');
check(g.colsurf3LocalityProfile({moon:true,surfaceStyle:'rocky',iceCoverage01:0,baseColorHex:'#aaa',pressurePascal:0,temperatureKelvin:90,function:'HABITATION',localityDescriptor:'llanura abierta'}).kind==='PLAIN',
 'Clasifica llanura');
const base={moon:true,surfaceStyle:'rocky',iceCoverage01:0,baseColorHex:'#aaa',pressurePascal:0,temperatureKelvin:90,function:'HABITATION'};
const seed=811;
const plainEnv={...base,localityDescriptor:'llanura abierta',plainness01:1};
const craterEnv={...base,localityDescriptor:'borde de crater',craterProximity01:1};
const coastEnv={...base,localityDescriptor:'costa interior',coastProximity01:1,waterPresence01:1};
const plain=g.colsurf3Sample(20,0,seed,'REGOLITH',g.colsurf3Craters(seed,'REGOLITH',plainEnv),108,plainEnv);
const crater=g.colsurf3Sample(36,0,seed,'REGOLITH',g.colsurf3Craters(seed,'REGOLITH',craterEnv),108,craterEnv);
const coast=g.colsurf3Sample(12,0,seed,'REGOLITH',g.colsurf3Craters(seed,'REGOLITH',coastEnv),108,coastEnv);
check(crater.relief01>plain.relief01,'El borde de cráter aumenta el relieve');
check(coast.deposit01>plain.deposit01,'La costa aumenta depósitos/variación sedimentaria');
const native=read(files[2]);
check(native.includes('modelViewMatrix*vec4(transformed,1.0)'),'Proyección original compatible con T7l');
check(native.includes('uColvisTerrainOriginViewT7l'),'Usa origen view correcto actualizado por frame');
check(native.includes('colvis3TerrainDualBasisT7l(viewX,viewZ)'),'La base local se reconstruye tras rotar');
check(native.includes('normal=normalize(colsurf4AbsDetT7l')&&native.includes('colsurf4MaxSlopeT7l'), 'El relieve mineral está integrado en la normal nativa con protección R4');
const landscape=read(files[1]);
check(landscape.includes('mesh.visible=false'),'La corteza superpuesta es invisible');
check(landscape.includes('opacity:.34'),'Se conservan contratos materiales históricos');
check(landscape.includes('locality.kind'),'La geología local sesga relieve y color');
const preview=read(files[5]);
check(preview.includes('colsurf4LocalityContextFromSources'),'La colonia recibe contexto local explícito');
check(preview.includes('latitudeKey')&&preview.includes('longitudeKey'),'El seed procedural incluye coordenadas geográficas');
check(preview.includes('{...entry.geology,...localityContext,function:colony.details.purpose}'),'Se mezcla contexto local sin alterar cámara');
console.log(`GENESIS COLSURF.4R1: ${checks}/${checks} comprobaciones aisladas correctas.`);
console.log('Requiere ejecutar ng test, build, arquitectura, worker y E2E en el repositorio completo.');
