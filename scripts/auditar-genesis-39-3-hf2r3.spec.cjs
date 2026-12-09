/** CPU-only regression of the actual HF2R3 normals, atmosphere and integration.
 * Does not claim visual/WebGL or full Angular validation. */
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const root='src/app/presentation/';let checks=0;
const ok=(a,msg)=>{assert.ok(a,msg);checks++;},eq=(a,b)=>{assert.deepEqual(a,b);checks++;},near=(a,b,t=1e-8)=>ok(Math.abs(a-b)<=t,`${a} != ${b}`);
const transpile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true},reportDiagnostics:true});
function load(n){const r=transpile(fs.readFileSync(root+n,'utf8'));eq(r.diagnostics.length,0);const e={};new Function('exports',r.outputText)(e);return e;}
const {surfaceLunarNormals39:normals}=load('infrastructure/surface-lunar-normal-39.ts');
const {surfaceTerrainLayout39:layout,surfaceTerrainIndices39:indices}=load('infrastructure/surface-terrain-detail-39.ts');
const {colsurf4SkyProfile:sky,colsurf4AtmosphereTintFromModel:tint,colsurf4AmbientChroma39:ambient}=load('infrastructure/colsurf4-colonial-atmosphere.ts');
const plan=layout(Array.from({length:126},(_,i)=>850*((i+1)/126)**1.4),52,168),ix=indices(plan);
const coords=[0,0];for(const ring of plan.rings)for(let j=0;j<ring.sectors;j++){const a=j/ring.sectors*Math.PI*2;coords.push(ring.radius*Math.cos(a),ring.radius*Math.sin(a));}
const luma=v=>v[0]*.2126+v[1]*.7152+v[2]*.0722;
for(const scale of [1e-8,1e-4,1,1e4])for(const [a,b] of [[0,0],[.23,-.41],[-.65,.53]]){
 const p=[];for(let i=0;i<coords.length;i+=2){const x=coords[i]*scale,z=coords[i+1]*scale;p.push(x,a*x+b*z,z);}
 const n=normals(p,ix),len=Math.hypot(a,1,b);eq(n.length,p.length);
 for(let i=0;i<n.length;i+=3){near(n[i],-a/len,1e-6);near(n[i+1],1/len,1e-6);near(n[i+2],-b/len,1e-6);}
}
const curved=[];for(let i=0;i<coords.length;i+=2){const x=coords[i],z=coords[i+1];curved.push(x,-(x*x+z*z)*.0001+3*Math.sin(x*.013)*Math.cos(z*.017),z);}
const before=curved.slice(),ixBefore=ix.slice(),start=performance.now(),n=normals(curved,ix),ms=performance.now()-start;
eq(curved,before);eq(ix,ixBefore);eq(n.length,curved.length);eq(n,normals(curved,ix));
let minY=1,maxError=0;
for(let i=0;i<n.length;i+=3){const x=curved[i],z=curved[i+2],dx=-.0002*x+.039*Math.cos(x*.013)*Math.cos(z*.017),dz=-.0002*z-.051*Math.sin(x*.013)*Math.sin(z*.017),l=Math.hypot(dx,1,dz);const err=Math.hypot(n[i]+dx/l,n[i+1]-1/l,n[i+2]+dz/l);maxError=Math.max(maxError,err);minY=Math.min(minY,n[i+1]);ok(n[i+1]>0,'positive ground normal');near(Math.hypot(n[i],n[i+1],n[i+2]),1,1e-6);ok(err<.02,'smooth curved surface approximation');}
console.log(`Actual ring layout: ${curved.length/3} vertices, ${ix.length/3} triangles; normal build ${ms.toFixed(1)} ms, max analytic error ${maxError.toFixed(5)}, minimum Y ${minY.toFixed(5)}.`);
const env={moon:true,surfaceStyle:'ROCKY',baseColorHex:'#937e64',iceCoverage01:0,pressurePascal:null,atmospherePresent:true,temperatureKelvin:240,function:'RECONSTRUCTION'};
const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const canonical=tint({presentationAtmosphereColorHex:'#bca356',baseColorHex:'#ff0000'});eq(canonical,'#bca356');eq(tint({presentationBaseColorHex:'#ff0000'}),null);
eq(tint({presentationAtmosphereColorHex:'#d9bc60',atmosphereColorHex:'#7aa4d0'}),'#d9bc60');
eq(tint({presentationAtmosphereColorHex:'invalid',atmosphereColorHex:'#d9bc60'}),'#d9bc60');
for(const [hex,order] of [['#bca356',[0,1,2]],['#457bd0',[2,1,0]],['#c05239',[0,1,2]],['#5bad73',[1,2,0]],['#d7d7d7',[0,1,2]]]){
 for(const pressurePascal of [null,20,50,180,1000,10000,42000,101325,900000])for(const cloudCoverageFraction01 of [0,.25,.5,.75,1]){
  const input={...env,atmosphereTintHex:hex,pressurePascal,cloudCoverageFraction01},p=sky(input);
  ok(p.hasAtmosphere,'atmosphere present');eq(p,sky({...input,baseColorHex:'#1133ff'}));
  for(const s of [p.skyHex,p.horizonHex]){const v=rgb(s);ok(v[order[0]]>=v[order[1]]&&v[order[1]]>=v[order[2]],`wrong atmospheric hue ${hex}: ${s}`);}
  for(const old of [[.51,.7,.9],[0,0,0],[1,1,1],[.02,.04,.06]]){
   const a=ambient(p,old);near(luma(a),luma(old),1e-12);ok(a.every(v=>Number.isFinite(v)&&v>=-1e-12&&v<=1+1e-12),'bounded diffuse color');ok(a[order[0]]>=a[order[2]]-1e-12,'diffuse hue');
  }
 }
}
for(const e of [{...env,pressurePascal:0},{...env,atmospherePresent:false}]){const p=sky(e);eq(p.hasAtmosphere,false);eq(p.skyHex,'#02040a');eq(p.hazeFarFootprints,0);eq(ambient(p,[.1,.2,.3]),[.1,.2,.3]);}
const unknown=rgb(sky(env).skyHex);eq(unknown[0],unknown[2]);
console.log('Amber example (synthetic):',sky({...env,atmosphereTintHex:canonical}));
const files=['infrastructure/surface-lunar-normal-39.ts','infrastructure/colsurf4-colonial-atmosphere.ts','infrastructure/colsurf6-native-patch.ts','infrastructure/colvis3-native-terrain-t7i.ts','scientific-body-preview/scientific-body-preview.ts','surface-scene/surface-scene.ts','infrastructure/surface-lunar-optics-hf2r3-39.spec.ts'];
for(const f of files)eq(transpile(fs.readFileSync(root+f,'utf8')).diagnostics.length,0);
const patch=fs.readFileSync(root+files[2],'utf8'),material=fs.readFileSync(root+files[3],'utf8'),preview=fs.readFileSync(root+files[4],'utf8'),scene=fs.readFileSync(root+files[5],'utf8');
for(const t of ['if(naturalLunar39&&!aqua)','surfaceLunarNormals39(pos.array,indices)','else geometry.computeVertexNormals()','geometry.setIndex(indices)','sampleSurfaceAt'])ok(patch.includes(t),t);
for(const t of ['dryLunarOpticsHF2R3=lunarNaturalHF2&&!aqua','alignedMaterial.normalMap=null','alignedMaterial.polygonOffset=false','alignedMaterial.side=THREE.FrontSide','lunarQuality39','lunarGrazing39','DRY-LUNAR-NORMAL-39.3-HF2R3','vSurfaceNativePoint39.y>uSurfaceNativeCentreY39','if(aqua)'])ok(material.includes(t),t);
for(const t of ['colsurf4AtmosphereTintFromModel(moon.sourceMoonPresentation,moon)','environment.moon&&atmosphere.hasAtmosphere','light.color.setRGB(...colsurf4AmbientChroma39','for(const [light,color] of this.lunarAmbientPreviousHF2R3)light.color.copy(color)','this.lunarAmbientPreviousHF2R3.clear()'])ok(preview.includes(t),t);
ok(scene.includes('environment.moon&&profile.hasAtmosphere'), 'standalone local path');
// Optional comparison against the exact prepatch atmosphere helper.
if(process.argv[2]){const r=transpile(fs.readFileSync(process.argv[2],'utf8')),old={};new Function('exports',r.outputText)(old);
 for(const atmosphereTintHex of [null,'#bca356','#427dcd','#d8ddd3'])for(const pressurePascal of [0,20,180,42000,101325,850000])for(const cloudCoverageFraction01 of [0,.5,1]){const e={...env,moon:false,pressurePascal,atmosphereTintHex,cloudCoverageFraction01};eq(sky(e),old.colsurf4SkyProfile(e));}
 console.log('72 planetary sky profiles exactly identical to HF2R2.');}
console.log(`GENESIS 39.3-HF2R3: ${checks} numeric/static checks passed. Real Three.js/Vitest/GLSL/WebGL pending.`);
