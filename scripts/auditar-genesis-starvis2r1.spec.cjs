'use strict';
/** STARVIS.2R1 — auditor autocontenido, no reescribe el universo ni IndexedDB. */
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const ts=require('typescript');
const root=path.resolve(__dirname,'..');
const read=rel=>fs.readFileSync(path.join(root,rel),'utf8');
let count=0;
function check(label,condition){assert.ok(condition,label);count++;}
const paths=[
  'src/app/presentation/galaxy-knowledge-catalog/galaxy-knowledge-stars-catalog.data-source.ts',
  'src/app/presentation/galaxy-knowledge-catalog/stellar-catalog-public-labels.ts',
  'src/app/presentation/genesis-archive/38-bis/genesis-universal-archive-38-bis.index.ts',
  'src/app/presentation/genesis-archive/38-bis/genesis-universal-archive-38-bis.store.ts',
  'src/app/presentation/genesis-archive/38-bis/genesis-universal-archive-38-bis.facade.ts',
  'src/app/presentation/genesis-archive/38-bis/genesis-universal-archive-list-layout-38-bis-b1.ts',
  'src/app/presentation/genesis-archive/38-bis/genesis-universal-archive-sort-38-bis-b3.ts',
  'src/app/presentation/system/system-scene.ts',
  'src/app/presentation/system/system-compact-host-scene.ts',
  'src/app/presentation/system/system-scene-body-card.ts',
  'src/app/presentation/system/system-scene-stellar-calibration-starvis2r1.ts',
  'src/app/presentation/system/system-scene-stellar-calibration-starvis2r1.spec.ts',
  'src/app/presentation/galaxy-knowledge-catalog/galaxy-knowledge-stars-catalog.data-source.spec.ts',
  'src/app/presentation/genesis-archive/38-bis/genesis-universal-archive-starcat1.spec.ts',
];
for(const rel of paths){
  const source=read(rel);
  const file=ts.createSourceFile(rel,source,ts.ScriptTarget.Latest,true);
  check('TypeScript válido '+rel,file.parseDiagnostics.length===0);
}
const catalog=read(paths[0]),labels=read(paths[1]),index=read(paths[2]),store=read(paths[3]);
check('Clasificación compacta usa el generador de la escena',catalog.includes('CompactHostPlanetarySystemGenerator.generateOrNull(key,locator,multiplicity)'));
check('Compactos preceden generación convencional',catalog.indexOf('if(compact!==null)')<catalog.indexOf('}else if(multiplicity==='));
for(const type of ['NEUTRON_STAR','STELLAR_BLACK_HOLE','PULSAR','MILLISECOND_PULSAR','MAGNETAR','STELLAR_MASS_BLACK_HOLE']){
  check('Filtro compatible '+type,catalog.includes("'"+type+"'"));
}
check('Radio compacto ausente de verdad, no cero',catalog.includes('radiusSolar:null,massSolar'));
check('Temperatura compacta ausente de verdad',catalog.includes('temperatureKelvin:null'));
check('Luminosidad compacta no inferida',catalog.includes('luminositySolar:null'));
check('Edad compacta no inferida',catalog.includes('ageBillionYears:null'));
check('Métrica ausente no publica sortNumber',catalog.includes('record.radiusSolar===null?{}'));
check('Valores numéricos ausentes se ordenan al final',catalog.includes('if(av===null&&bv!==null)return 1'));
check('Nombres compactos públicos en español',labels.includes('Púlsar de milisegundos')&&labels.includes('Magnetar'));
check('El Archivo identifica el subtipo compacto canónico',index.includes("row.cells['compactType']"));
check('Solo Estrellas recibe revisión nueva',index.includes("category==='stars'?'compact-identity-starvis2r1-v2'"));
check('La migración detecta fragmentos antiguos',store.includes("sourceRevision.includes('compact-identity-starvis2r1-v2')"));
check('El catálogo se reindexa desde la cola',read('src/app/presentation/genesis-archive/38-bis/genesis-universal-archive-autoindex-38-bis-b6.ts').includes('enqueueMissingStarsStarcat1'));
const system=read(paths[7]),compact=read(paths[8]);
const artwork=read("src/app/presentation/system/system-scene-stellar-artwork-surf2.ts");
const canonical=read("src/app/presentation/system/system-scene-stellar-visual-surf2.ts");
check('El shader mantiene geometría esférica',system.includes('stellarPhotosphereMaterial(')&&artwork.includes('vWorldNormal'));
check('Color visual no reescribe dato científico',system.includes('stellarPresentationColorSTARVIS2R1(star.colorHex'));
check('Brillos mínimos positivos',canonical.includes('upgradedOptics.minCoronaOpacity')&&canonical.includes('upgradedOptics.minBloomOpacity')&&canonical.includes('upgradedOptics.minGlareOpacity'));
check('Protección orbital de sprites conservada',canonical.includes('star.starvisOpticalBudgetScene * 2'));
check('Modelos compactos reutilizados del laboratorio',system.includes('createCompactHostLaboratoryVisual('));
check('Contrato de reloj compacto explícito y solo visual (STARVIS.2R2)',
  ((system.includes('compactSceneTimeSTARVIS2R2(') &&
  read('src/app/presentation/system/system-scene-stellar-calibration-starvis2r2.ts')
    .includes('playbackDaysPerRealSecond')) ||
  (system.includes('compactAnimationTimeSTARVIS2R3(') &&
  read('src/app/presentation/system/system-scene-starvis2r3-contract.ts')
    .includes('playbackDaysPerRealSecond')) ||
  (system.includes('compactVisualTimeSTARVIS2R4(') &&
  read('src/app/presentation/system/system-scene-starvis2r4-contract.ts')
    .includes('playbackDaysPerRealSecond'))));
