import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>{
 const result=ts.transpileModule(fs.readFileSync(f,'utf8'),{fileName:f,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
 assert.equal((result.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
 m._compile(result.outputText,f);
};
const root='../src/app/presentation/system/';
const {buildRingProfileRINGVIS1:profile,acquireRingProfileRINGVIS1:acquire,ringProfileCacheEntriesRINGVIS1:entries,ringTransmissionRINGVIS1:transmission,RINGVIS1_WIDTH:width,RINGVIS1_MAX_TAU:maxTau}=require(root+'system-scene-ring-profile-ringvis1.ts');
const {buildSystemSceneGiantAtmospherePresentationV1:present}=require(root+'system-scene-giant-atmosphere-presentation.ts');
const {buildSystemSceneGiantAtmosphereTextureV1:texture}=require(root+'system-scene-giant-atmosphere-texture.ts');
const {refineGiantAtmosphereMultiresVISCATM1:refine}=require(root+'system-scene-giant-atmosphere-multires-viscatm1.ts');
const {eclipseTransmissionR8}=require(root+'system-scene-eclipses-orbvis1r8.ts');
let checks=0;
const ok=(v,msg)=>{assert.ok(v,msg);checks++;};
const equal=(a,b)=>{assert.deepEqual(a,b);checks++;};
const base={seed:9481,ordinal:2,opacity:.57,ice:.7,dust:.3,inner:1.45,outer:1.86};
const mean=(a,c)=>{let sum=0;for(let i=c;i<a.length;i+=4)sum+=a[i];return sum/(a.length/4);};
for(let seed=0;seed<32;seed++)for(const ice of [0,.5,1]){
 const input={...base,seed,ice,dust:1-ice,opacity:.12+seed/40};
 const a=profile(input),b=profile(input);equal(a,b);equal(a.length,width*4);equal(a[3],0);equal(a.at(-1),0);
 ok(new Set(a.filter((_,i)=>i%4===3)).size>10,'radial variation');
 ok(a.some((v,i)=>i%4===3&&v>0),'visible optical depth');
 for(let k=0;k<a.length;k+=4){const tau=a[k+3]*maxTau/255;const face=transmission(tau,1),grazing=transmission(tau,.1);ok(Number.isFinite(face)&&face>=0&&face<=1&&grazing>=0&&grazing<=face,'finite monotonic angular transmission');}
}
const icy=profile({...base,ice:1,dust:0}),dusty=profile({...base,ice:0,dust:1});
ok(mean(icy,0)>mean(dusty,0),'ice reflectance');ok(mean(icy,3)>mean(dusty,3),'dust optical depth');
ok(!Buffer.from(profile(base)).equals(Buffer.from(profile({...base,seed:9482}))),'distinct seed');
for(let i=0;i<101;i++){const tau=i*maxTau/100;equal(transmission(tau,.25),transmission(tau,-.25));ok(Number.isFinite(transmission(tau,0)),'edge-on finite');}
equal(transmission(0,0),1);
const cached=acquire(base),copy=cached.slice();ok(acquire(base)===cached,'cache hit');
for(let i=0;i<80;i++)acquire({...base,seed:i});ok(entries()<=64,'bounded LRU');equal(cached,copy);equal(acquire(base),copy);
// Reuse the production R8 geometry for a host blocking only one of 3 stars.
const host={id:'host',center:[0,0,0],radius:1};
for(const scale of [.001,1,1000]){
 const h={...host,radius:scale};const point=[-2*scale,0,0];
 const star=(id,x,y,z)=>({id,center:[x*scale,y*scale,z*scale],radius:.01*scale});
 equal(eclipseTransmissionR8(point,star('a',100,0,0),[h]).transmission,0);
 equal(eclipseTransmissionR8(point,star('b',-100,0,0),[h]).transmission,1);
 equal(eclipseTransmissionR8(point,star('c',0,100,0),[h]).transmission,1);
}
const digests=[];
for(const kind of ['GAS_GIANT','ICE_GIANT','MINI_NEPTUNE']){
 const atmosphere=present({planetType:kind,massEarth:kind==='GAS_GIANT'?250:18,radiusEarth:kind==='GAS_GIANT'?10.5:4,
 densityGramsPerCubicCentimeter:1.3,envelopeMassFraction01:.65,iceBearingFractionOfSolids01:.7,rotationPeriodHours:12,
 equilibriumTemperatureKelvin:90,referenceBondAlbedo01:.48,retainedMeanMolarMassGramsPerMole:2.5,
 retainedGasComposition:[{gas:'HYDROGEN',moleFraction01:.74},{gas:'HELIUM',moleFraction01:.18},{gas:'METHANE',moleFraction01:.08}]});
 const facts=JSON.stringify(atmosphere),input={systemIdentity:'RINGVIS.1/audit',planetId:'giant-1',atmosphere};
 const t0=performance.now(),a=texture(input);const ms=performance.now()-t0;
 equal(a.albedoRgba,texture(input).albedoRgba);equal(JSON.stringify(atmosphere),facts);
 const high=texture({...input,width:512,height:256});equal(high.albedoRgba,refine(a.albedoRgba,a.width,a.height,512,a.seedUint32,atmosphere,'CLOUD_TOPS'));
 for(const t of [a,high]){
  for(let y=0;y<t.height;y++){const left=4*y*t.width,right=left+4*(t.width-1);equal(t.albedoRgba.subarray(left,left+4),t.albedoRgba.subarray(right,right+4));}
  for(let i=3;i<t.albedoRgba.length;i+=4)equal(t.albedoRgba[i],255);
 }
 digests.push(Buffer.from(a.albedoRgba));console.log(`${kind}: atlas canónico ${a.width}x${a.height}, ${ms.toFixed(1)} ms CPU (una muestra, no benchmark WebGL).`);
}
ok(!digests[0].equals(digests[1])&&!digests[1].equals(digests[2]),'distinct regimes');
console.log(`RINGVIS.1: ${checks} comprobaciones CPU superadas; perfil radial, transmisión, caché, eclipses R8, atlas y paridad multirresolución. No es una prueba de renderizado de Three.js.`);
