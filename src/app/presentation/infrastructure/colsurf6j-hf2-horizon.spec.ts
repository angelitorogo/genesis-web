import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
import {
  attachColsurf6LocalClouds,colsurf6CloudPlanHF1,
  colsurf6HorizonCloudLayoutHF2,
} from './colsurf6-local-clouds';

const env:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,
  baseColorHex:'#a9815d',pressurePascal:85000,temperatureKelvin:275,
  function:'HABITATION',atmospherePresent:true,cloudCoverageFraction01:.72};

function cameraForAzimuth(angle:number,zoom:number):THREE.PerspectiveCamera{
  const c=new THREE.PerspectiveCamera(52,1.6,.00001,40);
  const dist=.002*29.6;
  c.position.set(Math.sin(angle)*dist*Math.cos(.2),dist*Math.sin(.2),
    Math.cos(angle)*dist*Math.cos(.2));
  c.up.set(0,1,0);c.lookAt(new THREE.Vector3());
  c.zoom=zoom;c.updateProjectionMatrix();
  return c;
}
function countVisible(puffs:readonly THREE.Object3D[],camera:THREE.PerspectiveCamera){
  camera.updateWorldMatrix(true,false);
  return puffs.filter(sprite=>{
    const ndc=sprite.getWorldPosition(new THREE.Vector3()).project(camera);
    return Math.abs(ndc.x)<1 && ndc.y>0 && ndc.y<1 && ndc.z>=-1&&ndc.z<=1;
  }).length;
}

describe('GENESIS COLSURF.6J-HF2 · nubes de horizonte independientes del primer fotograma',()=>{
  it('el layout es determinista y depende de la dirección de las nubes próximas',()=>{
    const plan=colsurf6CloudPlanHF1({...env,localCloudClassCOLSURF6JHF1:'CLOUD_ADJACENT',
      localCloudCoverageFraction01:.73,nearbyCloudCoverageFraction01:.85})!;
    const a=colsurf6HorizonCloudLayoutHF2(12091,plan,Math.PI*1.5);
    const b=colsurf6HorizonCloudLayoutHF2(12091,plan,Math.PI*1.5);
    const c=colsurf6HorizonCloudLayoutHF2(12091,plan,Math.PI*.5);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
    expect(a.length).toBe(plan.count);
    expect(a.every(p=>p.radiusFootprints>=290&&p.radiusFootprints<=400&&
      p.altitudeFootprints>=26&&p.altitudeFootprints<=45&&
      p.opacity>=.40&&p.opacity<=.88)).toBe(true);
    // Evitar regresión: el hash firmado anterior producía radios negativos.
    for(let seed=0;seed<80;seed++){
      const samples=colsurf6HorizonCloudLayoutHF2(seed*271+7,plan,Math.PI*1.5);
      expect(samples.every(p=>Number.isFinite(p.angleRadians)&&
        p.radiusFootprints>=290&&p.radiusFootprints<=400&&
        p.altitudeFootprints>=26&&p.altitudeFootprints<=45)).toBe(true);
    }
  });
  it('una nubosidad que rodea al enclave se ve en varios azimuts con el zoom panorámico',()=>{
    const site=new THREE.Group();
    const clouds=attachColsurf6LocalClouds(site,12091,.002,{...env,
      localCloudClassCOLSURF6JHF1:'UNDER_CLOUDS',localCloudCoverageFraction01:.9,
      nearbyCloudCoverageFraction01:.82,cloudBearingRadiansCOLSURF6JHF1:0});
    expect(clouds).not.toBeNull();
    const group=site.children.find(c=>c.name.includes('COLSURF.6J-HF2'))!;
    site.updateMatrixWorld(true);
    const puffs=group.children;
    expect(puffs.length).toBe(16);
    const fromFirst=countVisible(puffs,cameraForAzimuth(0,1));
    const fromOpposite=countVisible(puffs,cameraForAzimuth(Math.PI,1));
    expect(fromFirst).toBeGreaterThan(0);
    expect(fromOpposite).toBeGreaterThan(0);
    const oldPositions=puffs.map(sprite=>sprite.position.clone());
    clouds?.updateFrame(cameraForAzimuth(0,8));
    clouds?.updateFrame(cameraForAzimuth(Math.PI,1));
    expect(puffs.every((sprite,i)=>sprite.position.equals(oldPositions[i]!))).toBe(true);
    clouds?.dispose();
    expect(site.children.length).toBe(0);
  });
  it('los bancos próximos aparecen en el sector correcto sin perseguir la cámara',()=>{
    const site=new THREE.Group();
    const clouds=attachColsurf6LocalClouds(site,12091,.002,{...env,
      localCloudClassCOLSURF6JHF1:'NEAR_CLOUDS',localCloudCoverageFraction01:.5,
      nearbyCloudCoverageFraction01:.72,cloudBearingRadiansCOLSURF6JHF1:Math.PI*1.5});
    expect(clouds).not.toBeNull();
    site.updateMatrixWorld(true);
    const group=site.children.find(c=>c.name.includes('COLSURF.6J-HF2'))!;
    expect(countVisible(group.children,cameraForAzimuth(0,1))).toBeGreaterThan(0);
    clouds?.dispose();
  });
  it('sin atmósfera o con nubes lejanas no se crean grupos nubosos',()=>{
    const site=new THREE.Group();
    const far={...env,localCloudClassCOLSURF6JHF1:'CLEAR' as const,
      localCloudCoverageFraction01:0,nearbyCloudCoverageFraction01:0};
    expect(attachColsurf6LocalClouds(site,12091,.002,far)).toBeNull();
    expect(attachColsurf6LocalClouds(site,12091,.002,{...env,atmospherePresent:false,
      localCloudClassCOLSURF6JHF1:'UNDER_CLOUDS'})).toBeNull();
    expect(attachColsurf6LocalClouds(site,12091,.002,{...env,moon:true,atmospherePresent:false,
      localCloudClassCOLSURF6JHF1:'UNDER_CLOUDS'})).toBeNull();
    expect(site.children.length).toBe(0);
  });
});
