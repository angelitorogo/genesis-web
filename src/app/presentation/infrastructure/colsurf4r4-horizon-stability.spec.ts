import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {attachColsurf3ColonyLandscape} from './colsurf3-colony-landscape';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const lunar:Colsurf3Environment={moon:true,surfaceStyle:'rocky',iceCoverage01:.02,
  baseColorHex:'#aeb6bc',pressurePascal:0,temperatureKelvin:126,function:'HABITATION'};
const planet:Colsurf3Environment={...lunar,moon:false,baseColorHex:'#ad6b37',
  pressurePascal:100000,temperatureKelvin:290};

describe('GENESIS COLSURF.4R4 · horizonte estable sin doble corteza',()=>{
  it.each([{name:'lunar',env:lunar},{name:'planetario',env:planet}])(
    'en paisaje $name no existe anillo visible ni material superpuesto',({env})=>{
      const site=new THREE.Group();
      const landscape=attachColsurf3ColonyLandscape(site,.0002,1,2323,env)!;
      expect(landscape).not.toBeNull();
      expect(landscape.terrain.visible).toBe(false);
      expect(site.children.filter(obj=>obj.visible).every(obj=>obj instanceof THREE.InstancedMesh)).toBe(true);
      expect(site.children.find(obj=>obj.name.includes('continuidad de horizonte'))).toBeUndefined();
      expect(landscape.triangles).toBeLessThan(22000);
      landscape.dispose();
      expect(site.children).toHaveLength(0);
    });

  it.each([true,false])('la proyección conserva los contratos T7l, con micro-normal acotada (terreno nativo: %s)',native=>{
    const surface=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),new THREE.MeshStandardMaterial());
    const site=new THREE.Group();site.position.set(0,1,0);
    const root=new THREE.Group();root.add(surface,site);root.updateMatrixWorld(true);
    const context=attachColvis3NativeTerrainT7i(surface,site,11234,true,.0002,1,native?lunar:undefined)!;
    expect(context).not.toBeNull();
    if(native){
      expect(site.userData['colsurf6TerrainDiagnostics']?.status).toBe('ACTIVE');
      expect(site.children.filter(obj=>obj.name==='GENESIS COLSURF.6G suelo local 3D conforme al atlas orbital'&&obj.visible)).toHaveLength(1);
    }else{
      expect(site.children).toHaveLength(0);
    }
    const shader={vertexShader:'#include <common>\n#include <begin_vertex>',
      fragmentShader:'#include <common>\n#include <map_fragment>\n#include <normal_fragment_maps>\n#include <roughnessmap_fragment>',
      uniforms:{} as Record<string,THREE.IUniform>};
    (surface.material as THREE.MeshStandardMaterial).onBeforeCompile(shader as never,null as never);
    expect(shader.vertexShader).toContain('modelViewMatrix*vec4(transformed,1.0)');
    expect(shader.fragmentShader).toContain('dot(colvisDeltaT7l,uColvisTerrainDualXViewT7l)');
    expect(shader.fragmentShader).toContain('colsurf4MaxSlopeT7l');
    expect(shader.fragmentShader).toContain('colsurf4GrazingT7l');
    expect(shader.fragmentShader).toContain('normal=normalize(colsurf4AbsDetT7l');
    // HF11R1: con terreno nativo no duplicar el microrrelieve lunar histórico.
    expect((shader.uniforms['uColsurf4MoonT7l']!.value as number)).toBe(native?0:1);
    expect(shader.uniforms['uColvisTerrainStrengthT7l']!.value).toBe(native?1.06:.82);
    const cam=new THREE.PerspectiveCamera(60,1,.001,100);
    cam.position.set(1,2,3);cam.lookAt(0,0,0);
    context.updateFrame(cam);
    const origin=shader.uniforms['uColvisTerrainOriginViewT7l']!.value as THREE.Vector3;
    const first=origin.clone().applyMatrix4(cam.matrixWorld);
    cam.position.set(-2,2,-1);cam.lookAt(0,0,0);
    context.updateFrame(cam);
    expect(origin.clone().applyMatrix4(cam.matrixWorld).distanceTo(first)).toBeLessThan(1e-5);
    context.dispose();
    expect(site.children).toHaveLength(0);
    surface.geometry.dispose();
    surface.material.dispose();
  });
});
