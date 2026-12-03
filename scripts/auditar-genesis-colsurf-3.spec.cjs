/** GENESIS COLSURF.3 — auditor estructural y de matemáticas deterministas.
 * Ejecutar con node desde la raíz; no modifica el universo ni sus bases.
 * NO reemplaza Vitest, build Angular ni verificación visual WebGL2.
 */
const fs=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
const vm=require('node:vm');
let ts;
try{ts=require('typescript');}
catch{console.error('Este auditor necesita TypeScript instalado (npm ci).');process.exit(2);}
const root=process.cwd();
const read=f=>fs.readFileSync(path.resolve(root,f),'utf8');
const base='src/app/presentation/infrastructure/';
const files=[
 `${base}colsurf3-colonial-geology.ts`,
 `${base}colsurf3-colony-landscape.ts`,
 `${base}colsurf3-colonial-geology.spec.ts`,
 `${base}colsurf3-colony-landscape.spec.ts`,
 `${base}colvis3-native-terrain-t7i.ts`,
 'src/app/presentation/scientific-body-preview/scientific-body-preview.ts',
 'src/app/presentation/scientific-body-preview/scientific-body-preview.html',
 'src/app/presentation/scientific-body-preview/scientific-body-preview.scss',
];
let checks=0;
const check=(condition,msg)=>{assert.ok(condition,msg);checks++;};
for(const f of files){
 const source=read(f);
 if(f.endsWith('.ts')){
  const ast=ts.createSourceFile(f,source,ts.ScriptTarget.ES2022,true);
  check(ast.parseDiagnostics.length===0,`Error de sintaxis ${f}`);
 }else check(source.length>100,`Plantilla vacía: ${f}`);
}
const geologyFile=read(files[0]);
const output=ts.transpileModule(geologyFile,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const context={exports:{}};vm.runInNewContext(output,context,{timeout:1200});
const g=context.exports;
const env=(moon,style,ice)=>({moon,surfaceStyle:style,iceCoverage01:ice,
 baseColorHex:'#9b907f',pressurePascal:moon?0:80000,temperatureKelvin:240,function:'HABITATION'});
check(g.colsurf3GeologyKind(env(false,'rocky',0))==='ROCK','Planeta árido');
check(g.colsurf3GeologyKind(env(true,'ROCKY',0))==='REGOLITH','Regolito lunar');
check(g.colsurf3GeologyKind(env(true,'ICY',.9))==='ICE','Hielo lunar');
check(g.colsurf3GeologyKind(env(false,'volcanic',0))==='VOLCANIC','Volcanismo');
check(g.colsurf3Craters(8,'REGOLITH').length>g.colsurf3Craters(8,'ROCK').length,'Mayor craterización');
for(const seed of [1,9,14159,8421]){
 const a=g.colsurf3Craters(seed,'REGOLITH'),b=g.colsurf3Craters(seed,'REGOLITH');
 check(JSON.stringify(a)===JSON.stringify(b),`Cráteres deterministas: ${seed}`);
 const s1=g.colsurf3Sample(31.5,-12.25,seed,'REGOLITH',a,120);
 const s2=g.colsurf3Sample(31.5,-12.25,seed,'REGOLITH',b,120);
 check(JSON.stringify(s1)===JSON.stringify(s2),`Relieve determinista: ${seed}`);
 check(s1.elevation>=.004&&Number.isFinite(s1.elevation),'No perforar la base orbital');
 check(Math.abs(g.colsurf3Sample(120,0,seed,'REGOLITH',a,120).elevation-.004)<1e-9,'Borde continuo');
 check(Math.abs(g.colsurf3Sample(0,0,seed,'REGOLITH',a,120).elevation-.004)<1e-9,'Base colonial nivelada');
 check(a.every(c=>Math.hypot(c.x,c.z)-c.radius>=3.6),'Cráteres fuera de la instalación');
}
const rings=g.colsurf3TerrainRingRadii(120);
check(rings.length>45&&rings.length<100,'Malla radial acotada');
check(rings[0]===0&&rings.at(-1)===120,'Centro y extremo');
check(rings.every((r,i)=>i===0||r>rings[i-1]),'Anillos sin grietas en LOD');
const landscape=read(files[1]),native=read(files[4]);
check(landscape.includes('new THREE.InstancedMesh'),'Rocas instanciadas');
check(landscape.includes('new THREE.MeshStandardMaterial'),'Material iluminado');
check(landscape.includes('colsurf3TerrainRingRadii'),'Resolución espacial variable');
check(landscape.includes('site.remove(mesh,horizonMesh,rocks,...accessTracks)')||landscape.includes('site.remove(mesh,rocks,...accessTracks)'), 'Limpieza reversible');
check(landscape.includes('kind===\'ICE\''), 'Material helado');
check(landscape.includes('colsurf3Sample'), 'Relieve físico geométrico');
check(landscape.includes('environment.function'), 'Accesos por función colonial');
check(native.includes('attachColsurf3ColonyLandscape'), 'Integración en material existente');
check(native.includes('landscape?.dispose()'),'Liberación al cerrar');
const preview=read(files[5]),html=read(files[6]);
check(preview.includes('scientificMoonDaysPerRealSecondV3'), 'Se conserva MOONCAD.3');
check(preview.includes('colonyInspectionViewCOLSURF3'),'Control de cámara');
check(preview.includes('colonyFogPreviousCOLSURF3'),'Restauración de bruma');
check(preview.includes('colsurf4SkyProfile'),'Atmósfera colonial mediante perfil óptico');
check(preview.includes('colony.details.purpose'),'Función colonial real');
check(html.includes('VISTA DE COLONIA')&&html.includes('MIRADA LIBRE 360°')&&!html.includes('VISTA PANORÁMICA'),'Dos modos coloniales vigentes');
check(html.includes('Reconstrucción arquitectónica procedural'),'Etiqueta no observada');
console.log(`COLSURF.3: ${checks}/${checks} verificaciones estructurales y deterministas correctas.`);
console.log('Angular/Vitest/WebGL2 y FPS reales: pendientes de ejecutar en el repositorio completo.');
