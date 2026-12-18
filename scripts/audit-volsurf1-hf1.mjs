import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const base='../src/app/presentation/',{surfaceGeologyProfile39,createSurfaceMineralSampler39}=require(base+'infrastructure/surface-global-geology-39.ts');
const {volsurf1Atlas,volsurf1Eligible,volsurf1Province,volsurf1TerrainProvince,volsurf1Heat,sampleVolsurf1}=require(base+'infrastructure/surface-volcanism-volsurf1.ts');
const {createEnvironmentWorld396}=require(base+'environment/environment-world-396.ts');
const {surfaceDirection39}=require(base+'surface-scene/surface-coordinates-39.ts');
const {buildSystemScenePlanetTextureV1}=require(base+'system/system-scene-planet-texture.ts');
const {buildSystemScenePlanetSurfacePresentationV1}=require(base+'system/system-scene-planet-surface-presentation.ts');
const {buildSystemScenePlanetSurfaceTextureV1}=require(base+'system/system-scene-planet-surface-texture.ts');
const {buildCoherentSolidPlanetSurfaceVISSURF5}=require(base+'system/system-scene-planet-coherent-geography-vissurf5.ts');
const {composeSolidPlanetMaterialsVISSURF5d}=require(base+'system/system-scene-planet-material-composition-vissurf5d.ts');
let checks=0;const check=(v,m)=>{assert.ok(v,m);checks++;};
const p=surfaceGeologyProfile39({identity:'volsurf-hf1',variant:122,radiusEarth:1,activity01:.9,volcanism01:.95,ice01:0,liquid01:0,temperatureK:400,pressurePa:100,style:'volcanic',moon:false});
const rocky={...p,volcanicHostVOLSURF1:undefined};
const width=17,height=8,baseMask=new Uint8Array(width*height).fill(3),mask=Uint8Array.from({length:width*height},(_,i)=>i>=width*height/2?6:3);
const source={flipY:true,userData:{genesisSolidSurfaceSourceVISSURF1:{width,height,surfaceClassMask:baseMask},genesisAqua1ClassAtlas:{width,height,mask}}};
const atlas=volsurf1Atlas(source);const south=surfaceDirection39({latitude:-45,longitude:31}),north=surfaceDirection39({latitude:45,longitude:31});
check(atlas.sample(...south).volcanic===1,'rendered southern province');check(atlas.sample(...north).volcanic===0,'no mirrored lava');
check(volsurf1Atlas({...source,flipY:false}).sample(...north).volcanic===1,'unflipped');
check(volsurf1Atlas({...source,userData:{...source.userData,genesisAqua1ClassAtlas:{width,height,mask:new Uint8Array(2)}}}).sample(...south).volcanic===0,'invalid detail falls back');
check(volsurf1Eligible(p,baseMask,false)&&!volsurf1Eligible(rocky,baseMask,false),'explicit volcanic class not RGB');
const land={ice:0,desert:0,volcanic:0,liquid:0,relief:.5};
check(volsurf1TerrainProvince(p,land)===.88,'ancient basalt');check(sampleVolsurf1(p,land,...north,.2).heat===0,'ancient never molten');check(sampleVolsurf1(rocky,land,...north,.2)===null,'unrelated red rock unchanged');
for(const patch of [{ice:1},{liquid:1},{vegetation:1}])check(volsurf1TerrainProvince(p,{...land,...patch})===0,'protected');
const facts={temperatureK:400,referenceInsolationEarth:1,tiltDegrees:0,pressurePa:100,gravity:9.8,radiusEarth:1,redistribution01:.5,eccentricity:0,spinHours:24,seasonalK:0,diurnalK:0,heatCapacity:1005,waterVapor01:0,persistentWater:false,liquidCoverage01:0,tidalHeating01:0,tides:[],rotation:'FREE',sourceCount:1,biology:null,surfaceLife:false,subsurfacePotential:null,pressureBasis:'MODELED'};
const world=createEnvironmentWorld396(facts,p,source);
check(world.sample(-45,31).lavaPotential01===volsurf1Heat(p),'map south');check(world.sample(45,31).lavaPotential01===0,'map north');check(world.sample(45,31).volcanicTerrain01===.88,'map ancient');
// Actual production atlas, not a fully-volcanic synthetic mask. Reproduce
// the fiche's native 256 atlas, refined geography and GPU row convention.
const systemIdentity='VOLSURF-HF1-audit',planetId='real-generator';
const baseTexture=buildSystemScenePlanetTextureV1({systemIdentity,planetId,surfaceStyle:'volcanic',baseColorHex:'#c76339'});
const surface=buildSystemScenePlanetSurfacePresentationV1({waterInventoryIndex01:0,surfaceLiquidWaterCoverageFraction01:0,surfaceIceCoverageFraction01:0,waterVaporFraction01:0,retainedAtmosphericWaterVaporMoleFraction01:0,meanSurfaceTemperatureKelvin:400,climateStabilityIndex01:.4,retainedSurfacePressurePascal:100,geologicalActivityIndex01:.9,volcanismIndex01:.95,surfaceWaterRegime:'NONE',volcanismRegime:'HIGH'});
const semantic=buildSystemScenePlanetSurfaceTextureV1({systemIdentity,planetId,baseTexture,surface});
const refined=composeSolidPlanetMaterialsVISSURF5d(buildCoherentSolidPlanetSurfaceVISSURF5(semantic,1024,122),122);
const actualSource={flipY:true,userData:{genesisSolidSurfaceSourceVISSURF1:semantic,genesisAqua1ClassAtlas:{width:refined.width,height:refined.height,mask:refined.classMask}}};
const actual=volsurf1Atlas(actualSource),old=createSurfaceMineralSampler39(semantic),actualWorld=createEnvironmentWorld396(facts,p,actualSource);
let volcanic=0,misses=0,ancient=0;
for(let y=1;y<refined.height-1;y+=4)for(let x=0;x<refined.width-1;x+=4){
 const c={latitude:90-180*(y+.5)/refined.height,longitude:360*x/(refined.width-1)},d=surfaceDirection39(c);
 const kind=refined.classMask[y*refined.width+x],a=actual.sample(...d),v=sampleVolsurf1(p,a,...d,.25);
 if(kind===6){volcanic++;check(a.volcanic>.999999,'sample matches shown volcanic pixel');check(v.heat>.8,'active pixel enabled');if((old(...d)?.volcanic??0)<.18)misses++;}
 if(kind===3||kind===4){ancient++;check(a.volcanic<1e-8,'not active');check(v.heat<1e-8&&v.province>.87,'ancient dry terrain');}
 if(x%32===0&&y%16===1){const g=actualWorld.sample(c.latitude,c.longitude);check(Math.abs(g.volcanicProvince01-volsurf1Province(a))<1e-9,'map and terrain province');check(Math.abs(g.lavaPotential01-(v?.heat??0)*(v?.province??0))<1e-9,'map and terrain heat');}
}
check(volcanic>100&&ancient>100&&misses>100,'real regression reproduced');
console.log(`VOLSURF.1-HF1: ${checks} comprobaciones. ${volcanic} puntos clase 6 mostrados, ${misses} no activaban volcanismo con el muestreo anterior; ${ancient} puntos de terreno antiguo sin emisión. Atlas real 1024×512; CPU, sin WebGL.`);
