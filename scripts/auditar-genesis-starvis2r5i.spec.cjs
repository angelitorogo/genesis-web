'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const relative = {
  scene: 'src/app/presentation/system/system-scene.ts',
  occluder: 'src/app/presentation/system/system-scene-stellar-depth-occlusion-starvis2r5g.ts',
  spec: 'src/app/presentation/system/system-scene-stellar-depth-occlusion-starvis2r5g.spec.ts',
};
const read = (key) => fs.readFileSync(path.join(root, relative[key]), 'utf8');
const scene = read('scene');
const occluder = read('occluder');
const spec = read('spec');
const shader = scene.slice(scene.indexOf('function stellarPhotosphereMaterial('), scene.indexOf('function stellarSpriteMaterial('));
let passed = 0;
function check(message, fn) { fn(); passed++; console.log(`  ✓ ${message}`); }
check('la fotosfera conserva gradiente y transparencia para el borde', () => {
  assert(shader.includes('float edgeAlpha=smoothstep(0.0,0.26,mu);'));
  assert(shader.includes('transparent: true'));
  assert(shader.includes('depthWrite: false'));
});
check('el alfa no desciende al negro en ningún punto de la esfera', () => {
  assert(shader.includes('edgeAlpha = 0.985 + 0.015 * edgeAlpha;'));
  for (const mu of [0, 0.01, 0.04, 0.08, 0.13, 0.26, 0.8, 1]) {
    const x=Math.max(0,Math.min(1,mu/0.26));
    const smooth=x*x*(3-2*x);
    const a=0.985+0.015*smooth;
    assert(a>=0.985 && a<=1.0, `alpha fuera de banda en mu=${mu}`);
  }
});
check('el borde conserva el color de la estrella y evita un aro neutro', () => {
  assert(shader.includes('color = mix(uBaseColor * 1.04, color, smoothstep(0.0,0.32,mu));'));
  assert(shader.includes('gl_FragColor = vec4(color * intensity, edgeAlpha);'));
});
check('el prepaso escribe profundidad sin color y conserva la cobertura total', () => {
  for(const key of ['colorWrite: false','depthWrite: true','depthTest: true','transparent: false'])
    assert(occluder.includes(key),key);
  assert.equal((occluder.match(/occluder\.scale\.copy\(photosphere\.scale\);/g)||[]).length,2);
  assert(!occluder.includes('multiplyScalar('));
});
check('se conserva la sincronización LOD y el prepaso no intercepta picking', () => {
  assert(scene.includes('syncStellarPhotosphereDepthOccluderSTARVIS2R5g'));
  assert(occluder.includes('occluder.geometry = photosphere.geometry'));
  assert(occluder.includes('occluder.raycast = () => {}'));
});
check('la escena conserva sprites de halo y bloom por separado',()=>{
  const starSection=scene.slice(scene.indexOf('private addStar('),scene.indexOf('private addPlanet('));
  for(const marker of ['corona,','glare,','bloom,','aureole,','photosphereDepthOccluder,'])
    assert(starSection.includes(marker), marker);
});
check('el parche no altera la rama de compactos del laboratorio',()=>{
  const starSection=scene.slice(scene.indexOf('private addStar('),scene.indexOf('const initialLod:',scene.indexOf('private addStar(')));
  assert(starSection.includes('if (star.compactHostKind !== undefined)'));
  assert(starSection.includes('return;'));
});
check('el test de regresión verifica el oclusor sin contracción',()=>{
  assert(spec.includes('R5i: la oclusión cubre el disco físico entero'));
  assert(spec.includes('occluder.scale.equals(photosphere.scale)'));
});
check('los archivos TypeScript modificados no tienen errores de sintaxis',()=>{
  // Installed in the regular GENESIS project as a dev dependency.
  const ts = require('typescript');
  for(const key of ['scene','occluder','spec']) {
    const result=ts.transpileModule(read(key),{
      fileName:relative[key],reportDiagnostics:true,
      compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext},
    });
    const errors=(result.diagnostics||[]).filter(x=>x.category===ts.DiagnosticCategory.Error);
    assert.equal(errors.length,0,`${relative[key]}: ${errors.map(x=>ts.flattenDiagnosticMessageText(x.messageText,' ')).join('; ')}`);
  }
});
console.log(`GENESIS STARVIS.2R5i: ${passed}/${passed} comprobaciones superadas.`);
