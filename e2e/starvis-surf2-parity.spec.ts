import {test,expect} from '@playwright/test';
import {readFileSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname,join,resolve,sep} from 'node:path';
import * as ts from 'typescript';

test('STARVIS.SURF.2: composición gráfica de la misma estrella en órbita y superficie',async({page})=>{
  const require=createRequire(join(process.cwd(),'package.json'));
  const threeBuild=dirname(require.resolve('three'));
  const prefix='http://localhost:4200/__starvis_surf2__/';
  const app=resolve('src/app');
  await page.route(`${prefix}**`,async route=>{
    const relative=decodeURIComponent(new URL(route.request().url()).pathname.split('/__starvis_surf2__/')[1]??'');
    if(relative==='index.html')return route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="es"><head><script type="importmap">{"imports":{"three":"${prefix}lib/three.module.js"}}</script></head><body></body></html>`});
    if(/^lib\/three(?:\.[a-zA-Z0-9_-]+)+\.js$/.test(relative))return route.fulfill({contentType:'application/javascript',body:readFileSync(join(threeBuild,relative.slice(4)),'utf8')});
    const filename=resolve(app,relative+(relative.endsWith('.ts')?'':'.ts'));
    if(!filename.startsWith(app+sep)||!existsSync(filename))return route.abort();
    return route.fulfill({contentType:'application/javascript',body:ts.transpileModule(readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText});
  });
  await page.goto(`${prefix}index.html`);
  const result=await page.evaluate(async({prefix})=>{
    const THREE:typeof import('three')=await import(`${prefix}lib/three.module.js`);
    const {stellarCanonicalOpticsSURF2}:typeof import('../src/app/presentation/system/system-scene-stellar-visual-surf2')=await import(`${prefix}presentation/system/system-scene-stellar-visual-surf2`);
    const {stellarPhotosphereMaterial,stellarSpriteMaterial,stellarDiffractionColor}:typeof import('../src/app/presentation/system/system-scene-stellar-artwork-surf2')=await import(`${prefix}presentation/system/system-scene-stellar-artwork-surf2`);
    const {bindStellarExteriorOpticsSURF2HF1}:typeof import('../src/app/presentation/system/system-scene-stellar-exterior-optics-surf2-hf1')=await import(`${prefix}presentation/system/system-scene-stellar-exterior-optics-surf2-hf1`);
    const {createSurfaceStarResourcesSURF2,createSurfaceStarVisualSURF2}:typeof import('../src/app/presentation/infrastructure/colsurf-starvis-surf2')=await import(`${prefix}presentation/infrastructure/colsurf-starvis-surf2`);
    const renderer=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});renderer.setSize(384,384,false);renderer.toneMapping=THREE.NoToneMapping;
    renderer.setClearColor(0x000000,1);
    const errors:string[]=[];renderer.debug.checkShaderErrors=true;
    renderer.debug.onShaderError=(gl,p,v,f)=>errors.push([gl.getProgramInfoLog(p),gl.getShaderInfoLog(v),gl.getShaderInfoLog(f)].join('\n'));
    const camera=new THREE.PerspectiveCamera(60,1,.1,20);camera.position.z=3;camera.updateMatrixWorld(true);
    const reads=()=>{const gl=renderer.getContext(),pixels=new Uint8Array(384*384*4);gl.readPixels(0,0,384,384,gl.RGBA,gl.UNSIGNED_BYTE,pixels);return pixels;};
    const resources=createSurfaceStarResourcesSURF2();
    const stars=[{starvisFamily:'K',colorHex:'#df946a'},{starvisFamily:'M',colorHex:'#ff8558'},{starvisFamily:'G',colorHex:'#fff1bc'},{starvisFamily:'O',colorHex:'#9abaff'},{starvisFamily:'WHITE_DWARF',colorHex:'#bcd9ff'},{starvisFamily:'RGB',colorHex:'#f09975'},{starvisFamily:'BROWN_DWARF',colorHex:'#9e5946'}] as const;
    const comparisons=[];
    try{
      for(const row of stars){
        const star={id:'A',label:'Estrella A',radiusScene:.35,opticalRadiusScene:.35,lightIntensity:2,sourceEffectiveTemperatureKelvin:4400,...row};
        const p=stellarCanonicalOpticsSURF2(star),orbital=new THREE.Scene(),surface=new THREE.Scene();
        const core=new THREE.Mesh(resources.geometry,stellarPhotosphereMaterial(star,p.visualColor));core.scale.setScalar(2*star.radiusScene);orbital.add(core);
        const layers=[
          [resources.corona,p.coronaDiameter,p.coronaOpacity,p.visualColor],
          [resources.bloom,p.bloomDiameter,p.bloomOpacity,p.visualColor],
          [resources.bloom,p.aureoleDiameter,p.aureoleOpacity,p.visualColor],
          [resources.glare,p.glareDiameter,p.glareOpacity,row.starvisFamily==='BROWN_DWARF'?p.visualColor:stellarDiffractionColor(p.visualColor,p.energy01)],
        ] as const;
        const sprites=layers.map(([map,d,o,c])=>{const sprite=new THREE.Sprite(stellarSpriteMaterial(map,c,o));sprite.scale.set(d,d,1);orbital.add(sprite);bindStellarExteriorOpticsSURF2HF1(sprite,core,.5,true,row.starvisFamily==='WHITE_DWARF'?1:1.9);return sprite;});
        const v=createSurfaceStarVisualSURF2(star,resources);surface.add(...v.objects);
        v.update(2*star.radiusScene,80,.008,true,1,1,0,0);
        renderer.render(orbital,camera);const a=reads();renderer.render(surface,camera);const b=reads();
        let error=0,energy=0,exterior=0,center=0;
        for(let i=0;i<a.length;i+=4){const x=(i/4)%384-191.5,y=Math.floor(i/4/384)-191.5;
          for(let c=0;c<3;c++){error+=Math.abs(a[i+c]!-b[i+c]!);energy+=a[i+c]!;if(Math.hypot(x,y)>48)exterior+=b[i+c]!;if(Math.hypot(x,y)<15)center+=b[i+c]!;}}
        v.update(2*star.radiusScene,80,.008,false,1,0,0,0);renderer.render(surface,camera);const hidden=reads();
        const dark=hidden.every((value,i)=>i%4===3||value===0);
        v.update(2*star.radiusScene,80,.008,true,1,1,0,0);renderer.render(surface,camera);const restored=reads();
        // A centered test alone misses the crescent: move the same solid and
        // its planes off-axis in both directions. Compare every interior pixel
        // against the same photosphere drawn alone, not an approximate image.
        let insidePixels=0,insideDifferences=0,externalEnergy=0;
        for(const [x,y] of (row.starvisFamily==='K'?[[.85,.35],[-.85,-.35],[.35,-.85]]:[])){
          for(const o of [core,...sprites,...v.objects])o.position.set(x!,y!,0);
          for(const [graph,overlays] of [[orbital,sprites],[surface,[v.outerHalo,v.bloom,v.halo,v.glare]]] as const){
            for(const layer of overlays)layer.visible=false;
            renderer.render(graph,camera);const bare=reads();
            for(const layer of overlays)layer.visible=true;
            renderer.render(graph,camera);const composed=reads();
            for(let yy=1;yy<383;yy++)for(let xx=1;xx<383;xx++){
              const i=(yy*384+xx)*4;
              const lit=(k:number)=>bare[k]!+bare[k+1]!+bare[k+2]!>0;
              // Exclude the 1px rasterization edge, not any internal crescent.
              if([i,i-4,i+4,i-1536,i+1536].every(lit)){
                insidePixels++;
                if([0,1,2].some(c=>bare[i+c]!==composed[i+c]))insideDifferences++;
              }else if(!lit(i))externalEnergy+=composed[i]!+composed[i+1]!+composed[i+2]!;
            }
          }
        }
        comparisons.push({family:row.starvisFamily,error:error/Math.max(1,energy),exterior,center,dark,restored:restored.every((n,i)=>n===b[i]),insidePixels,insideDifferences,externalEnergy});
        v.dispose();core.material.dispose();for(const sprite of sprites)sprite.material.dispose();
      }
      return {comparisons,errors};
    }finally{resources.dispose();renderer.dispose();}
  },{prefix});
  expect(result.errors).toEqual([]);
  for(const sample of result.comparisons){
    expect(sample.error,`Diferencia fotométrica de ${sample.family}`).toBeLessThan(.035);
    expect(sample.exterior).toBeGreaterThan(100);expect(sample.center).toBeGreaterThan(100);
    expect(sample.dark).toBe(true);expect(sample.restored).toBe(true);
    if(sample.family==='K'){
      expect(sample.insidePixels).toBeGreaterThan(100);
      expect(sample.insideDifferences,`Superposición dentro del disco ${sample.family}`).toBe(0);
      expect(sample.externalEnergy).toBeGreaterThan(100);
    }
  }
});
