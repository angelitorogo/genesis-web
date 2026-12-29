import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {megaOrbitHF5,megaOpticalAngleHF5,megaSurfaceOrbitRadiusHF6} from './colsurf-megastation-hf5';
import {buildColonialHubPlanHF5,colonialHubExteriorOrbitHF6} from '../system/system-scene-colonial-hub-plan-hf5';
import type {SystemSceneBodySnapshot,SystemSceneSnapshot} from '../system/system-scene-snapshot';
import type {SystemSceneOrbitalInfrastructureManifestVISCIV6e} from '../system/system-scene-orbital-infrastructure-visciv6e';
const planet={id:'p',radiusScene:2} as unknown as SystemSceneBodySnapshot;
const manifest={satellites:[{orbitRadiusPlanetRadii:3}],stations:[{orbitRadiusPlanetRadii:4}],rings:[{orbitRadiusPlanetRadii:5}]} as unknown as SystemSceneOrbitalInfrastructureManifestVISCIV6e;
const snapshot={visualDysonPlans:[{natalPlanetId:'p',tier:'VERY_ADVANCED',founderSpeciesId:'s',design:{style:'HUMANOID',structure:'RING'}}],moons:[{hostPlanetId:'p',orbitId:'m'}],orbits:[{id:'m',semiMajorScene:30}]} as unknown as SystemSceneSnapshot;
describe('GENESIS LUNARVIS.1-HF5 · megaestación local',()=>{
  it('solo utiliza el inventario existente, con el mismo plan determinista',()=>{
    expect(buildColonialHubPlanHF5(null,planet,42,manifest)).toBeNull();
    expect(buildColonialHubPlanHF5(snapshot,{...planet,id:'otro'},42,manifest)).toBeNull();
    const plan=buildColonialHubPlanHF5(snapshot,planet,42,manifest)!;
    expect(plan).toEqual(buildColonialHubPlanHF5(snapshot,planet,42,manifest));
    expect(plan.orbitRadiusPlanetRadii).toBe(30);
  });
  it('reproduce el pivote de la escena científica y conserva el radio durante el avance y retroceso',()=>{
    const plan=buildColonialHubPlanHF5(snapshot,planet,42,manifest)!;
    const axial=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),.27);
    const group=new THREE.Group(),plane=new THREE.Group(),pivot=new THREE.Group(),station=new THREE.Object3D();
    group.quaternion.copy(axial);plane.rotation.set(plan.inclinationRadians,0,plan.ascendingNodeRadians);group.add(plane);plane.add(pivot);pivot.add(station);station.position.x=plan.orbitRadiusPlanetRadii;
    for(const day of [-720,-1,0,1,720]){
      pivot.rotation.y=plan.phaseRadians+plan.angularSpeedRadiansPerDay*day;group.updateMatrixWorld(true);
      const p=megaOrbitHF5(plan,day,axial);
      expect(p.centre.distanceTo(station.getWorldPosition(new THREE.Vector3()))).toBeLessThan(1e-10);
      expect(p.centre.length()).toBeCloseTo(plan.orbitRadiusPlanetRadii,10);
      expect(p.orientation.angleTo(station.getWorldQuaternion(new THREE.Quaternion()))).toBeLessThan(1e-6);
    }
  });
  it('conserva perspectiva y un mínimo de legibilidad sin alterar el radio físico',()=>{
    expect(megaOpticalAngleHF5(.1,2,60,900)).toBeCloseTo(Math.asin(.05),12);
    expect(megaOpticalAngleHF5(.1,2000,60,900)).toBeCloseTo(Math.atan(3.5*Math.tan(Math.PI/6)/900),12);
    expect(megaOpticalAngleHF5(.1,0,60,900)).toBe(0);
  });
});

// The two lunar rulers used to put the terminal inside the native moon orbit.
describe('GENESIS LUNARVIS.1-HF6 · órbita exterior común',()=>{
  const host={...planet,radiusScene:1,physicalRadiusEarthCOLVIS1:1,surfaceStyle:'rocky'} as SystemSceneBodySnapshot;
  const ruler=6371/149597870.7;
  const system={...snapshot,moons:[{id:'m1',hostPlanetId:'p',orbitId:'m1',radiusScene:.01,visualPresentation:{sourceRadiusEarth:.1}},{id:'m2',hostPlanetId:'p',orbitId:'m2',radiusScene:.02,visualPresentation:{sourceRadiusEarth:.2}}],orbits:[{id:'m1',semiMajorScene:3,focusOffsetScene:.3,linearScenePerAu:3/(30*ruler)},{id:'m2',semiMajorScene:7,focusOffsetScene:1.4,linearScenePerAu:7/(300*ruler)}]} as unknown as SystemSceneSnapshot;
  it('conserva la órbita exterior aun con lunas ampliadas localmente',()=>{
    const r=colonialHubExteriorOrbitHF6(system,host,14);
    expect(r.sceneRadius).toBeGreaterThan(4.35/.18);
    expect(r.surfaceRadius).toBeGreaterThan(360.2);
    expect(r.outerRatio).toBeGreaterThanOrEqual(1.5);
    expect(colonialHubExteriorOrbitHF6(system,host,14)).toEqual(r);
  });
  it('usa la misma fase con un radio de cielo exterior a las lunas, también al retroceder',()=>{
    const plan=buildColonialHubPlanHF5(system,host,42,manifest)!;
    const moons=[{orbit:{apoapsisPlanetRadii:360},radiusEarth:.2}];
    const radius=megaSurfaceOrbitRadiusHF6(plan,moons,1);
    expect(radius).toBeGreaterThan(360.2);
    expect(megaSurfaceOrbitRadiusHF6(plan,[],1)).toBeCloseTo(radius,8);
    for(const day of [-720,0,720]){
      const a=megaOrbitHF5(plan,day,new THREE.Quaternion());
      const b=megaOrbitHF5(plan,day,new THREE.Quaternion(),radius);
      expect(a.centre.clone().normalize().distanceTo(b.centre.clone().normalize())).toBeLessThan(1e-10);
      expect(b.centre.length()).toBeCloseTo(radius,8);
    }
  });
});
