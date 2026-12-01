import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {hf12AdvanceClock} from './colsurf-n2-hf12-clock';
import {colsurfN1R3CreateSkyCadence,colsurfN1R5SimulationDayAtElapsed,colsurfN1R3SkySpinRadians} from './colsurf-n1r3-sky-cadence';
import {attachColsurfN1LocalNight,type ColsurfN1Moon} from './colsurf-n1-local-night';
import {hf11r4LinearHex} from './colsurf-n2-hf11r4-optics';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const env:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,
  pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'HABITATION'};
const Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(0,0,1);
const clock=(time:number,wall:number,index:number,paused=false)=>hf12AdvanceClock(time,wall,index,paused).astronomicalSeconds;

describe('GENESIS COLSURF.N2-HF12 · integración CPU del cielo y planetshine',()=>{
  it('orientaciones, estrellas inerciales y planetshine dependen del mismo estado, no del número de fotogramas',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
    scene.add(site);scene.background=new THREE.Color('#000000');
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,env,true)!;
    const cadence=colsurfN1R3CreateSkyCadence({rotationPeriodHours:24},100,.4)!;
    const direction=new THREE.Vector3(0,.35,-.94).normalize();
    const sources=[{x:-direction.x,y:-direction.y,z:-direction.z,weight01:1,sourceStarColorHex:'#ffffff'}];
    function update(time:number){
      const day=colsurfN1R5SimulationDayAtElapsed(cadence,time),spin=colsurfN1R3SkySpinRadians(cadence,day);
      site.rotation.z=spin;site.updateWorldMatrix(true,false);
      camera.up.copy(Y).applyQuaternion(site.quaternion);
      camera.lookAt(direction.clone().applyQuaternion(site.quaternion));camera.updateMatrixWorld(true);
      const orientation=new THREE.Quaternion().setFromAxisAngle(Y,spin*.25);
      const host:ColsurfN1Moon={id:'host-planet',directionWorld:direction,angularRadiusRadians:.003,visualAngularRadiusRadians:.5,
        distancePlanetRadii:1/Math.sin(.003),hostRadiusEarth:1,colorHex:'#287ac6',orientationWorldHF12:orientation,
        reflectionHF11R4:{albedo:.25,color:hf11r4LinearHex('#287ac6'),observer:direction.clone().multiplyScalar(-1/Math.sin(.003)),occluders:[]}};
      const sibling:ColsurfN1Moon={id:'sister',directionWorld:direction.clone().applyAxisAngle(Y,spin*.4),
        angularRadiusRadians:.008,distancePlanetRadii:100,colorHex:'#999999',orientationWorldHF12:new THREE.Quaternion().setFromAxisAngle(Z,spin*.5)};
      binding.update(camera,sources,[host,sibling]);
      const starfield=scene.getObjectByName('COLSURF.N1 cielo estelar de reconstrucción') as THREE.Points;
      const globe=scene.getObjectByName('COLSURF.N1 luna orbital host-planet')!;
      const moon=scene.getObjectByName('COLSURF.N1 luna orbital sister')!;
      const direct=scene.getObjectByName('COLSURF.N2.HF11R4 luz reflejada del anfitrión') as THREE.DirectionalLight;
      const fill=scene.getObjectByName('COLSURF.N2.HF11R5 relleno cromático del anfitrión') as THREE.HemisphereLight;
      expect(globe.quaternion.angleTo(orientation)).toBeLessThan(1e-7);
      expect(moon.quaternion.angleTo(sibling.orientationWorldHF12!)).toBeLessThan(1e-7);
      const firstStar=new THREE.Vector3().fromBufferAttribute(starfield.geometry.getAttribute('position'),0);
      expect(starfield.quaternion.angleTo(new THREE.Quaternion())).toBeLessThan(1e-7);
      return {astronomy:[...globe.quaternion.toArray(),...moon.quaternion.toArray(),...moon.position.toArray(),direct.intensity,fill.intensity],
        apparentStar:firstStar.clone().applyQuaternion(camera.quaternion.clone().invert()),inertialStar:firstStar};
    }
    try{
      const start=update(0);
      let slow=0;for(let i=0;i<240;i++)slow=clock(slow,.1,3);
      let fast=0;for(let i=0;i<120;i++)fast=clock(fast,1/60,5);
      const a=update(slow),b=update(fast);
      expect(slow).toBeCloseTo(fast,10);
      a.astronomy.forEach((v,i)=>expect(v).toBeCloseTo(b.astronomy[i]!,8));
      expect(a.apparentStar.distanceTo(b.apparentStar)).toBeLessThan(1e-8);
      expect(a.inertialStar.distanceTo(start.inertialStar)).toBe(0);
      expect(a.apparentStar.distanceTo(start.apparentStar)).toBeGreaterThan(.01);
      for(let i=0;i<60;i++)fast=clock(fast,.2,i%6,true);
      const frozen=update(fast);
      expect(frozen.astronomy).toEqual(b.astronomy);
      expect(frozen.apparentStar.distanceTo(b.apparentStar)).toBe(0);
      expect(frozen.astronomy.at(-1)).toBeGreaterThan(0);
      for(let i=0;i<120;i++)fast=hf12AdvanceClock(fast,1/60,5,false,-1).astronomicalSeconds;
      const restored=update(fast);
      restored.astronomy.forEach((v,i)=>expect(v).toBeCloseTo(start.astronomy[i]!,8));
      expect(restored.apparentStar.distanceTo(start.apparentStar)).toBeLessThan(1e-8);
    }finally{binding.dispose();}
  });
});
