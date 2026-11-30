import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {attachColsurfN1LocalNight,type ColsurfN1Source} from './colsurf-n1-local-night';
import {attachColsurf6LocalClouds} from './colsurf6-local-clouds';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
import {COLSURF_N2_HF6_CLOUD_NIGHT_FLOOR as floor} from './colsurf-n2-hf6-cloud-light';
const env:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,
  baseColorHex:'#79684b',pressurePascal:88000,temperatureKelvin:281,
  atmospherePresent:true,cloudCoverageFraction01:.8,function:'HABITATION',
  localCloudClassCOLSURF6JHF1:'UNDER_CLOUDS',localCloudCoverageFraction01:.8};
const star=(y:number,weight01=1,sourceStarColorHex='#ffffff',id='A'):ColsurfN1Source=>({
  x:Math.sqrt(1-y*y),y,z:0,weight01,sourceStarColorHex,sourceStarId:id,physicallyResolved:true});
function fixture(){
  const scene=new THREE.Scene(),site=new THREE.Group();scene.add(site);
  const clouds=attachColsurf6LocalClouds(site,42,.0001,env)!;
  const bank=site.children.find(c=>c.name.includes('bancos nubosos'))!;
  const sprite=bank.children[0] as THREE.Sprite;
  const material=sprite.material;
  const base=material.color.clone(),opacity=material.opacity,position=sprite.position.clone(),map=material.map;
  const binding=attachColsurfN1LocalNight(scene,site,.0001,42,env)!;
  const camera=new THREE.PerspectiveCamera(60,1,.00001,1);
  const update=(sources:readonly ColsurfN1Source[])=>binding.update(camera,sources,[],900);
  return {site,camera,material,base,opacity,sprite,position,map,update,binding,clouds,
    close:()=>{binding.dispose();clouds.dispose();}};
}
describe('COLSURF.N2-HF6 iluminación de nubes',()=>{
  it('simple: día, noche profunda y recuperación sin cambiar opacidad, mapa ni posición',()=>{
    const f=fixture();try{
      f.update([star(1)]);expect(f.material.color.r).toBeCloseTo(f.base.r,8);
      f.update([star(-1)]);expect(f.material.color.r/f.base.r).toBeCloseTo(floor,8);
      expect(f.material.opacity).toBe(f.opacity);expect(f.material.map).toBe(f.map);
      expect(f.sprite.position.equals(f.position)).toBe(true);
      f.update([star(1)]);expect(f.material.color.equals(f.base)).toBe(true);
    }finally{f.close();}
  });
  it('binario: solo la estrella visible aporta su color y peso; no se renormaliza',()=>{
    const f=fixture();try{
      f.update([star(-1,.8,'#ff0000'),star(1,.2,'#0000ff','B')]);
      expect(f.material.color.r/f.base.r).toBeCloseTo(floor,8);
      expect(f.material.color.b/f.base.b).toBeCloseTo(floor+(1-floor)*.2,8);
      f.update([star(1,.8,'#ff0000'),star(1,.2,'#0000ff','B')]);
      expect(f.material.color.r/f.base.r).toBeCloseTo(floor+(1-floor)*.8,8);
    }finally{f.close();}
  });
  it('triple: mezcla aditiva y noche cuando las tres quedan ocultas',()=>{
    const f=fixture();try{
      f.update([star(1,.5,'#ff0000'),star(1,.3,'#00ff00','B'),star(1,.2,'#0000ff','C')]);
      expect(f.material.color.r/f.base.r).toBeCloseTo(floor+(1-floor)*.5,8);
      expect(f.material.color.g/f.base.g).toBeCloseTo(floor+(1-floor)*.3,8);
      expect(f.material.color.b/f.base.b).toBeCloseTo(floor+(1-floor)*.2,8);
      f.site.rotation.z=Math.PI;
      f.update([star(1,.5),star(1,.3,'#ffffff','B'),star(1,.2,'#ffffff','C')]);
      expect(f.material.color.r/f.base.r).toBeCloseTo(floor,8);
    }finally{f.close();}
  });
  it('crepúsculo continuo y estado independiente de cámara y repetición (pausa)',()=>{
    const f=fixture();try{
      const values=[-.11,-.08,-.04,0,.02,.05,.12,1].map(y=>{
        f.update([star(y)]);return f.material.color.r;
      });
      for(let i=1;i<values.length;i++)expect(values[i]!).toBeGreaterThanOrEqual(values[i-1]!);
      f.update([star(-.04)]);const previous=f.material.color.clone();
      expect(previous.r).toBeGreaterThan(f.base.r*floor);
      expect(previous.r).toBeLessThan(f.base.r*.18);
      f.camera.position.set(.1,.2,.3);f.camera.lookAt(0,0,0);
      f.update([star(-.04)]);expect(f.material.color.equals(previous)).toBe(true);
    }finally{f.close();}
  });
  it('sin fuentes físicas no inventa luz y restaura el material al cerrar',()=>{
    const f=fixture();try{
      f.update([{...star(1),physicallyResolved:false},star(1,0)]);
      expect(f.material.color.r/f.base.r).toBeCloseTo(floor,8);
      f.binding.dispose();expect(f.material.color.equals(f.base)).toBe(true);
      expect(f.material.opacity).toBe(f.opacity);
    }finally{f.close();}
  });
  it('sin nubosidad local no crea bancos',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group();scene.add(site);
    const clear={...env,localCloudClassCOLSURF6JHF1:'CLEAR' as const};
    expect(attachColsurf6LocalClouds(site,42,.0001,clear)).toBeNull();
    const binding=attachColsurfN1LocalNight(scene,site,.0001,42,clear)!;
    try{binding.update(new THREE.PerspectiveCamera(),[star(1)],[]);
      expect(site.children.some(c=>c.name.includes('bancos nubosos'))).toBe(false);
    }finally{binding.dispose();}
  });
});
