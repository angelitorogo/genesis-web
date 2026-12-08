import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import {attachColsurf3ColonyLandscape,colsurf4r6NativeGroundY} from './colsurf3-colony-landscape';
import {
  attachColsurf6LocalClouds,
  colsurf6CloudCoverFromModel,
  colsurf6LocalCloudContextFromOverlays,
} from './colsurf6-local-clouds';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const env:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,
  baseColorHex:'#b18b5f',pressurePascal:101325,temperatureKelvin:284,function:'HABITATION'};

function fixture(){
  const root=new THREE.Group();root.scale.setScalar(.08);
  const map=new THREE.DataTexture(new Uint8Array([
    153,100,55,255,174,128,75,255, 131,89,57,255,177,119,65,255,
  ]),2,2,THREE.RGBAFormat);map.needsUpdate=true;
  const material=new THREE.MeshStandardMaterial({map});
  const surface=new THREE.Mesh(new THREE.SphereGeometry(1,64,48),material);
  surface.scale.set(1,1.06,1);
  const site=new THREE.Group();site.position.y=1.06;
  root.add(surface,site);root.updateMatrixWorld(true);
  return {root,surface,site,material,map};
}

function cloudPatchTexture(width:number,height:number,patches:readonly {u:number;v:number;radiusU:number;radiusV:number;alpha:number}[]):THREE.DataTexture{
  const data=new Uint8Array(width*height*4);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const offset=(y*width+x)*4;
    data[offset]=255;data[offset+1]=255;data[offset+2]=255;data[offset+3]=0;
    const u=(x+.5)/width;
    const v=(y+.5)/height;
    let alpha=0;
    for(const patch of patches){
      const du=Math.min(Math.abs(u-patch.u),1-Math.abs(u-patch.u))/Math.max(.0001,patch.radiusU);
      const dv=Math.abs(v-patch.v)/Math.max(.0001,patch.radiusV);
      const d=Math.sqrt(du*du+dv*dv);
      if(d>=1)continue;
      alpha=Math.max(alpha,patch.alpha*(1-d*d));
    }
    data[offset+3]=Math.round(clamp(alpha)*255);
  }
  const texture=new THREE.DataTexture(data,width,height,THREE.RGBAFormat);
  texture.needsUpdate=true;
  return texture;
}

function cloudOverlayFixture(texture:THREE.DataTexture){
  const root=new THREE.Group();
  const site=new THREE.Group();
  site.position.set(0,0,1);
  site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1));
  const overlay=new THREE.Mesh(new THREE.SphereGeometry(1.024,48,24),
    new THREE.MeshStandardMaterial({map:texture,transparent:true,opacity:.91,color:0xffffff}));
  root.add(overlay,site);
  root.updateMatrixWorld(true);
  return {root,site,overlay};
}

const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));

