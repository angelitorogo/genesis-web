/** 39.1: numerical audit, no substitute for Angular/Three.js visual integration. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
const base='src/app/presentation/';
function load(path){
  const source=fs.readFileSync(base+path,'utf8');
  const {outputText,diagnostics}=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});
  assert.equal(diagnostics.length,0);
  const exports={};new Function('exports',outputText)(exports);return exports;
}
const c=load('surface-scene/surface-coordinates-39.ts');
const independent=load('surface-scene/surface-coordinates-39.ts');
const terrain=load('infrastructure/colsurf6-heightfield.ts').colsurf6SampleTerrain;
const terrain2=load('infrastructure/colsurf6-heightfield.ts').colsurf6SampleTerrain;
let checks=0;
const equal=(a,b)=>{assert.deepEqual(a,b);checks++;};
const ok=a=>{assert.ok(a);checks++;};
for(let lat=-90;lat<=90;lat+=2.5)for(let lon=-180;lon<=180;lon+=5){
  const p=c.surfaceCoordinate39(lat,lon);
  equal(c.surfaceCoordinateFromDirection39(...c.surfaceDirection39(p)),p);
  const r=c.surfaceRegion39('G1/S2/O3/B4',458,lat,lon);
  equal(r,independent.surfaceRegion39('G1/S2/O3/B4',458,lat,lon+360));
  for(const lod of c.SURFACE_LODS_39){const other=c.surfaceRegion39(r.worldKey,r.worldVariant,lat,lon,lod);equal(other.seed,r.seed);equal(other.key,r.key);}
}
for(const pair of [[91,0],[-91,0],[NaN,0],[0,Infinity],[0,NaN]])equal(c.surfaceCoordinate39(...pair),null);
equal(c.surfaceCoordinate39(0,179.99999),{latitude:0,longitude:-180});
equal(c.surfaceCoordinate39(89.99999,17),{latitude:90,longitude:0});
equal(c.surfaceCoordinateFromDirection39(0,0,0),null);
const r=c.surfaceRegion39('G1/S2/O3/B4',458,24.37,38.15);
for(const [key,variant,lat,lon] of [['G1/S2/O3/B4/M1',458,24.37,38.15],[r.worldKey,459,24.37,38.15],[r.worldKey,458,24.3701,38.15]]){
  const other=c.surfaceRegion39(key,variant,lat,lon);ok(other.key!==r.key);ok(other.seed!==r.seed);
}
equal(c.surfaceRegion39('',458,0,0),null);equal(c.surfaceRegion39('a',-1,0,0),null);
for(const moon of [false,true])for(const surfaceClass of ['LAND','DESERT','ICE','LIQUID']){
  const cfg={seed:r.seed,radius:122,moon,lunar:moon,surfaceClass,landform:'GENERAL'};
  for(let x=-90;x<=90;x+=6)for(let z=-90;z<=90;z+=6){
    const n={...cfg,naturalRegion39:true};const sample=terrain(x,z,n);
    equal(sample,terrain2(x,z,n));equal(sample.road,0);ok(Number.isFinite(sample.height)&&sample.height>=0);
    equal(terrain(x,z,cfg),terrain2(x,z,{...cfg,naturalRegion39:false}));
  }
}
console.log(`GENESIS 39.1 — ${checks} comprobaciones numéricas correctas`);
