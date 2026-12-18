'use strict';
/** STARVIS.2R5k: static + executable contract validation, no WebGL claims. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.join(__dirname, '..');
const source = 'src/app/presentation/system/';
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const scene = read(source + 'system-scene.ts');
const contract = read(source + 'system-scene-stellar-solid-depth-starvis2r5k.ts');
const spec = read(source + 'system-scene-stellar-solid-depth-starvis2r5k.spec.ts');
const legacySpec = read(source + 'system-scene-stellar-depth-occlusion-starvis2r5g.spec.ts');
const star = scene.slice(scene.indexOf('  private addStar('), scene.indexOf('  private addPlanet('));
const artwork=read(source+'system-scene-stellar-artwork-surf2.ts');
const shader = artwork.slice(artwork.indexOf('function stellarPhotosphereMaterial('), artwork.indexOf('function stellarSpriteMaterial('));
const lod = scene.slice(scene.indexOf('  private updateBodyLod('), scene.indexOf('  private assertAlive('));
let passed = 0;
function check(name, fn) {
  fn(); passed++;
  console.log(`  ✓ ${name}`);
}
check('fotosfera: se usa el contrato R5k en el material real', () => {
  assert(artwork.includes("from './system-scene-stellar-solid-depth-starvis2r5k'"));
  assert(shader.includes('...STELLAR_SOLID_PHOTOSPHERE_DEPTH_STARVIS2R5K'));
});
check('fotosfera: profundidad sólida con material opaco', () => {
  for (const fragment of ['transparent: false', 'depthWrite: true', 'depthTest: true', 'side: THREE.FrontSide']) {
    assert(contract.includes(fragment), fragment);
  }
});
check('fotosfera: escritura alfa exactamente uno, sin alpha-fade ni descartes', () => {
  assert(shader.includes('gl_FragColor = vec4(color * intensity, 1.0);'));
  assert(!shader.includes('edgeAlpha'));
  assert(!shader.includes('discard;'));
});
check('fotosfera: borde conserva gradiente cromático propio', () => {
  assert(shader.includes('color = mix(uBaseColor * 1.04, color, smoothstep(0.0,0.32,mu));'));
  assert(shader.includes('vec3 deep = uBaseColor'));
});
check('la escena ya no crea un oclusor separado ni usa polygonOffset', () => {
  assert(!scene.includes('photosphereDepthOccluder'));
  assert(!scene.includes('createStellarPhotosphereDepthOccluderSTARVIS2R5g'));
  assert(!scene.includes('polygonOffsetFactor'));
});
check('el LOD ya no sincroniza segunda malla ni mantiene binding de oclusor', () => {
  assert(!lod.includes('syncStellarPhotosphereDepthOccluderSTARVIS2R5g'));
  assert(!scene.includes('readonly depthOccluder?: THREE.Mesh'));
  assert(lod.includes('binding.mesh.geometry ='));
});
check('se mantiene el grupo estelar con una única fotosfera', () => {
  assert(star.includes('      photosphere,\n      light,'));
  assert(!star.includes('photosphereDepthOccluder,'));
});
check('corona, glare, bloom y aureola se mantienen independientes', () => {
  for (const part of ['      corona,', '      glare,', '      bloom,', '      aureole,']) assert(star.includes(part),part);
  assert(artwork.includes('THREE.AdditiveBlending'));
  assert(artwork.includes('function stellarSpriteMaterial('));
});
check('los compactos conservan el renderizador original del laboratorio', () => {
  assert(star.includes('if (star.compactHostKind !== undefined)'));
  assert(star.includes('createCompactHostLaboratoryVisual('));
});
check('test de material cubre opacidad y escritura de profundidad', () => {
  assert(spec.includes('expect(material.transparent).toBe(false)'));
  assert(spec.includes('expect(material.depthWrite).toBe(true)'));
});
check('test histórico de oclusión actualizado a una sola malla', () => {
  assert(legacySpec.includes('STARVIS.2R5k'));
  assert(!legacySpec.includes('createStellarPhotosphereDepthOccluderSTARVIS2R5g('));
});
check('tests cubren LOD y picking sin malla auxiliar', () => {
  assert(legacySpec.includes('photosphere.geometry = fine'));
  assert(legacySpec.includes('ray.intersectObject(photosphere)'));
});
check('archivos TypeScript editados: sin errores de sintaxis', () => {
  for (const file of [
    'system-scene.ts',
    'system-scene-stellar-solid-depth-starvis2r5k.ts',
    'system-scene-stellar-solid-depth-starvis2r5k.spec.ts',
    'system-scene-stellar-depth-occlusion-starvis2r5g.spec.ts',
  ]) {
    const result = ts.transpileModule(read(source + file), {
      fileName: file,
      reportDiagnostics: true,
      compilerOptions: {target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext},
    });
    const errors = (result.diagnostics||[]).filter(d=>d.category===ts.DiagnosticCategory.Error);
    assert.equal(errors.length, 0, errors.map(d=>ts.flattenDiagnosticMessageText(d.messageText,' ')).join('\n'));
  }
});
console.log(`GENESIS STARVIS.2R5k: ${passed}/${passed} comprobaciones superadas.`);
