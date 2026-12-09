/** CPU-only audit: optical curves and integration on actual production sources. */
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const root='src/app/presentation/';let checks=0;
const ok=(x,m)=>{assert.ok(x,m);checks++;};const eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++;};
const read=p=>fs.readFileSync(root+p,'utf8');const lib='infrastructure/surface-orbital-light-39.ts',night='infrastructure/colsurf-n1-local-night.ts',preview='scientific-body-preview/scientific-body-preview.ts',test='infrastructure/surface-orbital-light-hf1b-39.spec.ts';
let compiled;
for(const p of [lib,night,preview,test]){
 const r=ts.transpileModule(read(p),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true},reportDiagnostics:true});eq(r.diagnostics.length,0,p);if(p===lib)compiled=r.outputText;
}
const e={};new Function('exports','require',compiled)(e,n=>{eq(n,'three');return {};});
const {orbitalArtificialGainHF1b:g,orbitalTransmissionHF1b:t}=e;
for(let i=0;i<=200;i++)for(let j=0;j<=200;j++){
 const a=i/200,b=j/200,v=g(a,b),trans=t(a,b);
 ok(v>=.16-1e-12&&v<=1.62+1e-12);ok(trans>0&&trans<=1);
 if(i)ok(v>=g((i-1)/200,b));if(j)ok(v>=g(a,(j-1)/200));
 if(i)ok(trans<=t((i-1)/200,b)+1e-12);if(j)ok(trans>=t(a,(j-1)/200)-1e-12);
}
eq(t(0,0),1);ok(t(1,0)>.3);ok(g(0,1)>g(1,0));
for(const p of [['system/system-scene-orbital-illumination-visciv6j.ts',['Segmented structural ring','VISCIV6g orbital ring rail','VISCIV6i monumental deck band','placement.multiplyMatrices(instance,local)','group.add(mesh)']], [lib,['material.fog=false','previous.call(this,shader,renderer)','vHF1bOrbitalRay=mvPosition.xyz','hf1bTransmission','material.fog=value.fog','profile.assets.clear()']], [night,['orbitalObserverHF1b={night01:darkness','sky.hasAtmosphere?sky.opticalDensity01:0','instance.updateOptics?.(lunarLights,camera,orbitalObserverHF1b)','planetVisibleHF14:','observerHorizonHF15??horizonHF16']], [preview,['restoreSurfaceOrbitalLights39(this.surfaceOrbitalEmission39)','restoreSurfaceOrbitalLights39(hostEmission39)','enabled:()=>this.surfaceOrbitalVisible39()','this.updateSurfaceOrbitalOpticsHF1b()','if(!binding.orbitPivot.parent?.visible)continue;','this.colonyNightN1?.orbitalObserverHF1b?.()']]])for(const token of p[1])ok(read(p[0]).includes(token),token);
console.log(`39.4-HF1b: ${checks} comprobaciones CPU/estáticas correctas; 4 TS transpilados. Three/Vitest/WebGL no ejecutados.`);
