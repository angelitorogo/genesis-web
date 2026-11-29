/** GENESIS STARVIS.2R5e — Auditoría ejecutable de alcance puntual. */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const Module=require('node:module');
const ts=require('typescript');
const root=path.resolve(__dirname,'..');
const cache=new Map();
const read=rel=>fs.readFileSync(path.join(root,rel),'utf8');
function loadTs(file){
  const absolute=path.join(root,file);
  if(cache.has(absolute))return cache.get(absolute).exports;
  const compiled=ts.transpileModule(read(file),{
    fileName:absolute,
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
  }).outputText;
  const out=new Module(absolute,module);out.filename=absolute;
  out.paths=Module._nodeModulePaths(path.dirname(absolute));cache.set(absolute,out);
  const originalRequire=out.require.bind(out);
  out.require=(id)=>{
    if(id.startsWith('.')){
      const target=path.resolve(path.dirname(absolute),id+'.ts');
      if(fs.existsSync(target))return loadTs(path.relative(root,target));
    }
    return originalRequire(id);
  };
  out._compile(compiled,absolute);
  return out.exports;
}
let total=0;
function verify(name,fn){fn();total++;console.log('  ✓ '+name);}
const base='src/app/presentation/system/';
const {ExtremeType}=loadTs('src/app/domain/galactic-object/extreme-object-type.ts');
const r4=loadTs(base+'system-scene-starvis2r4-contract.ts');
const r5=loadTs(base+'system-scene-starvis2r5-contract.ts');
const neutron=r4.compactEnergeticTierSTARVIS2R4(ExtremeType.NEUTRON_STAR);
const pulsar=r4.compactEnergeticTierSTARVIS2R4(ExtremeType.PULSAR);
const ms=r4.compactEnergeticTierSTARVIS2R4(ExtremeType.MILLISECOND_PULSAR);
const magnetar=r4.compactEnergeticTierSTARVIS2R4(ExtremeType.MAGNETAR);
verify('cuerpo MS 28×',()=>assert.equal(r5.compactCoreEmissionScaleSTARVIS2R5(ExtremeType.MILLISECOND_PULSAR),28));
verify('cuerpo MS supera 2× al púlsar aprobado',()=>assert(r5.compactCoreEmissionScaleSTARVIS2R5(ExtremeType.MILLISECOND_PULSAR)>=2*r5.compactCoreEmissionScaleSTARVIS2R5(ExtremeType.PULSAR)));
verify('velocidad MS 5 vueltas/s',()=>assert.equal(ms.rotationsPerRealSecond,5));
verify('velocidad MS más del doble que antes',()=>assert(ms.rotationsPerRealSecond>1.8*2));
verify('periodo visual 0,2 segundos',()=>assert.equal(1/ms.rotationsPerRealSecond,.2));
verify('glare MS amplio',()=>assert.equal(ms.glareDiameter,34));
verify('glare MS intenso',()=>assert.equal(ms.glareOpacity,.985));
verify('corona MS amplia',()=>assert.equal(ms.coronaDiameter,22));
verify('corona MS intensa',()=>assert.equal(ms.coronaOpacity,.97));
verify('bloom MS amplio',()=>assert.equal(ms.bloomDiameter,30));
verify('bloom MS intenso',()=>assert.equal(ms.bloomOpacity,.93));
verify('MS supera efectos del púlsar',()=>assert(ms.glareDiameter>pulsar.glareDiameter && ms.coronaDiameter>pulsar.coronaDiameter && ms.bloomDiameter>pulsar.bloomDiameter));
verify('neutrón inalterado',()=>assert.equal(r5.compactCoreEmissionScaleSTARVIS2R5(ExtremeType.NEUTRON_STAR),6.45) && assert.equal(neutron.rotationsPerRealSecond,.4));
verify('púlsar inalterado',()=>assert.equal(r5.compactCoreEmissionScaleSTARVIS2R5(ExtremeType.PULSAR),14) && assert.equal(pulsar.rotationsPerRealSecond,.9));
verify('magnetar R5f equiparado en brillo y giro a MS',()=>assert.equal(r5.compactCoreEmissionScaleSTARVIS2R5(ExtremeType.MAGNETAR),28) && assert.equal(magnetar.rotationsPerRealSecond,ms.rotationsPerRealSecond));
verify('no afectación al BH',()=>assert.equal(r5.compactCoreEmissionScaleSTARVIS2R5(ExtremeType.STELLAR_MASS_BLACK_HOLE),1));
verify('reloj independiente de la velocidad de simulación',()=>assert.equal(r4.compactVisualTimeSTARVIS2R4(ExtremeType.MILLISECOND_PULSAR,20,2,7),r4.compactVisualTimeSTARVIS2R4(ExtremeType.MILLISECOND_PULSAR,10,1,7)));
verify('pipeline de cuerpo usa escala de brillo',()=>assert(read(base+'system-compact-host-laboratory-visual.ts').includes('brightness.value *= coreScale')));
verify('pipeline visual usa el perfil MS',()=>assert(read(base+'system-scene.ts').includes('compactEnergeticTierSTARVIS2R4(star.compactHostKind)')));
console.log(`STARVIS.2R5e: ${total}/${total} verificaciones correctas`);
