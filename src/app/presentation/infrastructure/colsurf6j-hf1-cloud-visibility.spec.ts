import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
import {
  colsurf6LocalCloudContextFromOverlays,
  colsurf6CloudPlanHF1,
  attachColsurf6LocalClouds,
} from './colsurf6-local-clouds';

const env:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,
  baseColorHex:'#9f7658',pressurePascal:103000,temperatureKelvin:281,
  atmospherePresent:true,cloudCoverageFraction01:.82,function:'HABITATION'};

function fixture(u:number,spreadU:number,cover=1){
  const w=128,h=64,data=new Uint8Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const offset=(y*w+x)*4;
    const dx=Math.min(Math.abs((x+.5)/w-u),1-Math.abs((x+.5)/w-u));
    const dy=Math.abs((y+.5)/h-.5);
    const radius=Math.hypot(dx/spreadU,dy/.14);
    data[offset]=255;data[offset+1]=255;data[offset+2]=255;
    data[offset+3]=Math.round(255*cover*Math.max(0,1-radius*radius));
  }
  const tex=new THREE.DataTexture(data,w,h,THREE.RGBAFormat);
  tex.flipY=true;tex.needsUpdate=true;
  const sphere=new THREE.Mesh(new THREE.SphereGeometry(1.024,64,32),
    new THREE.MeshStandardMaterial({map:tex,transparent:true,opacity:.91}));
  const site=new THREE.Group();
  site.position.set(0,0,1);
  site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1));
  const root=new THREE.Group();
  root.add(sphere,site);
  root.updateMatrixWorld(true);
  return {site,sphere,dispose:()=>{
    (sphere.material as THREE.MeshStandardMaterial).dispose();
    sphere.geometry.dispose();tex.dispose();
  }};
}

describe('GENESIS COLSURF.6J-HF1 · detección regional y nubes dentro del encuadre',()=>{
  it('detecta la cubierta que pasa por encima de la colonia',()=>{
    const f=fixture(.25,.12);
    const profile=colsurf6LocalCloudContextFromOverlays(f.site,[f.sphere]);
    expect(profile.localCloudClassCOLSURF6JHF1).toBe('UNDER_CLOUDS');
    expect(profile.localCloudCoverageFraction01).toBeGreaterThan(.30);
    expect(colsurf6CloudPlanHF1({...env,...profile})?.count).toBe(16);
    f.dispose();
  });
  it('identifica masas de nubes realmente próximas fuera del punto exacto',()=>{
    // Centro a ~0,25 rad; la capa tiene borde nuboso dentro del entorno local.
    const f=fixture(.295,.020);
    const profile=colsurf6LocalCloudContextFromOverlays(f.site,[f.sphere]);
    expect(profile.localCloudClassCOLSURF6JHF1).toBe('NEAR_CLOUDS');
    expect(profile.nearestCloudAngularDistanceRadians).toBeGreaterThan(.10);
    expect(profile.nearestCloudAngularDistanceRadians).toBeLessThanOrEqual(.30);
    expect(colsurf6CloudPlanHF1({...env,...profile})).not.toBeNull();
    f.dispose();
  });
  it('descarta nubes regionalmente alejadas incluso aunque existan en el disco visible',()=>{
    // Este caso se consideraba NEAR_CLOUDS por la ventana excesiva de HF1/HF2.
    const f=fixture(.315,.016);
    const profile=colsurf6LocalCloudContextFromOverlays(f.site,[f.sphere]);
    expect(profile.localCloudClassCOLSURF6JHF1).toBe('CLEAR');
    expect(colsurf6CloudPlanHF1({...env,...profile})).toBeNull();
    f.dispose();
  });
  it('no confunde nubes en la otra cara del planeta con nubes locales',()=>{
    const f=fixture(.62,.04);
    const profile=colsurf6LocalCloudContextFromOverlays(f.site,[f.sphere]);
    expect(profile.localCloudClassCOLSURF6JHF1).toBe('CLEAR');
    expect(colsurf6CloudPlanHF1({...env,...profile})).toBeNull();
    f.dispose();
  });
  it('no inventa nubes si solo hay cobertura global y falta un atlas local',()=>{
    expect(colsurf6CloudPlanHF1({...env,cloudCoverageFraction01:1})).toBeNull();
    expect(colsurf6CloudPlanHF1({...env,cloudCoverageFraction01:1,localCloudClassCOLSURF6JHF1:'CLEAR'})).toBeNull();
  });
  it('sin atmósfera se omite siempre la representación, también en lunas',()=>{
    expect(colsurf6CloudPlanHF1({...env,atmospherePresent:false})).toBeNull();
    expect(colsurf6CloudPlanHF1({...env,pressurePascal:0,atmospherePresent:undefined})).toBeNull();
    expect(colsurf6CloudPlanHF1({...env,pressurePascal:0,atmospherePresent:true})).toBeNull();
    expect(colsurf6CloudPlanHF1({...env,moon:true,atmospherePresent:false})).toBeNull();
  });
  it('mantiene los bancos anclados al planeta al cambiar zoom y azimut',()=>{
    const site=new THREE.Group();
    const profile:Colsurf3Environment={...env,localCloudClassCOLSURF6JHF1:'UNDER_CLOUDS',
      localCloudCoverageFraction01:.9,nearbyCloudCoverageFraction01:.8};
    const clouds=attachColsurf6LocalClouds(site,19081,.002,profile);
    expect(clouds).not.toBeNull();
    const group=site.children.find(c=>c.name.includes('COLSURF.6J-HF2')) as THREE.Group;
    expect(group).toBeInstanceOf(THREE.Group);
    const puffs=group.children as THREE.Sprite[];
    expect(puffs.length).toBe(16);
    expect(puffs.every(s=>s.visible)).toBe(true);
    const fixed=puffs.map(s=>s.position.clone());
    const camera=new THREE.PerspectiveCamera(52,1.6,.0001,20);
    camera.position.set(0,.01,.058);
    camera.lookAt(new THREE.Vector3());
    camera.zoom=8;camera.updateProjectionMatrix();
    clouds?.updateFrame(camera);
    camera.zoom=1;camera.updateProjectionMatrix();
    clouds?.updateFrame(camera);
    camera.position.set(.05,.01,0);
    camera.lookAt(new THREE.Vector3());
    clouds?.updateFrame(camera);
    expect(puffs.every((sprite,i)=>sprite.position.equals(fixed[i]!))).toBe(true);
    expect((site.userData['colsurf6CloudDiagnosticsHF2'] as {count:number}).count).toBe(16);
    clouds?.dispose();
    expect(site.children).toHaveLength(0);
  });
});
