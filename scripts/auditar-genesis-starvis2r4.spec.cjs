/** GENESIS STARVIS.2R4 — pure contracts + structural integration audit. */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const Module=require('node:module');
const ts=require('typescript');
const root=path.resolve(__dirname,'..');
let tests=0;
function check(title,fn){fn(); tests++; console.log(`  ✓ ${title}`);}
const read=rel=>fs.readFileSync(path.join(root,rel),'utf8');
const cache=new Map();
function loadTs(file){
 const absolute=path.resolve(root,file);
 if(cache.has(absolute))return cache.get(absolute).exports;
 const contents=fs.readFileSync(absolute,'utf8');
 const source=ts.transpileModule(contents,{fileName:absolute,
   compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const out=new Module(absolute,module); out.filename=absolute;
 out.paths=Module._nodeModulePaths(path.dirname(absolute));cache.set(absolute,out);
 const base=out.require.bind(out);
 out.require=id=>{
  if(id.startsWith('.')){const target=path.resolve(path.dirname(absolute),id+'.ts');
   if(fs.existsSync(target))return loadTs(path.relative(root,target));}
  return base(id);
 };
 out._compile(source,absolute); return out.exports;
}
const prefix='src/app/presentation/system/';
const policy=loadTs(prefix+'system-scene-starvis2r4-contract.ts');
const old=loadTs(prefix+'system-scene-starvis2r3-contract.ts');
const {ExtremeType}=loadTs('src/app/domain/galactic-object/extreme-object-type.ts');
check('gases: color del anfitrión más fuerte que en rocosos',()=>{
 assert(policy.stellarHostChromaMixSTARVIS2R4(true)>=.9);
 assert(policy.stellarHostChromaMixSTARVIS2R4(false)===.55);
});
check('gigantes RGB y AGB: halo/corona y diámetro mayores',()=>{
 const rgb=policy.stellarGlareFloorSTARVIS2R4('RGB');
 assert.deepEqual(rgb,policy.stellarGlareFloorSTARVIS2R4('AGB'));
 assert(rgb.minimumDiameterToRadius>8&&rgb.bloomOpacity>.7&&rgb.coronaOpacity>.7);
});
const kinds=[ExtremeType.NEUTRON_STAR,ExtremeType.PULSAR,
  ExtremeType.MILLISECOND_PULSAR,ExtremeType.MAGNETAR];
const tiers=kinds.map(policy.compactEnergeticTierSTARVIS2R4);
// R5f: magnetar calibrado por separado y equiparado a milisegundos.
for(let i=1;i<=2;i++){
 check(`compacto ${i}: giro visual estrictamente mayor`,()=>assert(tiers[i].rotationsPerRealSecond>tiers[i-1].rotationsPerRealSecond));
 check(`compacto ${i}: bloom claramente mayor`,()=>assert(tiers[i].bloomDiameter>tiers[i-1].bloomDiameter));
 check(`compacto ${i}: corona más opaca`,()=>assert(tiers[i].coronaOpacity>tiers[i-1].coronaOpacity));
}
check('magnetar R5f: mismo giro que milisegundos',()=>assert.equal(tiers[3].rotationsPerRealSecond,tiers[2].rotationsPerRealSecond));
check('magnetar R5f: mismo diámetro de bloom que milisegundos',()=>assert.equal(tiers[3].bloomDiameter,tiers[2].bloomDiameter));
check('magnetar R5f: efectos de corona ligeramente más intensos',()=>assert(tiers[3].coronaOpacity>tiers[2].coronaOpacity));
check('reloj compacto: independencia de velocidad de simulación',()=>{
 const a=policy.compactVisualTimeSTARVIS2R4(ExtremeType.PULSAR,60,2,7);
 const b=policy.compactVisualTimeSTARVIS2R4(ExtremeType.PULSAR,30,1,7);
 assert.equal(a,b);
 assert.equal(policy.compactVisualTimeSTARVIS2R4(ExtremeType.PULSAR,30,0,7),0);
});
check('compactos: cadencia incorpora periodo del modelo de laboratorio',()=>{
 const t=policy.compactEnergeticTierSTARVIS2R4(ExtremeType.MAGNETAR);
 assert.equal(policy.compactVisualTimeSTARVIS2R4(ExtremeType.MAGNETAR,1,1,8)/8,
   t.rotationsPerRealSecond);
});
const gas=Array.from({length:9},(_,i)=>({id:'g'+i,
 semiMajorScene:.45+i*.19,radiusScene:.15,eccentricity:.11,moonEnvelopeScene:.16}));
const r4=policy.compactBlackHoleOrbitRadiiSTARVIS2R4(gas);
const r3=old.starvisDenseOrbitSceneRadiiSTARVIS2R3(gas,.15);
check('órbitas BH: distancias ampliadas entre nueve gigantes',()=>{
 assert(r4.get('g1')-r4.get('g0')>r3.get('g1')-r3.get('g0'));
 assert(r4.get('g8')<r3.get('g8')); // reduces outer framing compression
 for(let i=1;i<gas.length;i++) assert(r4.get('g'+i)-r4.get('g'+(i-1))>=1.1-1e-9);
});
check('órbitas BH: no se modifican los objetos científicos de entrada',()=>{
 assert.equal(gas[0].semiMajorScene,.45);
 assert.equal(gas[1].semiMajorScene,.64);
});
const scene=read(prefix+'system-scene.ts');
const shader=read(prefix+'system-scene-atmosphere-material.ts');
const host=read(prefix+'system-compact-host-scene.ts');
const lab=read(prefix+'system-compact-host-laboratory-visual.ts');
check('superficie y capa de nube gaseosa comparten tinte estelar reforzado',()=>{
 const uses=scene.match(/stellarColorBlend01:\s*stellarHostChromaMixSTARVIS2R4/g)??[];
 assert.equal(uses.length,2);
});
check('shader gaseoso: el tinte tiene uniforme propia sin cambiar física',()=>{
 assert(shader.includes('uGenesisHostColorBlend'));
 assert(shader.includes('mix(vec3(1.0), genesisHostLightColor, uGenesisHostColorBlend)'));
});
check('atmósfera gaseosa: mantiene la iluminación estelar cromática',()=>{
 assert(shader.includes('uGenesisDeepEnvelopeClarity > 0.5 ? 0.74 : 0.35'));
});
check('fotosfera: borde suavizado en el color propio, sin círculo oscuro',()=>{
 assert(scene.includes('color = mix(uBaseColor * 1.04, color'));
 assert(scene.includes('depthWrite: false,'));
 assert(scene.includes('float edgeAlpha=smoothstep(0.0,0.26,mu)'));
});
check('giantes: mínimo óptico incluso con corredores orbitales próximos',()=>{
 assert(scene.includes('r4Optics.minimumDiameterToRadius'));
 assert(scene.includes('r4Optics.coronaOpacity'));
 assert(scene.includes('r4Optics.bloomOpacity'));
 assert(scene.includes('r4Optics.glareOpacity'));
});
check('compactos: laboratorio conserva el modelo de giro, solo presentación',()=>{
 assert(lab.includes('genesisLaboratoryRotationSeconds'));
 assert(scene.includes('compactVisualTimeSTARVIS2R4('));
});
check('compactos: bloom universal diferenciado, sin material por fotograma',()=>{
 assert(scene.includes('compactTier.bloomOpacity'));
 assert(scene.includes('compactTier.bloomDiameter'));
 assert(scene.includes('this.frameDisposables.push(coronaMaterial, glareMaterial, bloomMaterial)'));
});
check('BH: trayectoria y movimiento usan un mismo semieje ampliado',()=>{
 assert(host.includes('compactBlackHoleOrbitRadiiSTARVIS2R5(orbitalBodies)') ||
   host.includes('compactBlackHoleOrbitRadiiSTARVIS2R4(orbitalBodies)')); 
 assert(host.includes('const presentedSemiMajor=denseRadii.get('));
 assert(host.includes('presentationLinearScale=presentedSemiMajor/planet.semiMajorAxisAu'));
});
check('datos científicos: contrato nuevo sin persistencia',()=>{
 const policyText=read(prefix+'system-scene-starvis2r4-contract.ts');
 assert(!policyText.includes('indexedDB')&&!policyText.includes('.put('));
});
const changed=['system-scene-starvis2r4-contract.ts','system-scene-starvis2r4-contract.spec.ts',
 'system-scene-atmosphere-material.ts','system-scene-atmosphere-material.spec.ts',
 'system-scene.ts','system-compact-host-scene.ts','system-compact-host-laboratory-visual.ts'];
for(const file of changed) check(`sintaxis TypeScript: ${file}`,()=>{
 const source=read(prefix+file);
 const res=ts.transpileModule(source,{fileName:file,reportDiagnostics:true,
   compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}});
 const errors=(res.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error);
 assert.equal(errors.length,0, errors.map(e=>ts.flattenDiagnosticMessageText(e.messageText,' ')).join(';'));
});
console.log(`GENESIS STARVIS.2R4 — ${tests}/${tests} comprobaciones correctas.`);
