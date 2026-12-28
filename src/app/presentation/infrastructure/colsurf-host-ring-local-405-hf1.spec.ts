import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {hostRingProjection405HF1,hostRingObserver405HF1,hostRingNear405HF1,hostRingFicheDistance405HF2} from './colsurf-host-ring-local-405-hf1';
import {viscorbLocalOrbitLayoutV1,viscorbMoonOrbitPresentationScaleV1} from '../system/viscorb-local-orbit-projection';
import {hostSkyProjectionHF1} from './colsurf-hostvis-hf1-optics';
import {hf4RingRay,type HF4RingBand} from './colsurf-ringvis1-hf4-optics';
import {attachColsurfN1LocalNight,type ColsurfN1Moon} from './colsurf-n1-local-night';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const bands:HF4RingBand[]=[{inner:1.4,outer:2.4,profile:Uint8Array.from([0,0,0,180])},{inner:2.8,outer:4.4,profile:Uint8Array.from([0,0,0,180])}];
const layers=[{extentRadius:4.4,stableRingHF1:true,enabled:true},{extentRadius:1.03,enabled:true}];
const up=new THREE.Vector3(0,1,0);
const proj=(d:number)=>hostRingProjection405HF1(.01,50,.7,1,1,layers,d,4.4)!;

describe('GENESIS 40.5-HF1 · anillos desde el observador local',()=>{
  it('conserva el centro físico, la escala común y los rayos interiores/exteriores',()=>{
    for(const radial of [1.2,1.8,2.6,3.3,4.3]){
      const eye=new THREE.Vector3(radial,.03,0),p=proj(eye.length());
      expect(p.local405HF1).toBe(true);
      expect(p.distance/p.scale).toBeCloseTo(eye.length(),12);
      expect(p.included).toEqual([true,true]);
      expect(p.distance+p.scale*4.4).toBeLessThan(50);
      const centre=eye.clone().negate();
      const physical={centre,normal:up,bands};
      const visual={centre:centre.clone().normalize().multiplyScalar(p.distance/p.scale),normal:up,bands};
      for(const r of [1.2,1.7,2.6,3.5,4.8]){
        const direction=new THREE.Vector3(r,0,0).sub(eye).normalize();
        const actual=hf4RingRay(visual,direction),expected=hf4RingRay(physical,direction);
        expect(actual.region).toBe(expected.region);
        expect(actual.radius).toBeCloseTo(expected.radius!,10);
        expect(actual.transmission).toBeCloseTo(expected.transmission,10);
      }
    }
  });
  it('no oculta una banda exterior porque el anfitrión quede a espaldas de la cámara',()=>{
    const eye=new THREE.Vector3(1.8,.03,0),p=proj(eye.length());
    const ray=new THREE.Vector3(3.5,0,0).sub(eye).normalize();
    expect(ray.dot(eye.clone().negate().normalize())).toBeLessThan(0);
    expect(hf4RingRay({centre:eye.clone().negate().normalize().multiplyScalar(p.distance/p.scale),normal:up,bands},ray).region).toBe('band');
  });
  it('distingue huecos y altura respecto al plano, y conserva HOSTVIS exterior',()=>{
    expect(hostRingObserver405HF1(new THREE.Vector3(1.2,.03,0),up,bands)?.region).toBe('inner');
    expect(hostRingObserver405HF1(new THREE.Vector3(1.8,.03,0),up,bands)?.bandIndex).toBe(1);
    expect(hostRingObserver405HF1(new THREE.Vector3(2.6,.03,0),up,bands)?.region).toBe('gap');
    expect(hostRingObserver405HF1(new THREE.Vector3(3.3,.03,0),up,bands)?.bandIndex).toBe(2);
    expect(hostRingObserver405HF1(new THREE.Vector3(4.8,.03,0),up,bands)?.region).toBe('outer');
    expect(proj(10)).toEqual(hostSkyProjectionHF1(.01,50,.7,1,1,layers));
    for(const d of [4.4,5.5])expect(proj(d-1e-8).distance/proj(d-1e-8).scale).toBeCloseTo(proj(d+1e-8).distance/proj(d+1e-8).scale,6);
    expect(hostRingNear405HF1(.01,50,5,0)).toBeGreaterThan(0);
    expect(hostRingNear405HF1(.01,50,5,.0001)).toBeLessThan(.01);
  });
  it('intersecta la geometría anular real por delante y por detrás del observador',()=>{
    const group=new THREE.Group(),material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
    const geometries=bands.map(b=>new THREE.RingGeometry(b.inner,b.outer,512,1));
    const meshes=geometries.map(geometry=>{const mesh=new THREE.Mesh(geometry,material);mesh.rotation.x=-Math.PI/2;group.add(mesh);return mesh;});
    try{
      for(const radial of [1.8,3.3])for(const height of [-.03,.03]){
        const eye=new THREE.Vector3(radial,height,0),p=proj(eye.length());
        group.position.copy(eye).negate().multiplyScalar(p.scale);group.scale.setScalar(p.scale);group.updateMatrixWorld(true);
        // A ray to exactly azimuth zero lies on the shared radial seam of
        // RingGeometry. Test points strictly inside actual triangles on
        // both sides of that seam, not an ambiguous edge intersection.
        for(const [i,mesh] of meshes.entries()){
          const geometry=mesh.geometry,positions=geometry.getAttribute('position'),index=geometry.index!;
          for(const triangle of [0,1,1022,1023]){
            const localPoint=new THREE.Vector3();
            for(let vertex=0;vertex<3;vertex++)localPoint.add(new THREE.Vector3().fromBufferAttribute(positions,index.getX(triangle*3+vertex)));
            localPoint.multiplyScalar(1/3);
            const radius=localPoint.length();
            expect(radius).toBeGreaterThan(bands[i]!.inner);expect(radius).toBeLessThan(bands[i]!.outer);
            const target=mesh.localToWorld(localPoint.clone()),direction=target.clone().normalize();
            const hits=new THREE.Raycaster(new THREE.Vector3(),direction,0,50).intersectObject(group,true);
            expect(hits.length).toBeGreaterThan(0);
            expect(hits[0]!.object).toBe(mesh);
            expect(hits[0]!.point.distanceTo(target)).toBeLessThan(1e-7);
            expect(group.worldToLocal(hits[0]!.point.clone()).length()).toBeCloseTo(radius,7);
          }
        }
        const gap=new THREE.Vector3(2.6*Math.cos(.037),0,2.6*Math.sin(.037)).sub(eye).normalize();
        expect(new THREE.Raycaster(new THREE.Vector3(),gap,0,50).intersectObject(group,true)).toHaveLength(0);
      }
    }finally{for(const g of geometries)g.dispose();material.dispose();}
  });
  it('reconcilia la escala radial de la ficha sin convertirla en distancia física',()=>{
    const layout=viscorbLocalOrbitLayoutV1([{periapsisPlanetRadii:5,apoapsisPlanetRadii:6,radiusEarth:.1},
      {periapsisPlanetRadii:9,apoapsisPlanetRadii:10,radiusEarth:.15},{periapsisPlanetRadii:60,apoapsisPlanetRadii:65,radiusEarth:.2}],4.4)!;
    const factor=viscorbMoonOrbitPresentationScaleV1(layout);
    expect(factor).toBeLessThan(1);
    for(const [distance,peri] of [[5,5],[9,9]] as const){
      const reference=hostRingFicheDistance405HF2(layout,distance,peri,.01,1)!;
      expect(reference).toBeCloseTo(distance*layout.scenePerPlanetRadius/layout.planetRadius,12);
      const projected=hostRingProjection405HF1(.01,50,.7,1,1,layers,distance,4.4,reference)!;
      expect(projected.ficheReference405HF2).toBe(true);
      expect(projected.distance/projected.scale).toBeCloseTo(reference,12);
      expect(hostRingObserver405HF1(new THREE.Vector3(reference,0,0),up,bands)?.region).toBe('band');
      expect(hostRingObserver405HF1(new THREE.Vector3(distance,0,0),up,bands)?.region).toBe('outer');
    }
    expect(hostRingFicheDistance405HF2(layout,5,1,.01,1)).toBeUndefined();
    expect(hostRingFicheDistance405HF2(null,5,5,.01,1)).toBeUndefined();
    expect(hostRingProjection405HF1(.01,50,.7,1,1,layers,10,4.4,.5)).toEqual(proj(10));
  });
  it('coloca el grupo real del anfitrión sin encoger sus anillos ni descartarlo detrás de la cámara',()=>{
    const env:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,
      pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'RECONSTRUCTION'};
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.01,80);
    scene.add(site);scene.background=new THREE.Color('#000000');site.rotation.x=Math.PI;
    camera.lookAt(1,-.03,0);camera.updateMatrixWorld(true);
    const night=attachColsurfN1LocalNight(scene,site,.01,123,env)!;
    const object=new THREE.Group(),ring=new THREE.Group();object.add(ring);
    const eye=new THREE.Vector3(1.8,.03,0);
    const host:ColsurfN1Moon={id:'host-planet',directionWorld:eye.clone().negate().normalize(),orientationWorldHF12:new THREE.Quaternion(),
      angularRadiusRadians:Math.asin(1/eye.length()),visualAngularRadiusRadians:.7,distancePlanetRadii:eye.length(),hostRadiusEarth:10,colorHex:'#778899',
      reflectionHF11R4:{observer:eye,occluders:[],albedo:.3,color:{r:.2,g:.3,b:.4}},
      createVisual:()=>({object,nativeRadius:1,coreExtentRadius:1,naturalRingsHF4:{object:ring,bands},optionalSkyLayers:[{object:ring,extentRadius:4.4,stableRingHF1:true}],resources:[]})};
    try{
      const source={x:1,y:1,z:0,weight01:1,physicallyResolved:true};
      night.update(camera,[source],[host],800);
      expect(object.visible).toBe(true);expect(ring.visible).toBe(true);
      expect(object.position.distanceTo(camera.position)/object.scale.x).toBeCloseTo(eye.length(),10);
      expect(night.moonRenderStateHF11R3('host-planet')?.inFrame).toBe(true);
      expect(night.hostRingObserver405HF1?.()?.bandIndex).toBe(1);
      expect(night.hostOpticalAngle405HF1?.(host,camera)).toBeCloseTo(host.angularRadiusRadians,10);
      const outerEye=eye.clone().multiplyScalar(5/eye.length());
      const reconstructedHost:ColsurfN1Moon={...host,distancePlanetRadii:outerEye.length(),angularRadiusRadians:Math.asin(1/outerEye.length()),
        ringReferenceDistance405HF2:eye.length(),reflectionHF11R4:{...host.reflectionHF11R4!,observer:outerEye}};
      night.update(camera,[source],[reconstructedHost],800);
      expect(night.hostRingObserver405HF1?.()?.region).toBe('outer');
      expect(night.hostRingOpticalObserver405HF2?.()?.bandIndex).toBe(1);
      expect(object.position.distanceTo(camera.position)/object.scale.x).toBeCloseTo(eye.length(),10);
      expect(reconstructedHost.distancePlanetRadii).toBeCloseTo(5,10);
      expect(camera.near).toBe(.01);
    }finally{night.dispose();}
  });
});
