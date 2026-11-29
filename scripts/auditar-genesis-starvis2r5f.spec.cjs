/** GENESIS STARVIS.2R5f — Contrato de giro y brillo del magnetar. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const Module=require('node:module');
const ts=require('typescript');
const root=path.resolve(__dirname,'..');
const cache=new Map();
function load(rel){
 const absolute=path.join(root,rel);
 if(cache.has(absolute))return cache.get(absolute).exports;
 const compiled=ts.transpileModule(fs.readFileSync(absolute,'utf8'),{
   fileName:absolute,reportDiagnostics:true,
   compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
 });
 assert.equal((compiled.diagnostics||[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
 const mod=new Module(absolute,module);
 mod.filename=absolute;mod.paths=Module._nodeModulePaths(path.dirname(absolute));
 cache.set(absolute,mod);
 const original=mod.require.bind(mod);
 mod.require=(id)=>{
   if(id.startsWith('.')){
     const target=path.resolve(path.dirname(absolute),id+'.ts');
     if(fs.existsSync(target))return load(path.relative(root,target));
   }
   return original(id);
 };
 mod._compile(compiled.outputText,absolute);
 return mod.exports;
}
const {ExtremeType:E}=load('src/app/domain/galactic-object/extreme-object-type.ts');
const r4=load('src/app/presentation/system/system-scene-starvis2r4-contract.ts');
const r5=load('src/app/presentation/system/system-scene-starvis2r5-contract.ts');
let total=0;
const test=(name,fn)=>{fn();total++;console.log('  ✓ '+name)};
const ms=r4.compactEnergeticTierSTARVIS2R4(E.MILLISECOND_PULSAR);
const magnetar=r4.compactEnergeticTierSTARVIS2R4(E.MAGNETAR);
test('brillo de cuerpo de magnetar 28x',()=>assert.equal(r5.compactCoreEmissionScaleSTARVIS2R5(E.MAGNETAR),28));
test('brillo magnetar igual a milisegundos',()=>assert.equal(r5.compactCoreEmissionScaleSTARVIS2R5(E.MAGNETAR),r5.compactCoreEmissionScaleSTARVIS2R5(E.MILLISECOND_PULSAR)));
test('giro visual magnetar 5/s',()=>assert.equal(magnetar.rotationsPerRealSecond,5));
test('giro visual igual a milisegundos',()=>assert.equal(magnetar.rotationsPerRealSecond,ms.rotationsPerRealSecond));
test('periodo visual 0,20 segundos',()=>assert.equal(1/magnetar.rotationsPerRealSecond,.2));
test('diámetro glare similar',()=>assert.equal(magnetar.glareDiameter,ms.glareDiameter));
test('diámetro corona similar',()=>assert.equal(magnetar.coronaDiameter,ms.coronaDiameter));
test('diámetro bloom similar',()=>assert.equal(magnetar.bloomDiameter,ms.bloomDiameter));
test('glare magnetar al menos tan brillante',()=>assert(magnetar.glareOpacity>=ms.glareOpacity));
test('corona magnetar al menos tan brillante',()=>assert(magnetar.coronaOpacity>=ms.coronaOpacity));
test('bloom magnetar al menos tan brillante',()=>assert(magnetar.bloomOpacity>=ms.bloomOpacity));
test('neutrón conserva 6.45x y 0.40/s',()=>{
 assert.equal(r5.compactCoreEmissionScaleSTARVIS2R5(E.NEUTRON_STAR),6.45);
 assert.equal(r4.compactEnergeticTierSTARVIS2R4(E.NEUTRON_STAR).rotationsPerRealSecond,.40);
});
test('púlsar conserva 14x y 0.90/s',()=>{
 assert.equal(r5.compactCoreEmissionScaleSTARVIS2R5(E.PULSAR),14);
 assert.equal(r4.compactEnergeticTierSTARVIS2R4(E.PULSAR).rotationsPerRealSecond,.90);
});
test('MS conserva 28x y 5/s',()=>{
 assert.equal(r5.compactCoreEmissionScaleSTARVIS2R5(E.MILLISECOND_PULSAR),28);
 assert.equal(ms.rotationsPerRealSecond,5);
});
test('agujero negro no recibe brillo de núcleo',()=>assert.equal(r5.compactCoreEmissionScaleSTARVIS2R5(E.STELLAR_MASS_BLACK_HOLE),1));
test('tiempo de animación del magnetar igual que MS',()=>assert.equal(
 r4.compactVisualTimeSTARVIS2R4(E.MAGNETAR,17,2,7),
 r4.compactVisualTimeSTARVIS2R4(E.MILLISECOND_PULSAR,17,2,7)));
test('flujo de modelo de laboratorio sigue usando el multiplicador de cuerpo',()=>{
 const source=fs.readFileSync(path.join(root,'src/app/presentation/system/system-compact-host-laboratory-visual.ts'),'utf8');
 assert(source.includes('compactCoreEmissionScaleSTARVIS2R5(kind)'));
 assert(source.includes('brightness.value *= coreScale'));
});
console.log(`STARVIS.2R5f: ${total}/${total} comprobaciones correctas`);
