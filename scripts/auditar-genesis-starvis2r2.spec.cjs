/* GENESIS STARVIS.2R2 — auditor ejecutable de contratos sin Angular/WebGL.
 * El contrato de escena usa las pruebas Vitest del ZIP. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const Module=require('node:module');
const ts=require('typescript');
const root=path.resolve(__dirname,'..');
const scene=path.join(root,'src/app/presentation/system');
const loaded=new Map();
function read(name){return fs.readFileSync(path.join(scene,name),'utf8');}
function loadTs(file){
  const resolved=path.resolve(file);
  if(loaded.has(resolved))return loaded.get(resolved).exports;
  const source=fs.readFileSync(resolved,'utf8');
  const output=ts.transpileModule(source,{fileName:resolved,compilerOptions:{target:ts.ScriptTarget.ES2022,
    module:ts.ModuleKind.CommonJS}}).outputText;
  const m=new Module(resolved,module);
  loaded.set(resolved,m);
  m.filename=resolved;
  m.paths=Module._nodeModulePaths(path.dirname(resolved));
  const original=m.require.bind(m);
  m.require=(id)=>{
    if(id.startsWith('.')){
      const target=path.resolve(path.dirname(resolved),id+'.ts');
      if(fs.existsSync(target))return loadTs(target);
    }
    return original(id);
  };
  m._compile(output,resolved);
  return m.exports;
}
let checks=0;
function check(condition,message){assert.ok(condition,message);checks++;}
const comet=loadTs(path.join(scene,'system-scene-v2-comet-orbit-presentation.ts'));
const r2=loadTs(path.join(scene,'system-scene-stellar-calibration-starvis2r2.ts'));
const extreme=loadTs(path.join(root,'src/app/domain/galactic-object/extreme-object-type.ts')).ExtremeType;
for(const [label,solid,optical] of [
  ['SECUENCIA',0.35,0.57],['GIGANTE_RGB',1.45,3.0],
  ['GIGANTE_AGB',3.6,8.0],['LIMITE',7.5,15.0],
]){
  const result=comet.buildV2CometVisualOrbit({physicalSemiMajorScene:1.5,
    physicalEccentricity:0.97,starOpticalRadiusScene:optical,
    starPhotosphereRadiusScene:solid,cometRadiusScene:0.03,maximumApoapsisScene:2.38});
  check(Number.isFinite(result.periapsisScene),`${label}: periapsis finito`);
  check(result.periapsisScene>=solid+0.03+comet.V2_COMET_STELLAR_CLEARANCE_SCENE-1e-8,
    `${label}: fotosfera despejada`);
  check(result.apoapsisScene>result.periapsisScene,`${label}: órbita no degenerada`);
  check(result.eccentricity>=0&&result.eccentricity<1,`${label}: elipse válida`);
  check(Math.abs(result.semiMajorScene-result.focusOffsetScene-result.periapsisScene)<1e-9,
    `${label}: foco consistente`);
}
const white=r2.stellarGlowSTARVIS2R2('WHITE_DWARF');
const brown=r2.stellarGlowSTARVIS2R2('BROWN_DWARF');
const giant=r2.stellarGlowSTARVIS2R2('RGB');
check(white.minimumGlareOpacity>brown.minimumGlareOpacity,'enana blanca brillante');
check(white.minimumBloomOpacity>brown.minimumBloomOpacity,'bloom compacto');
check(brown.minimumBloomOpacity>0.3,'enana marrón visible');
check(giant.minimumCoronaOpacity>0.3,'halo gigante');
for(const item of [white,brown,giant]){
  check(item.diameterMultiplier>=1,'diámetro óptico no decreciente');
}
const ns=r2.compactTierSTARVIS2R2(extreme.NEUTRON_STAR);
const ps=r2.compactTierSTARVIS2R2(extreme.PULSAR);
const ms=r2.compactTierSTARVIS2R2(extreme.MILLISECOND_PULSAR);
const mg=r2.compactTierSTARVIS2R2(extreme.MAGNETAR);
check(ns.animationSpeed<ps.animationSpeed,'giro púlsar mayor que neutrón');
check(ps.animationSpeed<ms.animationSpeed,'milisegundos acelerados');
check(ms.animationSpeed===mg.animationSpeed,'magnetares igual giro que MSP');
check(ms.glareOpacity<mg.glareOpacity,'magnetar más brillante');
check(r2.compactSceneTimeSTARVIS2R2(extreme.PULSAR,100,20)===
  r2.compactSceneTimeSTARVIS2R2(extreme.PULSAR,5,1), 'reloj desacoplado de simulación');
const isolated=r2.compactBlackHoleContextSTARVIS2R2(0);
const withPlanets=r2.compactBlackHoleContextSTARVIS2R2(2);
check(!isolated.showAccretionDisk&&isolated.radiusMultiplier<1,'agujero negro aislado');
check(withPlanets.showAccretionDisk&&withPlanets.radiusMultiplier===1,'agujero negro con planetas');
const active=r2.compactAccretionLightSTARVIS2R2(extreme.STELLAR_MASS_BLACK_HOLE,0.2,true);
check(active.inspectionFlux>0&&active.planetFill01>0.6,'acreción ilumina planetas');
check(r2.compactAccretionLightSTARVIS2R2(extreme.STELLAR_MASS_BLACK_HOLE,null,true)
  .inspectionFlux===0,'no se inventa acreción');
check(r2.compactAccretionLightSTARVIS2R2(extreme.STELLAR_MASS_BLACK_HOLE,0.2,false)
  .inspectionFlux===0,'sin planetas no se necesita refuerzo de acreción');
const integrations=[
  ['system-scene-snapshot.ts','starPhotosphereRadiusScene: maximumVisibleStarRadiusScene'],
  ['system-scene-multihost-composition.ts','starPhotosphereRadiusScene: localStarRadius'],
  ['system-scene-stellar-visual-surf2.ts','stellarGlowSTARVIS2R2'],
  ['system-scene.ts','compactVisualTimeSTARVIS2R4'],
  ['system-scene.ts','star.compactHostHasOrbitingPlanets !== false'],
  ['system-compact-host-scene.ts','compactAccretionLightSTARVIS2R2'],
  ['system-compact-host-laboratory-visual.ts','isolatedBlackHoleLensSTARVIS2R3'],
  ['system-scene-snapshot.ts','compactHostHasOrbitingPlanets: world.planets.length > 0'],
];
for(const [file,term] of integrations){check(read(file).includes(term),`${file}: falta ${term}`);}
for(const file of [...new Set([...integrations.map(x=>x[0]),
  'system-scene-v2-comet-orbit-presentation.ts',
  'system-scene-stellar-calibration-starvis2r2.ts',
  'system-scene-starvis2r2-contract.spec.ts',
  'system-scene-v2-comet-orbit-presentation.spec.ts',
  'system-compact-host-laboratory-visual.spec.ts',
  'system-compact-host-scientific-session.spec.ts'])]){
  const input=read(file);
  const parsed=ts.createSourceFile(file,input,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS);
  check(parsed.parseDiagnostics.length===0,`${file}: error sintáctico`);
}
console.log(`GENESIS STARVIS.2R2 — ${checks}/${checks} verificaciones ejecutables superadas.`);
console.log('La batería Angular, TypeScript integrado y la validación visual deben ejecutarse en el repositorio completo.');
