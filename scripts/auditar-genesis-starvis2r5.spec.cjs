/** GENESIS STARVIS.2R5: executable pure contracts + wiring audit. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const Module=require('node:module'),ts=require('typescript');
const root=path.resolve(__dirname,'..'), cache=new Map();
let tests=0;
function check(name,fn){fn();tests++;console.log('  ✓ '+name);}
function read(file){return fs.readFileSync(path.join(root,file),'utf8');}
function loadTs(file){
 const absolute=path.join(root,file);
 if(cache.has(absolute))return cache.get(absolute).exports;
 const compiled=ts.transpileModule(read(file),{fileName:absolute,reportDiagnostics:true,
   compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const m=new Module(absolute,module);m.filename=absolute;
 m.paths=Module._nodeModulePaths(path.dirname(absolute));cache.set(absolute,m);
 const defaultRequire=m.require.bind(m);
 m.require=id=>{
  if(id.startsWith('.')){
   const target=path.resolve(path.dirname(absolute),id+'.ts');
   if(fs.existsSync(target))return loadTs(path.relative(root,target));
  }
  return defaultRequire(id);
 };
 m._compile(compiled,absolute);return m.exports;
}
const base='src/app/presentation/system/';
const {ExtremeType}=loadTs('src/app/domain/galactic-object/extreme-object-type.ts');
const r5=loadTs(base+'system-scene-starvis2r5-contract.ts');
const r4=loadTs(base+'system-scene-starvis2r4-contract.ts');
const colors=loadTs(base+'system-scene-stellar-calibration-starvis2r1.ts');
const colored=colors.stellarPresentationColorSTARVIS2R1('#FFDD90','BROWN_DWARF',1750);
const channels=[1,3,5].map(i=>parseInt(colored.slice(i,i+2),16));
check('cobre: domina rojo frente a verde',()=>assert(channels[0]>channels[1]*1.6));
check('cobre: verde ligeramente por encima de azul',()=>assert(channels[1]>channels[2]*1.3));
check('cobre: no depende del amarillo de la fuente',()=>assert(colored!=='#FFDD90'));
const types=[ExtremeType.NEUTRON_STAR,ExtremeType.PULSAR,ExtremeType.MILLISECOND_PULSAR,ExtremeType.MAGNETAR];
const core=types.map(r5.compactCoreEmissionScaleSTARVIS2R5);
check('núcleo NS mantiene el brillo aprobado R5a',()=>assert.equal(core[0],6.45));
check('púlsar mantiene el brillo aprobado R5d',()=>assert.equal(core[1],14.00));
check('MS pulsa mucho más que el púlsar R5d',()=>assert(core[2]>=2*core[1]));
check('magnetar R5f iguala en brillo al púlsar de milisegundos',()=>assert.equal(core[3],28.00)&&assert.equal(core[3],core[2]));
check('BH sin emisión nuclear artificial',()=>assert.equal(r5.compactCoreEmissionScaleSTARVIS2R5(ExtremeType.STELLAR_MASS_BLACK_HOLE),1));
for(let s=1;s<=4;s++) check('acreción progresa lentamente '+s,()=>assert(r5.compactBlackHoleDiskTimeSTARVIS2R5(s+1,1)>r5.compactBlackHoleDiskTimeSTARVIS2R5(s,1)));
check('disco de BH: velocidad menor que segundo de laboratorio',()=>assert(r5.compactBlackHoleDiskTimeSTARVIS2R5(2,1)-r5.compactBlackHoleDiskTimeSTARVIS2R5(1,1)<.3));
check('disco de BH: independiente de la velocidad simulada',()=>assert.equal(r5.compactBlackHoleDiskTimeSTARVIS2R5(20,2),r5.compactBlackHoleDiskTimeSTARVIS2R5(10,1)));
check('disco de BH: entrada inválida fail-closed',()=>assert.equal(r5.compactBlackHoleDiskTimeSTARVIS2R5(1,0),0));
const gas=Array.from({length:9},(_,i)=>({id:'g'+i,semiMajorScene:.5+i*.18,radiusScene:.16,eccentricity:.12,moonEnvelopeScene:.17}));
const newer=r5.compactBlackHoleOrbitRadiiSTARVIS2R5(gas),older=r4.compactBlackHoleOrbitRadiiSTARVIS2R4(gas);
for(let i=1;i<gas.length;i++)check('ampliación real de corredor orbital '+i,()=>{
 const k='g'+i, p='g'+(i-1);
 assert(newer.get(k)-newer.get(p)>=2.65-1e-9);
 assert(newer.get(k)-newer.get(p)>older.get(k)-older.get(p));
});
check('los semiejes científicos de entrada no se mutan',()=>assert.equal(gas[0].semiMajorScene,.5));
const scene=read(base+'system-scene.ts'),lab=read(base+'system-compact-host-laboratory-visual.ts');
const host=read(base+'system-compact-host-scene.ts');
check('fotosfera usa paleta cobre R1',()=>assert(scene.includes('stellarPresentationColorSTARVIS2R1(star.colorHex')));
check('halo cobrizo mantiene color de enana marrón',()=>assert(scene.includes("star.starvisFamily === 'BROWN_DWARF'\n          ? visualColor")));
check('shader compacto incrementa uniform uBrightness del laboratorio',()=>assert(lab.includes("material.uniforms['uBrightness']")&&lab.includes('brightness.value *= coreScale')));
check('gráficos reutilizados, sin segundo renderer',()=>assert(lab.includes('NeutronStarLaboratoryRender.createSceneGraph(labModel)')));
check('animación BH llama reloj independiente del compacto de neutrones',()=>assert(scene.includes('? compactBlackHoleDiskTimeSTARVIS2R5(simulationDay, playbackDaysPerRealSecond)')));
check('radio escénico compartido con la órbita y movimiento compactos',()=>assert(host.includes('compactBlackHoleOrbitRadiiSTARVIS2R5(orbitalBodies)') && host.includes('presentationLinearScale=presentedSemiMajor/planet.semiMajorAxisAu')));
check('nuevo contrato sin persistencia',()=>assert(!read(base+'system-scene-starvis2r5-contract.ts').includes('indexedDB')));
for(const file of ['system-scene-starvis2r5-contract.ts','system-scene-starvis2r5-contract.spec.ts',
 'system-scene.ts','system-compact-host-scene.ts','system-compact-host-laboratory-visual.ts',
 'system-compact-host-laboratory-visual.spec.ts','system-scene-stellar-calibration-starvis2r1.ts']){
 check('sintaxis TS '+file,()=>{
  const diagnostic=ts.transpileModule(read(base+file),{fileName:file,reportDiagnostics:true,
   compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).diagnostics||[];
  assert.equal(diagnostic.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
 });
}
console.log('GENESIS STARVIS.2R5 — '+tests+'/'+tests+' comprobaciones superadas.');
