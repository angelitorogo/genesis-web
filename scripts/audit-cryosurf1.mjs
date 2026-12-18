import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const base='../src/app/presentation/';
const {buildCryosurfMask1}=require(base+'infrastructure/surface-cryosurf1.ts');
const {patchCryosurf1Fragment,bindCryosurf1}=require(base+'infrastructure/surface-cryosurf1-material.ts');
const {buildSystemScenePlanetTextureV1}=require(base+'system/system-scene-planet-texture.ts');
const {buildSystemScenePlanetSurfacePresentationV1}=require(base+'system/system-scene-planet-surface-presentation.ts');
const {buildSystemScenePlanetSurfaceTextureV1}=require(base+'system/system-scene-planet-surface-texture.ts');
const {buildCoherentSolidPlanetSurfaceVISSURF5}=require(base+'system/system-scene-planet-coherent-geography-vissurf5.ts');
const {composeSolidPlanetMaterialsVISSURF5d}=require(base+'system/system-scene-planet-material-composition-vissurf5d.ts');
let checks=0;const check=(value,message)=>{assert.ok(value,message);checks++;};
const environment={moon:false,surfaceStyle:'icy',iceCoverage01:.9,temperatureKelvin:11.11};
const source={flipY:true,userData:{genesisSolidSurfaceSourceVISSURF1:{width:7,height:2,surfaceClassMask:Uint8Array.of(3,3,3,3,3,3,3,3,3,3,3,3,3,3)},genesisAqua1ClassAtlas:{width:7,height:2,mask:Uint8Array.of(1,2,3,4,5,6,6,6,5,4,3,2,1,1)}}};
const before=source.userData.genesisAqua1ClassAtlas.mask.slice();
const result=buildCryosurfMask1(environment,source);
assert.deepEqual([...result.data],[0,255,166,166,0,0,0,0,0,166,166,255,0,0]);checks++;
assert.deepEqual(source.userData.genesisAqua1ClassAtlas.mask,before);checks++;
check(result.flipY&&result.icePixels===2&&result.coldMineralPixels===4,'HD and orientation');
check(buildCryosurfMask1({...environment,moon:true},source)===null,'moons unchanged');
check(buildCryosurfMask1({...environment,surfaceStyle:'volcanic'},source)===null,'volcanic worlds unchanged');
check(buildCryosurfMask1({...environment,surfaceStyle:'gaseous'},source)===null,'giants unchanged');
check(buildCryosurfMask1({...environment,surfaceStyle:'rocky',iceCoverage01:0},source)===null,'ordinary rocky worlds unchanged');
check(buildCryosurfMask1(environment,null)===null,'no atlas, no invented ice');
const warm=buildCryosurfMask1({...environment,temperatureKelvin:290},source);
check(warm.coldMineralPixels===0&&warm.icePixels===2,'cold mineral only on cold explicit type');
const mixed=buildCryosurfMask1({...environment,surfaceStyle:'rocky'},source);
check(mixed.coldMineralPixels===0&&mixed.icePixels===2,'high-ice rocky world still respects local mask');
const compact={flipY:false,userData:{genesisSolidSurfaceSourceVISSURF1:{width:4,height:2,surfaceClassMask:Uint8Array.of(2,1,6,3,4,5)},genesisAqua1ClassAtlas:{width:5,height:4,mask:Uint8Array.of(2)}}};
const c=buildCryosurfMask1(environment,compact);assert.deepEqual([...c.data],[255,0,0,255,166,166,0,166]);checks++;
check(!c.flipY,'compact fallback and row order');
// Actual canonical planet atlas and refined class mask, not a fully white texture.
const systemIdentity='CRYOSURF-audit',planetId='cold-solid';
const baseTexture=buildSystemScenePlanetTextureV1({systemIdentity,planetId,surfaceStyle:'icy',baseColorHex:'#dce6ee'});
const surface=buildSystemScenePlanetSurfacePresentationV1({waterInventoryIndex01:.8,surfaceLiquidWaterCoverageFraction01:0,surfaceIceCoverageFraction01:.86,waterVaporFraction01:0,retainedAtmosphericWaterVaporMoleFraction01:0,meanSurfaceTemperatureKelvin:11.11,climateStabilityIndex01:.7,retainedSurfacePressurePascal:null,geologicalActivityIndex01:.2,volcanismIndex01:0,surfaceWaterRegime:'FROZEN',volcanismRegime:'NONE'});
const semantic=buildSystemScenePlanetSurfaceTextureV1({systemIdentity,planetId,baseTexture,surface});
const refined=composeSolidPlanetMaterialsVISSURF5d(buildCoherentSolidPlanetSurfaceVISSURF5(semantic,1024,122),122);
const realSource={flipY:true,userData:{genesisSolidSurfaceSourceVISSURF1:semantic,genesisAqua1ClassAtlas:{width:refined.width,height:refined.height,mask:refined.classMask}}};
const t0=performance.now(),real=buildCryosurfMask1(environment,realSource),elapsed=performance.now()-t0;
check(real.width===1024&&real.height===512,'full displayed mask');
for(let y=0;y<real.height;y++){
 for(let x=0;x<real.width-1;x++){
  const i=y*real.width+x,k=refined.classMask[i];
  check(real.data[i]===(k===2?255:k===3||k===4?166:0),'class-preserving local optical mask');
 }
 check(real.data[y*real.width]===real.data[(y+1)*real.width-1],'seam');
}
assert.deepEqual(buildCryosurfMask1(environment,realSource).data,real.data);checks++;
// Exercise actual patch and binder over standard chunk contract. E2E additionally
// exercises the installed ShaderLib and GPU compiler, not this reduced fixture.
const raw=`#include <common>\nvoid main(){\n#include <color_fragment>\n#include <metalnessmap_fragment>\nvec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;\noutgoingLight *= genesisNightVisibility * genesisNightTint * genesisStellarTint;\n#include <opaque_fragment>\n}`;
const patched=patchCryosurf1Fragment(raw);check(patched!==raw,'production patch active');
check(patchCryosurf1Fragment(patched)===patched,'idempotent');
check(patched.includes('outgoingLight *= genesisNightVisibility * genesisNightTint * genesisStellarTint;'),'preserve night gate');
check(patched.includes('totalDiffuse + totalSpecular + totalEmissiveRadiance'),'preserve emission');
check(patchCryosurf1Fragment('void main(){}')==='void main(){}','unrelated shader unchanged');
const guarded=patchCryosurf1Fragment('varying vec4 vVolsurfContext;\nvarying float vAquaBedDepth;\n'+raw);
check(guarded.includes('vVolsurfContext.x')&&guarded.includes('if(vAquaBedDepth>0.0)'),'existing lava and wet bed excluded');
let previousCalls=0;const mat={onBeforeCompile(){previousCalls++},customProgramCacheKey:()=> 'original'};
const mask={};bindCryosurf1(mat,mask);bindCryosurf1(mat,mask);
const shader={fragmentShader:raw,uniforms:{}};mat.onBeforeCompile(shader,null);
check(previousCalls===1&&shader.uniforms.uCryosurfMask1.value===mask&&shader.fragmentShader===patched,'real binder');
check(mat.customProgramCacheKey()==='original|GENESIS.CRYOSURF.1','shader cache separation');
console.log(`CRYOSURF.1: ${checks} comprobaciones. Atlas real ${real.width}×${real.height}: ${real.icePixels} píxeles de hielo, ${real.coldMineralPixels} de mineral frío. Máscara ${real.data.byteLength} bytes; generación ${elapsed.toFixed(2)} ms (CPU, sin render).`);
