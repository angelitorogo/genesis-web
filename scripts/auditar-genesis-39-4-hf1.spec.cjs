/** CPU-only audit of real canonical atlas and 39.4-HF1 integration. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
let count=0;const ok=(v,m)=>{assert.ok(v,m);count++},eq=(a,b)=>{assert.deepEqual(a,b);count++};
const root=path.resolve('src/app/presentation');const cache=new Map();
function load(file){const p=path.resolve(root,file);if(cache.has(p))return cache.get(p);const e={};cache.set(p,e);const r=ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});eq(r.diagnostics.length,0);new Function('exports','require',r.outputText)(e,n=>load(path.resolve(path.dirname(p),n+'.ts')));return e;}
const {surfaceLightCatalog39,surfaceLightDetail39,surfaceLightDirection39,surfaceArtificialNight39}=load('infrastructure/surface-settlement-catalog-39.ts');
const {buildSystemScenePlanetNightLightsV1:atlas}=load('system/system-scene-planet-night-lights-visciv1.ts');
const {buildVida38DayUrbanPlan386a:plan}=load('infrastructure/vida38-day-urban-38-6a.ts');
for(const tier of ['ADVANCED','VERY_ADVANCED'])for(const seedUint32 of [7,27,9374,0x378ed32a]){
 const key='0:1:2:3:PLANET:-',input={width:256,height:128,maskWidth:129,maskHeight:64,landMask:new Uint8Array(129*64).fill(1),tier,seedUint32};
 for(let y=15;y<35;y++)for(let x=23;x<51;x++)input.landMask[y*129+x]=0;
 const a=atlas(input),before=a.rgba.slice(),c=surfaceLightCatalog39(key,a),pixels=new Map(c.map(v=>[`${v.x}/${v.y}`,v]));
 ok(c.length>0);eq(c.length,pixels.size);eq(c,surfaceLightCatalog39(key,a));
 for(let y=0;y<a.height;y++)for(let x=0;x<a.width-1;x++){const i=(y*a.width+x)*4,v=a.rgba[i]+a.rgba[i+1]+a.rgba[i+2];eq(pixels.has(`${x}/${y}`),v>=112&&((y!==0&&y!==a.height-1)||x===0));}
 const p=plan([{revision:'VIDA.38.6/physical-infrastructure/v1',id:'native',bodyStorageKey:key,tier,provenance:'VIDA7_NATIVE_SETTLEMENT',locationStatus:'RECONSTRUCTED_NOT_OBSERVED'}],a);ok(p);eq(p.lightAnchors39,c);for(const v of p.clusters)ok(pixels.has(`${v.sourcePixelX}/${v.sourcePixelY}`));
 eq(a.rgba,before);eq(plan([],a),null);
 for(const a0 of c.slice(0,20)){const detail=surfaceLightDetail39(a0,a.width,a.height,7);eq(detail.length,49);eq(new Set(detail.map(d=>d.id)).size,49);eq(detail,surfaceLightDetail39(a0,a.width,a.height,7));for(const d of detail){const v=surfaceLightDirection39(d.latitude,d.longitude);ok(Math.abs(Math.hypot(...v)-1)<1e-12);}}
 console.log(`${tier} seed ${seedUint32}: ${c.length} significant pixels; ${p.clusters.length} macro-clusters; ${p.links.length} links.`);
}
for(let i=0;i<=100;i++){const t=i/100,v=surfaceArtificialNight39([0,1,0],[{x:0,y:1,z:0,weight01:1,directTransmissionHF14:t}]);ok(v>=0&&v<=1);if(i)ok(v<=surfaceArtificialNight39([0,1,0],[{x:0,y:1,z:0,directTransmissionHF14:(i-1)/100}]));}
eq(surfaceArtificialNight39([0,1,0],[]),1);eq(surfaceArtificialNight39([0,1,0],[{x:0,y:1,z:0}]),0);eq(surfaceArtificialNight39([0,1,0],[{x:0,y:1,z:0,directTransmissionHF14:0}]),1);
const files=['infrastructure/surface-settlement-catalog-39.ts','infrastructure/surface-settlement-render-39.ts','infrastructure/surface-orbital-light-39.ts','infrastructure/vida38-day-urban-38-6a.ts','infrastructure/vida38-infrastructure-render-38-6.ts','infrastructure/colvis3-native-terrain-t7i.ts','infrastructure/colsurf-n1-local-night.ts','moon-detail/moon-detail.ts','scientific-body-preview/scientific-body-preview.ts','infrastructure/surface-settlement-hf1-39.spec.ts'];
for(const file of files){const s=fs.readFileSync(path.join(root,file),'utf8');const r=ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true},reportDiagnostics:true});eq(r.diagnostics.length,0);}
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
for(const [f,terms] of [['infrastructure/surface-settlement-render-39.ts',['contact(p.x+delta.x,p.z+delta.z)','contact(v.x,v.z)','rowAt(tm)','span(t0,tm,a,m,depth-1)','if(!t||wet(t))','near.slice(0,120)','Math.min(4,lampPoints.length)','restore[i]!()']],['scientific-body-preview/scientific-body-preview.ts',['attachSurfaceSettlements39(','this.surfaceSettlements39?.dispose()','createArtificialSatellites(planet,1)','enabled:()=>this.surfaceOrbitalVisible39()','binding.orbitLine39.visible=!local']],['infrastructure/colvis3-native-terrain-t7i.ts',['sampleInfrastructureContact39:','local artificial light from physical infrastructure only','vSurfaceNativePoint39.y>uSurfaceNativeCentreY39']],['moon-detail/moon-detail.ts',['hostBiologySource39.read(context.request)','host?.identityKey!==context.identityKey']],['scientific-body-preview/scientific-body-preview.html',['(click)="toggleSurfaceOrbital39()"','edificios reconstruidos (no observados)']]])for(const t of terms)ok(read(f).includes(t),t);
console.log(`39.4-HF1: ${count} checks passed; 10 TS files transpiled. Angular/Vitest/Three/WebGL NOT executed.`);
