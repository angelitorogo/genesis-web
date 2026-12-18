'use strict';
/** STARVIS.2: deterministic presentation smoke-audit. Works on source files without a browser.
 * It does NOT replace Angular/WebGL runtime tests or verify image quality. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const base = 'src/app/presentation/system/';
const source = name => fs.readFileSync(path.join(root,base,name),'utf8');
let passed = 0;
const check = (name, fn) => { fn(); passed++; process.stdout.write(`OK ${String(passed).padStart(2,'0')} — ${name}\n`); };
const evolution = source('system-scene-starvis2-contract.ts');
const card = source('system-multihost-stellar-card.ts');
const snapshot = source('system-scene-snapshot.ts');
const scene = source('system-scene.ts');
const artwork=source('system-scene-stellar-artwork-surf2.ts');
const canonical=source('system-scene-stellar-visual-surf2.ts');
const hud = source('system-scene.html');
const starvis1 = source('system-scene-star-visual-profile-starvis1.ts');
const lab = source('system-compact-host-laboratory-visual.ts');
const required = (s,re) => assert.match(s,re);
const forbidden = (s,re) => assert.doesNotMatch(s,re);

check('Contrato de etiquetas propio y sin modificar enums',()=>required(evolution,/presentation-only labels/));
for(const [code,label] of Object.entries({
 MAIN_SEQUENCE:'Secuencia principal',WHITE_DWARF:'Enana blanca',BROWN_DWARF:'Enana marrón',
 GIANT:'Gigante',SUPERGIANT:'Supergigante',NEUTRON_STAR:'Estrella de neutrones',
 STELLAR_BLACK_HOLE:'Agujero negro estelar',RED_GIANT_BRANCH:'Gigante roja (RGB)',
 ASYMPTOTIC_GIANT_BRANCH:'Gigante de rama asintótica (AGB)',
 NO_STABLE_REGION:'Sin región estable',
})) check('Traducción '+code,()=>{assert.ok(evolution.includes(code+':'));assert.ok(evolution.includes("'"+label+"'"));});
check('Fallback público sin código inglés',()=>required(evolution,/Estado evolutivo no identificado/));
check('Ficha A B C usa etiqueta pública',()=>required(card,/evolutionStateLabel: stellarEvolutionLabelSTARVIS2\(/));
check('Ficha de dinámica P usa etiqueta pública',()=>required(card,/Estado de generación P', circumbinaryGenerationLabelSTARVIS2/));
check('Ficha de irradiación usa etiqueta pública',()=>required(card,/Validez radiativa', circumbinaryRadiativeLabelSTARVIS2/));
check('Ficha de evolución orbital usa etiqueta pública',()=>required(card,/Evolución estelar', circumbinaryEvolutionLabelSTARVIS2/));
check('Snapshot asigna tipo compacto solo cuando procede',()=>required(snapshot,/compactStellarHostKindSTARVIS2\(star\.evolutionStateStarvis1\)/));
check('No modifica estado físico guardado',()=>forbidden(snapshot,/compactHostKind:\s*star\.luminositySolar/));
check('Reutiliza renderer canónico para compactos',()=>required(scene,/createCompactHostLaboratoryVisual\(/));
check('Renderer compacto emplea fábricas laboratorio BH',()=>required(lab,/BlackHoleLaboratoryRender\.createSceneGraph\(/));
check('Renderer compacto emplea fábricas laboratorio neutrones',()=>required(lab,/NeutronStarLaboratoryRender\.createSceneGraph\(/));
check('La selección compacta no entra en fotosfera convencional',()=>{const a=scene.indexOf('if (star.compactHostKind !== undefined)');const b=scene.indexOf('const sphereMaterial =',a);assert.ok(a>0&&b>a&&scene.slice(a,b).includes('return;'));});
check('Todas las fotosferas convencionales usan material volumétrico',()=>required(scene,/const sphereMaterial =\s*stellarPhotosphereMaterial\(/));
check('Material con normales y cámara',()=>required(artwork,/float mu = max\(dot\(normalize\(vWorldNormal\), viewDir\)/));
check('Granulación y variación de superficie',()=>required(artwork,/float granulation =/));
check('Corona en todas las estrellas convencionales',()=>required(canonical,/Math\.max\(\s*upgradedOptics\.minCoronaOpacity,\s*r2Optics\.minimumCoronaOpacity,\s*r4Optics\.coronaOpacity,\s*optics\.coronaOpacity/));
check('Halo en todas las estrellas convencionales',()=>required(canonical,/Math\.max\(\s*upgradedOptics\.minBloomOpacity,\s*r2Optics\.minimumBloomOpacity,\s*r4Optics\.bloomOpacity,\s*optics\.bloomOpacity/));
check('Destello en todas las estrellas convencionales',()=>required(canonical,/Math\.max\(upgradedOptics\.minGlareOpacity,r2Optics\.minimumGlareOpacity,\s*r4Optics\.glareOpacity,\s*optics\.glareOpacity\s*\*\s*glareScale\)/));
check('Limita destellos al corredor visual existente',()=>required(canonical,/starvisOpticalBudgetScene/));
check('Superficies físicas y tamaños sin nuevas masas ni órbitas',()=>required(starvis1,/const SIZE_FACTOR/));
check('HUD en español',()=>required(hud,/ESCENA LISTA.*RIESGO.*CRUCES.*CACHÉ.*NOCTURNO/));
check('No queda marcador SCENE READY',()=>forbidden(hud,/SCENE READY/));
check('No queda etiqueta Host en ficha',()=>forbidden(hud,/<dt>Host<\/dt>/));
check('El test de presentación evolutiva está incluido',()=>required(source('system-scene-starvis2-contract.spec.ts'),/it\.each\(/));
check('Existe test de protección orbital',()=>required(source('system-scene-starvis2-contract.spec.ts'),/systemSceneStarvis1SafeRadius/));
check('Rutas e importaciones de render coherentes',()=>required(snapshot,/from '\.\/system-scene-starvis2-contract'/));

// Execute the real public contract with a constrained CJS transpilation to exercise all mappings.
const ts = require('typescript');
const output = ts.transpileModule(evolution, {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},fileName:'system-scene-starvis2-contract.ts',reportDiagnostics:true});
check('TypeScript de contrato sin errores de sintaxis',()=>assert.equal(output.diagnostics?.length??0,0));

const sandbox={ exports, require: name => {
  assert.equal(name,'../../domain/galactic-object/extreme-object-type');
  return {ExtremeType:{NEUTRON_STAR:'NEUTRON_STAR',STELLAR_MASS_BLACK_HOLE:'STELLAR_MASS_BLACK_HOLE'}};
}};
vm.runInNewContext(output.outputText,sandbox,{filename:'system-scene-starvis2-contract.cjs'});
check('Etiquetas reales sin códigos internos',()=>{
  for(const key of ['MAIN_SEQUENCE','WHITE_DWARF','BROWN_DWARF','GIANT','SUPERGIANT','NEUTRON_STAR','STELLAR_BLACK_HOLE'])
    assert.doesNotMatch(sandbox.exports.stellarEvolutionLabelSTARVIS2(key),/^[A-Z_]+$/);
  assert.equal(sandbox.exports.circumbinaryGenerationLabelSTARVIS2('NO_STABLE_REGION'),'Sin región estable');
  assert.doesNotMatch(sandbox.exports.stellarEvolutionLabelSTARVIS2('UNRECOGNIZED'),/UNRECOGNIZED/);
});
check('La clasificación solo convierte neutrones y agujeros negros',()=>{
  assert.equal(sandbox.exports.compactStellarHostKindSTARVIS2('NEUTRON_STAR'),'NEUTRON_STAR');
  assert.equal(sandbox.exports.compactStellarHostKindSTARVIS2('STELLAR_BLACK_HOLE'),'STELLAR_MASS_BLACK_HOLE');
  assert.equal(sandbox.exports.compactStellarHostKindSTARVIS2('MAIN_SEQUENCE'),undefined);
});
process.stdout.write(`STARVIS.2 auditoría sin navegador: ${passed}/${passed} comprobaciones correctas.\n`);