describe('GENESIS COLSURF.6G · reconciliación del parche con la superficie nativa',()=>{
  it('terreno local comparte material nativo y se alinea sin una placa beige',()=>{
    const {surface,site,material,map}=fixture();
    const context=attachColvis3NativeTerrainT7i(surface,site,13111,false,.0002,1,env)!;
    const ground=site.children.find(child=>child.name.includes('COLSURF.6G suelo local')) as THREE.Mesh;
    expect(ground).toBeInstanceOf(THREE.Mesh);
    expect(ground.visible).toBe(true);
    const groundMaterial=ground.material as THREE.MeshStandardMaterial;
    expect(groundMaterial.map).toBe(map);
    expect(groundMaterial.vertexColors).toBe(true);
    expect(groundMaterial.transparent).toBe(false);
    expect(groundMaterial.depthWrite).toBe(true);
    expect(groundMaterial.polygonOffset).toBe(true);
    const pos=ground.geometry.getAttribute('position') as THREE.BufferAttribute;
    // HF4: the original mineral shader must cover the whole actual mesh,
    // with spatially stable UV frequencies and no zoom-dependent cutoff.
    const shader={vertexShader:'#include <common>\n#include <begin_vertex>',
      fragmentShader:'#include <common>\n#include <map_fragment>',
      uniforms:{} as Record<string,THREE.IUniform>};
    groundMaterial.onBeforeCompile(shader as never,null as never);
    let maxRadius=0;
    for(let i=0;i<pos.count;i++)maxRadius=Math.max(maxRadius,Math.hypot(pos.getX(i),pos.getZ(i))/.0002);
    const extent=shader.uniforms['uColvisTerrainExtentT7l']!.value as number;
    expect(extent*.74+1e-3).toBeGreaterThanOrEqual(maxRadius);
    expect(extent).toBeGreaterThan(175);
    for(const zoom of [.32,1,5,8]){
      context.setZoom(zoom);
      expect(shader.uniforms['uColvisTerrainExtentT7l']!.value).toBe(extent);
    }
    const nativeY=colsurf4r6NativeGroundY(surface,site,0,0,1)!;
    expect(Math.abs(pos.getY(0)-nativeY)).toBeLessThan(.0002*.15);
    expect(site.children.filter(child=>child.name.includes('acceso compactado'))
      .every(child=>!child.visible)).toBe(true);
    context.dispose();
    expect(surface.material).toBe(material);
    expect(site.children).toHaveLength(0);
    map.dispose();material.dispose();surface.geometry.dispose();
  });
  it('si no hay anfitrión real, no aparece una malla extra',()=>{
    const site=new THREE.Group();
    const landscape=attachColsurf3ColonyLandscape(site,.0002,1,81377,env)!;
    expect(landscape.terrain.visible).toBe(false);
    landscape.dispose();
    expect(site.children).toHaveLength(0);
  });
  it('sin apoyo nativo no dibuja parches ni rocas falsas en un planeta',()=>{
    const {root,surface,site,map,material}=fixture();
    site.position.y=3;
    root.updateMatrixWorld(true);
    const landscape=attachColsurf3ColonyLandscape(site,.0002,1,999,env,surface)!;
    expect(landscape.terrain.visible).toBe(false);
    expect(landscape.rocks.count).toBe(0);
    landscape.dispose();map.dispose();material.dispose();surface.geometry.dispose();
  });
  it('no inventa nubes a partir de presión o cobertura global, exige clase local',()=>{
    const site=new THREE.Group();
    expect(colsurf6CloudCoverFromModel({cloudCoverageFraction01:.68})).toBe(.68);
    expect(colsurf6CloudCoverFromModel({pressurePascal:100000})).toBeNull();
    expect(attachColsurf6LocalClouds(site,222,.0002,env)).toBeNull();
    expect(attachColsurf6LocalClouds(site,222,.0002,{...env,cloudCoverageFraction01:.95})).toBeNull();
    const cloudy=attachColsurf6LocalClouds(site,222,.0002,{...env,cloudCoverageFraction01:.95,
      localCloudClassCOLSURF6JHF1:'UNDER_CLOUDS',localCloudCoverageFraction01:.80});
    expect(cloudy).not.toBeNull();
    cloudy?.dispose();
    expect(site.children).toHaveLength(0);
  });
  it('proyecta nubes locales desde el atlas orbital cuando pasan cerca de la colonia',()=>{
    const texture=cloudPatchTexture(64,32,[{u:.25,v:.5,radiusU:.09,radiusV:.14,alpha:1}]);
    const {root,site,overlay}=cloudOverlayFixture(texture);
    const context=colsurf6LocalCloudContextFromOverlays(site,[overlay]);
    expect((context.localCloudCoverageFraction01 ?? 0)).toBeGreaterThan(.2);
    expect((context.nearbyCloudCoverageFraction01 ?? 0)).toBeGreaterThan(.15);
    const cloudy=attachColsurf6LocalClouds(site,222,.0002,{...env,...context,cloudCoverageFraction01:.95});
    expect(cloudy).not.toBeNull();
    cloudy?.dispose();
    (overlay.material as THREE.MeshStandardMaterial).dispose();
    overlay.geometry.dispose();texture.dispose();
    root.clear();
  });
  it('ignora nubes lejanas del planeta cuando no pasan cerca ni encima de la colonia',()=>{
    const texture=cloudPatchTexture(64,32,[{u:.62,v:.5,radiusU:.08,radiusV:.14,alpha:1}]);
    const {root,site,overlay}=cloudOverlayFixture(texture);
    const context=colsurf6LocalCloudContextFromOverlays(site,[overlay]);
    expect((context.localCloudCoverageFraction01 ?? 1)).toBeLessThan(.16);
    expect((context.nearbyCloudCoverageFraction01 ?? 1)).toBeLessThan(.16);
    const cloudy=attachColsurf6LocalClouds(site,222,.0002,{...env,...context,cloudCoverageFraction01:.95});
    expect(cloudy).toBeNull();
    (overlay.material as THREE.MeshStandardMaterial).dispose();
    overlay.geometry.dispose();texture.dispose();
    root.clear();
  });
});
