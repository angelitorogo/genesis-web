/** GENESIS COLSURF.4 — Contratos científicos/de presentación, sin WebGL.
 * Complementa, pero NO sustituye, las suites Angular, Vitest y E2E.
 */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const ts=require('typescript');
const read=f=>fs.readFileSync(path.resolve(f),'utf8');
const infra='src/app/presentation/infrastructure/';
const files=[
 `${infra}colsurf3-colonial-geology.ts`,
 `${infra}colsurf3-colony-landscape.ts`,
 `${infra}colvis3-native-terrain-t7i.ts`,
 `${infra}colsurf4-colonial-atmosphere.ts`,
 `${infra}colsurf4-colonial-atmosphere.spec.ts`,
 `${infra}colsurf4-continuity.spec.ts`,
 'src/app/presentation/scientific-body-preview/scientific-body-preview.ts',
];
let checks=0;
const check=(pass,message)=>{assert.ok(pass,message);checks++;};
for(const file of files){
 const src=read(file),ast=ts.createSourceFile(file,src,ts.ScriptTarget.ES2022,true);
 check(ast.parseDiagnostics.length===0,`Error TS: ${file}`);
}
const run=(filename)=>{
 const out=ts.transpileModule(read(filename),{compilerOptions:{module:ts.ModuleKind.CommonJS,
   target:ts.ScriptTarget.ES2022}}).outputText;
 const context={exports:{},Math,Object,Array,Set,Number,parseInt};
 vm.runInNewContext(out,context,{timeout:2000});return context.exports;
};
const g=run(files[0]),a=run(files[3]);
const env=(moon,tint,pressure)=>({moon,surfaceStyle:moon?'rocky':'desert',iceCoverage01:0,
 baseColorHex:'#ae4622',pressurePascal:pressure,temperatureKelvin:290,function:'HABITATION',
 atmosphereTintHex:tint});
check(a.colsurf4SkyProfile(env(true,null,0)).skyHex==='#02040a','Sin aire: cielo negro');
for(const [tone,channel] of [['#5288cc',2],['amarillenta',0],['rojiza',0],['verdosa',1]]){
 const result=a.colsurf4SkyProfile(env(false,tone,101325));
 const channels=[1,3,5].map(i=>parseInt(result.skyHex.slice(i,i+2),16));
 check(channels[channel]===Math.max(...channels),`Tinte atmosférico dominante ${tone}`);
}
const blue=a.colsurf4SkyProfile(env(false,'azul',101325));
check(blue.skyHex===a.colsurf4SkyProfile({...env(false,'azul',101325),baseColorHex:'#ffff00'}).skyHex,
 'El suelo no determina el cielo');
check(a.colsurf4AtmosphereTintFromModel({atmosphere:{skyColorHex:'#cdaa33'}})==='#cdaa33',
 'Se usa color óptico del modelo');
check(a.colsurf4AtmosphereTintFromModel({baseColorHex:'#ffffff'})===null,'No infiere del terreno');
const thin=a.colsurf4SkyProfile(env(false,'azul',150));
const thick=a.colsurf4SkyProfile(env(false,'azul',400000));
check(thin.opticalDensity01<thick.opticalDensity01,'Presión conserva densidad relativa');
check(thin.hazeFarFootprints>thick.hazeFarFootprints,'Bruma por densidad');
const craters=g.colsurf3Craters(177,'REGOLITH');
for(const r of [0,112*.99,112]){
 const s=g.colsurf3Sample(r,0,177,'REGOLITH',craters,112);
 check(Number.isFinite(s.elevation)&&s.elevation>=.004,'Sin perforar terreno nativo');
 if(r===0||r===112)check(Math.abs(s.elevation-.004)<1e-10,'Sin escalón en centro/borde');
}
check(JSON.stringify(g.colsurf3Sample(30,7,177,'REGOLITH',craters,112))===
 JSON.stringify(g.colsurf3Sample(30,7,177,'REGOLITH',craters,112)), 'Geología determinista');
const landscape=read(files[1]),native=read(files[2]),preview=read(files[6]);
check(landscape.includes('depthWrite:false,opacity:.34'), 'El parche no escribe Z-buffer y reduce la placa visible');
check(landscape.includes('colsurf3Sample'), 'Microrrelieve geológico real');
check(native.includes('colsurf4SurfaceDetailT7l'), 'Rugosidad del material nativo integrada');
check(native.includes('vColvisTerrainViewPositionT7l')&&native.includes('colvis3TerrainDualBasisT7l(viewX,viewZ)'),
 'Frame local matemáticamente fijo sobre el cuerpo, transformado a vista cada fotograma');
check(native.includes('landscape?.dispose()'),'Libera geometría y materiales');
check(preview.includes('this.scene.background=this.colonySkyPreviousCOLSURF4'), 'Restituye cielo previo');
check(preview.includes('this.scene.fog=this.colonyFogPreviousCOLSURF3'), 'Restituye niebla previa');
check(preview.includes('atmosphereTintHex:colsurf4AtmosphereTintFromModel'),
 'El color atmosférico viene del modelo');
check(preview.includes("details.bandLabel==='Puesto avanzado'?.54")&&
 preview.includes("details.bandLabel==='Asentamiento'?.68")&&
 preview.includes("details.bandLabel==='Ciudad'?.82")&&
 preview.includes(":2.25;")&&
 preview.includes('entry.footprintScene,entry.bodyRadiusScene,this.colonyInspectionZoomCOLVIS2'),
 'Cámara COLSURF.3R2 intacta');
console.log(`GENESIS COLSURF.4: ${checks}/${checks} comprobaciones aisladas correctas.`);
console.log('Requiere ejecutar ng test, build, arquitectura, worker y E2E en el repositorio completo.');
