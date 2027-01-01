import {describe,it,expect,vi} from 'vitest';
import * as THREE from 'three';
import {createSurfaceStarVisualSURF2,type SurfaceStarResourcesSURF2} from './colsurf-starvis-surf2';
import {stellarCanonicalOpticsSURF2,stellarVisualIdentitySURF2,type StellarVisualIdentitySURF2} from '../system/system-scene-stellar-visual-surf2';
import {stellarPhotosphereMaterial} from '../system/system-scene-stellar-artwork-surf2';
import {buildPreviewStellarLightSourcesVISSURF6} from '../scientific/scientific-body-preview';
import {attachColsurfN1LocalNight,colsurfN1CalibrateStellarSources,type ColsurfN1Source} from './colsurf-n1-local-night';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const star:StellarVisualIdentitySURF2={id:'A',label:'Estrella A',colorHex:'#df946a',radiusScene:.24,opticalRadiusScene:.28,
  lightIntensity:2,starvisFamily:'K',starvisGlareScale:1,starvisOpticalScale:.7,sourceEffectiveTemperatureKelvin:4400};
// These tests exercise real Three materials without requiring a DOM canvas.
// The separate E2E exercises actual canvas textures and GPU composition.
function resources():SurfaceStarResourcesSURF2{
  const geometry=new THREE.SphereGeometry(.5,48,32);
  const corona=new THREE.CanvasTexture(document.createElement('canvas'));
  const bloom=new THREE.CanvasTexture(document.createElement('canvas'));
  const glare=new THREE.CanvasTexture(document.createElement('canvas'));
  return {geometry,corona,bloom,glare,dispose(){geometry.dispose();corona.dispose();bloom.dispose();glare.dispose();}};
}
describe('GENESIS STARVIS.SURF.2 — autoridad estelar orbital en superficie',()=>{

  it('41.8-HF2: usa el recorte suavizado también para estrellas no enanas blancas',()=>{
    const res=resources(),visual=createSurfaceStarVisualSURF2(star,res);
    try{
      expect(visual.outerHalo.material.customProgramCacheKey?.()).toBe('STARVIS.41.8-HF2/soft-stellar-limb/v1');
      expect(visual.bloom.material.customProgramCacheKey?.()).toBe('STARVIS.41.8-HF2/soft-stellar-limb/v1');
      expect(visual.halo.material.customProgramCacheKey?.()).toBe('STARVIS.41.8-HF2/soft-stellar-limb/v1');
      expect(visual.glare.material.customProgramCacheKey?.()).toBe('STARVIS.41.8-HF2/soft-stellar-limb/v1');
    }finally{visual.dispose();res.dispose();}
  });
  it('conserva la identidad del snapshot en las fuentes que recibe el cielo local',()=>{
    const sources=buildPreviewStellarLightSourcesVISSURF6([{...star,position:{x:1,y:0,z:0},sourceLuminositySolar:1,sourceRadiusSolar:.8}],{x:0,y:0,z:0},new Set(['A']));
    expect(sources[0]?.sourceStarvisVisualSURF2).toEqual(stellarVisualIdentitySURF2(star));
    expect(colsurfN1CalibrateStellarSources(sources,1)[0]?.sourceStarvisVisualSURF2).toEqual(stellarVisualIdentitySURF2(star));
  });
  it('usa la misma fotosfera, corona y cuatro proporciones ópticas en vacío',()=>{
    const res=resources(),visual=createSurfaceStarVisualSURF2(star,res),p=stellarCanonicalOpticsSURF2(star);
    const orbital=stellarPhotosphereMaterial(star,p.visualColor);
    try{
      visual.update(2*star.radiusScene,120,.004,true,1,1,0,0);
      expect(visual.core.material.vertexShader).toBe(orbital.vertexShader);
      for(const key of ['uBaseColor','uHotColor','uSeed','uSurfaceEnergy'])expect(visual.core.material.uniforms[key]!.value).toEqual(orbital.uniforms[key]!.value);
      expect(visual.core.material.depthWrite).toBe(true);expect(visual.core.material.depthTest).toBe(true);
      expect(visual.core.material.blending).toBe(THREE.NormalBlending);
      expect(visual.outerHalo.scale.x).toBeCloseTo(p.coronaDiameter,12);
      expect(visual.bloom.scale.x).toBeCloseTo(p.bloomDiameter,12);
      expect(visual.halo.scale.x).toBeCloseTo(p.aureoleDiameter,12);
      expect(visual.glare.scale.x).toBeCloseTo(p.glareDiameter,12);
      expect(visual.bloom.material.map).toBe(visual.halo.material.map);
      expect(visual.glare.material.depthWrite).toBe(false);
      expect(visual.glare.material.depthTest).toBe(true);
    }finally{orbital.dispose();visual.dispose();res.dispose();}
  });
  it('activa el grafo canónico en el consumidor superficial y lo entrega al compositor real',()=>{
    // jsdom no proporciona Canvas2D. Solo se simulan las operaciones de
    // creación de texturas; la geometría, los materiales y el binding son reales.
    const gradient={addColorStop:()=>{}};
    const ctx={createRadialGradient:()=>gradient,createLinearGradient:()=>gradient,
      fillRect:()=>{},save:()=>{},restore:()=>{},translate:()=>{},rotate:()=>{},beginPath:()=>{},moveTo:()=>{},lineTo:()=>{},stroke:()=>{}};
    const spy=vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
    scene.add(site);scene.background=new THREE.Color(0);camera.lookAt(0,.8,-.6);camera.updateMatrixWorld(true);
    const env:Colsurf3Environment={moon:false,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,
      pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'HABITATION'};
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,env,true)!;
    const source:ColsurfN1Source={sourceStarId:'A',sourceStarColorHex:star.colorHex,sourceStarvisVisualSURF2:star,
      x:0,y:.8,z:-.6,weight01:1,physicallyResolved:true,angularRadiusRadians:.05};
    try{
      binding.update(camera,[source],[],840);
      const core=scene.getObjectByName('COLSURF.N1R1 disco estelar 0:A');
      const bloom=scene.getObjectByName('COLSURF.STARVIS.SURF.2 brillo fotosférico 0:A');
      expect(core).toBeInstanceOf(THREE.Mesh);expect(bloom).toBeInstanceOf(THREE.Sprite);
      const passes:string[][]=[];
      const renderer={autoClear:true,localClippingEnabled:false,info:{autoReset:true,reset:()=>{}},clearDepth:()=>{},render:(pass:THREE.Scene)=>passes.push(pass.children.map(o=>o.name))} as unknown as THREE.WebGLRenderer;
      binding.renderHF11R4(renderer,camera);
      expect(passes[0]).toContain(core!.name);expect(passes[0]).toContain(bloom!.name);expect(passes.at(-1)).not.toContain(core!.name);
      binding.update(camera,[{...source,transmission01:0}],[],840);
      expect(core!.visible).toBe(false);expect(bloom!.visible).toBe(false);
      binding.update(camera,[source],[],840);expect(core!.visible).toBe(true);expect(bloom!.visible).toBe(true);
    }finally{binding.dispose();spy.mockRestore();}
  });
  it('oculta y restaura las cinco capas de forma independiente entre inspecciones',()=>{
    const a=resources(),b=resources(),va=createSurfaceStarVisualSURF2(star,a),vb=createSurfaceStarVisualSURF2(star,b);
    try{
      va.update(.5,120,.004,true,1,1,0,0);vb.update(.5,120,.004,true,1,1,0,0);
      const full=va.glare.material.opacity,scale=va.glare.scale.x;
      va.update(.5,120,.004,true,.8,.5,.1,0);expect(va.glare.material.opacity).toBeCloseTo(full*.5,12);
      va.update(.5,120,.004,false,1,0,0,0);expect(va.objects.every(x=>!x.visible)).toBe(true);
      expect(vb.objects.every(x=>x.visible)).toBe(true);
      va.update(.5,240,.002,true,1,1,0,0);expect(va.objects.every(x=>x.visible)).toBe(true);
      expect(va.glare.scale.x).toBeCloseTo(scale,12);expect(va.glare.material.opacity).toBe(full);
      expect(va.core.material.uniforms['uBaseColor']!.value).not.toBe(vb.core.material.uniforms['uBaseColor']!.value);
      let bDisposed=0;b.glare.addEventListener('dispose',()=>bDisposed++);a.dispose();expect(bDisposed).toBe(0);
    }finally{va.dispose();vb.dispose();b.dispose();}
  });
});
