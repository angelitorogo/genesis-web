/** 39.2 — Real production sampler, physical profile, atlas and continuity.
 * These tests do not certify rendered parcel seams, Three.js or GLSL. */
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const base='src/app/presentation/infrastructure/';
const load=file=>{const out=ts.transpileModule(fs.readFileSync(base+file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(out.diagnostics.length,0);const ex={};new Function('exports',out.outputText)(ex);return ex;};
const g=load('surface-global-geology-39.ts');
const make=g.surfaceGeologyProfile39,sample=g.sampleSurfaceGeology39;
let checks=0;
const ok=(b,msg)=>{assert.ok(b,msg);checks++;};const eq=(a,b)=>{assert.deepEqual(a,b);checks++;};
const close=(a,b,tol,msg)=>ok(Math.abs(a-b)<=tol,msg||`${a} != ${b}`);
const baseInput={identity:'G/S/P',variant:145632,radiusEarth:1,gravityMps2:9.80665,activity01:.6,volcanism01:.3,ice01:.1,liquid01:.35,temperatureK:290,pressurePa:101325,style:'ROCKY',moon:false};
const configs=[['rock',{}],['volcanic',{activity01:.9,volcanism01:1}],['airless moon',{moon:true,radiusEarth:.27,gravityMps2:1.6,pressurePa:0,liquid01:0,ice01:0,activity01:.05,volcanism01:0}],['ice',{ice01:1,liquid01:0,temperatureK:130,pressurePa:0,volcanism01:0}],['tiny moon',{moon:true,radiusEarth:.001,gravityMps2:.003,liquid01:0,pressurePa:0,volcanism01:0}],['high gravity',{radiusEarth:1.8,gravityMps2:28}],['unknown optional',{gravityMps2:null,activity01:null,volcanism01:null,pressurePa:null,temperatureK:null,ice01:null,liquid01:null}]];
const direction=(lat,lon)=>{const a=lat*Math.PI/180,b=lon*Math.PI/180;return [-Math.cos(a)*Math.cos(b),Math.sin(a),Math.cos(a)*Math.sin(b)];};
const p=make(baseInput);eq(p,make({...baseInput}));ok(p.seed!==make({...baseInput,identity:'other'}).seed,'world identity');ok(p.seed!==make({...baseInput,variant:1}).seed,'variant identity');eq(make({...baseInput,radiusEarth:0}),null);eq(make({...baseInput,radiusEarth:Infinity}),null);eq(sample(p,0,0,0),null);eq(sample(p,NaN,0,1),null);
ok(make({...baseInput,gravityMps2:2}).reliefMeters>make({...baseInput,gravityMps2:24}).reliefMeters,'gravity');ok(make({...baseInput,moon:true,pressurePa:0,liquid01:0}).craterChance01>p.craterChance01,'crater retention');
for(const [name,input] of configs){const profile=make({...baseInput,...input});ok(profile!==null,name);let low=Infinity,high=0,craters=0,rims=0,cones=0;
 for(let i=0;i<12000;i++){const y=1-2*(i+.5)/12000,a=i*2.399963229728653,r=Math.sqrt(1-y*y),d=[r*Math.cos(a),y,r*Math.sin(a)];const s=sample(profile,...d);ok(s!==null,name);ok(Object.values(s).every(Number.isFinite),name+' finite');ok(s.elevationMeters>=0&&s.elevationMeters<=profile.reliefMeters*1.65+1e-8,name+' elevation bounds');ok([s.rock,s.sediment,s.ridge,s.slope].every(v=>v>=0&&v<=1),name+' mineral bounds');eq(sample(profile,...d),s);close(sample(profile,...d.map(v=>v*3)).elevationMeters,s.elevationMeters,1e-6,'scale-independent direction');if(input.volcanism01===0)eq(s.volcanic,0);if(s.crater<0)craters++;if(s.crater>0)rims++;if(s.volcanic>0)cones++;low=Math.min(low,s.elevationMeters);high=Math.max(high,s.elevationMeters);}
 ok(high>low,name+' non-flat');ok(craters>0&&rims>0,name+' crater bowls and rims');if(input.volcanism01===1)ok(cones>0,'active cones');
 for(let lat=-90;lat<=90;lat+=5){const a=sample(profile,...direction(lat,-180)),b=sample(profile,...direction(lat,180));close(a.elevationMeters,b.elevationMeters,1e-6,'antimeridian');}
 for(const lat of [-90,90])for(let lon=-180;lon<=180;lon+=5)close(sample(profile,...direction(lat,lon)).elevationMeters,sample(profile,...direction(lat,0)).elevationMeters,1e-6,'poles');
 console.log(`${name}: ${low.toFixed(1)}–${high.toFixed(1)} m; ${craters} bowl / ${rims} rim / ${cones} cone samples`);
}
const width=5,height=3,compact=new Uint8Array([3,3,3,3,2,4,6,1,3,3,3,3]),full=new Uint8Array([3,3,3,3,3,2,4,6,1,2,3,3,3,3,3]);
eq(g.surfaceAtlasStride39(width,height,compact.length),4);eq(g.surfaceAtlasStride39(width,height,full.length),5);eq(g.surfaceAtlasStride39(width,height,14),null);
const a=g.createSurfaceMineralSampler39({width,height,surfaceClassMask:compact}),b=g.createSurfaceMineralSampler39({width,height,surfaceClassMask:full});
close(b(...direction(0,0)).ice,1,1e-12);close(b(...direction(0,90)).desert,1,1e-12);close(b(...direction(0,180)).volcanic,1,1e-12);close(b(...direction(0,-90)).liquid,1,1e-12);
for(let lat=-90;lat<=90;lat+=2)for(let lon=-180;lon<=180;lon+=3){const d=direction(lat,lon);eq(a(...d),b(...d));const s=b(...d);ok(Object.values(s).every(v=>v>=0&&v<=1),'bounded atlas');}
for(let lat=-89;lat<=89;lat+=2){const left=b(...direction(lat,-180)),right=b(...direction(lat,180));for(const key of Object.keys(left))close(left[key],right[key],1e-12,'atlas seam');}
const sites=[{x:0,y:1,z:0,footprintAngle:.00015},{x:0,y:0,z:1,footprintAngle:.00012}];eq(g.surfaceGeologySettlementBlend39(0,1,0,sites),0);eq(g.surfaceGeologySettlementBlend39(0,0,1,sites),0);eq(g.surfaceGeologySettlementBlend39(1,0,0,sites),1);ok(g.surfaceGeologySettlementBlend39(.006,1,0,sites)>0&&g.surfaceGeologySettlementBlend39(.006,1,0,sites)<1,'smooth settlement edge');eq(g.surfaceGeologySettlementBlend39(.006,1,0,sites),g.surfaceGeologySettlementBlend39(.006,1,0,[...sites].reverse()));close(g.geologyHeightScene39(1000,p,2),2/6371,1e-14,'meters to scene');
// HF1: sample neighbour differences at real distances, not only the global
// min/max of points spread across an entire world. These checks cover the
// regression in apparent local relief while retaining geographic variation.
const localProfile=make({...baseInput,identity:'sample'}),gain=g.surfaceGeologyVisualGain39(localProfile);
eq(localProfile.version,'39.2/v2');eq(gain,3.5);
for(const km of [1,5,10,20,50]){
 const samples=[],t=km/localProfile.radiusKm,c=Math.cos(t),s=Math.sin(t);
 for(let i=0;i<2000;i++){
  const y=1-2*(i+.5)/2000,a=i*2.399963229728653,r=Math.sqrt(1-y*y),x=r*Math.cos(a),z=r*Math.sin(a);
  const h=sample(localProfile,x,y,z),k=sample(localProfile,x*c-Math.sin(a)*s,y*c,z*c+Math.cos(a)*s);
  const delta=Math.abs(h.elevationMeters-k.elevationMeters)*gain;ok(Number.isFinite(delta),'local contrast finite');samples.push(delta);
 }
 samples.sort((a,b)=>a-b);const median=samples[1000],p90=samples[1800];
 if(km===5){ok(median>300,'local relief not flattened');ok(samples[200]<200,'quiet regions preserved');ok(p90>1000,'ridge and hill contrast');ok(samples[1980]<5000,'local contrasts bounded');}
 console.log(`HF1: ${km} km separation: median ${median.toFixed(1)} m, p90 ${p90.toFixed(1)} m (visual equivalent)`);
}
for(const radiusEarth of [.00001,.001,.02,.27,1,3]){
 const small=make({...baseInput,radiusEarth,gravityMps2:.01}),scale=g.surfaceGeologyVisualGain39(small);
 ok(scale>0&&scale<=3.5,'uniform body-fixed gain');ok(g.geologyHeightScene39(small.reliefMeters*1.65,small,1)*scale<=.025+1e-12,'radial displacement cap');
}
// Source linkage guards, not claimed as runtime graphics tests.
const patch=fs.readFileSync(base+'colsurf6-native-patch.ts','utf8'),native=fs.readFileSync(base+'colvis3-native-terrain-t7i.ts','utf8'),preview=fs.readFileSync('src/app/presentation/scientific-body-preview/scientific-body-preview.ts','utf8');
for(const key of ['sampleSurfaceGeology39(worldGeology,geologyDirection.x','geologyHeightScene39(global.elevationMeters','*visualReliefGain39/(footprint*radialCos)','surfaceGeologyVisualGain39(worldGeology)','surfaceGeologySettlementBlend39(','createSurfaceMineralSampler39(','surfaceTerrainLayout39(','aqua1Water(geometry','supportOnly39?NEAR_RINGS:FULL_RINGS'])ok(patch.includes(key),key);
for(const key of ['globalGeology39?.seed??seed','geologyTri39(','viewToBody39.copy(surface.matrixWorld).invert().multiply(camera.matrixWorld)','GLOBAL-GEOLOGY-39.2','attachColsurf6LocalClouds(colonySite,seed,footprintScene,geology)'])ok(native.includes(key),key);
for(const key of ['identity:p.planetId,variant:p.surfaceVisualVariantUint32','identity:mp.sourceMoonIdentity,variant:m.visualVariantUint32','globalGeologySettlements39.push','this.surfaceTerrainInputsHF3(entry,colony,colony)','ps.geologicalActivityIndex01','p.opticalSurfaceGravityMetersPerSecondSquared'])ok(preview.includes(key),key);
console.log(`GENESIS 39.2: ${checks} checks passed (real field, atlas, profiles, settlements, static integration).`);
console.log('Pending Angular/Vitest/Three.js/GLSL; exact rendered seams, rock scatter and hydrology are not certified by this audit.');
