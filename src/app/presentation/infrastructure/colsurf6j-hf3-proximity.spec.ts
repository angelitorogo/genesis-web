import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {
  colsurf6LocalCloudContextFromOverlays,
  colsurf6CloudPlanHF1,
  colsurf6HorizonCloudLayoutHF2,
} from './colsurf6-local-clouds';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const environment:Colsurf3Environment={moon:false,surfaceStyle:'rocky',
  iceCoverage01:0,baseColorHex:'#956e42',pressurePascal:94000,
  temperatureKelvin:287,function:'HABITATION',atmospherePresent:true,
  cloudCoverageFraction01:1};

function orbitalCloudMask(u:number,spread:number):{
  site:THREE.Group;overlay:THREE.Mesh;dispose:()=>void;
}{
  const width=128,height=64;
  const data=new Uint8Array(width*height*4);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const sampleU=(x+.5)/width,sampleV=(y+.5)/height;
    const deltaU=Math.min(Math.abs(sampleU-u),1-Math.abs(sampleU-u));
    const distance=Math.hypot(deltaU/spread,Math.abs(sampleV-.5)/.14);
    const offset=(y*width+x)*4;
    data[offset]=data[offset+1]=data[offset+2]=255;
    data[offset+3]=Math.round(255*Math.max(0,1-distance*distance));
  }
  const map=new THREE.DataTexture(data,width,height,THREE.RGBAFormat);
  map.flipY=true;map.needsUpdate=true;
  const geometry=new THREE.SphereGeometry(1.024,64,32);
  const material=new THREE.MeshStandardMaterial({map,transparent:true,opacity:.91});
  const overlay=new THREE.Mesh(geometry,material);
  const site=new THREE.Group();site.position.set(0,0,1);
  site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1));
  const parent=new THREE.Group();parent.add(overlay,site);parent.updateMatrixWorld(true);
  return {site,overlay,dispose:()=>{material.dispose();geometry.dispose();map.dispose();}};
}

function profile(u:number,spread:number){
  const fixture=orbitalCloudMask(u,spread);
  const result=colsurf6LocalCloudContextFromOverlays(fixture.site,[fixture.overlay]);
  fixture.dispose();
  return result;
}

describe('GENESIS COLSURF.6J-HF3 · nubes realmente próximas frente a nubes remotas',()=>{
  it('mantiene cobertura cuando la colonia está bajo la masa nubosa',()=>{
    const p=profile(.25,.12);
    expect(p.localCloudClassCOLSURF6JHF1).toBe('UNDER_CLOUDS');
    expect(colsurf6CloudPlanHF1({...environment,...p})?.count).toBe(16);
  });

  it('mantiene cobertura cuando hay nubes contiguas y próximas',()=>{
    const near=profile(.295,.020);
    expect(near.localCloudClassCOLSURF6JHF1).toBe('NEAR_CLOUDS');
    expect(near.nearestCloudAngularDistanceRadians).toBeGreaterThan(.16);
    expect(near.nearestCloudAngularDistanceRadians).toBeLessThanOrEqual(.30);
    const plan=colsurf6CloudPlanHF1({...environment,...near});
    expect(plan?.count).toBe(8);
    expect(colsurf6HorizonCloudLayoutHF2(9811,plan!,near.cloudBearingRadiansCOLSURF6JHF1??null).length).toBe(8);
  });

  it('descarta un banco lejano que HF1/HF2 clasificaban equivocadamente como cercano',()=>{
    const far=profile(.315,.016);
    expect(far.localCloudClassCOLSURF6JHF1).toBe('CLEAR');
    expect(far.localCloudCoverageFraction01).toBe(0);
    expect(far.nearestCloudAngularDistanceRadians).toBeNull();
    expect(colsurf6CloudPlanHF1({...environment,...far})).toBeNull();
  });

  it('descarta nubes en el hemisferio opuesto',()=>{
    const opposite=profile(.62,.04);
    expect(opposite.localCloudClassCOLSURF6JHF1).toBe('CLEAR');
    expect(colsurf6CloudPlanHF1({...environment,...opposite})).toBeNull();
  });

  it('NO inventa bancos de horizonte por cobertura global sin mapa orbital local',()=>{
    expect(colsurf6LocalCloudContextFromOverlays(new THREE.Group(),[])).toEqual({});
    expect(colsurf6CloudPlanHF1({...environment,cloudCoverageFraction01:1})).toBeNull();
    expect(colsurf6CloudPlanHF1({...environment,cloudCoverageFraction01:1,
      localCloudClassCOLSURF6JHF1:'CLEAR'})).toBeNull();
  });

  it('conserva la exclusión de mundos y lunas sin atmósfera',()=>{
    const near=profile(.295,.020);
    expect(colsurf6CloudPlanHF1({...environment,...near,atmospherePresent:false})).toBeNull();
    expect(colsurf6CloudPlanHF1({...environment,...near,moon:true,atmospherePresent:false})).toBeNull();
  });
});
