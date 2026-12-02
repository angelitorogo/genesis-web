'use strict';
/**
 * GENESIS VISCIV.6n–STARVIS.R1
 * Ejecuta los parches GLSL reales contra el shader 25.6 vigente y el legado.
 * No necesita WebGL ni escribir en IndexedDB.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');

function loadPureModule(relativePath) {
  const source = fs.readFileSync(path.join(root, relativePath), 'utf8');
  const parsed = ts.createSourceFile(relativePath, source, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TS);
  assert.equal(parsed.parseDiagnostics.length, 0, `Sintaxis TS inválida: ${relativePath}`);
  const output = ts.transpileModule(source, {
    fileName: relativePath,
    reportDiagnostics: true,
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  });
  assert.equal((output.diagnostics || []).length, 0, `Fallo de transpilación: ${relativePath}`);
  const mod = { exports: {} };
  const mockRequire = name => {
    if (name === 'three') return {};
    // R8 adds a pure shader helper dependency; exercise its real source.
    if (name === './system-scene-eclipse-binding-orbvis1r8' || name === './system-scene-eclipses-orbvis1r8') {
      return loadPureModule(path.join(path.dirname(relativePath), name + '.ts'));
    }
    throw new Error(`Dependencia inesperada en auditoría GLSL: ${name}`);
  };
  Function('module', 'exports', 'require', output.outputText)(mod, mod.exports, mockRequire);
  return mod.exports;
}

const dayNight = loadPureModule('src/app/presentation/system/system-scene-atmosphere-material.ts');
const ringShadow = loadPureModule('src/app/presentation/system/system-scene-orbital-surface-shadow-visciv6n.ts');
const fixture = [
  '#include <common>',
  'vec3 outgoingLight = vec3(0.85);',
  '#include <opaque_fragment>',
].join('\n');
const painted = dayNight.patchSystemSceneDayNightFragmentShaderV1(fixture, true);
const current = ringShadow.patchOrbitalSurfaceShadowShaderVISCIV6n(painted);
const currentMarker = 'outgoingLight *= genesisNightVisibility * genesisNightTint * genesisStellarTint;';
const shadowMarker = 'outgoingLight *= (1.0 - 0.93 * occlusion)';
const urbanMarker = 'outgoingLight += genesisUrbanEmission';
let checks = 0;
const check = (condition, message) => { assert.ok(condition, message); checks += 1; };
check(painted.includes(currentMarker), 'El shader base debe contener el tinte de STARVIS.2R3');
check(current.includes(currentMarker), 'Debe conservar el color estelar');
check(current.includes('uGenesisLightColors[3]'), 'Debe conservar las tres luces cromáticas');
check(current.includes('uGenesisRingShadowCountVISCIV6n'), 'Deben añadirse los anillos orbitales');
check(fs.readFileSync(path.join(root, 'src/app/presentation/system/system-scene-orbital-surface-shadow-visciv6n.ts'), 'utf8').includes('GENESIS-VISCIV-6n-RING-SHADOW-STARVIS-R1'), 'La clave del programa GLSL debe invalidar el shader anterior');
check(current.indexOf(currentMarker) < current.indexOf(shadowMarker), 'El sombreado debe ir después del día/noche');
check(current.indexOf(shadowMarker) < current.indexOf(urbanMarker), 'Las ciudades deben conservar su luz después de la sombra');
check(current.split(shadowMarker).length === 2, 'No debe duplicarse la contribución de sombra');
check(current.includes('shadowW0') && current.includes('shadowW1') && current.includes('shadowW2'), 'Deben mantenerse tres emisores');
const legacyMarker = 'outgoingLight *= genesisNightVisibility * genesisNightTint;';
const legacy = ringShadow.patchOrbitalSurfaceShadowShaderVISCIV6n(painted.replace(currentMarker, legacyMarker));
check(legacy.includes(legacyMarker), 'Debe soportar la antigua versión de 25.6');
check(legacy.indexOf(shadowMarker) < legacy.indexOf(urbanMarker), 'La versión antigua conserva las luces de ciudad');
const noCity = ringShadow.patchOrbitalSurfaceShadowShaderVISCIV6n(
  dayNight.patchSystemSceneDayNightFragmentShaderV1(fixture, false));
check(noCity.includes(shadowMarker), 'También debe soportar mundos sin civilización');
check(!noCity.includes(urbanMarker), 'No debe introducir iluminación urbana en mundos sin ella');
assert.throws(() => ringShadow.patchOrbitalSurfaceShadowShaderVISCIV6n(fixture), /VISCIV\.6n requires/);
checks += 1;
console.log(`VISCIV.6n–STARVIS.R1: PASS — ${checks} verificaciones ejecutables: shader actual, compatibilidad legada, sombras y luces de ciudad`);
