import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {SystemOrbitalMotionEngine,type SystemOrbitalMotionDefinition} from '../../simulation/orbital/system-orbital-motion-engine';
import {hf11r3OrbitalDay,hf11r3ResumeOffset,hf11r3SynchronousSpin,hf11r3Horizon,hf11r3CanRender} from './colsurf-n2-hf11r3-astronomy';
import {hf11r1HostGeometry,hf11r1HostSkyProjection} from './colsurf-n2-hf11r1-host-projection';
import {hf11r2HostAngle,hf11r2SiblingAngle} from './colsurf-n2-hf11r2-magnification';
import {attachColsurfN1LocalNight,colsurfN1SkyDistance,type ColsurfN1Moon} from './colsurf-n1-local-night';
import {colsurfN2HF8MoonAim,colsurfN2HF8MoonTransition} from './colsurf-n2-hf8-moon-targets';
import {colsurfN2LocalForward} from './colsurf-n2-free-camera';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(0,0,1);
const orbit: SystemOrbitalMotionDefinition={id:'synthetic',semiMajorAxisAu:8,eccentricity:0,periodDays:4,rotationDegrees:32,inclinationDegrees:0,epochMeanAnomalyDegrees:73};
const pos=(motion:SystemOrbitalMotionDefinition,day:number)=>{
  const p=SystemOrbitalMotionEngine.positionAtSimulationDay(motion,day);
  return new THREE.Vector3(p.xAu,p.yAu,p.zAu);
};
const vector=(v:{x:number;y:number;z:number})=>new THREE.Vector3(v.x,v.y,v.z);
const geometry=(centre:THREE.Vector3,normal:THREE.Vector3)=>hf11r1HostGeometry(centre,normal,.2,1)!;
const env:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'RECONSTRUCTION'};

