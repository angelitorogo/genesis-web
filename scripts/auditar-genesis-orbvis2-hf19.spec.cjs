'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const dir = path.resolve(__dirname, '../src/app/presentation/system');
const previous = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}}).outputText, filename);
let checks=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
const ok=(a)=>{assert.ok(a);checks++};
try {
 const source=fs.readFileSync(path.join(dir,'system.ts'),'utf8');
 const ast=ts.createSourceFile('system.ts',source,ts.ScriptTarget.Latest,true);
 const clazz=ast.statements.find(n=>ts.isClassDeclaration(n)&&n.name?.text==='SystemPage');
 const property=clazz.members.find(n=>ts.isPropertyDeclaration(n)&&n.name.getText(ast)==='sceneSnapshot');
 const fn=property.initializer.arguments[0];
 const js=ts.transpileModule('const callback='+fn.getText(ast),{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
 const F=Object.freeze;
 const raw=F({id:'raw'}), disclosed=F({id:'disclosed'}), expanded=F({id:'expanded',orbitalLayoutORBVIS1:F({overviewRadiusScene:1,navigationRadiusScene:2})}), slowed=F({...expanded,rate:.5});
 const calls=[];
 const compile=new Function('ArchiveDiscoveryLocatorKind','ArchiveStellarSystemKnowledgeLevel','SystemSceneSnapshotBuilder','systemSceneBiologyIdentity387','decorateSystemSceneSnapshotWithCivilizationTiers','stripSystemSceneBiologyVisuals387','expandSystemSceneOrbitalSpacingORBVIS1','slowScientificStellarCadenceORBVIS1R5',js+';return callback;');
 const model=F({locatorKind:'SYSTEM',stellarSystemCard:F({knowledgeLevel:'CONFIRMED'}),discoveryState:F({code:5})});
 const ctx={facade:{model:()=>model},compactSession:()=>null,multihostSession:()=>null,v2SingleSession:()=>null,sceneCivilizationIdentity:()=> 'identity',sceneCivilizationTiers:()=>new Map()};
 // The closure has lexical this: compile the arrow within a function called with the component double.
 const callback=compile.call(ctx,{SYSTEM:'SYSTEM'},{CONFIRMED:'CONFIRMED'},{build:m=>{eq(m,model);calls.push('build');return raw}},()=> 'identity',s=>{eq(s,raw);calls.push('decorate');return disclosed},s=>{eq(s,raw);calls.push('strip');return disclosed},s=>{eq(s,disclosed);calls.push('expand');return expanded},s=>{eq(s,expanded);calls.push('slow');return slowed});
 eq(callback(),slowed);eq(calls,['build','decorate','expand','slow']);
 calls.length=0;ctx.sceneCivilizationIdentity=()=>null;eq(callback(),slowed);eq(calls,['build','strip','expand','slow']);
 ctx.facade.model=()=>null;eq(callback(),null);
 const {orbvis2MoonScale,orbvis2ScaleSceneMoons}=require(path.join(dir,'system-scene-moon-scale-orbvis2.ts'));
 for(const [regime,factor] of [['GAS_GIANT',.125],['ICE_GIANT',.125],['MINI_NEPTUNE',.5],['ROCKY',1],[undefined,1]]){
  eq(orbvis2MoonScale(regime),factor);
  const moon=F({id:'m',hostPlanetId:'p',radiusScene:8,visualPresentation:F({presentationRadiusScene:8})});
  const s=F({...expanded,planets:F([F({id:'p',giantAtmosphere:regime===undefined?null:F({regime})})]),moons:F([moon])});
  const scaled=orbvis2ScaleSceneMoons(s);eq(scaled.moons[0].radiusScene,8*factor);eq(scaled.moons[0].visualPresentation.presentationRadiusScene,8*factor);eq(scaled.orbitalLayoutORBVIS1,s.orbitalLayoutORBVIS1);eq(orbvis2ScaleSceneMoons(scaled),scaled);eq(moon.radiusScene,8);
 }
 const renderer=fs.readFileSync(path.join(dir,'system-scene.ts'),'utf8');
 ok(renderer.includes('if(this.orbvis2Context)snapshot=orbvis2ScaleSceneMoons(snapshot)'));
 ok(renderer.includes('snapshot.orbitalLayoutORBVIS1!==undefined'));
 ok(renderer.includes('this.updateEclipsesORBVIS1R8()'));
 ok(renderer.includes('planetOpticalLayerHF2: true'));
 const html=fs.readFileSync(path.join(dir,'system.html'),'utf8');
 ok(html.includes('system-page-header-summary'));ok(html.includes('system-page-header-facts'));ok(!html.includes('class="system-page__hero"'));ok(html.includes('data-testid="system-page-system-title"'));ok(html.includes('snapshot.orbitalLayoutORBVIS1'));
 const css=fs.readFileSync(path.join(dir,'system.scss'),'utf8');ok(css.includes('--genesis-system-scene-viewport-height: 100dvh'));
 console.log(`ORBVIS.2-HF19: ${checks} comprobaciones superadas (cierre real de SystemPage con dobles, escala lunar CPU y contratos de integración).`);
} finally {if(previous)require.extensions['.ts']=previous;else delete require.extensions['.ts'];}
