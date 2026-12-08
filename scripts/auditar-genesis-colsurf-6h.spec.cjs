/** GENESIS COLSURF.6H — auditoría independiente: contratos y geología real.
 * El visor WebGL no se ejecuta aquí, por lo que NO se certifica visualmente. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const vm=require('node:vm'),ts=require('typescript');
const read=f=>fs.readFileSync(path.resolve(f),'utf8');
const root='src/app/presentation/infrastructure/';
const changed=[`${root}colsurf6-native-patch.ts`,`${root}colsurf6-heightfield.ts`,
 `${root}colsurf6-geography.ts`,`${root}colsurf6-local-clouds.ts`,
 `${root}colsurf4-colonial-atmosphere.ts`,`${root}colsurf4-colonial-atmosphere.spec.ts`,
 `${root}colsurf4r6-mineral-atlas.spec.ts`,`${root}colsurf6-native-patch.spec.ts`,
 `${root}colsurf6-heightfield.spec.ts`,`${root}colsurf6h-continuity.spec.ts`,
 'src/app/presentation/scientific-body-preview/scientific-body-preview.ts',
 'src/app/presentation/system/system-scene.ts'];
let checks=0;
function check(value,label){assert.ok(value,label);checks++;}
for(const f of changed){
 const ast=ts.createSourceFile(f,read(f),ts.ScriptTarget.ES2022,true);
 check(ast.parseDiagnostics.length===0,`Sintaxis TS ${f}`);
}
function pure(f){
 const js=ts.transpileModule(read(f),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
 const sandbox={exports:{},Math,Object,Number,Set};vm.runInNewContext(js,sandbox,{timeout:2500});
 return sandbox.exports;
}
const sample=pure(`${root}colsurf6-heightfield.ts`).colsurf6SampleTerrain;
const sky=pure(`${root}colsurf4-colonial-atmosphere.ts`).colsurf4SkyProfile;
const cfg={seed:171918,radius:850,landform:'GENERAL',surfaceClass:'LAND'};
for(const [near,far] of [[65,140],[180,370],[440,740]]){
 const heights=[];
 for(let j=0;j<22;j++)for(let k=0;k<8;k++){
  const a=j*2*Math.PI/22,r=near+(far-near)*k/7;
  heights.push(sample(Math.cos(a)*r,Math.sin(a)*r,cfg).height);
 }
 check(Math.max(...heights)>1.2,`Elevaciones reales en ${near}-${far} huellas`);
 check(new Set(heights.map(h=>Math.round(h*10))).size>20,
  `Diferentes cotas y depresiones a distancia ${near}-${far}`);
}
check(sample(0,0,cfg).height===0,'Núcleo colonial protegido');
check(sample(850,0,cfg).height===0,'Fundido exterior del campo a cero');
check(sample(350,140,cfg).height===sample(350,140,cfg).height,'Determinismo');
check(sample(350,140,cfg).height!==sample(350,140,{...cfg,seed:141919}).height,
 'Semillas distintas producen geografía distinta');
const env={moon:false,surfaceStyle:'rocky',iceCoverage01:0,baseColorHex:'#ac713f',
 pressurePascal:102000,temperatureKelvin:284,function:'HABITATION',
 atmosphereTintHex:'#d9dddd',cloudCoverageFraction01:.92};
const white=sky(env),blue=sky({...env,atmosphereTintHex:'#4b8bd2',cloudCoverageFraction01:0});
const channels=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));
check(Math.max(...channels(white.skyHex))-Math.min(...channels(white.skyHex))<45,
 'Cielo de atmósfera clara desaturado');
check(white.skyHex!==blue.skyHex,'El cielo no es azul genérico');
check(white.hazeFarFootprints>850,'La bruma no borra el relieve de media/larga distancia');
const native=read(`${root}colsurf6-native-patch.ts`),preview=read(changed[10]),system=read(changed[11]);
check(native.includes('const NEAR_RINGS=52,MIDDLE_RINGS=74,SECTORS=168')&&native.includes('surfaceTerrainLayout39('),
 'Malla local única con anillos originales y refinamiento exterior HF4');
check(native.includes('let outer=Math.min(850,radius*.32/footprint)'),
 'Terreno lejano extendido más allá de las 165 huellas iniciales');
check(native.includes('foundationFade=1-smooth(13,52,r)'),
 'Explanación gradual protege toda la zona de módulos');
check(native.includes('const siteToSurface=new THREE.Matrix4()'),
 'UV geográficas nativas transformadas una sola vez');
const inspect=preview.slice(preview.indexOf('  inspectColonyCOLVIS2(index:number):void{'),preview.indexOf('  exitColonyInspectionCOLVIS2():void{'));
check(inspect.indexOf('this.detachColonySurfaceContextT7e()')<inspect.indexOf('attachColvis3ColonyGroundContactT7o('),
 'Se libera estado anterior ANTES del apoyo nuevo');
check(inspect.indexOf('attachColvis3ColonyGroundContactT7o(')<inspect.indexOf('this.attachColonySurfaceContextT7e(index)'),
 'El terreno se construye DESPUÉS del contacto real de edificios');
const attach=preview.slice(preview.indexOf('private attachColonySurfaceContextT7e(index:number):void{'),preview.indexOf('private detachColonySurfaceContextT7e():void{'));
check(!attach.includes('this.detachColonySurfaceContextT7e()'),
 'La construcción nueva no deshace el contacto recién calculado');
check(preview.includes('colsurf4SkyProfile(environment)'),
 'Cielo calculado con geografía y nubosidad de la colonia, no del planeta genérico');
check(system.includes('presentationAtmosphereTintHex: atmosphereOptics.atmospherePresent'),
 'Cielo usa el tinte óptico orbital canónico si falta uno explícito');
check(read(`${root}colsurf6-local-clouds.ts`).includes('presentationCloudCoverageFraction01'),
 'Cloud cover del modelo semántico también se reconoce');
check(read(`${root}colsurf6-geography.ts`).includes('weighted+=cloud['),
 'Nubosidad local con muestreo regional del atlas');
check(read(`${root}colsurf4r6-mineral-atlas.spec.ts`).includes('mineral.image.data?.length'),
 'TS18047 resuelto mediante acceso null-safe');
console.log(`GENESIS COLSURF.6H: ${checks}/${checks} comprobaciones de contratos y geografía OK.`);
console.log('Pendientes: compilación Angular completa, Vitest, WebGL y pruebas E2E en el repositorio con node_modules.');
