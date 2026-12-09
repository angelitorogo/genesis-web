/** GENESIS 39.3-HF2: run the real D.3 catalogue and real HF2 reconstruction.
 * CPU-only; no Angular/Three.js/GLSL execution in this portable audit. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root='src/app/presentation/',cache=new Map();let count=0;
const ok=(b,msg)=>{assert.ok(b,msg);count++;},eq=(a,b)=>{assert.deepEqual(a,b);count++;},near=(a,b,t=1e-8)=>ok(Math.abs(a-b)<=t,`${a} != ${b}`);
const transpile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true},reportDiagnostics:true});
function load(file){file=path.resolve(file);if(cache.has(file))return cache.get(file).exports;const r=transpile(fs.readFileSync(file,'utf8'));eq(r.diagnostics.length,0);const m={exports:{}};cache.set(file,m);new Function('require','exports','module',r.outputText)(p=>p.startsWith('.')?load(path.resolve(path.dirname(file),p+'.ts')):require(p),m.exports,m);return m.exports;}
const g=load(root+'infrastructure/surface-global-geology-39.ts');
const {createLunarOrbitalSampler39}=load(root+'scientific-body-preview/surface-lunar-orbital-39.ts');
const {buildMoonSurfaceMorphologyD,moonTextureDirectionD,sampleMoonTerrainD}=load(root+'system/system-scene-moon-geomorphology.ts');
const {buildSystemSceneMoonPresentationV1}=load(root+'system/system-scene-moon-presentation.ts');
const planetInput={identity:'planet-regression',variant:145632,radiusEarth:1,gravityMps2:9.80665,activity01:.6,volcanism01:.3,ice01:.1,liquid01:.35,temperatureK:290,pressurePa:101325,style:'ROCKY',moon:false};
const planet=g.surfaceGeologyProfile39(planetInput);eq(planet.lunar39,undefined);eq(g.surfaceGeologyVisualGain39(planet),3.5);
const coord=(lat,lon)=>[-Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon)];
const direction=i=>{const y=1-2*(i+.5)/5000,a=i*2.399963229728653,r=Math.sqrt(1-y*y);return [r*Math.cos(a),y,r*Math.sin(a)];};
const fixture=(id,radius,activity,ice,tides,volcanic=false)=>buildSystemSceneMoonPresentationV1({moonIdentity:id,hostPlanetType:'TERRESTRIAL',radiusEarth:radius,massEarth:Math.max(.0000001,radius**3*.6),meanDensityGramsPerCubicCentimeter:ice>.6?1.6:3.2,surfaceGravityEarth:Math.max(.001,radius*.65),atmosphereRetentionIndex01:0,atmosphereRegime:'NONE',atmosphereScenarioPressurePascal:null,atmosphereScenarioSpecies:[],waterInventoryIndex01:ice,inferredIceRichnessIndex01:ice,subsurfaceOceanPotentialIndex01:ice>.6?.7:0,surfaceLiquidWaterPotentialIndex01:0,waterRegime:ice>.6?'ICE_AND_SUBSURFACE_OCEAN':'NONE',estimatedSurfaceTemperatureKelvin:ice>.6?120:volcanic?340:195,geologicalActivityIndex01:activity,tidalHeatingIndex01:tides,geologyRegime:volcanic?'EXTREME':activity>.3?'ACTIVE':'INERT',overallHabitabilityIndex01:0,isPotentiallyHabitable:false,giantHostSpecialization:false,giantCompositionRegime:ice>.6?'ICE_RICH':'ROCK_RICH',isLargeGiantMoon:false,isTidallyActiveGiantMoon:tides>.6,isOceanBearingGiantMoonCandidate:ice>.6});
let craterCentres=0,isolated=0;
for(const [id,radius,activity,ice,tides,volc] of [['old-rock',.27,.02,.03,0,false],['active-rock',.4,.65,.1,.3,false],['ice-ocean',.18,.25,.91,.6,false],['volcanic',.28,.97,.01,.95,true],['small-regular',.04,.02,.05,0,false],['tiny',.001,.01,.05,0,false]]){
 const moon=fixture(id,radius,activity,ice,tides,volc),original=JSON.stringify(moon),model=buildMoonSurfaceMorphologyD(moon),snapshot=JSON.stringify(model);
 const sampler=createLunarOrbitalSampler39(moon,1024,512,true),small=createLunarOrbitalSampler39(moon,192,96,true),unflipped=createLunarOrbitalSampler39(moon,1024,512,false);
 const p=g.surfaceGeologyProfile39({identity:id,variant:moon.presentationSeedUint32,radiusEarth:radius,gravityMps2:moon.sourceSurfaceGravityEarth*9.80665,activity01:activity,volcanism01:moon.presentationVolcanicCoverage01,ice01:moon.presentationIceCoverage01,liquid01:moon.presentationLiquidCoverage01,temperatureK:moon.sourceEstimatedSurfaceTemperatureKelvin,pressurePa:0,style:moon.surfaceStyle,moon:true,lunarOrbitalSampler39:sampler});
 const gain=g.surfaceGeologyVisualGain39(p);ok(gain<=1.75,'lunar optical gain (HF2R1)');ok(g.geologyHeightScene39(p.reliefMeters*1.65,p,1)*gain<=.0175+1e-10,'lunar cap (HF2R1)');
 let lo=Infinity,hi=-Infinity;const slopes=[];
 for(let i=0;i<5000;i++){
  const d=direction(i),s=sampler(...d),q=small(...d),same=sampleMoonTerrainD({x:-d[0],y:d[1],z:d[2]},moon,model),other=sampleMoonTerrainD({x:-d[0],y:-d[1],z:d[2]},moon,model);
  for(const key of ['crater01','relief01','terrain01','province01','renewed01','fracture01','scarp01','ejecta01','iceMask01']){near(s[key],same[key]);near(s[key],q[key]);near(unflipped(...d)[key],other[key]);}
  near(s.impactRelief01,q.impactRelief01);ok(s.impactRelief01>=-.63&&s.impactRelief01<=.25,'bounded impact shape');
  const h=g.sampleSurfaceGeology39(p,...d),again=g.sampleSurfaceGeology39(p,...d.map(v=>v*3));ok(Object.values(h).every(Number.isFinite),'finite fields');near(h.elevationMeters,again.elevationMeters,1e-6);ok(h.elevationMeters>=0&&h.elevationMeters<=p.reliefMeters*1.25+1e-9,'bounded height');ok([h.rock,h.sediment,h.ridge,h.slope].every(v=>v>=0&&v<=1),'bounded minerals');
  lo=Math.min(lo,h.elevationMeters);hi=Math.max(hi,h.elevationMeters);
  const km=Math.min(5,p.radiusKm*.01),ang=km/p.radiusKm,c=Math.cos(ang),sin=Math.sin(ang),r=Math.hypot(d[0],d[2]),east=[-d[2]/r,0,d[0]/r],n=d.map((v,j)=>v*c+east[j]*sin);
  slopes.push(Math.abs(g.sampleSurfaceGeology39(p,...n).elevationMeters-h.elevationMeters)*gain/(km*1000));
 }
 for(const c of model.impactCenters){const d=[-c.center.x,c.center.y,c.center.z],s=sampler(...d),expected=sampleMoonTerrainD(c.center,moon,model);near(s.crater01,expected.crater01);near(s.relief01,expected.relief01);ok(s.impactRelief01<0,'same impact centre is depressed');craterCentres++;
  const isolatedImpact=model.impactCenters.every(o=>o===c||Math.acos(Math.max(-1,Math.min(1,c.center.x*o.center.x+c.center.y*o.center.y+c.center.z*o.center.z)))>(c.angularRadius+o.angularRadius)*1.24);
  if(isolatedImpact){const a=Math.atan2(c.center.z,c.center.x),east=[-Math.sin(a),0,Math.cos(a)],t=c.angularRadius*1.02,edge=[c.center.x*Math.cos(t)+east[0]*Math.sin(t),c.center.y*Math.cos(t),c.center.z*Math.cos(t)+east[2]*Math.sin(t)],rim=sampler(-edge[0],edge[1],edge[2]);ok(rim.impactRelief01>0,'same angular radius reconstructs rim');ok(rim.crater01<0,'same original orbital rim');isolated++;}
 }
 for(let i=0;i<100;i++){const lat=-Math.PI/2+Math.PI*i/99;near(sampler(...coord(lat,0)).impactRelief01,sampler(...coord(lat,2*Math.PI)).impactRelief01);near(g.sampleSurfaceGeology39(p,...coord(lat,0)).elevationMeters,g.sampleSurfaceGeology39(p,...coord(lat,2*Math.PI)).elevationMeters,1e-6);}
 slopes.sort((a,b)=>a-b);ok(slopes[4750]<.35,'bounded 95th-percentile lunar slope');eq(JSON.stringify(moon),original);eq(JSON.stringify(model),snapshot);
 console.log(`${id}: ${model.impactCenters.length} canonical impacts; relief ${lo.toFixed(1)}–${hi.toFixed(1)} m; gain ${gain.toFixed(2)}; median slope ${(slopes[2500]*100).toFixed(2)}%, P95 ${(slopes[4750]*100).toFixed(2)}%`);
}
ok(craterCentres>100,'catalogue coverage');ok(isolated>10,'independent crater rims');
for(const radius of [.018,.04,.12,.27])for(const depth of [.48,.75,1]){
 const fresh=g.lunarPrimaryImpactProfile39(1.02,radius,depth,0),old=g.lunarPrimaryImpactProfile39(1.02,radius,depth,1);ok(fresh.rim>old.rim,'old rim lower');ok(g.lunarPrimaryImpactProfile39(0,radius,depth,0).bowl>g.lunarPrimaryImpactProfile39(0,radius,depth,1).bowl,'old bowl shallower');eq(g.lunarPrimaryImpactProfile39(1.24,radius,depth,0),{bowl:0,rim:0,peak:0});for(let i=0;i<1240;i++){const a=g.lunarPrimaryImpactProfile39(i/1000,radius,depth,.2),b=g.lunarPrimaryImpactProfile39((i+1)/1000,radius,depth,.2);ok(Math.max(...Object.keys(a).map(k=>Math.abs(a[k]-b[k])))<.006,'continuous rounded profile');}}
for(let i=-100;i<100;i++){near(g.lunarSecondaryImpact39(i+.5-1e-8,.13,.21,123,.8,.2),g.lunarSecondaryImpact39(i+.5+1e-8,.13,.21,123,.8,.2),1e-6);}
const matrix=[1,0,0,0,0,1,0,0,0,0,1,0,0,1,0,1];for(let i=0;i<1000;i++){const x=.6*Math.sin(i),z=.6*Math.cos(i);near(g.lunarSphereTop39(matrix,1,x,z),Math.sqrt(1-x*x-z*z)-1);near(g.lunarUnwrapLongitude39(.999,.002),-.001);near(g.lunarUnwrapLongitude39(.001,.998),1.001);}eq(g.lunarSphereTop39(matrix,1,2,0),null);
// Compile the actual changed integration files; imports aren't resolved by transpileModule.
for(const file of ['infrastructure/colsurf6-native-patch.ts','infrastructure/colvis3-native-terrain-t7i.ts','scientific-body-preview/scientific-body-preview.ts','scientific-body-preview/surface-lunar-orbital-39.spec.ts'])eq(transpile(fs.readFileSync(root+file,'utf8')).diagnostics.length,0);
const patch=fs.readFileSync(root+'infrastructure/colsurf6-native-patch.ts','utf8'),terrain=fs.readFileSync(root+'infrastructure/colvis3-native-terrain-t7i.ts','utf8'),preview=fs.readFileSync(root+'scientific-body-preview/scientific-body-preview.ts','utf8');
for(const s of ['lunarSphereTop39(siteToSurface.elements','max-min<=max*1e-6','surfaceGeologySettlementBlend39(','sampleSurfaceGeology39(worldGeology','aqua1BedHeight(aqua.level','surfaceTerrainIndices39(layout39)','geometry.computeVertexNormals()','sampleSurfaceAt(x*footprint,z*footprint)'])ok(patch.includes(s),s);
for(const s of ['lunarNaturalHF2','alignedMaterial.bumpMap=null','alignedMaterial.normalScale.multiplyScalar(.22)','aerialEnvelopeFromMeshes39','surfaceNativeCutRadius39','surfaceVisibleNativeEdges39'])ok(terrain.includes(s),s);
for(const s of ['moonPresentation(m)','createLunarOrbitalSampler39(lunarPresentation39','moonPresentation(moon)','this.surfaceTerrainInputsHF3(entry,colony,colony)','surfaceHydrologySummary39.set','aerialPoseCacheHF1'])ok(preview.includes(s),s);
console.log(`GENESIS 39.3-HF2: ${count} checks passed; ${craterCentres} actual D.3 impact centres, ${isolated} isolated rim checks. WebGL and Angular pending.`);
