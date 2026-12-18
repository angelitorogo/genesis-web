import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {basename,dirname,join} from 'node:path';
import * as ts from 'typescript';

// Real Three.js shader compiler and pixel readback, with the production
// CRYOSURF binder. Equal illumination/albedo for icy and excluded regions.
test('CRYOSURF.1: hielo visible bajo luz cálida, eclipse y emisión independiente',async({page})=>{
 const require=createRequire(join(process.cwd(),'package.json'));
 const threeBuild=dirname(require.resolve('three'));
 const prefix='http://localhost:4200/__cryosurf1__/';
 const source=readFileSync(join(process.cwd(),'src/app/presentation/infrastructure/surface-cryosurf1-material.ts'),'utf8');
 const binder=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
 await page.route(`${prefix}**`,async route=>{
  const name=basename(new URL(route.request().url()).pathname);
  if(name==='index.html')await route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="es"><body></body></html>'});
  else if(name==='cryosurf.js')await route.fulfill({contentType:'application/javascript',body:binder});
  else if(/^three(?:\.[a-zA-Z0-9_-]+)+\.js$/.test(name))await route.fulfill({contentType:'application/javascript',body:readFileSync(join(threeBuild,name),'utf8')});
  else await route.abort();
 });
 await page.goto(`${prefix}index.html`);
 const result=await page.evaluate(async({threeUrl,materialUrl})=>{
  const THREE:typeof import('three')=await import(threeUrl);
  const {bindCryosurf1}:typeof import('../src/app/presentation/infrastructure/surface-cryosurf1-material')=await import(materialUrl);
  const renderer=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});renderer.setSize(64,32,false);renderer.setClearColor(0xff00ff,1);renderer.toneMapping=THREE.NoToneMapping;
  const errors:string[]=[];renderer.debug.checkShaderErrors=true;
  renderer.debug.onShaderError=(gl,p,v,f)=>errors.push([gl.getProgramInfoLog(p),gl.getShaderInfoLog(v),gl.getShaderInfoLog(f)].join('\n'));
  const camera=new THREE.OrthographicCamera(-2,2,1,-1,.1,10);camera.position.z=3;
  const scene=new THREE.Scene(),geometry=new THREE.PlaneGeometry(4,2);
  const albedo=new THREE.DataTexture(new Uint8Array([220,230,240,255]),1,1);albedo.colorSpace=THREE.SRGBColorSpace;albedo.needsUpdate=true;
  const mask=new THREE.DataTexture(Uint8Array.of(0,255),2,1,THREE.RedFormat);mask.needsUpdate=true;
  const material=new THREE.MeshStandardMaterial({map:albedo,roughness:.36,metalness:.015});
  const day={value:1},tint={value:new THREE.Color(1,.65,.47)},emit={value:new THREE.Color(0,0,0)};
  material.onBeforeCompile=shader=>{
   shader.uniforms['testDay']=day;shader.uniforms['testTint']=tint;shader.uniforms['testEmission']=emit;
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float testDay;uniform vec3 testTint;uniform vec3 testEmission;')
   .replace('#include <opaque_fragment>',`float genesisNightVisibility=testDay;vec3 genesisNightTint=vec3(1.0);vec3 genesisStellarTint=testTint;
   outgoingLight *= genesisNightVisibility * genesisNightTint * genesisStellarTint;
   outgoingLight+=testEmission;\n#include <opaque_fragment>`);
  };
  const light=new THREE.DirectionalLight();light.color.setRGB(1,.24,.028);light.intensity=1.8;light.position.set(0,1,3);
  scene.add(new THREE.Mesh(geometry,material),light);
  const read=()=>{renderer.render(scene,camera);const gl=renderer.getContext();const a=new Uint8Array(4),b=new Uint8Array(4);gl.readPixels(16,16,1,1,gl.RGBA,gl.UNSIGNED_BYTE,a);gl.readPixels(48,16,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);return {left:Array.from(a),right:Array.from(b),error:gl.getError()};};
  try{
   const before=read();bindCryosurf1(material,mask);const after=read();day.value=0;light.intensity=0;const eclipse=read();
   emit.value.setRGB(.55,.09,.005);const emission=read();emit.value.setRGB(0,0,0);day.value=1;light.intensity=1.8;const restored=read();
   return {before,after,eclipse,emission,restored,errors};
  }finally{geometry.dispose();material.dispose();albedo.dispose();mask.dispose();renderer.dispose();}
 },{threeUrl:`${prefix}three.module.js`,materialUrl:`${prefix}cryosurf.js`});
 expect(result.errors).toEqual([]);
 for(const a of [result.before,result.after,result.eclipse,result.emission,result.restored])expect(a.error).toBe(0);
 expect(result.before.left).toEqual(result.after.left);
 expect(result.after.right[2]!).toBeGreaterThan(result.before.right[2]!);
 expect(result.after.right[0]!-result.after.right[2]!).toBeLessThan(result.before.right[0]!-result.before.right[2]!);
 expect(result.eclipse.left).toEqual([0,0,0,255]);expect(result.eclipse.right).toEqual([0,0,0,255]);
 expect(result.emission.left).toEqual(result.emission.right);expect(result.emission.left[0]!).toBeGreaterThan(0);
 expect(result.restored).toEqual(result.after);
});
