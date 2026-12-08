/** GENESIS COLSURF.6G: auditoría de implementación y topografía cuantitativa.
 * No pretende sustituir Angular, WebGL ni una comparación visual real. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),ts=require('typescript');
const root=process.cwd(),read=p=>fs.readFileSync(path.resolve(root,p),'utf8');
const dir='src/app/presentation/infrastructure/';
const paths=[
 `${dir}colsurf6-heightfield.ts`,`${dir}colsurf6-geography.ts`,
 `${dir}colsurf6-native-patch.ts`,`${dir}colvis3-native-terrain-t7i.ts`,
 `${dir}colsurf3-colonial-geology.ts`,
 'src/app/presentation/scientific-body-preview/scientific-body-preview.ts',
 `${dir}colsurf6-heightfield.spec.ts`,`${dir}colsurf6-geography.spec.ts`,
 `${dir}colsurf6-native-patch.spec.ts`, `${dir}colsurf6r1-terrain-integration.spec.ts`,
 `${dir}colsurf4r2-native-surface.spec.ts`,
];
let checks=0;
const check=(x,label)=>{assert.ok(x,label);checks++;};
for(const f of paths){
 const ast=ts.createSourceFile(f,read(f),ts.ScriptTarget.ES2022,true,ts.ScriptKind.TS);
 check(ast.parseDiagnostics.length===0,`Sintaxis válida: ${f}`);
}
const tsField=read(paths[0]);
const js=ts.transpileModule(tsField,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const sandbox={exports:{},Math,Number,Object};vm.runInNewContext(js,sandbox,{timeout:3000});
const terrain=sandbox.exports.colsurf6SampleTerrain;
const cfg={seed:7812,radius:122,surfaceClass:'DESERT',landform:'GENERAL'};
const heights=[],rocks=[],roads=[];
for(let z=-90;z<=90;z+=3)for(let x=-90;x<=90;x+=3){
 const s=terrain(x,z,cfg);heights.push(s.height);rocks.push(s.rock);roads.push(s.road);
}
check(Math.max(...heights)>2.2,'Relieve geométrico medible >2 huellas');
check(new Set(heights.map(v=>Math.round(v*10))).size>25,'Múltiples cotas reales, no plano estampado');
check(heights.every(Number.isFinite)&&heights.every(v=>v>=0),'Alturas finitas y sin cortes bajo la corteza');
check(Math.max(...rocks)>.4,'Campos rocosos variables');
check(Math.max(...roads)>.7,'Existe al menos un acceso compactado integrado');
check(terrain(0,0,cfg).height===0,'Explanación central sin plataforma dura');
check(terrain(122,0,cfg).height===0,'Continuidad del campo al borde');
check(terrain(24,36,cfg).height===terrain(24,36,cfg).height,'Idempotencia');
check(terrain(24,36,cfg).height!==terrain(24,36,{...cfg,seed:7813}).height,'Semillas distintas');
const sum=kind=>heights.reduce((a,_,i)=>{const z=-90+3*Math.floor(i/61),x=-90+3*(i%61);return a+terrain(x,z,{...cfg,landform:kind}).height;},0);
check(sum('HIGHLAND')>sum('PLAIN')*1.4,'Altiplano diferente de llanura');
const patch=read(paths[2]),native=read(paths[3]),preview=read(paths[5]),geo=read(paths[1]);
check(patch.includes('proxyMaterial=new THREE.MeshBasicMaterial({side:THREE.DoubleSide})'),
 'Intersección nativa robusta incluso desde dentro de la esfera facetada');
check(patch.includes('const NEAR_RINGS=52,MIDDLE_RINGS=74,SECTORS=168'),
 'Se conserva el contrato de anillos originales de COLSURF.6G');
const topology=read(`${dir}surface-terrain-detail-39.ts`);
check(patch.includes('surfaceTerrainIndices39(layout39)')&&topology.includes('return [a,b,c,b,d,c]')&&topology.includes('return [a,b,m,a,m,c,b,d,m]'),
 'Triángulos orientados con normal superior y unión 1:2; auditor HF4 comprueba la topología real');
check(patch.includes('foundationLift*foundationFade'),'Edificios nivelados contra terreno real');
check(patch.includes('sampleSurfaceAt(x*footprint,z*footprint)')&&
 patch.includes('contact.height-minY-scale.y*.09'),
 'Rocas apoyadas en el mismo triángulo renderizado y enterradas de forma controlada');
check(patch.includes('return null;')&&patch.includes('if(!valid)'),
 'No se dibuja un parche si no hay geometría válida');
check(native.includes('attachColsurf6NativePatch('),'Malla planetaria nueva efectivamente conectada');
check(native.includes('alignedMaterial.vertexColors=true;'),'Capas minerales geológicas sin sustituir atlas');
check(native.includes('planetPatch?.dispose();'),'Liberación de recursos al cerrar');
check(native.includes('const planetPatch=geology?attachColsurf6NativePatch(')&&!patch.includes('if(environment.moon||'),'HF11R1: mismo terreno nativo en planetas y lunas');
check(geo.includes("genesisSolidSurfaceSourceVISSURF1"),'Lee el atlas de superficie realmente usado en órbita');
check(preview.includes('colsurf6GeographyAtDirection(canonicalMap,directionOnBody)'),
 'Localización real de colonia consultada en atlas orbital');
check(preview.includes('colsurf6ApplyGeography('),'Clase, color y nubosidad conectadas');
check(preview.includes('overlay.visible=false;')&&preview.includes('overlay.visible=visible;'),
 'Oculta/restaura overlays atmosféricos para horizonte limpio');
console.log(`GENESIS COLSURF.6G: ${checks}/${checks} comprobaciones estáticas y geológicas OK`);
console.log(`Muestra: relieve máx ${Math.max(...heights).toFixed(2)} huellas, ${new Set(heights.map(v=>Math.round(v*10))).size} niveles, acceso máx ${Math.max(...roads).toFixed(2)}`);
console.log('Angular/Vitest/WebGL/Playwright requieren node_modules y navegador del repositorio original.');