check('Sigue siendo luz de presentación',compact.includes('compactInspectionLightingSTARVIS2R1('));
check('El flujo científico compacto es nulo',compact.includes('sourceLuminositySolar:null'));
check('Iluminación de inspección y relleno acotados',compact.includes('inspection.inspectionFlux')&&compact.includes('inspection.planetFill01'));
check('Selección distingue el tipo compacto',read(paths[9]).includes('compactHostTypeLabel(body.compactHostKind)'));
check('Ordenación de tipo compacto en el Archivo',read(paths[6]).includes("text('compactType','Tipo compacto')"));
check('Filtros del Archivo para magnetares',read('src/app/presentation/genesis-archive/genesis-archive.html').includes('value="MAGNETAR"'));
check('Filtros de ficha para magnetares',read('src/app/presentation/galaxy-knowledge-catalog/galaxy-knowledge-catalog.html').includes("type:'MAGNETAR'"));

// Ejecutar lógica pura real (no solo comprobar cadenas).
const file=paths[10];
const javascript=ts.transpileModule(read(file),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const mod={exports:{}};
const ExtremeType=Object.freeze({NEUTRON_STAR:'NEUTRON_STAR',PULSAR:'PULSAR',MILLISECOND_PULSAR:'MILLISECOND_PULSAR',MAGNETAR:'MAGNETAR',STELLAR_MASS_BLACK_HOLE:'STELLAR_MASS_BLACK_HOLE'});
vm.runInNewContext('(function(require,module,exports){'+javascript+'\n})',{})(
  id=>{if(id.includes('extreme-object-type'))return{ExtremeType};throw new Error('Dependencia imprevista '+id);},mod,mod.exports);
const visual=mod.exports;
function channels(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
const brown=channels(visual.stellarPresentationColorSTARVIS2R1('#FF3412','BROWN_DWARF',1900));
check('Marrón presenta ocre desaturado',brown[1]>brown[2]*1.3 && brown[1]>brown[0]*0.5);
const red=channels(visual.stellarPresentationColorSTARVIS2R1('#FFE5B3','RGB',3600));
check('Gigante RGB es roja',red[0]>red[1]*1.6 && red[1]>red[2]);
check('Supergigante azul conserva fuente',visual.stellarPresentationColorSTARVIS2R1('#91B9FF','SUPERGIANT',18000)==='#91B9FF');
for(const family of ['WHITE_DWARF','BROWN_DWARF','M','K','G','F','A','B','O','RGB','AGB','SUPERGIANT']){
  const profile=visual.stellarOpticsSTARVIS2R1(family);
  check('Brillo mínimo '+family,profile.minCoronaOpacity>0&&profile.minBloomOpacity>0&&profile.minGlareOpacity>0);
}
for(const kind of Object.values(ExtremeType)){
  const slowed=visual.compactVisualTimeSTARVIS2R1(kind,100);
  check('Animación lenta '+kind,slowed>0&&slowed<=15&&Math.abs(visual.compactVisualTimeSTARVIS2R1(kind,200)-2*slowed)<1e-9);
}
const quiescent=visual.compactInspectionLightingSTARVIS2R1(ExtremeType.STELLAR_MASS_BLACK_HOLE,0,null);
check('BH quiescente: brillo solo ilustrativo',quiescent.isIllustrative&&quiescent.inspectionFlux>0&&quiescent.planetFill01>=0.5);
const emitting=visual.compactInspectionLightingSTARVIS2R1(ExtremeType.NEUTRON_STAR,2,null);
check('Estrella compacta emisiva no inventa relleno extra',!emitting.isIllustrative&&emitting.inspectionFlux===0&&emitting.planetFill01>0);
console.log(`GENESIS STARVIS.2R1 — ${count}/${count} verificaciones superadas (AST y política visual ejecutada).`);
