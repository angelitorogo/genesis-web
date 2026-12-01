/** COLSURF.6I: auditoría estática + contratos numéricos puros. No certifica WebGL. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const ts=require('typescript'),vm=require('node:vm');
const root='src/app/presentation/infrastructure/';
const files=[
 `${root}colsurf6-native-patch.ts`,`${root}colsurf6i-organic-rocks.ts`,
 `${root}colsurf6i-colony-stability.ts`,`${root}colvis3-native-terrain-t7i.ts`,
 `${root}colsurf6-native-patch.spec.ts`,`${root}colsurf6i-organic-rocks.spec.ts`,
 `${root}colsurf6i-colony-stability.spec.ts`,
];
let checks=0;
const check=(condition,label)=>{assert.ok(condition,label);checks++;};
const read=file=>fs.readFileSync(path.resolve(file),'utf8');
for(const file of files){
 const ast=ts.createSourceFile(file,read(file),ts.ScriptTarget.ES2022,true);
 check(ast.parseDiagnostics.length===0,`Sintaxis TypeScript ${file}`);
}
const rocks=read(files[1]),patch=read(files[0]),stability=read(files[2]),integration=read(files[3]);
// Transpilación y prueba ejecutable del generador de identidades deterministas.
const js=ts.transpileModule(rocks,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const sandbox={exports:{},require:(name)=>{if(name==='three')return {};throw Error(name);},Math,Map,Number,Object,Float32Array};
vm.runInNewContext(js,sandbox,{timeout:2500});
const hash=sandbox.exports.colsurf6iRockHash;
const values=Array.from({length:100},(_,i)=>hash(1729,i,37));
check(values.every(x=>Number.isFinite(x)&&x>=0&&x<1),'Ruido de emplazamiento acotado');
check(values.every((v,i)=>v===hash(1729,i,37)),'Determinismo del hash de rocas');
check(values.some((v,i)=>v!==hash(1730,i,37)),'Semillas distintas, distribución distinta');
check(new Set(values.map(x=>Math.floor(x*100))).size>45,'Variedad medible del campo de rocas');
check(rocks.includes('geometry.setIndex(indices)'), 'Geometría indexada/sin caras desligadas');
check(rocks.includes('geometry.computeVertexNormals()'),'Normales suavizadas tras deformar');
check(rocks.includes('new THREE.IcosahedronGeometry(1,detail)'),'Familias orgánicas deformadas');
check(rocks.includes("family==='OUTCROP'?6"),'Afloramientos cercanos con resolución alta');
check(rocks.includes("lod==='FAR'?"),'LOD lejano menos costoso');
check(patch.includes('colsurf6iContactOnTriangle('),'Altura interpolada del triángulo visible');
check(patch.includes('sampleSurfaceAt(x*footprint,z*footprint)'),'Roca apoyada en malla renderizada');
check(!patch.includes('new THREE.DodecahedronGeometry(1,0)'),'Eliminados los megabloques dodecaédricos');
check(patch.includes('if(!contact)continue;'),'Sin cota inventada al fallar contacto');
check(patch.includes('mesh.setColorAt('),'Variación mineral por roca instanciada');
check(patch.includes('if(placed===0){g.dispose();mat.dispose();continue;}'),'Libera familias vacías');
check(patch.includes('mesh.computeBoundingSphere()'),'Bounds de InstancedMesh recalculados');
check(stability.includes("object.userData['colonialVisual386c']!==true"),'Solo se interviene arquitectura colonial');
check(stability.includes('patch.sampleSurfaceAt('),'Edificios confrontados con terreno definitivo');
check(stability.includes('object.computeBoundingBox();object.computeBoundingSphere();'),'Bounds actualizados tras el apoyo');
check(stability.includes("roles[0]==='FOUNDATION'"),'Cimentaciones arquitectónicas identificadas');
check(stability.includes('replacement.color.lerp('),'Plataformas reales integradas cromáticamente');
check(stability.includes('entry.mesh.material=entry.material;'),'Restitución exacta de materiales originales');
check(stability.includes('entry.matrices.forEach('),'Restitución de instancias originales');
check(stability.includes('entry.replacement?.dispose();'),'Limpieza de materiales clonados');
check(integration.includes('attachColsurf6IColonyStability('),'Integración efectiva después de generar parche');
check(integration.indexOf('colonialStability?.dispose();')<integration.indexOf('planetPatch?.dispose();'),
 'Restauración colonial antes de liberar geometría del parche');
check(integration.includes('const planetPatch=geology?attachColsurf6NativePatch(')&&integration.includes('const landscape=moon&&geology&&!planetPatch?'), 'HF11R1: estabilidad COLSURF.6I compartida; legado lunar solo si falta apoyo');
console.log(`GENESIS COLSURF.6I: ${checks}/${checks} auditorías de sintaxis, contratos y determinismo correctas.`);
console.log('No equivale a Angular/Vitest ni validación visual WebGL.');
