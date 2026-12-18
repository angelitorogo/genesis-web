import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const infra='../src/app/presentation/infrastructure/';
const {surfaceClassAtlases399,surfaceMineralSamplerFromSource399,createSurfaceMineralSampler39,surfaceGeologyProfile39,sampleSurfaceGeology39,lunarUnwrapLongitude39}=require(infra+'surface-global-geology-39.ts');
const {spatialRocks399}=require(infra+'surface-spatial-rocks-399.ts');
const {surfaceTerrainLayout39,surfaceTerrainIndices39}=require(infra+'surface-terrain-detail-39.ts');
const {surfaceLunarNormals39}=require(infra+'surface-lunar-normal-39.ts');
const {terrainPlan398,useCoarse398}=require(infra+'surface-chunks-398.ts');
const {SurfaceResourceCache398}=require(infra+'surface-resource-cache-398.ts');
const {volsurf1Atlas}=require(infra+'surface-volcanism-volsurf1.ts');
const {buildCryosurfMask1}=require(infra+'surface-cryosurf1.ts');
const {canonicalSurfaceGeology396,createEnvironmentWorld396}=require('../src/app/presentation/environment/environment-world-396.ts');
const {environmentInput398,restoreEnvironment398}=require('../src/app/presentation/environment/environment-parallel-398-core.ts');
const {environmentKey398}=require('../src/app/presentation/environment/environment-cache-398.ts');
let checks=0;const check=(x,msg)=>{assert.ok(x,msg);checks++;};const eq=(a,b,msg)=>{assert.deepEqual(a,b,msg);checks++;};
// Actual production class samplers, with deliberately asymmetric HD and base data.
const w=65,h=32,baseMask=new Uint8Array(17*8).fill(3),hd=Uint8Array.from({length:w*h},(_,i)=>[2,5,6,4][Math.min(3,Math.floor(i/w/8))]);
const relief=new Uint8Array(17*8*4);for(let i=0;i<relief.length;i++)relief[i]=i%255;
const raw={width:17,height:8,surfaceClassMask:baseMask,reliefRgba:relief};
const source={flipY:true,userData:{genesisSolidSurfaceSourceVISSURF1:raw,genesisAqua1ClassAtlas:{width:w,height:h,mask:hd}}};
const original=hd.slice(),sample=surfaceMineralSamplerFromSource399(source,true),base= createSurfaceMineralSampler39(raw,false,true),vol=volsurf1Atlas(source);
check(surfaceClassAtlases399(source).displayed.surfaceClassMask===hd,'HD authority');
for(let i=0;i<2048;i++){
 const lat=Math.asin(2*(i+.5)/2048-1),lon=i*2.399963229728653,d=[-Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon)];
 const m=sample(...d),v=vol.sample(...d),b=base(...d);
 for(const field of ['ice','desert','volcanic','liquid','vegetation'])eq(m[field],v[field],'displayed '+field);
 eq(m.relief,b.relief,'optical height proxy retained');
}
check(sample(0,1,0).ice===1&&sample(0,-1,0).desert===1,'flipY poles');
eq(sample(0,1,0),sample(0,100,0),'same direction');eq(hd,original,'atlas not mutated');
const cryo=buildCryosurfMask1({moon:false,surfaceStyle:'icy',iceCoverage01:.9,temperatureKelvin:11.11},source);
check(cryo.flipY&&cryo.icePixels===64*8&&cryo.coldMineralPixels===64*8,'cryo same atlas');
check(Math.abs(lunarUnwrapLongitude39(.999,.002)-lunarUnwrapLongitude39(.001,.002))<.003,'local UV seam');
// Shared geographical identity, including polar and cube-face boundaries.
const dot=(a,b)=>a.x*b[0]+a.y*b[1]+a.z*b[2],unit=a=>a.map(v=>v/Math.hypot(...a));
let shared=0,maxCandidates=0;
for(const pair of [[[1,0,0],[1,.012,.008]],[[1,1,0],[1,.985,.008]],[[0,1,0],[.008,1,-.009]],[[1,1,1],[1,.99,1.008]],[[-1,0,.006],[-1,0,-.006]]]){
 const a=unit(pair[0]),b=unit(pair[1]),r=.029,seed=192834,aa=spatialRocks399(seed,...a,r),bb=spatialRocks399(seed,...b,r);
 check(aa.length>0&&bb.length>0,'nonempty catalogue');maxCandidates=Math.max(maxCandidates,aa.length,bb.length);
 const ma=new Map(aa.map(c=>[c.id,c])),mb=new Map(bb.map(c=>[c.id,c]));
 check(ma.size===aa.length&&mb.size===bb.length,'unique cells');
 for(const c of aa)if(dot(c,b)>Math.cos(r)+1e-12){eq(mb.get(c.id),c,'overlap A to B');shared++;}
 for(const c of bb)if(dot(c,a)>Math.cos(r)+1e-12)eq(ma.get(c.id),c,'overlap B to A');
 eq(spatialRocks399(seed,...a,r),aa,'repeat');
 check(JSON.stringify(spatialRocks399(seed+1,...a,r))!==JSON.stringify(aa),'body identity');
}
check(shared>20,'shared real candidates');
// Production radial connectivity, real chunk planner and actual angular-normal function.
const profile=surfaceGeologyProfile39({identity:'39.9-audit',variant:123,radiusEarth:1,activity01:.3,volcanism01:.2,ice01:.1,liquid01:0,temperatureK:180,pressurePa:0,style:'rocky',moon:false});
let triangles=0,bands=0,coarse=0,vertices=0,normalMs=0;
function edges(indices,count){const e=new Map();for(let i=0;i<indices.length;i+=3)for(let k=0;k<3;k++){const a=indices[i+k],b=indices[i+(k+1)%3],id=Math.min(a,b)*count+Math.max(a,b);const old=e.get(id)??[0,0];old[0]++;old[1]+=a<b?1:-1;e.set(id,old);}return e;}
for(const scale of [.00015,1]){
 const layout=surfaceTerrainLayout39(Array.from({length:126},(_,i)=>850*((i+1)/126)**1.4),52,168),p=new Float32Array(layout.vertexCount*3),indices=Uint32Array.from(surfaceTerrainIndices39(layout));
 for(const ring of layout.rings)for(let j=0;j<ring.sectors;j++){const a=j*Math.PI*2/ring.sectors,i=3*(ring.offset+j),x=ring.radius*Math.cos(a),z=ring.radius*Math.sin(a);p[i]=x*scale;p[i+2]=z*scale;p[i+1]=(.03*x+.05*z+Math.sin(x*.006)*8*Math.cos(z*.004))*scale;}
 for(let i=0;i<indices.length;i+=3){const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3;check(a!==b&&a!==c&&b!==c&&Math.max(a,b,c)<p.length,'indices');check((p[b+2]-p[a+2])*(p[c]-p[a])-(p[b]-p[a])*(p[c+2]-p[a+2])>0,'winding');}
 const boundary=[...edges(indices,layout.vertexCount).values()].filter(v=>v[0]===1);eq(boundary.length,layout.rings.at(-1).sectors,'one outer boundary');
 for(const [count,orientation] of edges(indices,layout.vertexCount).values())check(count===1||count===2&&orientation===0,'manifold edges');
 const start=performance.now(),normal=surfaceLunarNormals39(p,indices);normalMs+=performance.now()-start;
 for(let i=0;i<normal.length;i+=3)check(normal[i+1]>0&&Math.abs(Math.hypot(...normal.subarray(i,i+3))-1)<1e-6,'finite unit normals');
 const plan=terrainPlan398({positions:p,indices,layout,coarseAllowed:true,attributes:[{name:'normal',size:3,data:normal,tolerance:.025}]});
 const rendered=plan.bands.flatMap(b=>b.fine.flatMap(c=>Array.from(c.indices)));
 eq(rendered.length,indices.length,'exact triangle count');
 const canonical=new Set();for(let i=0;i<indices.length;i+=3)canonical.add(`${indices[i]},${indices[i+1]},${indices[i+2]}`);
 for(let i=0;i<rendered.length;i+=3)check(canonical.delete(`${rendered[i]},${rendered[i+1]},${rendered[i+2]}`),'exact canonical triangle');
 check(canonical.size===0,'no omitted faces');
 for(const band of plan.bands)if(band.coarse){coarse++;const perimeter=arr=>[...edges(arr,layout.vertexCount)].filter(([,v])=>v[0]===1).map(([k])=>k).sort((a,b)=>a-b);eq(perimeter(band.fine.flatMap(c=>Array.from(c.indices))),perimeter(band.coarse.indices),'LOD boundary');}
 triangles+=indices.length/3;vertices+=layout.vertexCount;bands+=plan.bands.length;
}
check(coarse>0,'coarse path tested');check(useCoarse398(false,.2,110,1)&&!useCoarse398(true,.6,110,1),'hysteresis');
const a=sampleSurfaceGeology39(profile,1,.1,.2,sample(1,.1,.2)),b=sampleSurfaceGeology39(profile,2,.2,.4,sample(2,.2,.4));eq(a,b,'canonical height independent of observation scale');
const cache=new SurfaceResourceCache398(16,2),held=Uint8Array.of(1,2,3,4,5,6,7,8);cache.put('A',held,8);cache.put('B',new Uint8Array(8),8);cache.get('B');cache.put('C',new Uint8Array(8),8);check(cache.get('A')===undefined&&held[0]===1&&held.byteLength===8,'cache eviction not consumer disposal');
// Use real world origin/serialization, including flipY in the cache identity.
const facts={body:'PLANET',temperatureK:180,pressurePa:0,pressureBasis:'VACUUM',gravityMps2:9.8,iceCoverage01:.5,liquidCoverage01:0,biology:null,rotation:'UNKNOWN',persistentWater:false};
const planet={planetId:'audit399',surfaceVisualVariantUint32:1,radiusEarth:1,giantAtmosphere:null,surfaceStyle:'icy',surface:{solidSurfaceAvailable:true,geologicalActivityIndex01:.1,volcanismIndex01:0,surfaceIceCoverageFraction01:.5,surfaceLiquidWaterCoverageFraction01:0,retainedSurfacePressurePascal:0,meanSurfaceTemperatureKelvin:180}};
const world=createEnvironmentWorld396(facts,canonicalSurfaceGeology396(planet,undefined,source),source);
const restored=restoreEnvironment398(environmentInput398(facts,planet,undefined,source));for(const lat of [-90,-45,0,45,90])eq(world.sample(lat,12),restored.sample(lat,12),'worker source parity');
const key=environmentKey398(world,'map');source.flipY=false;check(environmentKey398(world,'map')!==key,'orientation in cache key');source.flipY=true;
console.log(`39.9: ${checks} comprobaciones CPU; ${triangles} triángulos, ${vertices} vértices, ${bands} bandas, ${coarse} LOD alternativos; ${shared} afloramientos coincidentes (máximo ${maxCandidates} candidatos/cap); normales: ${normalMs.toFixed(1)} ms acumulados. Geometría radial de prueba, sin Three.js ni WebGL.`);
