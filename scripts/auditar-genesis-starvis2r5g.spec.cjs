'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const root=path.resolve(__dirname,'..');
const scenePath='src/app/presentation/system/system-scene.ts';
const occlusionPath='src/app/presentation/system/system-scene-stellar-depth-occlusion-starvis2r5g.ts';
const specPath='src/app/presentation/system/system-scene-stellar-depth-occlusion-starvis2r5g.spec.ts';
const read=(p)=>fs.readFileSync(path.join(root,p),'utf8');
const scene=read(scenePath);
const occlusion=read(occlusionPath);
const spec=read(specPath);
let passed=0;
function check(name,fn){fn();passed++;console.log('  ✓ '+name);}
check('la capa de oclusión está en la ruta estelar convencional',()=>{
  const scope=scene.substring(scene.indexOf('private addStar('),scene.indexOf('private addPlanet('));
  assert(scope.includes('createStellarPhotosphereDepthOccluderSTARVIS2R5g(photosphere)'));
  assert(scope.includes('photosphereDepthOccluder,'));
});
check('prepaso opaco y sin escritura de color',()=>{
  assert(occlusion.includes('colorWrite: false'));
  assert(occlusion.includes('depthTest: true'));
  assert(occlusion.includes('depthWrite: true'));
  assert(occlusion.includes('transparent: false'));
});
check('la fotosfera visible conserva borde transparente',()=>{
  const shader=scene.substring(scene.indexOf('function stellarPhotosphereMaterial('),scene.indexOf('function stellarSpriteMaterial('));
  assert(shader.includes('edgeAlpha=smoothstep'));
  assert(shader.includes('transparent: true'));
  assert(shader.includes('depthWrite: false'));
});
check('la geometría de profundidad reutiliza la misma esfera',()=>{
  assert(occlusion.includes('photosphere.geometry'));
  assert(occlusion.includes('occluder.geometry = photosphere.geometry'));
  assert(occlusion.includes('occluder.scale.copy(photosphere.scale)'));
});
check('sincronización en cambios de LOD, no por fotograma',()=>{
  assert(scene.includes('readonly depthOccluder?: THREE.Mesh'));
  const scope=scene.substring(scene.indexOf('private updateBodyLod()'),scene.indexOf('private updateGiantAtmosphereFineGeometryVISCATM1c('));
  assert(scope.includes('syncStellarPhotosphereDepthOccluderSTARVIS2R5g('));
});
check('sin interferencia con la selección científica',()=>{
  assert(occlusion.includes('occluder.raycast = () => {}'));
});
check('material del prepaso liberado con la escena',()=>{
  assert(scene.includes('this.frameDisposables.push(photosphereDepthOccluder.material)'));
});
check('se mantienen los efectos luminosos',()=>{
  assert(scene.includes('corona,\n      glare,\n      bloom,\n      aureole,\n      photosphere,\n      photosphereDepthOccluder,\n      light'));
});
check('no se altera la lógica de modelos compactos',()=>{
  const scope=scene.substring(scene.indexOf('private addStar('),scene.indexOf("const initialLod:"));
  assert(scope.includes('if (star.compactHostKind !== undefined)'));
  assert(scope.includes('return;'));
  assert(!scope.includes('createStellarPhotosphereDepthOccluderSTARVIS2R5g'));
});
check('pruebas orientadas para LOD, profundidad y selección',()=>{
  assert(spec.includes('sincroniza la geometría del prepaso'));
  assert(spec.includes('escribe profundidad sólida'));
  assert(spec.includes('no intercepta la selección'));
});
check('TypeScript de los archivos modificados sin errores de sintaxis',()=>{
  for(const filename of [scenePath,occlusionPath,specPath]){
    const result=ts.transpileModule(read(filename),{
      fileName:filename,reportDiagnostics:true,
      compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext},
    });
    const errors=(result.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error);
    assert.equal(errors.length,0,`${filename} ${errors.map(d=>ts.flattenDiagnosticMessageText(d.messageText,' '))}`);
  }
});
console.log(`GENESIS STARVIS.2R5g: ${passed}/${passed} comprobaciones correctas.`);
