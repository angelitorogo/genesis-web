/** CPU-only: test actual depth range function, not a duplicate implementation. */
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const root='src/app/presentation/';let checks=0;
const ok=(x,m)=>{assert.ok(x,m);checks++;};const eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++;};
const files=['infrastructure/surface-orbital-depth-39.ts','infrastructure/surface-orbital-depth-hf1d-39.spec.ts','infrastructure/surface-orbital-light-39.ts','infrastructure/surface-orbital-light-hf1b-39.spec.ts','infrastructure/colsurf-n2-hf11r4-sky-compositor.ts','infrastructure/colsurf-n1-local-night.ts','scientific-body-preview/scientific-body-preview.ts','scientific-body-preview/scientific-body-preview-surface-hf2-return.spec.ts'];
const sources=files.map(p=>fs.readFileSync(root+p,'utf8'));let exports39={};
for(let i=0;i<files.length;i++){
 const t=ts.transpileModule(sources[i],{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true},reportDiagnostics:true});eq(t.diagnostics.length,0,files[i]);
 if(i===0)new Function('exports','require',t.outputText)(exports39,n=>{eq(n,'three');return {};});
}
const range=exports39.orbitalDepthRange39;
// Test clipping and error paths, and estimate the quantization of a standard
// perspective depth buffer at the centre of the structure.
const step=(z,n,f)=>z*z*(1/n-1/f)/(2**24-1);
for(let i=1;i<=200;i++)for(let j=1;j<=100;j++){
 const near=10**(-9+i/100),far=30,z=1+j*.05,r=.02+i*.001;
 const input=[{z,radius:r},{z:z+1,radius:r*.5},{z:-2,radius:.05}];const out=range(near,far,input);
 ok(out!==null);ok(out.near>=near&&out.far<=far);ok(out.near<z-r&&out.far>z+1+r*.5);
 ok(step(z,out.near,out.far)<step(z,near,far)/1000);
}
eq(range(.001,10,[{z:0,radius:1}]).near,.001);eq(range(.001,10,[{z:-2,radius:.1}]),null);eq(range(.001,10,[{z:NaN,radius:1}]),null);
for(const [i,tokens] of [[0,['o.getMatrixAt(i,instanceMatrix)','orbitalIndependentDepthRangeHF1i(camera.near,minCos,closest,farthest)','renderer.clearDepth();renderer.render(scene,opticalCamera)','o.layers.mask=0','o.layers.mask=mask']], [2,['material.polygonOffset=value.polygonOffset','material.metalness=Math.max','const gain=orbitalArtificialGainHF1b(']], [4,['orbitalDepth39.render(renderer,scene,camera,localOrbitalRoots39)','root.visible=false','object.visible=visible']], [5,['compositor.render(renderer,scene,camera,background,skyDraws,localOrbitalRoots39)']], [6,['this.colonyNightN1.renderHF11R4(this.renderer,this.camera,roots39)','binding.infrastructureRoot39']], [7,['artificialSatelliteBindings:[]','artificialSatellitesVisible:signalDouble(true)','expect(f.camera.position.toArray()).toEqual(f.initialCamera.position.toArray())']]])for(const t of tokens)ok(sources[i].includes(t),t);
console.log(`39.4-HF1d: ${checks} comprobaciones CPU/estáticas; ${files.length} TS transpilados. Three/Vitest/WebGL no ejecutados.`);
