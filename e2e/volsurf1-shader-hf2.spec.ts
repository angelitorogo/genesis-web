import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, dirname, join } from 'node:path';
import * as ts from 'typescript';

// Exercise the installed Three.js renderer, not a string-only shader mock.
// Route an isolated fixture so the application, persisted worlds and actual
// material generator are not modified for the test.
test('VOLSURF.1-HF2: el suelo volcánico compila y se dibuja de día y de noche', async ({page}) => {
  const require = createRequire(join(process.cwd(), 'package.json'));
  const threeBuild = dirname(require.resolve('three'));
  const prefix = 'http://localhost:4200/__volsurf_hf2__/';
  const production = readFileSync(join(process.cwd(), 'src/app/presentation/infrastructure/surface-volcanism-material-volsurf1.ts'), 'utf8');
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
  const result = await page.evaluate(async ({threeUrl, materialUrl}) => {
    const THREE: typeof import('three') = await import(threeUrl);
    const {bindVolsurf1}: typeof import('../src/app/presentation/infrastructure/surface-volcanism-material-volsurf1') = await import(materialUrl);
    const renderer = new THREE.WebGLRenderer({antialias:false, preserveDrawingBuffer:true});
    renderer.setSize(32,32,false);
    renderer.setClearColor(0xff00ff,1);
    renderer.toneMapping = THREE.NoToneMapping;
    const errors: string[] = [];
    renderer.debug.checkShaderErrors = true;
    renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
      errors.push([gl.getProgramInfoLog(program),gl.getShaderInfoLog(vertex),gl.getShaderInfoLog(fragment)].join('\n'));
    };
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,10);
    camera.position.z = 2;
    const geometry = new THREE.PlaneGeometry(2,2);
    const positions = geometry.getAttribute('position');
    const count = positions.count;
    const km = new Float32Array(count*3);
    for (let i=0;i<count;i++) km.set([100+positions.getX(i)*.1,200+positions.getY(i)*.1,300],i*3);
    geometry.setAttribute('volsurfKm',new THREE.BufferAttribute(km,3));
    const context = new THREE.BufferAttribute(new Float32Array(count*4),4);
    geometry.setAttribute('volsurfContext',context);
    const material = new THREE.MeshStandardMaterial({color:0xffffff,roughness:.96});
    // Same order as the local surface: stellar contribution is resolved
    // before VOLSURF adds its independent geothermal emission.
    const daylight = {value:1};
    material.onBeforeCompile = shader => {
      shader.uniforms['uVolsurfTestDaylight'] = daylight;
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uVolsurfTestDaylight;')
        .replace('#include <opaque_fragment>','outgoingLight*=uVolsurfTestDaylight;\n#include <opaque_fragment>');
    };
    bindVolsurf1(material);
    scene.add(new THREE.Mesh(geometry,material),new THREE.AmbientLight(0xffffff,2));
    const read = (weight:number,heat:number,day:number) => {
      daylight.value=day;
      for(let i=0;i<count;i++)context.setXYZW(i,weight,heat,.1,1);
      context.needsUpdate=true;
      renderer.render(scene,camera);
      const gl=renderer.getContext(),pixel=new Uint8Array(4);
      gl.readPixels(16,16,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
      return {pixel:Array.from(pixel),glError:gl.getError()};
    };
    try {
      return {day:read(1,0,1),night:read(1,0,0),lava:read(1,1,0),excluded:read(0,1,0),errors};
    } finally {geometry.dispose();material.dispose();renderer.dispose();}
  },{threeUrl:`${prefix}three.module.js`,materialUrl:`${prefix}volsurf.js`});
  expect(result.errors).toEqual([]);
  for(const sample of [result.day,result.night,result.lava,result.excluded]) {
    expect(sample.glError).toBe(0);
    expect(sample.pixel).not.toEqual([255,0,255,255]); // Clear color = no terrain drawn.
    expect(sample.pixel[3]).toBe(255);
  }
  expect(result.day.pixel.slice(0,3).some(value=>value>0)).toBe(true);
  expect(result.night.pixel.slice(0,3)).toEqual([0,0,0]);
  expect(result.lava.pixel[0]).toBeGreaterThan(50);
  expect(result.lava.pixel[0]).toBeGreaterThan(result.lava.pixel[2]!);
  expect(result.excluded.pixel.slice(0,3)).toEqual([0,0,0]);
});