describe('GENESIS COLSURF.N2-HF11R3 · continuidad orbital y del horizonte lunar',()=>{
  it('conserva fases individuales al entrar y salir, incluso con distintas velocidades',()=>{
    const epoch=34,entryClock=51,leaveClock=57.5;
    for(const rate of [.05,.4,1,2.7]){
      const offset=2.3;
      const before=hf11r3OrbitalDay(epoch,entryClock,rate,offset);
      const entry={clock:entryClock,day:before};
      expect(hf11r3OrbitalDay(epoch,entryClock,rate,offset,entry)).toBe(before);
      const end=hf11r3OrbitalDay(epoch,leaveClock,rate,offset,entry);
      expect(end-before).toBeCloseTo(6.5,12);
      expect(pos(orbit,before).distanceTo(pos(orbit,hf11r3OrbitalDay(epoch,entryClock,rate,offset,entry)))).toBeLessThan(1e-10);
      const resumed=hf11r3ResumeOffset(epoch,leaveClock,rate,end);
      expect(hf11r3OrbitalDay(epoch,leaveClock,rate,resumed)).toBeCloseTo(end,12);
      expect(hf11r3OrbitalDay(epoch,leaveClock+1,rate,resumed)-end).toBeCloseTo(rate,12);
      const nextEntry={clock:leaveClock,day:end};
      expect(hf11r3OrbitalDay(epoch,leaveClock,rate,resumed,nextEntry)).toBeCloseTo(end,12);
    }
  });
  it('en pausa conserva exactamente las posiciones relativas; la reanudación avanza sin salto',()=>{
    const entryA={clock:100,day:11},entryB={clock:100,day:28};
    const sibling={...orbit,id:'sibling',semiMajorAxisAu:18,periodDays:15,eccentricity:.12};
    const observerAt=(clock:number)=>{
      const a=pos(orbit,hf11r3OrbitalDay(0,clock,.3,0,entryA));
      const b=pos(sibling,hf11r3OrbitalDay(0,clock,.5,0,entryB));
      const g=geometry(a,a.clone().negate().normalize());
      return b.sub(vector(g.observer));
    };
    expect(observerAt(101).toArray()).toEqual(observerAt(101).toArray());
    expect(observerAt(101.000001).distanceTo(observerAt(101))).toBeLessThan(.0001);
    expect(observerAt(102).distanceTo(observerAt(101))).toBeGreaterThan(.1);
  });
  it('subplanetaria y antipodal: una vuelta sincronizada conserva el hemisferio y la elevación',()=>{
    const epoch=2.4,reference=pos(orbit,epoch),referenceSpin=.82;
    const facing=reference.clone().negate().normalize().applyAxisAngle(Y,-referenceSpin);
    const global=new THREE.Quaternion().setFromEuler(new THREE.Euler(.37,-.82,.14));
    for(let i=0;i<=120;i++){
      const current=pos(orbit,epoch+orbit.periodDays*i/120);
      const spin=hf11r3SynchronousSpin(referenceSpin,reference,current,0);
      for(const side of [1,-1]){
        const up=facing.clone().multiplyScalar(side).applyAxisAngle(Y,spin).applyQuaternion(global);
        const centre=current.clone().applyQuaternion(global);
        const g=geometry(centre,up);
        const frame=new THREE.Quaternion().setFromUnitVectors(Y,up);
        const h=hf11r3Horizon(g.direction,up,X.clone().applyQuaternion(frame),Z.clone().applyQuaternion(frame),g.angularRadiusRadians)!;
        expect(h.state).toBe(side===1?'ABOVE':'BELOW');
        expect(h.elevation).toBeCloseTo(side*Math.PI/2,6);
        expect(hf11r3CanRender(h.state)).toBe(side===1);
      }
    }
  });
  it('órbita excéntrica e inclinada con eje inclinado: no se duplica la longitud orbital',()=>{
    const tilted={...orbit,eccentricity:.35,inclinationDegrees:19},tilt=.22,epoch=4.2,referenceSpin=1.1;
    const reference=pos(tilted,epoch);
    const unspin=(p:THREE.Vector3,spin:number)=>p.clone().applyAxisAngle(Z,-tilt).applyAxisAngle(Y,-spin);
    const initial=unspin(reference,referenceSpin);
    const longitude=Math.atan2(initial.z,initial.x);
    for(let i=0;i<=100;i++){
      const current=pos(tilted,epoch+tilted.periodDays*i/100);
      const spin=hf11r3SynchronousSpin(referenceSpin,reference,current,tilt);
      const local=unspin(current,spin);
      const difference=Math.atan2(Math.sin(Math.atan2(local.z,local.x)-longitude),Math.cos(Math.atan2(local.z,local.x)-longitude));
      expect(Math.abs(difference)).toBeLessThan(1e-10);
    }
  });
  it('un rotador independiente permite salida y puesta del anfitrión',()=>{
    const reference=pos(orbit,0),initial=reference.clone().negate().normalize();
    const states=new Set<string>();
    for(let i=0;i<=100;i++){
      const day=orbit.periodDays*i/100;
      const up=initial.clone().applyAxisAngle(Y,-2*Math.PI*day/(orbit.periodDays/2));
      const g=geometry(pos(orbit,day),up);
      const frame=new THREE.Quaternion().setFromUnitVectors(Y,up);
      states.add(hf11r3Horizon(g.direction,up,X.clone().applyQuaternion(frame),Z.clone().applyQuaternion(frame),g.angularRadiusRadians)!.state);
    }
    expect(states.has('ABOVE')).toBe(true);expect(states.has('BELOW')).toBe(true);expect(states.has('PARTIAL')).toBe(true);
  });
  it('distingue horizonte parcial, tangencia y ocultación sin usar magnificación',()=>{
    const angle=.1;
    for(const [alt,state] of [[.5,'ABOVE'],[.05,'PARTIAL'],[-.05,'PARTIAL'],[-.1,'TANGENT'],[-.2,'BELOW']] as const){
      const dir=new THREE.Vector3(0,Math.sin(alt),Math.cos(alt));
      const h=hf11r3Horizon(dir,Y,X,Z,angle)!;
      expect(h.state).toBe(state);expect(h.elevation).toBeCloseTo(alt,12);expect(h.azimuth).toBeCloseTo(0,12);
      expect(hf11r2HostAngle(angle,10,1)).toBeGreaterThan(angle);
    }
    expect(hf11r3Horizon(Y,Y,X,Z,.1)!.azimuth).toBeNull();
    expect(hf11r3Horizon(X,Y,X,Z,.1)!.azimuth).toBeCloseTo(Math.PI/2);
    expect(hf11r3Horizon(new THREE.Vector3(),Y,X,Z,.1)).toBeNull();
  });
  it('mismo observador físico para anfitrión y hermana, independiente de escala visual',()=>{
    const c=pos(orbit,1),up=c.clone().negate().normalize(),g=geometry(c,up);
    const sibling=pos({...orbit,semiMajorAxisAu:15,periodDays:12},2.1);
    const relative=sibling.clone().sub(vector(g.observer));
    expect(vector(g.observer).distanceTo(c)).toBeCloseTo(.2,12);
    expect(vector(g.direction).angleTo(vector(g.observer).negate())).toBeCloseTo(0,6);
    const physical=Math.asin(.08/relative.length());
    expect(hf11r2SiblingAngle(physical)).toBeGreaterThanOrEqual(physical);
    const global=new THREE.Quaternion().setFromEuler(new THREE.Euler(.7,.4,.9));
    const rotated=geometry(c.clone().applyQuaternion(global),up.clone().applyQuaternion(global));
    expect(rotated.distancePlanetRadii).toBeCloseTo(g.distancePlanetRadii,12);
    expect(vector(rotated.direction).distanceTo(vector(g.direction).applyQuaternion(global))).toBeLessThan(1e-10);
  });
  it('conserva magnificación hasta 110° y núcleo achatado aunque degrade anillos',()=>{
    for(const radius of [1,1.03,1.15])for(const rank of [1,2,8]){
      const angle=hf11r2HostAngle(.42,12,rank);
      const p=hf11r1HostSkyProjection(.001,10,angle,radius,radius,[radius*1.03,4])!;
      expect(p).not.toBeNull();expect(Math.asin(p.scale*radius/p.distance)).toBeCloseTo(angle,12);
      expect(p.distance-p.scale*radius).toBeGreaterThan(.001);
      expect(p.distance+p.scale*radius).toBeLessThan(10);
      expect(p.included[1]).toBe(false);
    }
  });
  it('dirección centrada y seguida coincide con la dirección de la proyección en marco rotado',()=>{
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(.4,-1.2,.7));
    const direction=new THREE.Vector3(.5,.8,.2).normalize().applyQuaternion(q);
    const body:ColsurfN1Moon={id:'host-planet',directionWorld:direction,angularRadiusRadians:.1,visualAngularRadiusRadians:.8,colorHex:'#aabbcc'};
    const aim=colsurfN2HF8MoonAim(q,body)!;
    const transition=colsurfN2HF8MoonTransition(-.7,.1,aim,.65);
    expect(transition.done).toBe(true);
    expect(colsurfN2LocalForward(transition.yaw,transition.pitch).applyQuaternion(q).distanceTo(direction)).toBeLessThan(1e-9);
    expect(colsurfN2HF8MoonAim(q,{...body,directionWorld:direction.clone().negate()})).toBeNull();
  });
  it('el render informa núcleo visible, capa degradada, frustum y ocultación física',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
    scene.add(site);scene.background=new THREE.Color('#000000');
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,env)!;
    const object=new THREE.Group(),ring=new THREE.Group();object.add(ring);
    const direction=new THREE.Vector3(0,.6,-.8).normalize();
    camera.lookAt(direction);camera.updateMatrixWorld(true);
    let released=false;
    const host:ColsurfN1Moon={id:'host-planet',directionWorld:direction,angularRadiusRadians:.1,visualAngularRadiusRadians:110*Math.PI/360,colorHex:'#778899',
      horizonHF11R3:hf11r3Horizon(direction,Y,X,Z,.1)!,createVisual:()=>({object,nativeRadius:1.04,coreExtentRadius:1.04,
        optionalSkyLayers:[{object:ring,extentRadius:4}],resources:[{dispose:()=>{released=true;}}]})};
    binding.update(camera,[{x:0,y:-1,z:0,weight01:1}],[host]);
    expect(object.visible).toBe(true);expect(ring.visible).toBe(false);
    expect(binding.moonRenderStateHF11R3('host-planet')).toMatchObject({active:true,inFrame:true,reason:'Proyección activa · capa secundaria degradada'});
    const d=object.position.distanceTo(camera.position);
    expect(Math.asin(object.scale.x*1.04/d)).toBeCloseTo(host.visualAngularRadiusRadians!,12);
    expect(d+object.scale.x*1.04).toBeLessThan(colsurfN1SkyDistance(camera));
    camera.lookAt(direction.clone().negate());camera.updateMatrixWorld(true);
    binding.update(camera,[{x:0,y:-1,z:0,weight01:1}],[host]);
    expect(binding.moonRenderStateHF11R3('host-planet')).toMatchObject({active:true,inFrame:false});
    const below=direction.clone().negate();
    binding.update(camera,[{x:0,y:1,z:0,weight01:1}],[{...host,directionWorld:below,horizonHF11R3:hf11r3Horizon(below,Y,X,Z,.1)!}]);
    // HF11R5: below physical contact, the enlarged optical limb may still
    // protrude; it is geometrically clipped and contributes no physical light.
    expect(hf11r3Horizon(below,Y,X,Z,.1)?.state).toBe('BELOW');
    expect(object.visible).toBe(true);
    expect(binding.moonRenderStateHF11R3('host-planet')?.reason).toContain('limbo magnificado');
    const antipode=Y.clone().negate();
    binding.update(camera,[{x:0,y:1,z:0,weight01:1}],[{...host,directionWorld:antipode,horizonHF11R3:hf11r3Horizon(antipode,Y,X,Z,.1)!}]);
    expect(object.visible).toBe(false);
    expect(binding.moonRenderStateHF11R3('host-planet')).toMatchObject({active:false,reason:'Ocultación física y visual por el horizonte'});
    binding.dispose();expect(released).toBe(true);expect(scene.children).not.toContain(object);
  });
});
