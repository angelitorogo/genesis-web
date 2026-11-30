/** Auditoría estructural GENESIS COLSURF.6R1: no sustituye Angular/WebGL. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const vm=require('node:vm'),ts=require('typescript');
const root=process.cwd();
const read=f=>fs.readFileSync(path.resolve(root,f),'utf8');
const base='src/app/presentation/infrastructure/';
const paths=[
 `${base}colsurf3-colonial-geology.ts`,
 `${base}colsurf3-colony-landscape.ts`,
 `${base}colvis3-native-terrain-t7i.ts`,
 `${base}colsurf6-local-clouds.ts`,
 `${base}colsurf6r1-terrain-integration.spec.ts`,
 'src/app/presentation/scientific-body-preview/scientific-body-preview.ts',
];
let checks=0;const check=(condition,message)=>{assert.ok(condition,message);checks++;};
for(const filename of paths){
 const ast=ts.createSourceFile(filename,read(filename),ts.ScriptTarget.ES2022,true,ts.ScriptKind.TS);
 check(ast.parseDiagnostics.length===0,`Sin errores sintácticos: ${filename}`);
}
const geology=read(paths[0]),landscape=read(paths[1]),native=read(paths[2]);
const cloud=read(paths[3]),preview=read(paths[5]);
check(landscape.includes('const GRID_SIZE=15;'),'Rejilla de muestreo del anfitrión');
check(landscape.includes('nativeCentreHit=hit!==null'),'Comprueba contacto central real');
check(landscape.includes('nativeMisses<GRID_SIZE*GRID_SIZE*.08'),'Falla de forma segura si no hay suficientes raycasts');
check(landscape.includes('mesh.visible=!environment.moon && nativeAligned'),'Sin placa visible si no hay alineación');
check(landscape.includes('return baseElevation(x,z)+footprint*(.009+height);'),'Relieve calculado sobre suelo anfitrión');
check(landscape.includes('const inner=smooth(4.0,10.0,r);'),'Entorno inmediato despejado para edificios');
check(landscape.includes('const edge=1-smooth(outer*.63,outer*.96,r);'),'Fundido de alturas hacia el borde');
check(landscape.includes('mesh.castShadow=false'),'No proyecta una sombra maciza sobre la esfera');
check(landscape.includes('track.visible=false;'),'Sin caminos dibujados como cintas');
check(native.includes('alignedMaterial=decorated.clone();'),'Parche usa material de superficie nativa');
check(native.includes('alignedMaterial.onBeforeCompile=decorated.onBeforeCompile'),'Parche comparte shader nativo');
check(native.includes('alignedMaterial.vertexColors=true;'),'La malla planetaria nueva mezcla materiales con la textura orbital en lugar de beige plano');
check(native.includes('alignedMaterial.transparent=false;'),'Suelo local opaco real');
check(native.includes('alignedMaterial.polygonOffset=true;'),'Control de conflicto de profundidad');
check(native.includes('planetPatch.terrain.material=alignedMaterial'),'Asigna el material orbital a la malla planetaria nueva');
check(native.includes('planetPatch?.dispose()'),'Libera geometría y material planetario al cerrar inspección');
// HF3 sustituye la aceptación de cobertura planetaria global por evidencia
// de clasificación local. Mantener este contrato como regresión fuerte.
check(cloud.includes('const category=environment.localCloudClassCOLSURF6JHF1;') &&
  cloud.includes("if(category==='CLEAR')return null;") &&
  !cloud.includes("return Object.freeze({category:'NEAR_CLOUDS',count:6,strength:declared*.70})"),
  'Sin clasificación local nunca se inventa nubosidad a partir de presión o cobertura global');
check(preview.includes('cloudCoverageFraction01:colsurf6CloudCoverFromModel(planet.surface,planet)'),
  'Nubosidad conectada al modelo');
check(preview.includes('overlay.visible=false;')&&preview.includes('overlay.visible=visible;'),
  'Overlays atmosféricos ocultos/restituidos');
check(!landscape.includes('horizonMesh'),'Sin anillos adicionales de horizonte');
const transpiled=ts.transpileModule(geology,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const context={exports:{},Math,Object,Number};vm.runInNewContext(transpiled,context,{timeout:2500});
const env={moon:false,surfaceStyle:'rocky',iceCoverage01:0,baseColorHex:'#ad8e65',pressurePascal:90000,temperatureKelvin:293,function:'HABITATION'};
for(const seed of [1917,1918]){
 const craters=context.exports.colsurf3Craters(seed,'ROCK',env);
 const point=context.exports.colsurf3Sample(17,11,seed,'ROCK',craters,56,env);
 check(Number.isFinite(point.elevation)&&point.elevation>0,`Altura determinista positiva (${seed})`);
}
const a=context.exports.colsurf3Sample(17,11,1917,'ROCK',context.exports.colsurf3Craters(1917,'ROCK',env),56,env).elevation;
const b=context.exports.colsurf3Sample(17,11,1918,'ROCK',context.exports.colsurf3Craters(1918,'ROCK',env),56,env).elevation;
check(a!==b,'Localidad varía con la semilla');
console.log(`GENESIS COLSURF.6R1: ${checks}/${checks} auditorías de sintaxis, integración y geometría correctas.`);
console.log('Angular/Vitest, WebGL y revisión visual del repositorio completo: pendientes.');
