/** Portable hydrology audit. Actual production TS; no WebGL claim. */
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const root='src/app/presentation/infrastructure/';
const load=name=>{const r=ts.transpileModule(fs.readFileSync(root+name+'.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});assert.equal(r.diagnostics.length,0);const e={};new Function('exports',r.outputText)(e);return e;};
const {surfaceHydrologyAt39:at,surfaceHydrologySummary39:summary,surfaceWaterExposure39:exposure}=load('surface-hydrology-39');
let count=0;const eq=(a,b)=>{assert.deepEqual(a,b);count++;},ok=(b,msg)=>{assert.ok(b,msg);count++;},near=(a,b,t=1e-12)=>ok(Math.abs(a-b)<t,`${a} != ${b}`);
const span=128,height=64,width=span+1;
const make=(f,compact=false)=>({width,height,mask:Uint8Array.from({length:(compact?span:width)*height},(_,i)=>f(i%(compact?span:width)%span,Math.floor(i/(compact?span:width))))});
const cell=(a,x,y)=>at(a,x/span,(y+.5)/height);
const f=(x,y)=>(x===0||x===span-1)&&y===32?1:x>=20&&x<80&&y>=10&&y<50?1:y<10?2:3;
const a=make(f),b=make(f,true),before=a.mask.slice();
for(let y=0;y<height;y++)for(let x=0;x<span;x++){
 const p=cell(a,x,y);eq(p,cell(b,x,y));eq(p,at(a,x/span+1,(y+.5)/height));
 if(f(x,y)===1){ok(p.kind==='OPEN_WATER'||p.kind==='INLAND_WATER');ok(p.waterAreaFraction01>0&&p.waterAreaFraction01<=1);}
 else ok(!['OPEN_WATER','INLAND_WATER'].includes(p.kind));
}
eq(a.mask,before);eq(cell(a,0,32),cell(a,span-1,32));eq(cell(a,0,32).kind,'INLAND_WATER');eq(exposure(cell(a,0,32)),.42);eq(exposure(cell(a,1,32)),.42);
eq(cell(a,40,30).kind,'OPEN_WATER');eq(exposure(cell(a,40,30)),1);eq(cell(a,40,9).kind,'ICE_COAST');eq(cell(a,100,2).kind,'ICE');eq(cell(a,100,30).kind,'LAND');
const all=make(()=>1);near(cell(all,0,0).waterAreaFraction01,1);near(cell(all,40,30).waterAreaFraction01,1);
const polar=make((x,y)=>x===7&&(y===0||y===height-1)||x===50&&y===32||x===51&&y===33?1:3);
const exact=y=>(Math.cos(Math.PI*y/height)-Math.cos(Math.PI*(y+1)/height))/(2*span);
near(cell(polar,7,0).waterAreaFraction01,exact(0));near(cell(polar,7,height-1).waterAreaFraction01,exact(height-1));near(cell(polar,50,32).waterAreaFraction01,exact(32));
ok(exact(0)<exact(32));
for(const liquid of [0,.001,.1,.9,1,null,NaN])for(const ice of [0,.7,1,null])for(const persistent of [true,false,null])for(const regime of ['NONE','ICE_AND_SUBSURFACE_OCEAN',undefined]){
 const s=summary({liquidCoverage01:liquid,iceCoverage01:ice,persistent,subsurfaceRegime:regime,subsurfacePotential01:.8});
 eq(s.liquid,Number.isFinite(liquid)?liquid:null);eq(s.ice,ice);ok(typeof s.surface==='string');
 if(liquid===0)eq(s.surface,'Sin agua líquida superficial');
 if(regime==='ICE_AND_SUBSURFACE_OCEAN')ok(s.internal.includes('inferido'));
}
eq(summary({}).internal,'No caracterizada por el modelo');eq(at({width,height,mask:new Uint8Array(1)},0,0).kind,'UNKNOWN');eq(at(a,NaN,0).kind,'UNKNOWN');
const water=fs.readFileSync(root+'colsurf-aqua1-water.ts','utf8'),geo=fs.readFileSync(root+'colsurf6-geography.ts','utf8'),patch=fs.readFileSync(root+'colsurf6-native-patch.ts','utf8'),preview=fs.readFileSync('src/app/presentation/scientific-body-preview/scientific-body-preview.ts','utf8');
for(const token of ['surfaceWaterTopology39(positions,depths,source)','aquaExposure39','aquaWaveScale39','smoothstep(0.0,.012,aDepth)','aquaReflectionExposure'.replace('aquaReflection','aqua1Reflection')])ok(water.includes(token),token);
for(const token of ['surfaceHydrologyAt39','CANONICAL_SURFACE_ATLAS'])ok(geo.includes(token),token);
for(const token of ['aqua1BedHeight(aqua.level','surfaceTerrainIndices39(layout39)','*visualReliefGain39/(footprint*radialCos)','environment.localGeographyClassCOLSURF6!==undefined'])ok(patch.includes(token),token);
for(const token of ['sourceSubsurfaceOceanPotentialIndex01','planetSurface.hasPersistentSurfaceLiquidWater','surfaceHydrologySummary39.set'])ok(preview.includes(token),token);
console.log(`GENESIS 39.3: ${count} comprobaciones matemáticas y de integración estática. No certifica el render WebGL.`);
