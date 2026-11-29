'use strict';
/** STARVIS.2R3 — structural integration + executable renderer-only policy audit. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = process.cwd();
const src = file => fs.readFileSync(path.join(root, file), 'utf8');
const system = 'src/app/presentation/system/';
let checks = 0;
const check = (name, fn) => { fn(); checks++; console.log(`  ✓ ${name}`); };
const cache = new Map();
function loadTs(file) {
  const resolved = path.resolve(root, file);
  if (cache.has(resolved)) return cache.get(resolved).exports;
  const mod = {exports:{}}; cache.set(resolved, mod);
  const js = ts.transpileModule(fs.readFileSync(resolved, 'utf8'),
    {fileName:resolved,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const localRequire = ref => ref.startsWith('.')
    ? loadTs(path.resolve(path.dirname(resolved), ref+'.ts')) : require(ref);
  new Function('require','module','exports',js)(localRequire,mod,mod.exports);
  return mod.exports;
}
const contract = loadTs(system+'system-scene-starvis2r3-contract.ts');
const {ExtremeType} = loadTs('src/app/domain/galactic-object/extreme-object-type.ts');
console.log('GENESIS STARVIS.2R3 — auditor de integración');
check('RGB ilumina con un color más cálido que la fuente amarilla',()=>{
  const red=contract.stellarLightPresentationSTARVIS2R3({colorHex:'#FFE4AB',family:'RGB'});
  assert.notEqual(red.colorHex,'#FFE4AB');
  const r=parseInt(red.colorHex.substring(1,3),16),b=parseInt(red.colorHex.substring(5,7),16);
  assert(r>b);
});
check('AGB conserva luz rojiza',()=>assert.notEqual(contract.stellarLightPresentationSTARVIS2R3({colorHex:'#FFCE7D',family:'AGB'}).colorHex,'#FFCE7D'));
check('enana marrón reduce iluminación de inspección',()=>assert(contract.stellarLightPresentationSTARVIS2R3({colorHex:'#DB5B43',family:'BROWN_DWARF'}).intensityScale<1));
check('enana blanca conserva intensidad',()=>assert.equal(contract.stellarLightPresentationSTARVIS2R3({colorHex:'#D9EBFF',family:'WHITE_DWARF'}).intensityScale,1));
const kinds=[ExtremeType.NEUTRON_STAR,ExtremeType.PULSAR,ExtremeType.MILLISECOND_PULSAR,ExtremeType.MAGNETAR];
const tiers=kinds.map(contract.compactPresentationTierSTARVIS2R3);
for(let i=1;i<tiers.length;i++){
  check(`compacto ${i}: velocidad estrictamente superior`,()=>assert(tiers[i].visualSecondsPerRealSecond>tiers[i-1].visualSecondsPerRealSecond));
  check(`compacto ${i}: diámetro luminoso superior`,()=>assert(tiers[i].glareDiameter>tiers[i-1].glareDiameter));
  check(`compacto ${i}: corona superior`,()=>assert(tiers[i].coronaOpacity>tiers[i-1].coronaOpacity));
}
check('compactos: reloj visual no cambia con playback',()=>assert.equal(
  contract.compactAnimationTimeSTARVIS2R3(ExtremeType.MAGNETAR,50,5),
  contract.compactAnimationTimeSTARVIS2R3(ExtremeType.MAGNETAR,10,1)));
check('órbitas densas: relación de intervalos radiales',()=>{
  const radii=contract.starvisDenseOrbitSceneRadiiSTARVIS2R3([
    {id:'outer',semiMajorScene:.9,eccentricity:.12,radiusScene:.26,moonEnvelopeScene:.15},
    {id:'inner',semiMajorScene:.4,eccentricity:.05,radiusScene:.22,moonEnvelopeScene:.1},
    {id:'middle',semiMajorScene:.6,eccentricity:.07,radiusScene:.24,moonEnvelopeScene:.12},
  ]);
  assert(radii.get('middle')*(1-.07)-.24-.12>radii.get('inner')*(1+.05)+.22+.1);
  assert(radii.get('outer')*(1-.12)-.26-.15>radii.get('middle')*(1+.07)+.24+.12);
});
check('órbita lunar excéntrica: periapsis respeta superficie del planeta',()=>{
  const a=contract.starvisMoonSemiMajorSTARVIS2R3({desiredScene:.18,eccentricity:.35,hostRadiusScene:.3,moonRadiusScene:.07});
  assert(a*(1-.35)>.3+.07);
});
check('muchas lunas: crecimiento de distancia acotado y aditivo',()=>{
  let prev=0;for(let i=0;i<60;i++){
    prev=contract.starvisMoonSemiMajorSTARVIS2R3({desiredScene:.5+i*.08,
      eccentricity:.15,hostRadiusScene:.3,moonRadiusScene:.05,
      previousSemiMajorScene:prev,previousMoonRadiusScene:.05});
  }
  assert(prev<25,`Distancia lunar de presentación excesiva: ${prev}`);
});
check('anfitrión compacto: luna sin planeta público no bloquea escena',()=>{
  const source=src(system+'system-compact-host-secondary-scene.ts');
  assert(source.includes('if (!planet) continue;'));
});
check('interfaz de selección en español',()=>{
  const test=src(system+'system-scene.spec.ts');
  assert(test.includes("'Anfitrión'"));
});
check('superficies: reciben color y no solo dirección de iluminación',()=>{
  const code=src(system+'system-scene-atmosphere-material.ts');
  assert(code.includes('uniform vec3 uGenesisLightColors[3]'));
  assert(code.includes('genesisHostLightColor'));
});
check('planetary: binding RGB inicializado para los planetas convencionales',()=>{
  const code=src(system+'system-scene.ts');
  assert(code.includes('lightColorsView: ['));
});
check('stellar illumination: usa colores ópticos de perfil estelar',()=>{
  const code=src(system+'system-scene.ts');
  assert(code.includes('visualIlluminator.colorHex'));
  assert(code.includes('this.stellarIlluminators389.get(star.id)'));
});
check('fotosfera: sin mapeo discontinuo azimutal',()=>{
  const code=src(system+'system-scene.ts');
  const p=code.substring(code.indexOf('function stellarPhotosphereMaterial('),code.indexOf('function stellarSpriteMaterial('));
  assert(!p.includes('atan('));assert(!p.includes('asin('));
  assert(p.includes('edgeAlpha'));
});
check('fotosfera: capa alfa suave independiente del halo',()=>{
  const code=src(system+'system-scene.ts');
  assert(code.includes('transparent: true,\n    depthWrite: false,'));
});
check('gigantes: halo persistente aunque haya planetas cercanos',()=>{
  const code=src(system+'system-scene.ts');
  assert(code.includes('giantVisual ? 4.35 : 3.1'));
});
check('remanente aislado: silueta oscura y sin disco activo',()=>{
  const code=src(system+'system-compact-host-laboratory-visual.ts');
  assert(code.includes('isolatedBlackHoleLensSTARVIS2R3'));
  assert(code.includes('Horizonte oscuro sin disco de acreción'));
  assert(code.includes('color:0x010205'));
});
check('remanente con planetas: mantiene modelo completo del laboratorio',()=>{
  const code=src(system+'system-compact-host-laboratory-visual.ts');
  assert(code.includes('BlackHoleLaboratoryRender.createSceneGraph(blackHoleLaboratoryModel'));
});
check('espaciado: motion y traza orbital coinciden en escala',()=>{
  for(const filename of ['system-scene-snapshot.ts','system-compact-host-scene.ts']){
    const code=src(system+filename);
    assert(code.includes('linearScenePerAu'));
    assert(code.includes('starvisDenseOrbitSceneRadiiSTARVIS2R3'));
  }
});
check('cámara: reajuste a órbitas ampliadas',()=>{
  assert(src(system+'system-scene.ts').includes('presentationOuterScene'));
});
check('propiedades físicas: contrato nuevo no escribe en repositorios ni IndexedDB',()=>{
  const code=src(system+'system-scene-starvis2r3-contract.ts');
  assert(!code.includes('indexedDB')&&!code.includes('.put(')&&!code.includes('discoveryRepository'));
});
check('regresión seleccionada: la prueba R2 de luna huérfana queda cubierta',()=>{
  assert(src(system+'system-compact-host-scientific-session.spec.ts').includes('isolated compact black holes'));
});
const changed=['system-scene-starvis2r3-contract.ts','system-scene-starvis2r3-contract.spec.ts',
  'system-scene-atmosphere-material.ts','system-scene-atmosphere-material.spec.ts',
  'system-scene-v2-body-lighting.ts','system-scene-v2-body-lighting.spec.ts',
  'system-scene.ts','system-scene.spec.ts','system-scene-snapshot.ts',
  'system-compact-host-scene.ts','system-compact-host-secondary-scene.ts',
  'system-compact-host-laboratory-visual.ts','system-compact-host-laboratory-visual.spec.ts'];
for(const filename of changed){
  check(`TypeScript sintácticamente válido: ${filename}`,()=>{
    const file=system+filename;
    const result=ts.transpileModule(src(file),{fileName:file,reportDiagnostics:true,
      compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}});
    const errors=result.diagnostics.filter(diag=>diag.category===ts.DiagnosticCategory.Error);
    assert.equal(errors.length,0,errors.map(e=>ts.flattenDiagnosticMessageText(e.messageText,' ')).join('\n'));
  });
}
console.log(`GENESIS STARVIS.2R3: ${checks}/${checks} verificaciones correctas.`);
