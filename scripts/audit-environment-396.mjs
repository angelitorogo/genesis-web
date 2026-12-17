// Standalone executable audit of the actual pure production code. Uses the
// project's existing TypeScript dependency, no browser/Angular simulation.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(mod,file)=>{const src=fs.readFileSync(file,'utf8');const r=ts.transpileModule(src,{fileName:file,reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});if(r.diagnostics?.some(d=>d.category===ts.DiagnosticCategory.Error))throw Error(file);mod._compile(r.outputText,file);};
const base='../src/app/presentation/',{annualExposure396,exposure396,lapseRate396,tide396,sampleEnvironment396}=require(base+'environment/regional-environment-396.ts'),{createEnvironmentWorld396,regionalTone396}=require(base+'environment/environment-world-396.ts'),{mapGrid396,mapPixels396}=require(base+'environment/environment-map-396.ts'),{surfaceGeologyProfile39,sampleSurfaceGeology39,createSurfaceMineralSampler39}=require(base+'infrastructure/surface-global-geology-39.ts'),{surfaceDirection39}=require(base+'surface-scene/surface-coordinates-39.ts');
let assertions=0;function check(condition,label){assert.ok(condition,label);assertions++;}
const f={temperatureK:288,referenceInsolationEarth:1,tiltDegrees:23.44,pressurePa:101325,gravity:9.80665,radiusEarth:1,redistribution01:.65,eccentricity:.0167,spinHours:24,seasonalK:10,diurnalK:8,heatCapacity:1005,waterVapor01:.025,persistentWater:true,liquidCoverage01:.7,tidalHeating01:0,tides:[],rotation:'FREE',sourceCount:1,biology:null,surfaceLife:false,subsurfacePotential:null,pressureBasis:'MODELED'};
const land={elevationMeters:1000,slope01:.1,crater01:0,volcanic01:0,liquid01:0,ice01:0,desert01:0,vegetation01:.9,coast01:.8,inlandWater01:0,river01:.5};
const c={latitude:0,longitude:0};
for(const tilt of [0,23.44,45,90,120,180]){let mean=0;for(let i=0;i<720;i++)mean+=annualExposure396(Math.asin((i+.5)/360-1)*180/Math.PI,tilt)/720;check(Math.abs(mean-1)<.005,`global exposure at ${tilt}`);}
check(annualExposure396(90,90)>annualExposure396(0,90),'extreme tilt');check(lapseRate396({...f,pressureBasis:'VACUUM',pressurePa:0})===0,'vacuum');check(lapseRate396({...f,pressureBasis:'UNKNOWN',pressurePa:null})===null,'unknown atmosphere');
check(exposure396({...f,rotation:'STAR_LOCKED',fixedStarDirection:[-1,0,0]},c)===4,'locked day');check(exposure396({...f,rotation:'STAR_LOCKED',fixedStarDirection:[-1,0,0]},{...c,longitude:180})===0,'locked night');check(exposure396({...f,rotation:'PLANET_LOCKED'},{...c,longitude:180})===exposure396(f,c),'moon lock');
const tide={id:'moon',massEarth:.0123,distanceKm:384400,fixedDirection:[-1,0,0]},t=tide396({...f,tides:[tide,tide]},c);check(t.scale>.3&&t.scale<.5,'equilibrium scale');check(t.scale===tide396({...f,tides:[tide]},c).scale,'dedup');
check(sampleEnvironment396(f,c,land,0).biome===null,'sterile');check(sampleEnvironment396({...f,pressurePa:null,waterVapor01:null},c,land,null).humidity01===null,'unknown humidity');
const living={...f,surfaceLife:true,biology:[{habitat:'SURFACE_CANOPY',group:'PLANTS_TREES',nutrition:'PHOTOSYNTHETIC'}]};check(sampleEnvironment396(living,c,land,0).biome!==null,'vegetation');check(sampleEnvironment396(living,c,{...land,liquid01:1},0).biome===null,'no land biome in ocean');
const atlas={width:9,height:5,surfaceClassMask:Uint8Array.from({length:45},(_,i)=>i%9<4||i%9===8?1:3)},profile=surfaceGeologyProfile39({identity:'fixture-39.6',variant:123,radiusEarth:1,gravityMps2:9.8,activity01:.2,volcanism01:0,ice01:0,liquid01:.5,pressurePa:101325,temperatureK:288,style:'rocky',moon:false});
const minerals=createSurfaceMineralSampler39(atlas),world=createEnvironmentWorld396(f,profile,{userData:{genesisSolidSurfaceSourceVISSURF1:atlas}});const start=performance.now(),grid=mapGrid396(world),tone=regionalTone396(world);
for(const s of grid.samples){check(!!s,'grid');const d=surfaceDirection39(s),original=sampleSurfaceGeology39(profile,...d,minerals(...d));check(s.waterKind==='OCEAN'?s.elevationMeters===0:s.elevationMeters===null||s.elevationMeters<=original.elevationMeters,'interpreted elevation bounded by raw relief');check(JSON.stringify(s)===JSON.stringify(world.sample(s.latitude,s.longitude)),'point parity');const v=tone(...d);check(v>.96&&v<1.04,'tone bound');check(s.weights.every(w=>Number.isFinite(w.weight)),'finite');}
check(mapPixels396(grid,'temperature').available,'temperature');check(!mapPixels396(grid,'tides').available,'unresolved tide');check(!mapPixels396(grid,'niches',false).available,'knowledge gate');check(Math.abs(mapPixels396(grid,'biomes').legend.reduce((a,b)=>a+b.coverage,0)-1)<1e-8,'area');
console.log(`39.6: ${assertions} assertions passed; ${grid.samples.length} map samples; ${(performance.now()-start).toFixed(0)} ms (isolated synthetic atlas, not WebGL).`);
const {buildSystemSceneMoonPresentationV1}=require(base+'system/system-scene-moon-presentation.ts'),{createLunarOrbitalSampler39}=require(base+'scientific-body-preview/surface-lunar-orbital-39.ts'),{canonicalSurfaceGeology396}=require(base+'environment/environment-world-396.ts');
const moon=buildSystemSceneMoonPresentationV1({moonIdentity:'39.6-audit-lunar-catalogue',hostPlanetType:'TERRESTRIAL',radiusEarth:.27,massEarth:.012,meanDensityGramsPerCubicCentimeter:3.2,surfaceGravityEarth:.16,atmosphereRetentionIndex01:0,atmosphereRegime:'NONE',atmosphereScenarioPressurePascal:null,atmosphereScenarioSpecies:[],waterInventoryIndex01:.03,inferredIceRichnessIndex01:.02,subsurfaceOceanPotentialIndex01:0,surfaceLiquidWaterPotentialIndex01:0,waterRegime:'NONE',estimatedSurfaceTemperatureKelvin:195,geologicalActivityIndex01:.02,tidalHeatingIndex01:0,geologyRegime:'INERT',overallHabitabilityIndex01:0,isPotentiallyHabitable:false,giantHostSpecialization:false,giantCompositionRegime:'ROCK_RICH',isLargeGiantMoon:false,isTidallyActiveGiantMoon:false,isOceanBearingGiantMoonCandidate:false});
const moonVisual={...moon,sourceMoonPresentation:moon,visualVariantUint32:moon.presentationSeedUint32,radiusEarth:moon.sourceRadiusEarth};
const newMoon=canonicalSurfaceGeology396(undefined,moonVisual,null);
const moonInput={identity:moon.sourceMoonIdentity,variant:moon.presentationSeedUint32,radiusEarth:moon.sourceRadiusEarth,gravityMps2:moon.sourceSurfaceGravityEarth*9.80665,activity01:moon.sourceGeologicalActivityIndex01,volcanism01:moon.presentationVolcanicCoverage01,ice01:moon.presentationIceCoverage01,liquid01:moon.presentationLiquidCoverage01,temperatureK:moon.sourceEstimatedSurfaceTemperatureKelvin,pressurePa:0,style:moon.surfaceStyle,moon:true};
// Optional comparison to exact baseline tree, not a second production model.
const orig=process.argv[2];const geo=orig?require(orig+'/src/app/presentation/infrastructure/surface-global-geology-39.ts'):{surfaceGeologyProfile39,sampleSurfaceGeology39};const lunar=orig?require(orig+'/src/app/presentation/scientific-body-preview/surface-lunar-orbital-39.ts'):{createLunarOrbitalSampler39};
const oldMoon=geo.surfaceGeologyProfile39({...moonInput,lunarOrbitalSampler39:lunar.createLunarOrbitalSampler39(moon,1024,512,true)});
const wmoon=createEnvironmentWorld396({...f,rotation:'PLANET_LOCKED',pressureBasis:'VACUUM',pressurePa:0,tiltDegrees:null,persistentWater:null,waterVapor01:null,temperatureK:195},newMoon,null);
check(regionalTone396(wmoon)===null,'no colour change to lunar craters');
for(let i=0;i<256;i++){const c={latitude:Math.asin((i+.5)/128-1)*180/Math.PI,longitude:i*137.507764%360-180},s=wmoon.sample(c.latitude,c.longitude),d=surfaceDirection39(s);check(JSON.stringify(sampleSurfaceGeology39(newMoon,...d))===JSON.stringify(geo.sampleSurfaceGeology39(oldMoon,...d)),'exact lunar profile');check(s.humidity01===null&&s.biome===null,'sterile lunar vacuum');}
const {moonEnvironmentFacts396}=require(base+'environment/environment-facts-396.ts');
const lunarTarget={detail:{general:{radiusEarth:.27,surfaceGravityEarth:.16},orbit:{semiMajorAxisKilometers:100000,eccentricity:.01},tides:{isTidallyLocked:true,rotationPeriodHours:100,tidalHeatingIndex01:.1},environment:{estimatedSurfaceTemperatureKelvin:250,referenceMeanInsolationEarth:.8,hasAtmosphere:true,atmosphereRegime:'THIN',hasSubsurfaceOcean:false,subsurfaceOceanPotentialIndex01:0,atmosphereAssessment:{physicalBalance32F1:{sourceKind:'CONDITIONAL_FORMATION_ENDMEMBER',surfacePressurePascal:50000,gasResults:[]}},atmosphereBalancePRE3306:{physicalSurfacePressurePascal:null,physicalPartialPressuresPascal:[]}}}};
const lf=moonEnvironmentFacts396(lunarTarget,null,{spin:{axialTiltDegrees:null},stellarLightSources:[],presentationLiquidCoverage01:0},null);
check(lf.pressurePa===null&&lf.rotation==='PLANET_LOCKED'&&lf.biology===null,'physical vs conditional and knowledge gate');
console.log(`39.6 total: ${assertions} assertions; 256 lunar points ${orig?'against the original base':'against unchanged canonical constructor'}.`);
// HF1: presentation conversion only, real 256×128 sampling, and cancellation.
const {temperatureLabel396,indexLabel396,environmentRows396,mapGridAsync396,ENVIRONMENT_MAP_WIDTH_396,ENVIRONMENT_MAP_HEIGHT_396}=require(base+'environment/environment-map-396.ts');
check(ENVIRONMENT_MAP_WIDTH_396===256&&ENVIRONMENT_MAP_HEIGHT_396===128&&grid.samples.length===32768,'HF1 real resolution');
const sample={...world.sample(0,0),temperatureK:253.15,minimumK:243.15,maximumK:273.15,localTemperatureResolved:true,humidity01:.675,aridity01:.325,continentality01:.25,coast01:.5,river01:.1,waterInfluence01:.8,geothermal01:0};
const one={width:1,height:1,samples:[sample]},rows=environmentRows396(sample),row=label=>rows.find(r=>r.label===label)?.value;
check(temperatureLabel396(273.15)==='0 °C'&&temperatureLabel396(253.15)==='-20 °C'&&temperatureLabel396(300)==='26,9 °C','absolute Celsius');
check(row('Temperatura media regional estimada')==='-20 °C'&&row('Rango térmico aproximado')==='-30 °C — 0 °C','local Celsius and range');
check(mapPixels396(one,'temperature').minLabel==='-20 °C'&&mapPixels396(one,'variability').maxLabel==='30 °C','absolute vs amplitude');
for(const [label,expected] of [['Humedad potencial (no relativa)','67,5 %'],['Aridez','32,5 %'],['Continentalidad (índice)','25 %'],['Influencia costera (índice)','50 %'],['Influencia hídrica','80 %'],['Influencia fluvial','10 %'],['Influencia geotérmica potencial','0 %']])check(row(label)===expected,label);
for(const key of ['humidity','aridity']){const pixels=mapPixels396(one,key);check(pixels.minLabel==='0 %'&&pixels.maxLabel==='100 %','percent scale');}
check(temperatureLabel396(null)==='No resuelto'&&indexLabel396(null)==='No resuelto'&&indexLabel396(NaN)==='No resuelto','unknown');
const missing={...one,samples:[{...sample,localTemperatureResolved:false,humidity01:null}]};
check(!mapPixels396(missing,'temperature').available&&!mapPixels396(missing,'humidity').available,'unresolved map');
check(sample.temperatureK===253.15&&sample.humidity01===.675,'model values unchanged');
const asynchronous=await mapGridAsync396(world,()=>false,12,6);check(JSON.stringify(asynchronous)===JSON.stringify(mapGrid396(world,12,6)),'async geographic parity');
let calls=0;const interrupted=await mapGridAsync396({sample:(lat,lon)=>{calls++;return world.sample(lat,lon);}},()=>calls>=9,12,6);check(interrupted===null&&calls===9,'cancelled grid discarded');
// All currently available layers must render at the higher native resolution, including unavailable data.
for(const layer of require(base+'environment/environment-map-396.ts').ENVIRONMENT_MAPS_396){const pixels=mapPixels396(grid,layer.id,false);check(pixels.rgba.length===32768*4&&pixels.width===256&&pixels.height===128,'HF1 pixels '+layer.id);}
console.log(`39.6-HF1: ${assertions} total assertions; presentation units, all map layers and async cancellation passed.`);
// HF2: Spanish display vocabulary, with explicit fallback instead of raw enum codes.
const {etiquetaVidaEs,etiquetaNichoVidaEs}=require(base+'scientific/vida9-etiquetas-es.ts');
const habitatLabels={AQUIFER:'Acuífero',SUBSURFACE_CAVERN:'Caverna subterránea',PROTECTED_SEEP:'Filtración protegida',SURFACE_ROCK_SHELTER:'Refugio rocoso',SURFACE_SOIL:'Suelo superficial',SURFACE_CANOPY:'Dosel vegetal',SURFACE_WET_MARGIN:'Margen húmedo',SURFACE_OPEN_TERRAIN:'Terreno abierto',SURFACE_AIR:'Medio aéreo'};
for(const [id,label] of Object.entries(habitatLabels))check(etiquetaVidaEs(id)===label,'Spanish habitat '+id);
const spanishSample={...sample,niches:Object.keys(habitatLabels)},snapshot=JSON.stringify(spanishSample);
const nicheRow=s=>environmentRows396(s).find(r=>r.label==='Nichos superficiales VIDA compatibles')?.value;
check(nicheRow(spanishSample)===Object.values(habitatLabels).join(' · '),'shared map and surface labels');
check(JSON.stringify(spanishSample)===snapshot,'unchanged sample and enum codes');
check(nicheRow({...spanishSample,niches:[]})==='Ninguno acreditado / no resuelto','empty niches');
for(const code of ['FUTURE_HABITAT','constructor','__proto__','toString',''])check(etiquetaVidaEs(code)==='Sin denominación disponible','unknown code hidden');
check(etiquetaNichoVidaEs('SURFACE_SOIL/PHOTOSYNTHETIC')==='Suelo superficial / Fotosintético','compound niche');
check(etiquetaNichoVidaEs('SURFACE_SOIL/FUTURE_NUTRITION')==='Suelo superficial / Sin denominación disponible','unknown compound niche');
console.log(`39.6-HF2: ${assertions} total assertions; Spanish labels and unchanged domain values passed.`);
// HF3: the raw geological field is unchanged; interpretation and climate use
// the existing signed AQUA coast. Local contact takes precedence over atlas LOD.
const {geographicElevationHF3,elevationAtlasHF3}=require(base+'environment/environment-elevation-hf3-396.ts');
const seaHF3={kind:'COAST',waterAreaFraction01:.3},lakeHF3={kind:'COAST',waterAreaFraction01:.001};
const elevHF3=(shore)=>geographicElevationHF3(1781,shore,seaHF3,true,false,false);
check(elevHF3(0).elevationMeters===0&&elevHF3(.01).elevationMeters===0,'sea and shore datum');
check(Math.abs(elevHF3(-.001).elevationMeters-1.6029)<1e-8,'coastal taper');
check(elevHF3(-2).elevationMeters===1781,'interior relief unchanged');
for(let i=0;i<1000;i++){const a=elevHF3(-i/500),b=elevHF3(-(i+1)/500);check(a.elevationMeters>=0&&b.elevationMeters>=a.elevationMeters&&b.elevationMeters<=1781,'continuous landward transition');}
check(geographicElevationHF3(1781,.5,lakeHF3,true,false,false).elevationMeters===null,'lake height unknown');
check(geographicElevationHF3(1781,-.01,lakeHF3,true,false,false).elevationMeters===null,'lake shore height unknown');
check(geographicElevationHF3(1781,-2,null,true,false,true).waterKind==='RIVER'&&geographicElevationHF3(1781,-2,null,true,false,true).elevationMeters===null,'river channel height unknown');
check(geographicElevationHF3(1781,null,null,null,true,false).elevationReference==='BODY','dry datum');
check(geographicElevationHF3(1781,null,null,null,false,false).elevationMeters===null,'missing datum');
const contactHF3=(kind,shore)=>({kind,shore,hydrology:seaHF3,referenceY:123});
check(geographicElevationHF3(1781,-2,seaHF3,true,false,false,contactHF3('BASIN',.1)).elevationMeters===0,'actual basin contact');
check(geographicElevationHF3(1781,-2,seaHF3,true,false,false,contactHF3('RIVER',-.1)).waterKind==='RIVER','actual river contact');
check(geographicElevationHF3(1781,.1,seaHF3,true,false,false,contactHF3('DRY',.1)).elevationMeters===null,'dry mismatch not sea zero');
const asymHF3={width:9,height:6,mask:Uint8Array.from({length:54},(_,i)=>i<18?1:3)};
const northHF3=elevationAtlasHF3(asymHF3,null,true),southHF3=elevationAtlasHF3(asymHF3,null,false);
check(northHF3.query(.25,.9).shore===southHF3.query(.25,.1).shore&&northHF3.query(.25,.9).shore>0&&northHF3.query(.25,.1).shore<0,'AQUA flip convention');
const detailedHF3={width:atlas.width,height:atlas.height,mask:atlas.surfaceClassMask};
const wHF3=createEnvironmentWorld396(f,profile,{userData:{genesisSolidSurfaceSourceVISSURF1:atlas,genesisAqua1ClassAtlas:detailedHF3},flipY:false});
const coastHF3=wHF3.sample(0,157.5),raisedHF3=wHF3.sample(0,157.5,contactHF3('DRY',-.2));
check(coastHF3.elevationMeters===0&&raisedHF3.elevationMeters>0&&raisedHF3.temperatureK<coastHF3.temperatureK,'climate uses corrected altitude');
check(wHF3.sample(0,157.5,contactHF3('RIVER',-.2)).region==='Río','local channel classification');
const oceanHF3=wHF3.sample(0,45);check(oceanHF3.waterKind==='OCEAN'&&oceanHF3.elevationMeters===0,'ocean surface zero');
check(environmentRows396(oceanHF3).find(r=>r.label==='Profundidad del agua').value.includes('No resuelta'),'no invented depth');
check(mapPixels396(mapGrid396(wHF3,32,16),'elevation').min===0,'map shares sea datum');
// Compare the actual canonical field before/after, independently of the
// interpreted value. No change to dry lunar relief, planet terrain or atlas.
for(let i=0;i<512;i++){
 const lat=Math.asin((i+.5)/256-1)*180/Math.PI,lon=i*137.507764%360-180;
 const d=surfaceDirection39({latitude:lat,longitude:lon}),m=minerals(...d);
 const a=sampleSurfaceGeology39(profile,...d,m);
 wHF3.sample(lat,lon);
 const b=geo.sampleSurfaceGeology39(profile,...d,m);
 check(JSON.stringify(a)===JSON.stringify(b),'canonical planetary geology unchanged');
}
console.log(`39.6-HF3: ${assertions} total assertions; ocean/shore datum, unknown inland levels, real contact interpretation, map and climate parity passed.`);
const lakeMaskHF3=new Uint8Array(33*32).fill(3);lakeMaskHF3[16*33+8]=1;
const lakeAtlasHF3=elevationAtlasHF3({width:33,height:32,mask:lakeMaskHF3},null,false),lakeQueryHF3=lakeAtlasHF3.query(8/32,16.5/32);
check(!lakeAtlasHF3.hasOcean&&lakeAtlasHF3.hasWater&&lakeQueryHF3.hydrology.kind==='INLAND_WATER','isolated real atlas lake');
check(geographicElevationHF3(1781,lakeQueryHF3.shore,lakeQueryHF3.hydrology,false,false,false).elevationMeters===null,'no sea datum for isolated lake');
const dryAtlasHF3=elevationAtlasHF3({width:33,height:32,mask:new Uint8Array(33*32).fill(3)},null,false);
check(!dryAtlasHF3.hasWater&&!dryAtlasHF3.hasOcean,'dry atlas');
console.log(`39.6-HF3 final: ${assertions} assertions.`);
// HF4: actual production snow model, regional map and material-mask sampling.
const {snowCoverHF4,snowAtmosphereEligibleHF4,visibleSnowHF4}=require(base+'environment/environment-snow-hf4-396.ts');
const {buildSnowFieldHF4,snowAtUVHF4,snowRasterHF4}=require(base+'environment/environment-snow-raster-hf4-396.ts');
const snowLandHF4={...land,waterKind:'LAND',slope01:.1,ice01:0,liquid01:0,desert01:0,volcanic01:0};
const snowModelHF4=(facts=f,g=snowLandHF4,t=250,humidity=.65,irr=.6,heat=0)=>snowCoverHF4(facts,g,t,t+5,humidity,irr,heat,true);
const coldHF4=snowModelHF4();check(coldHF4.snow01>.5,'cold moist stable snow');
check(snowModelHF4(f,snowLandHF4,285).snow01===0,'warm lowland');
check(snowModelHF4(f,{...snowLandHF4,desert01:1}).snow01<coldHF4.snow01*.2,'arid mountain');
check(snowModelHF4(f,{...snowLandHF4,slope01:.95}).snow01<coldHF4.snow01*.2,'steep rock remains exposed');
check(snowModelHF4(f,snowLandHF4,250,.65,2).snow01<coldHF4.snow01,'irradiance');
check(snowModelHF4(f,snowLandHF4,250,.65,.6,.8).snow01===0,'geothermal');
for(const waterKind of ['OCEAN','LAKE','RIVER','UNRESOLVED'])check(visibleSnowHF4(snowModelHF4(f,{...snowLandHF4,waterKind}))===0,'water exclusion '+waterKind);
check(snowModelHF4(f,{...snowLandHF4,ice01:1}).existingIce01===1&&visibleSnowHF4(snowModelHF4(f,{...snowLandHF4,ice01:1}))===0,'existing ice preserved');
const vacuumHF4={...f,pressureBasis:'VACUUM',pressurePa:0};check(!snowAtmosphereEligibleHF4(vacuumHF4)&&snowModelHF4(vacuumHF4).snow01===0&&snowModelHF4(vacuumHF4).frost01===null,'vacuum no inferred snowfall or frost');
check(snowModelHF4({...f,waterVapor01:0}).snow01===0,'no vapor');
check(snowModelHF4({...f,pressureBasis:'UNKNOWN',pressurePa:null}).snow01===null,'unknown pressure');
const frostHF4=snowModelHF4({...f,pressurePa:50,waterVapor01:.5},snowLandHF4,190);check(frostHF4.snow01===0&&frostHF4.frost01>0,'thin atmosphere frost separate');
const warmValleyHF4=sampleEnvironment396({...f,temperatureK:280},c,{...snowLandHF4,elevationMeters:0},0),coldPeakHF4=sampleEnvironment396({...f,temperatureK:280},c,{...snowLandHF4,elevationMeters:6500},0);
check(coldPeakHF4.temperatureK<warmValleyHF4.temperatureK&&coldPeakHF4.snow01>warmValleyHF4.snow01,'regional adaptive elevation');
check(coldPeakHF4.weights.every(w=>Number.isFinite(w.weight)),'finite region weights');
check(mapPixels396({width:1,height:1,samples:[coldPeakHF4]},'snow').maxLabel==='100 %','snow map percentage');
check(environmentRows396(coldPeakHF4).find(r=>r.label==='Cobertura nival potencial').value===indexLabel396(coldPeakHF4.snow01),'map panel common value');
const snowyWorldHF4=createEnvironmentWorld396({...f,temperatureK:250},profile,{userData:{genesisSolidSurfaceSourceVISSURF1:atlas,genesisAqua1ClassAtlas:detailedHF3},flipY:false});
const fieldHF4=await buildSnowFieldHF4(snowyWorldHF4,()=>false,()=>Promise.resolve(),32,16);check(fieldHF4!==null&&fieldHF4.values.length===512,'field real sampling');
for(let y=0;y<16;y++)for(let x=0;x<32;x++){const s=snowyWorldHF4.sample(-90+(y+.5)*180/16,(x+.5)*360/32);const n=visibleSnowHF4(s);check(Math.abs(fieldHF4.values[y*32+x]-n)<1e-6,'visual and regional common sample');check(Math.abs(snowAtUVHF4(fieldHF4,(x+.5)/32,(y+.5)/16)-n)<1e-6,'UV sample centres');}
for(let i=0;i<=100;i++){const v=i/100;check(Math.abs(snowAtUVHF4(fieldHF4,0,v)-snowAtUVHF4(fieldHF4,1,v))<1e-10,'seam');}
check(snowAtUVHF4(fieldHF4,0,1)===snowAtUVHF4(fieldHF4,.4,1),'pole');
const uniformHF4={width:4,height:2,values:new Float32Array(8).fill(1)};
const sourceHF4={userData:{genesisAqua1ClassAtlas:{width:5,height:2,mask:Uint8Array.from([1,2,6,3,1,3,3,3,3,3])},genesisRiverGroundRestore395:Uint32Array.from([8,0])},image:{width:5,height:2},flipY:false};
const rasterHF4=snowRasterHF4(uniformHF4,sourceHF4,4,2);check(rasterHF4[0]===0&&rasterHF4[1]===0&&rasterHF4[2]===0&&rasterHF4[3]===255&&rasterHF4[7]===0,'mask water ice lava and painted river');
check(snowRasterHF4(uniformHF4,{...sourceHF4,flipY:true},4,2)[4]===0,'source vertical orientation');
let callsHF4=0;check(await buildSnowFieldHF4({sample:(lat,lon)=>{callsHF4++;return snowyWorldHF4.sample(lat,lon);}},()=>callsHF4>=5,()=>Promise.resolve(),8,4)===null&&callsHF4===5,'cancel unfinished visual raster');
console.log(`39.6-HF4 final: ${assertions} assertions; snow, frost, altitude, mask exclusions, regional/UV parity and cancellation.`);
const fullFieldHF4=await buildSnowFieldHF4(snowyWorldHF4,()=>false,()=>Promise.resolve());
check(fullFieldHF4!==null&&fullFieldHF4.width===256&&fullFieldHF4.height===128,'native snow field resolution');
const fullRasterHF4=snowRasterHF4(fullFieldHF4,{userData:{genesisAqua1ClassAtlas:detailedHF3},flipY:false});
check(fullRasterHF4.length===512*256&&fullRasterHF4.some(v=>v>0)&&fullRasterHF4.some(v=>v===0),'full texture not blank, water preserved');
console.log(`39.6-HF4 complete: ${assertions} assertions; native snow field and visual mask verified.`);
// HF5: local coverage is independent of the pending orbital texture. Verify
// the real regional sampler on a body-fixed patch, including its centre.
const {localSnowFieldHF5}=require(base+'environment/environment-snow-local-hf5-396.ts');
const {surfaceCoordinateFromDirection39}=require(base+'surface-scene/surface-coordinates-39.ts');
const directionHF5=(x,z)=>[x,-.15+z,-1];
let callsLocalHF5=0;
const localHF5=localSnowFieldHF5({sample:(lat,lon)=>{callsLocalHF5++;return snowyWorldHF4.sample(lat,lon);}},.12,directionHF5,32);
check(callsLocalHF5===1089,'bounded local climate samples');
for(let y=0;y<=32;y++)for(let x=0;x<=32;x++){
 const a=(2*x/32-1)*.12,b=(2*y/32-1)*.12,c=surfaceCoordinateFromDirection39(...directionHF5(a,b));
 const value=visibleSnowHF4(snowyWorldHF4.sample(c.latitude,c.longitude));
 check(Math.abs(localHF5(a,b)-value)<1e-6,'local node matches exact regional snow');
}
check(callsLocalHF5===1089,'no repeated climate calculation per vertex');
let maxLocalHF5=0;for(let i=0;i<=200;i++)for(let j=0;j<=200;j++){
 const v=localHF5((i/100-1)*.12,(j/100-1)*.12);maxLocalHF5=Math.max(maxLocalHF5,v);check(Number.isFinite(v)&&v>=0&&v<=1,'bounded local interpolation');
}
check(maxLocalHF5>0,'nonempty local coverage independent of the raster');
const noSnowHF5=localSnowFieldHF5({sample:()=>null},1,(x,z)=>[x,1,z],4);
check(noSnowHF5(0,0)===0&&noSnowHF5(NaN,0)===0,'unknown remains neutral');
console.log(`39.6-HF5: ${assertions} assertions; ${callsLocalHF5} local samples, centre and node parity, bounded interpolation, no dependency on orbital raster.`);
// HF6: continuous visual snow, exact local relief (no additional geometry).
const {snowSurfaceOpacityHF6,snowReliefOpacityHF6}=require(base+'environment/environment-snow-morphology-hf6-396.ts');
const {snowMorphologyAtUVHF6}=require(base+'environment/environment-snow-local-hf5-396.ts');
const opticalHF6=(snow01,frost01=0)=>snowSurfaceOpacityHF6({snow01,frost01});
check(opticalHF6(0)===0&&opticalHF6(.05)===0&&opticalHF6(.46)>.8&&opticalHF6(.7)===1,'continuous coherent optical snow');
check(opticalHF6(0,.3)===.144,'subtle frost not blanket snowfall');
for(let i=1;i<=10000;i++){const a=opticalHF6(i/10000),b=opticalHF6((i-1)/10000);check(a>=b&&a-b<.0003,'monotone continuous transfer');}
const climateHF6={elevationMeters:1000,reference:'SEA',temperatureK:277,maximumK:284,humidity01:.65,irradiationEarth:.6};
const reliefHF6={rawElevationMeters:4000,shore:-2,slope01:.1,ice01:0,desert01:0,volcanic01:0};
const slopeHF6=lapseRate396(f),peakHF6=snowReliefOpacityHF6(f,climateHF6,reliefHF6,slopeHF6);
check(peakHF6>.6&&snowReliefOpacityHF6(f,climateHF6,{...reliefHF6,rawElevationMeters:0},slopeHF6)===0,'mountain over warm valley');
for(const change of [{slope01:.95},{desert01:1}])check(snowReliefOpacityHF6(f,climateHF6,{...reliefHF6,...change},slopeHF6)<peakHF6*.2,'exposed rock');
for(const change of [{shore:0},{shore:1},{ice01:1},{volcanic01:1}])check(snowReliefOpacityHF6(f,climateHF6,{...reliefHF6,...change},slopeHF6)===0,'wet ice and volcanic exclusions');
check(snowReliefOpacityHF6(vacuumHF4,climateHF6,reliefHF6,0)===0,'vacuum');
check(snowReliefOpacityHF6(f,climateHF6,{...reliefHF6,shore:null},slopeHF6)===null,'unresolved datum');
const projectedHF6=await buildSnowFieldHF4(snowyWorldHF4,()=>false,()=>Promise.resolve(),32,16,snowSurfaceOpacityHF6);
for(let y=0;y<16;y++)for(let x=0;x<32;x++){const s=snowyWorldHF4.sample(-90+(y+.5)*180/16,(x+.5)*360/32);check(Math.abs(projectedHF6.values[y*32+x]-snowSurfaceOpacityHF6(s))<1e-6,'shared orbital transfer');}
const localMorphHF6=snowMorphologyAtUVHF6(snowyWorldHF4);
for(let y=0;y<128;y+=4)for(let x=0;x<256;x+=4){
 const u=(x+.5)/256,v=(y+.5)/128,s=snowyWorldHF4.sample(-90+v*180,u*360);
 check(Math.abs(localMorphHF6(u,v)-snowSurfaceOpacityHF6(s))<1e-6,'shared local transfer at geographic nodes');
}
const flatWorldHF6={sample:()=>({...coldPeakHF4,snow01:.46,frost01:0})},flatHF6=snowMorphologyAtUVHF6(flatWorldHF6);
for(let j=0;j<=100;j++)for(let i=0;i<=100;i++)check(Math.abs(flatHF6(i/100,j/100)-opticalHF6(.46))<1e-6,'uniform region without procedural spots');
const reopenedHF6=snowMorphologyAtUVHF6(snowyWorldHF4);
for(let j=0;j<=40;j++){
 const v=j/40;check(localMorphHF6(0,v)===localMorphHF6(1,v),'longitude seam');
 check(localMorphHF6(.372,v)===reopenedHF6(.372,v),'same geography after reopening');
}
check(localMorphHF6(0,1)===localMorphHF6(.4,1),'polar continuity');
console.log(`39.6-HF6: ${assertions} assertions; shared continuous optical cover, mountain relief and uniform surface verified (not WebGL).`);
// Real-size orbital field versus independently queried local lattice, and
// connected summit profile (no UV pattern or camera-dependent threshold).
const fullMorphHF6=await buildSnowFieldHF4(snowyWorldHF4,()=>false,()=>Promise.resolve(),256,128,snowSurfaceOpacityHF6);
for(let i=0;i<512;i++){
 const u=(i*.618033988749895)%1,v=(i+.5)/512;
 check(Math.abs(localMorphHF6(u,v)-snowAtUVHF4(fullMorphHF6,u,v))<1e-6,'full lattice orbit/local parity');
}
let seenHF6=false,finishedHF6=false;for(let i=0;i<=200;i++){
 const x=(i-100)/100,elevation=800+5200*Math.exp(-x*x*7);
 const cover=snowReliefOpacityHF6(f,climateHF6,{...reliefHF6,rawElevationMeters:elevation},slopeHF6);
 if(cover>.5){check(!finishedHF6,'summit is a connected snow cover');seenHF6=true;}
 else if(seenHF6)finishedHF6=true;
}
check(seenHF6&&finishedHF6,'mountain profile has warm flanks and a connected snowy summit');
let callsCacheHF6=0;const cacheWorldHF6={sample:(lat,lon)=>{callsCacheHF6++;return snowyWorldHF4.sample(lat,lon);}};
const cacheFieldHF6=snowMorphologyAtUVHF6(cacheWorldHF6);
for(let i=0;i<1000;i++)cacheFieldHF6(.2+i*.00001,.6);
const beforeCacheHF6=callsCacheHF6;const cacheReopenHF6=snowMorphologyAtUVHF6(cacheWorldHF6);
for(let i=0;i<1000;i++)cacheReopenHF6(.2+i*.00001,.6);
check(beforeCacheHF6<=12&&callsCacheHF6===beforeCacheHF6,'bounded lazy cache, reused across openings');
console.log(`39.6-HF6 final: ${assertions} assertions; real-size UV parity, contiguous summit and lazy geographic cache.`);
