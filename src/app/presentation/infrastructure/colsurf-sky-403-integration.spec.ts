import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {hf14Snapshot,type HF14BodyGeometry} from './colsurf-n2-hf14-eclipses';
import {hf4LocalIllumination,hf4OpticalStarState} from './colsurf-ringvis1-hf4-optics';
import {hf16DiscVisibility,type HF16HorizonProfile} from './colsurf-n2-hf16-topographic-horizon';
import {colsurfN2CreateStellarHorizonGate} from './colsurf-n2-stellar-horizon-occlusion';
import {attachColsurfN1LocalNight,type ColsurfN1Source} from './colsurf-n1-local-night';
import {EMPTY_COLSURF_DYSON_SKY} from './colsurf-dyson-stellar-visual';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const up=new THREE.Vector3(0,1,0);
const source=(id:string,direction:THREE.Vector3,radius:number,distanceAu:number,weight01:number):ColsurfN1Source=>({
  x:direction.x,y:direction.y,z:direction.z,weight01,sourceStarId:id,physicallyResolved:true,dynamicDirection403:true,angularRadiusRadians:radius,
  geometry403:{direction,distanceAu,angularRadius:radius,hostDirection:direction,hostDistanceAu:distanceAu,hostAngularRadius:radius,fluxEarth:1,luminositySolar:1}});
const flat:HF16HorizonProfile={elevations:new Float64Array(360),minimum:0,maximum:0,elevationAt:()=>0};
const a=source('A',up,.01,2,.7),b=source('B',new THREE.Vector3(.6,.8,0),.005,1,.2),c=source('C',new THREE.Vector3(-.6,.8,0),.005,3,.1);
describe('GENESIS 40.3 · integración del campo estelar',()=>{
  it('conecta HF14/HF16/RINGVIS con los focos existentes sin compensar fuentes eclipsadas',()=>{
    const planet:HF14BodyGeometry={id:'planet:p',direction:up,physicalAngle:.02,visualAngle:0,distance:10,physicalOnly403:true};
    const states=hf14Snapshot([a,b,c],[planet],up,[.01,.005,.005],undefined,(s,o,t)=>hf16DiscVisibility(s,o,flat,t),true);
    const effective=[a,b,c].map((s,i)=>({...s,...hf4LocalIllumination(states[i]!,undefined)}));
    const lights=[.7,.2,.1].map(weight=>{const light=new THREE.DirectionalLight(0xffffff,weight);light.position.set(0,0,5);return light;});
    const gate=colsurfN2CreateStellarHorizonGate(lights,[a,b,c]);
    gate.update(up,effective);
    expect(lights[0]!.intensity).toBe(0);expect(lights[1]!.intensity).toBeCloseTo(.2,12);expect(lights[2]!.intensity).toBeCloseTo(.1,12);
    expect(lights[1]!.position.clone().normalize().distanceTo(new THREE.Vector3(.6,.8,0))).toBeLessThan(1e-12);
    gate.update(null);expect(lights[0]!.intensity).toBe(.7);expect(lights[1]!.position.toArray()).toEqual([0,0,5]);
  });
  it('distingue la ocultación óptica de una estrella de su transmisión física',()=>{
    const front=source('B',new THREE.Vector3(Math.sin(.02),Math.cos(.02),0),.001,1,.2);
    const behind=source('A',up,.001,2,.7);
    const state=hf14Snapshot([behind,front],[],up,[.05,.05],undefined,undefined,true)[0]!;
    expect(state.optical.transmission).toBeLessThan(1);expect(state.physical.transmission).toBe(1);
    expect(hf4OpticalStarState(state,true,true).haloTransmission).toBe(state.transmission);
    expect(hf4LocalIllumination(state,undefined).transmission01).toBe(1);
  });
  it('el visor real consume un tránsito físico de un planeta aunque no sea visible como punto',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
    scene.add(site);scene.background=new THREE.Color('#000000');camera.lookAt(up);camera.updateMatrixWorld(true);
    const environment:Colsurf3Environment={moon:false,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,pressurePascal:0,temperatureKelvin:280,atmospherePresent:false,function:'RECONSTRUCTION'};
    const night=attachColsurfN1LocalNight(scene,site,.01,123,environment,true)!;
    const p={id:'P',label:'Planeta',direction:up,magnitude:10,colorHex:'#777777',angularRadius:.006,distanceAu:.1,occulted:true};
    try{
      night.update(camera,[a,b,c],[],800,EMPTY_COLSURF_DYSON_SKY,[p],flat);
      const first=night.localSourcesHF11R4();
      expect(first[0]!.transmission01).toBeLessThan(1);expect(first[1]!.transmission01).toBe(1);
      expect(scene.getObjectByName('Tránsito planetario P')).toBeDefined();
      camera.lookAt(new THREE.Vector3(0,-1,0));camera.updateMatrixWorld(true);
      night.update(camera,[a,b,c],[],800,EMPTY_COLSURF_DYSON_SKY,[p],flat);
      expect(night.localSourcesHF11R4()[0]!.transmission01).toBeCloseTo(first[0]!.transmission01!,12);
      night.update(camera,[a,b,c],[],800,EMPTY_COLSURF_DYSON_SKY,[],flat);
      expect(night.localSourcesHF11R4()[0]!.transmission01).toBe(1);
      expect(scene.getObjectByName('Tránsito planetario P')).toBeUndefined();
    }finally{night.dispose();}
  });
});
