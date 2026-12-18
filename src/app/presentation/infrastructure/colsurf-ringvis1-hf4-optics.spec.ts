import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {hf4RingRay,hf4RingDisc,hf4ProjectedSolidAngle,hf4LocalIllumination,hf4OpticalStarState,hf4HostReflectionTransmission,type HF4RingPlane} from './colsurf-ringvis1-hf4-optics';
import {hostSkyProjectionHF1} from './colsurf-hostvis-hf1-optics';
import {hf14Snapshot} from './colsurf-n2-hf14-eclipses';
import {attachColsurfN1LocalNight,type ColsurfN1Moon,type ColsurfN1Source} from './colsurf-n1-local-night';
import {colsurfN2CreateStellarHorizonGate,colsurfN2HF7Exposure,COLSURF_N2_DEEP_NIGHT_AMBIENT_MAX} from './colsurf-n2-stellar-horizon-occlusion';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const v=(x:number,y:number,z:number)=>({x,y,z});
const up=v(0,1,0),dir=(a:number)=>v(Math.sin(a),Math.cos(a),0);
const source=(a:number):ColsurfN1Source=>({...dir(a),weight01:1,sourceStarId:'A',angularRadiusRadians:.002,distanceAuHF14:1});
const bands=[{inner:2,outer:3,profile:Uint8Array.from([0,0,0,180,0,0,0,180])},{inner:3.5,outer:4,profile:Uint8Array.from([0,0,0,20,0,0,0,20])}];
const plane:HF4RingPlane={centre:v(0,10,0),normal:up,bands};
const env:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'RECONSTRUCTION'};
describe('RINGVIS.1-HF4 — ocultación estelar y transmisión anular',()=>{
  it('respeta bandas, separaciones, dirección y distancia del rayo',()=>{
    const dense=hf4RingRay(plane,v(2.5,10,0)),thin=hf4RingRay(plane,v(3.75,10,0));
    expect(dense.region).toBe('band');expect(dense.transmission).toBeLessThan(thin.transmission);
    expect(hf4RingRay(plane,v(3.25,10,0)).transmission).toBe(1);
    expect(hf4RingRay(plane,v(2.5,10,0),1).transmission).toBe(1);
    expect(hf4RingRay(plane,v(0,-1,0)).transmission).toBe(1);
    expect(hf4RingRay(plane,v(1,0,0)).region).toBe('parallel');
  });
  it('conserva transmisión parcial de un disco finito y repetición inversa',()=>{
    const sample=(r:number)=>hf4RingDisc(plane,{id:'A',direction:v(r,10,0),angularRadius:.003,distance:1e5},1e5);
    const rs=[1,2.5,3.25,3.75,4.5],history=rs.map(sample);
    expect(history[0]!.transmission).toBe(1);expect(history[1]!.transmission).toBeLessThan(1);
    expect(history[2]!.transmission).toBe(1);expect(history[3]!.transmission).toBeLessThan(1);expect(history[4]!.transmission).toBe(1);
    expect(rs.slice().reverse().map(sample)).toEqual(history.slice().reverse());
    const grazing=hf4RingDisc(plane,{id:'A',direction:v(3,10,0),angularRadius:.06,distance:1e5},1e5);
    expect(grazing.transmission).toBeGreaterThan(0);expect(grazing.transmission).toBeLessThan(1);
  });
  it('conserva el eclipse físico como diagnóstico y respeta la totalidad óptica en la iluminación local',()=>{
    const projection=hostSkyProjectionHF1(.001,50,.7,1,1,[{extentRadius:5,stableRingHF1:true,enabled:true}]);
    const angle=hf4ProjectedSolidAngle(projection,1);
    const body={id:'host',direction:up,distance:100,physicalAngle:.01,visualAngle:angle};
    const [state]=hf14Snapshot([source(.1)],[body],up,[.01],undefined,undefined,true);
    expect(state!.optical.transmission).toBe(0);expect(state!.physical.transmission).toBe(1);
    const dark=hf4LocalIllumination(state!,undefined,.5,.4);
    expect(dark.directTransmissionHF14).toBe(0);expect(dark.transmission01).toBe(0);expect(dark.diffuseTransmissionHF16).toBe(0);
    expect(hf4HostReflectionTransmission(state,source(.1),body)).toBe(0);
    expect(hf4OpticalStarState(state,true,true).coreVisible).toBe(false);
    const [clear]=hf14Snapshot([source(.35)],[body],up,[.01],undefined,undefined,true);
    expect(hf4OpticalStarState(clear,true,true)).toEqual({coreVisible:true,haloTransmission:1});
    expect(hf4LocalIllumination(clear!,undefined,.5,.4).directTransmissionHF14).toBe(.4);
    expect(hf4HostReflectionTransmission(clear,source(.35),body)).toBe(1);
  });
  it('respeta transmisión externa nula y recupera todas las capas sin esperar al amanecer',()=>{
    const [blocked]=hf14Snapshot([{...source(.3),transmission01:0}],[],up,[.01]);
    const [partial]=hf14Snapshot([{...source(.3),transmission01:.5}],[],up,[.01]);
    const [clear]=hf14Snapshot([source(.3)],[],up,[.01]);
    expect(hf4OpticalStarState(blocked,true,true)).toEqual({coreVisible:false,haloTransmission:0});
    expect(hf4OpticalStarState(partial,true,true)).toEqual({coreVisible:true,haloTransmission:.5});
    expect(hf4OpticalStarState(clear,true,true)).toEqual({coreVisible:true,haloTransmission:1});
  });
  it('recalcula el disco en el consumidor real al limitar el volumen del anfitrión',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(38,1,.001,80);
    scene.add(site);scene.background=new THREE.Color('#000000');camera.lookAt(0,1,0);
    const host:ColsurfN1Moon={id:'host-planet',label:'Anfitrión',directionWorld:new THREE.Vector3(0,1,0),orientationWorldHF12:new THREE.Quaternion(),
      angularRadiusRadians:.01,visualAngularRadiusRadians:.7,distancePlanetRadii:100,hostRadiusEarth:1,colorHex:'#777777',
      reflectionHF11R4:{albedo:.2,color:{r:.2,g:.2,b:.2},observer:new THREE.Vector3(0,-100,0),occluders:[]},
      createVisual:()=>{
        const root=new THREE.Group(),geometry=new THREE.SphereGeometry(1,32,20),material=new THREE.MeshStandardMaterial({color:'#777777'});
        const ring=new THREE.Group();root.add(new THREE.Mesh(geometry,material),ring);
        return {object:root,nativeRadius:1,coreExtentRadius:1,solidInscribedRadiusHF4:1,resources:[geometry,material],
          optionalSkyLayers:[{object:ring,extentRadius:5,stableRingHF1:true}],naturalRingsHF4:{object:ring,bands}};
      }};
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,env,true)!;
    try{
      const sample=(a:number)=>{binding.update(camera,[source(a)],[host],840);return scene.getObjectByName('COLSURF.N1R1 disco estelar 0:A')?.visible;};
      const direct=new THREE.DirectionalLight('#ffffff',2),ambient=new THREE.HemisphereLight('#ffffff','#444444',.28);
      const gate=colsurfN2CreateStellarHorizonGate([direct,ambient],[source(.35)]);
      const reflected=scene.getObjectByName('COLSURF.N2.HF11R4 luz reflejada del anfitrión') as THREE.DirectionalLight;
      const reflectedFill=scene.getObjectByName('COLSURF.N2.HF11R5 relleno cromático del anfitrión') as THREE.HemisphereLight;
      expect(sample(.35)).toBe(true);
      expect(sample(.1)).toBe(false); // total visual, no eclipse físico: caso de regresión HF4.
      const dark=binding.localSourcesHF11R4();gate.update(new THREE.Vector3(0,1,0),dark);
      expect(dark[0]?.directTransmissionHF14).toBe(0);expect(dark[0]?.transmission01).toBe(0);
      expect(colsurfN2HF7Exposure(new THREE.Vector3(0,1,0),dark)).toBe(0);
      expect(direct.intensity).toBe(0);expect(ambient.intensity).toBe(COLSURF_N2_DEEP_NIGHT_AMBIENT_MAX);
      expect(reflected.intensity).toBe(0);expect(reflectedFill.intensity).toBe(0);
      // The reference estimate remains available even when optical magnification
      // suppresses the actual local contribution. Do not overwrite HF11R4.
      const reference=binding.reflectionHF11R4(),effective=binding.effectiveReflectionHF4();
      expect(reference!.visual01).toBeGreaterThan(0);
      expect(effective!.visual01).toBe(0);
      expect(effective!.physical01).toBe(reference!.physical01);
      expect(effective!.phase01).toBe(reference!.phase01);
      expect(sample(0)).toBe(false);expect(sample(.35)).toBe(true);
      gate.update(new THREE.Vector3(0,1,0),binding.localSourcesHF11R4());
      expect(direct.intensity).toBeGreaterThan(0);expect(binding.localSourcesHF11R4()[0]?.directTransmissionHF14).toBe(1);
      expect(reflected.intensity).toBeGreaterThan(0);
      expect(binding.effectiveReflectionHF4()).toEqual(binding.reflectionHF11R4());
      binding.update(camera,[source(.1),{...source(.8),sourceStarId:'B',weight01:.5}],[host],840);
      const multi=binding.localSourcesHF11R4();expect(multi.map(s=>s.directTransmissionHF14)).toEqual([0,1]);
      expect(colsurfN2HF7Exposure(new THREE.Vector3(0,1,0),multi)).toBeGreaterThan(0);
      expect(reflected.intensity).toBeGreaterThan(0);
      expect(binding.effectiveReflectionHF4()!.visual01).toBeGreaterThan(0);
      expect(binding.eclipseDiagnosticHF14?.().some(r=>r.label.includes('transmisión anular visual'))).toBe(true);
      expect(binding.eclipseDiagnosticHF14?.().some(r=>r.label==='Luz reflejada visual efectiva')).toBe(true);
      expect(binding.eclipseDiagnosticHF14?.().some(r=>r.label==='Luz reflejada visual de referencia')).toBe(true);
    }finally{binding.dispose();}
  });
});
