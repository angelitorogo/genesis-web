import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import {colvis3TerrainCoordinatesT7l,colvis3TerrainDualBasisT7l} from './colvis3-colony-terrain-frame-t7l';

function setup(scale:number,irregular=false){
  const root=new THREE.Group();
  root.rotation.set(.23,-.38,.12);
  const moon=new THREE.Group();
  moon.scale.setScalar(scale);
  root.add(moon);
  const original=new THREE.MeshPhysicalMaterial({color:0xc6d5e4,roughness:.82});
  const surface=new THREE.Mesh(irregular
    ? new THREE.IcosahedronGeometry(1,3):new THREE.SphereGeometry(1,32,24),original);
  moon.add(surface);
  const site=new THREE.Group();
  site.position.set(0,scale,0);
  site.rotation.y=.8;
  root.add(site);
  root.updateMatrixWorld(true);
  return {root,moon,surface,site,original};
}

describe('GENESIS 38.bis-T7l · frame local colonia/superficie bloqueado al zoom',()=>{
  it('no añade superficies y restaura el material y atlas al cerrar',()=>{
    const {surface,site,original}=setup(.2);
    const before=surface.children.length;
    const ctx=attachColvis3NativeTerrainT7i(surface,site,18374,true,.0002,.2)!;
    expect(ctx).not.toBeNull();
    expect(surface.children.length).toBe(before);
    expect(surface.material).not.toBe(original);
    ctx.setZoom(.32);
    ctx.setZoom(8);
    ctx.dispose();ctx.dispose();
    expect(surface.material).toBe(original);
    surface.geometry.dispose();original.dispose();
  });
  it.each([1,.08,.007])('mantiene el mismo detalle espacial con escala lunar %s',scale=>{
    const {root,surface,site,original}=setup(scale,scale<.1);
    const footprint=scale*.00025;
    const ctx=attachColvis3NativeTerrainT7i(surface,site,7,true,footprint,scale)!;
    const shader={
      vertexShader:'#include <common>\n#include <begin_vertex>',
      fragmentShader:'#include <common>\nvoid main(){vec4 diffuseColor=vec4(1.);#include <map_fragment>}',
      uniforms:{} as Record<string,THREE.IUniform>,
    };
    (surface.material as THREE.MeshStandardMaterial).onBeforeCompile(shader as never,null as never);
    expect(shader.vertexShader).toContain('modelViewMatrix*vec4(transformed,1.0)');
    expect(shader.fragmentShader).toContain('dot(colvisDeltaT7l,uColvisTerrainDualXViewT7l)');
    expect(shader.fragmentShader).not.toContain('uColvisTerrainFootprintT7k');
    const programKey=(surface.material as THREE.MeshStandardMaterial).customProgramCacheKey();
    expect(programKey).toBe(`${original.customProgramCacheKey()}|COLSURF6G-LOCAL-GEOLOGICAL-RECONSTRUCTION-v1|HF4B-ORBITAL-BOUNCE|HF4D-AERIAL-STELLAR-FRONT|HF4E-SPATIAL-DIFFUSE|NATURAL-NIGHT-4011|HOST-NIGHT-FILL-HF5R1`);
    expect(shader.uniforms['uColvisTerrainExtentT7l']!.value).toBe(175);
    const camera=new THREE.PerspectiveCamera(55,1.6,.000001,50);
    for(const zoom of [.32,1,2,4,8]){
      camera.position.set(scale*.02*zoom,scale*(1+.02*zoom),scale*.04*zoom);
      const siteWorld=site.getWorldPosition(new THREE.Vector3());
      camera.lookAt(siteWorld);
      ctx.setZoom(zoom);
      ctx.updateFrame(camera);
      const uniforms=shader.uniforms;
      expect(uniforms['uColvisTerrainExtentT7l']!.value).toBe(175);
      expect((surface.material as THREE.MeshStandardMaterial).customProgramCacheKey()).toBe(programKey);
      const o=uniforms['uColvisTerrainOriginViewT7l']!.value as THREE.Vector3;
      const ex=uniforms['uColvisTerrainDualXViewT7l']!.value as THREE.Vector3;
      const ez=uniforms['uColvisTerrainDualZViewT7l']!.value as THREE.Vector3;
      const point=site.localToWorld(new THREE.Vector3(footprint*.8,0,footprint*-.45));
      const p=point.applyMatrix4(camera.matrixWorldInverse).sub(o);
      const x=p.dot(ex),z=p.dot(ez);
      expect(x).toBeCloseTo(.8,6);
      expect(z).toBeCloseTo(-.45,6);
    }
    root.rotation.y+=.61;
    root.updateMatrixWorld(true);
    ctx.updateFrame(camera);
    const after=site.localToWorld(new THREE.Vector3(footprint*.8,0,footprint*-.45))
      .applyMatrix4(camera.matrixWorldInverse)
      .sub(shader.uniforms['uColvisTerrainOriginViewT7l']!.value as THREE.Vector3);
    expect(after.dot(shader.uniforms['uColvisTerrainDualXViewT7l']!.value as THREE.Vector3))
      .toBeCloseTo(.8,6);
    expect(after.dot(shader.uniforms['uColvisTerrainDualZViewT7l']!.value as THREE.Vector3))
      .toBeCloseTo(-.45,6);
    expect(shader.uniforms['uColvisTerrainExtentT7l']!.value).toBe(175);
    ctx.dispose();surface.geometry.dispose();original.dispose();
  });
  it('HF4b applies only local orbital bounce after the inherited night mask and clears it without a source',()=>{
    const {surface,site,original}=setup(1);
    const mask='outgoingLight *= genesisNightVisibility;';
    original.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`${mask}\n#include <opaque_fragment>`);};
    const context=attachColvis3NativeTerrainT7i(surface,site,7,true,.0002,1)!;
    const camera=new THREE.PerspectiveCamera();camera.position.set(1,2,3);camera.lookAt(site.getWorldPosition(new THREE.Vector3()));
    const shader={vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
    try{
      (surface.material as THREE.MeshStandardMaterial).onBeforeCompile(shader as never,null as never);
      const fragment=shader.fragmentShader;
      expect(fragment.indexOf(mask)).toBeGreaterThan(-1);
      expect(fragment.indexOf('outgoingLight+=diffuseColor.rgb*uOrbitalBounceColorHF4b')).toBeGreaterThan(fragment.indexOf(mask));
      expect(fragment.indexOf('#include <opaque_fragment>')).toBeGreaterThan(fragment.indexOf('outgoingLight+=diffuseColor.rgb*uOrbitalBounceColorHF4b'));
      const gains=shader.uniforms['uOrbitalBounceGainsHF4b']!.value as THREE.Vector2;
      expect(gains.toArray()).toEqual([0,0]);
      const direction=new THREE.Vector3(.2,.8,.4).normalize();
      const observer={night01:1,opticalDensity01:0,up:new THREE.Vector3(0,1,0),sky:new THREE.Color(0),orbitalNightFill01:.2,orbitalNightFillHemisphere01:.1,orbitalNightFillDirection:direction,orbitalNightFillColor:new THREE.Color(0xb7cfff)};
      context.updateFrame(camera);context.updateOrbitalNightHF4b?.(observer,camera);
      expect(gains.toArray()).toEqual([.2,.1]);
      const viewDirection=shader.uniforms['uOrbitalBounceDirectionHF4b']!.value as THREE.Vector3;
      expect(viewDirection.distanceTo(direction.clone().transformDirection(camera.matrixWorldInverse))).toBeLessThan(1e-9);
      context.updateOrbitalNightHF4b?.({...observer,night01:0},camera);
      expect(gains.toArray()).toEqual([0,0]);
      context.updateOrbitalNightHF4b?.(observer,camera);context.updateOrbitalNightHF4b?.(undefined,camera);
      expect(gains.toArray()).toEqual([0,0]);
    }finally{context.dispose();surface.geometry.dispose();original.dispose();}
    expect(surface.material).toBe(original);
  });
  it('HF5 conserva un relleno cromático lunar separado del orbital tras la máscara estelar',()=>{
    const {surface,site,original}=setup(1);
    original.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
      'float genesisNightVisibility=0.01;\noutgoingLight *= genesisNightVisibility;\n#include <opaque_fragment>');};
    const context=attachColvis3NativeTerrainT7i(surface,site,7,true,.0002,1)!;
    const camera=new THREE.PerspectiveCamera();camera.position.set(1,2,3);camera.lookAt(site.getWorldPosition(new THREE.Vector3()));
    const shader={vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
    try{
      (surface.material as THREE.MeshStandardMaterial).onBeforeCompile(shader as never,null as never);
      const fragment=shader.fragmentShader;
      expect(fragment.indexOf('outgoingLight+=hostRecoveryHF5R1')).toBeGreaterThan(fragment.indexOf('outgoingLight *= genesisNightVisibility'));
      const gains=shader.uniforms['uHostTerrainGainsHF5']!.value as THREE.Vector2;
      const orbital=shader.uniforms['uOrbitalBounceGainsHF4b']!.value as THREE.Vector2;
      expect(gains.toArray()).toEqual([0,0]);
      const direction=new THREE.Vector3(0,.1,1).normalize(),color=new THREE.Color('#ad4534');
      const referenceColorHF5R1=new THREE.Color('#42945a');
      const observer={night01:1,opticalDensity01:0,up:new THREE.Vector3(0,1,0),sky:new THREE.Color(0),hostNightFillHF5:{direction,color,referenceColorHF5R1,directional:.03,hemisphere:.02}};
      context.updateFrame(camera);context.updateOrbitalNightHF4b?.(observer,camera);
      expect(gains.toArray()).toEqual([.03,.02]);expect(orbital.toArray()).toEqual([0,0]);
      expect((shader.uniforms['uHostTerrainColorHF5']!.value as THREE.Color).equals(color)).toBe(true);
      expect((shader.uniforms['uHostTerrainReferenceColorHF5R1']!.value as THREE.Color).equals(referenceColorHF5R1)).toBe(true);
      expect(fragment).toContain('hostTargetYHF5R1/hostActualYHF5R1');
      expect((shader.uniforms['uHostTerrainDirectionHF5']!.value as THREE.Vector3).distanceTo(direction.clone().transformDirection(camera.matrixWorldInverse))).toBeLessThan(1e-9);
      context.updateOrbitalNightHF4b?.({...observer,naturalNight4011:{direction,color,directional:.02,hemisphere:.013}},camera);
      expect(shader.uniforms['uNaturalDiffuse4011']!.value).toBe(.013);
      expect(fragment).toContain('uNaturalDiffuse4011*.28');
      context.updateOrbitalNightHF4b?.(undefined,camera);expect(gains.toArray()).toEqual([0,0]);
      expect(shader.uniforms['uNaturalDiffuse4011']!.value).toBe(0);
    }finally{context.dispose();surface.geometry.dispose();original.dispose();}
  });
  it('HF4d activa solo el terreno aéreo y restablece los uniformes al volver al ojo libre',()=>{
    const {surface,site,original}=setup(1);
    const ctx=attachColvis3NativeTerrainT7i(surface,site,7,true,.0002,1)!;
    const camera=new THREE.PerspectiveCamera();camera.position.set(1,2,3);camera.lookAt(site.getWorldPosition(new THREE.Vector3()));
    const shader={vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
    try{
      (surface.material as THREE.MeshStandardMaterial).onBeforeCompile(shader as never,null as never);
      expect(shader.uniforms['uAerialStellarEnabledHF4d']!.value).toBe(0);
      const direction=new THREE.Vector3(1,.02,0).normalize();
      ctx.updateFrame(camera);
      ctx.updateAerialStellarHF4d?.([{direction,full:new THREE.Color(1,1,1),applied:new THREE.Color(0,0,0),discRadius:.004,diffuseHF4e:new THREE.Color(1,1,1)}],camera,
        {direction:new THREE.Vector3(0,1,0),fullSky:new THREE.Color(.2,.2,.2),fullGround:new THREE.Color(.05,.05,.05),appliedSky:new THREE.Color(0,0,0),appliedGround:new THREE.Color(0,0,0)});
      expect(shader.uniforms['uAerialAmbientEnabledHF4e']!.value).toBe(1);
      expect(shader.fragmentShader).toContain('irradiance+(desiredHF4e-appliedHF4e)*blendHF4e');
      expect(shader.uniforms['uAerialStellarEnabledHF4d']!.value).toBe(1);
      const directions=shader.uniforms['uAerialStellarDirectionsHF4d']!.value as THREE.Vector4[];
      expect(new THREE.Vector3(directions[0]!.x,directions[0]!.y,directions[0]!.z).distanceTo(direction.clone().transformDirection(camera.matrixWorldInverse))).toBeLessThan(1e-9);
      expect(directions[0]!.w).toBeCloseTo(.004);
      expect(shader.fragmentShader).toContain('RE_Direct(aerialIncidentHF4d');
      expect(shader.fragmentShader).toContain('float orbitalEnergyHF4b=0.30*');
      ctx.updateAerialStellarHF4d?.([],camera);
      expect(shader.uniforms['uAerialStellarEnabledHF4d']!.value).toBe(0);
      expect(shader.uniforms['uAerialAmbientEnabledHF4e']!.value).toBe(0);
      expect(directions.every(d=>d.w===0)).toBe(true);
    }finally{ctx.dispose();surface.geometry.dispose();original.dispose();}
  });
  it('rechaza contratos y materiales inválidos sin tocar la superficie',()=>{
    const {surface,site,original}=setup(1);
    expect(attachColvis3NativeTerrainT7i(surface,site,1,true,0,1)).toBeNull();
    // Do not assign a MeshBasicMaterial to a Mesh inferred as MeshPhysicalMaterial:
    // test the rejection against a separate, correctly typed mesh instead.
    const unsupportedMaterial=new THREE.MeshBasicMaterial();
    const unsupportedSurface=new THREE.Mesh(surface.geometry,unsupportedMaterial);
    expect(attachColvis3NativeTerrainT7i(unsupportedSurface,site,1,true,.001,1)).toBeNull();
    expect(surface.material).toBe(original);
    unsupportedMaterial.dispose();
    surface.geometry.dispose();original.dispose();
  });
  it('resuelve ejes no perpendiculares por su base dual, sin deriva',()=>{
    const b=colvis3TerrainDualBasisT7l({x:2,y:0,z:.3},{x:1,y:0,z:3})!;
    const p=colvis3TerrainCoordinatesT7l({x:2*.6+1*.3,y:0,z:.3*.6+3*.3},b);
    expect(p.x).toBeCloseTo(.6,10);expect(p.z).toBeCloseTo(.3,10);
    expect(colvis3TerrainDualBasisT7l({x:1,y:0,z:0},{x:2,y:0,z:0})).toBeNull();
  });
});
