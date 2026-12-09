/** Contratos R6: atlas NUEVO medido y soporte geométrico físico.
 * No sustituye Vitest/WebGL del repositorio completo. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),ts=require('typescript');
const base='src/app/presentation/infrastructure/';
const read=f=>fs.readFileSync(path.resolve(f),'utf8');
const files=[`${base}colsurf4r6-mineral-atlas.ts`,`${base}colsurf4r6-mineral-atlas.spec.ts`,
  `${base}colvis3-native-terrain-t7i.ts`,`${base}colsurf3-colony-landscape.ts`,
  `${base}colsurf3-colonial-geology.ts`];
let count=0;const check=(result,description)=>{assert.ok(result,description);count++;};
for(const file of files){const ast=ts.createSourceFile(file,read(file),ts.ScriptTarget.ES2022,true);
 check(ast.parseDiagnostics.length===0,`Sintaxis TypeScript ${file}`);}
const run=(file,requireFn)=>{
 const out=ts.transpileModule(read(file),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const context={exports:{},module:{exports:{}},require:requireFn,Uint8Array,Float32Array,Math,Number,RangeError};
 vm.runInNewContext(out,context,{timeout:5000});return context.exports;
};
const geology=run(files[4],()=>{throw Error('Dependencia inesperada')});
const atlas=run(files[0],name=>{
 assert.equal(name,'./colsurf3-colonial-geology');return geology;
});
const a=atlas.colsurf4r6MineralAtlas(5312,true,256),b=atlas.colsurf4r6MineralAtlas(5312,true,256);
const c=atlas.colsurf4r6MineralAtlas(5313,true,256);
check(Buffer.from(a).equals(Buffer.from(b)),'Misma semilla: mismos bytes');
check(!Buffer.from(a).equals(Buffer.from(c)),'Distinta semilla: distinta textura');
check(a.length===256*256*4,'Atlas RGBA completo');
for(let channel=0;channel<4;channel++){
 let sum=0,sumSquares=0;
 for(let i=channel;i<a.length;i+=4){sum+=a[i];sumSquares+=a[i]*a[i];}
 const n=a.length/4,variance=sumSquares/n-(sum/n)**2;
 check(Math.sqrt(variance)>12,`Canal ${channel} tiene contraste real`);
}
const native=read(files[2]),landscape=read(files[3]);
check(native.includes('const materialSeed39=globalGeology39?.seed??seed')&&native.includes('colsurf4r6MineralAtlas(materialSeed39,moon,MINERAL_ATLAS_SIZE_R6)'),'Material usa atlas generado con semilla mundial, conserva semilla previa sin perfil');
check(native.includes('geologyTri39(uColsurf4MineralTextureR6'),'El atlas mineral también llega al shader global');
check(native.includes('uniform sampler2D uColsurf4MineralTextureR6'),'Shader enlazado al atlas');
check(native.includes('mineralTexture.dispose()'),'Recursos liberados');
check(native.includes('colsurf4MineralRoughnessR6*.24'),'La rugosidad del nuevo atlas llega al material');
check(native.includes('colsurf4HeightT7l+=((mineralMacroR6.g'),'Microaltura se suma después de altura principal');
check(native.includes('colonySite,footprintScene,bodyRadiusScene,seed,geology,surface'),'Pasa la malla anfitriona');
check(landscape.includes('caster.intersectObject(surface,false)'),'Apoyo por raycast real');
check(landscape.includes('lowestRockVertex*scale.y-burial'),'Base de roca enterrada y no flotante');
check(landscape.includes('if(nativeY===null)continue'),'Sin suelo: no se crea roca');
check(landscape.includes('rocks.count=placedRocks'),'Instancias sin apoyo omitidas');
check(landscape.includes('mesh.visible=!environment.moon && nativeAligned'),'Corteza solo si hay soporte nativo y no es una luna, contrato COLSURF consolidado');
check(!landscape.includes('horizonMesh'),'Sin anillo de horizonte');
console.log(`GENESIS COLSURF.4R6: ${count}/${count} auditorías aisladas correctas.`);
console.log('Quedan pendientes Angular/Vitest completo, WebGL y verificación visual en GENESIS.');
