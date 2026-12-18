import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, dirname, join } from 'node:path';
import * as ts from 'typescript';

// Exercise the installed Three.js renderer, not a string-only shader mock.
// Route an isolated fixture so the application, persisted worlds and actual
// material generator are not modified for the test.
test('VOLSURF.1-HF3: emisión orbital independiente del lado nocturno', async ({page}) => {
  const require = createRequire(join(process.cwd(), 'package.json'));
  const threeBuild = dirname(require.resolve('three'));
  const prefix = 'http://localhost:4200/__volsurf_hf3__/';
  const production = readFileSync(join(process.cwd(), 'src/app/presentation/infrastructure/surface-volcanism-orbital-material-hf3.ts'), 'utf8');
  const binder = ts.transpileModule(production, {compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}}).outputText;
  await page.route(`${prefix}**`, async route => {
    const name = basename(new URL(route.request().url()).pathname);
    if (name === 'index.html') {
      await route.fulfill({contentType: 'text/html', body: '<!doctype html><html lang="es"><body></body></html>'});
    } else if (name === 'volsurf.js') {
      await route.fulfill({contentType: 'application/javascript', body: binder});
    } else if (/^three(?:\.[a-zA-Z0-9_-]+)+\.js$/.test(name)) {
      await route.fulfill({contentType: 'application/javascript', body: readFileSync(join(threeBuild, name), 'utf8')});
    } else {
      await route.abort();
    }
  });
  await page.goto(`${prefix}index.html`);
  const result = await page.evaluate(async ({threeUrl,materialUrl})=>{
    const THREE: typeof import('three')=await import(threeUrl);
    const {bindVolsurfOrbitalHF3}:typeof import('../src/app/presentation/infrastructure/surface-volcanism-orbital-material-hf3')=await import(materialUrl);
    const renderer=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
    renderer.setSize(32,32,false);renderer.setClearColor(0xff00ff,1);renderer.toneMapping=THREE.NoToneMapping;
    const errors:string[]=[];renderer.debug.checkShaderErrors=true;
    renderer.debug.onShaderError=(gl,program,vertex,fragment)=>{errors.push([gl.getProgramInfoLog(program),gl.getShaderInfoLog(vertex),gl.getShaderInfoLog(fragment)].join('\n'));};
    const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,10);camera.position.z=2;
    const geometry=new THREE.PlaneGeometry(2,2);
    const albedo=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);albedo.needsUpdate=true;
    const pixels=new Uint8Array([0,0,0,255]),thermal=new THREE.DataTexture(pixels,1,1);thermal.needsUpdate=true;
    const material=new THREE.MeshStandardMaterial({map:albedo,color:0xffffff});
    const daylight={value:0};
    material.onBeforeCompile=shader=>{
      shader.uniforms['testDay']=daylight;
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float testDay;').replace('#include <opaque_fragment>','float genesisDayFactor=testDay; outgoingLight*=genesisDayFactor;\n#include <opaque_fragment>');
    };
    bindVolsurfOrbitalHF3(material,thermal,3.2);
    scene.add(new THREE.Mesh(geometry,material));
    const read=(day:number,hot:boolean)=>{
      daylight.value=day;pixels.set(hot?[100,25,2,255]:[0,0,0,255]);thermal.needsUpdate=true;
      renderer.render(scene,camera);const gl=renderer.getContext(),pixel=new Uint8Array(4);gl.readPixels(16,16,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);return {rgb:Array.from(pixel),error:gl.getError()};
    };
    try{return {cold:read(0,false),hot:read(0,true),day:read(1,true),restored:read(0,true),errors};}
    finally{geometry.dispose();material.dispose();albedo.dispose();thermal.dispose();renderer.dispose();}
  },{threeUrl:`${prefix}three.module.js`,materialUrl:`${prefix}volsurf.js`});
  expect(result.errors).toEqual([]);
  for(const s of [result.cold,result.hot,result.day,result.restored]){expect(s.error).toBe(0);expect(s.rgb).not.toEqual([255,0,255,255]);}
  expect(result.cold.rgb).toEqual([0,0,0,255]);
  expect(result.hot.rgb[0]).toBeGreaterThan(100);expect(result.hot.rgb[0]).toBeGreaterThan(result.hot.rgb[1]!);
  expect(result.day.rgb[0]).toBeLessThan(result.hot.rgb[0]!);
  expect(result.restored.rgb).toEqual(result.hot.rgb);
});
