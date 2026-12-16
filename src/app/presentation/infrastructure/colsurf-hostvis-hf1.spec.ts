import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {hostAtmosphericVeilHF1,hostSkyProjectionHF1} from './colsurf-hostvis-hf1-optics';
import {bindHostAtmosphereHF1} from './colsurf-hostvis-hf1-material';
import {hf11r1HostSkyProjection} from './colsurf-n2-hf11r1-host-projection';
import {attachColsurfN1LocalNight,type ColsurfN1Moon} from './colsurf-n1-local-night';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const ring={extentRadius:3.2,stableRingHF1:true,enabled:true};
const layers=[{extentRadius:8,enabled:true},ring,{extentRadius:1.04,enabled:true}];
describe('HOSTVIS.1-HF1 · local atmosphere and stable ring projection',()=>{
  it('keeps vacuum neutral and gives a bounded continuous atmospheric veil',()=>{
    expect(hostAtmosphericVeilHF1(0,0,0)).toBe(0);
    expect(hostAtmosphericVeilHF1(1,0,0)).toBeGreaterThan(hostAtmosphericVeilHF1(1,0,Math.PI/2));
    expect(hostAtmosphericVeilHF1(.8,0,.4)).toBeGreaterThan(hostAtmosphericVeilHF1(.8,1,.4));
    expect(hostAtmosphericVeilHF1(.8,1,.4)).toBeGreaterThan(0);
    for(let i=0;i<=100;i++)expect(hostAtmosphericVeilHF1(1,i/100,0)).toBeLessThanOrEqual(.88);
  });
  it('HF2 attenuates visible contrast even in moderate atmospheres, without fog in vacuum',()=>{
    const zenith=Math.PI/2;
    expect(hostAtmosphericVeilHF1(.5,0,zenith)).toBeGreaterThan(.69);
    expect(hostAtmosphericVeilHF1(.25,0,zenith)).toBeGreaterThan(.45);
    expect(hostAtmosphericVeilHF1(.5,1,zenith)).toBeLessThan(.25);
    for(let i=0;i<=100;i++){
      const d=i/100;
      expect(hostAtmosphericVeilHF1(0,d,zenith)).toBe(0);
      expect(hostAtmosphericVeilHF1(d,0,.1)).toBeGreaterThanOrEqual(hostAtmosphericVeilHF1(d,0,zenith));
      if(i>0)expect(hostAtmosphericVeilHF1(d,0,zenith)).toBeGreaterThanOrEqual(hostAtmosphericVeilHF1((i-1)/100,0,zenith));
    }
  });
  it('HF2-HF1 preserves elevation, density and day/night differences above the soft extinction knee',()=>{
    const zenith=Math.PI/2;
    for(const density of [.65,.8,1]){
      for(const night of [0,.15,.5,.85,1]){
        let previous=hostAtmosphericVeilHF1(density,night,0);
        expect(previous).toBeLessThan(.88);
        for(let i=1;i<=90;i++){
          const veil=hostAtmosphericVeilHF1(density,night,i*zenith/90);
          expect(veil).toBeLessThan(previous);
          previous=veil;
        }
      }
    }
    const knee=-Math.log(.25)/2.4,delta=1e-6;
    const left=hostAtmosphericVeilHF1(knee-delta,0,zenith);
    const center=hostAtmosphericVeilHF1(knee,0,zenith);
    const right=hostAtmosphericVeilHF1(knee+delta,0,zenith);
    expect(center).toBeCloseTo(.75,12);
    expect((center-left)/delta).toBeCloseTo((right-center)/delta,4);
    expect(hostAtmosphericVeilHF1(1,0,zenith)).toBeGreaterThan(.85);
    expect(hostAtmosphericVeilHF1(1,0,0)).toBeGreaterThan(.87);
  });
  it('keeps rings visible through the old exclusion threshold while preserving valid depth bounds',()=>{
    expect(hf11r1HostSkyProjection(.001,10,.5,1,1,[3.2])!.included[0]).toBe(false);
    let previous=0;
    for(let i=1;i<=1000;i++){
      const angle=.001+i*.00095,p=hostSkyProjectionHF1(.001,10,angle,1,1,layers)!;
      expect(p.included[1]).toBe(true);
      expect(p.distance-p.scale*ring.extentRadius).toBeGreaterThan(.001);
      expect(p.distance+p.scale*ring.extentRadius).toBeLessThan(10);
      const actual=Math.asin(p.scale/p.distance);
      expect(actual).toBeGreaterThanOrEqual(previous-1e-12);
      expect(actual).toBeLessThanOrEqual(angle+1e-12);previous=actual;
    }
  });
  it('does not change the angle/placement when ring visibility is switched explicitly',()=>{
    const shown=hostSkyProjectionHF1(.001,10,.5,1,1,layers)!;
    const hidden=hostSkyProjectionHF1(.001,10,.5,1,1,layers.map(l=>l===ring?{...l,enabled:false}:l))!;
    expect(hidden).toEqual(shown); // inclusion reserves space; enabled controls actual visibility
  });
  it('preserves the approved legacy projection if no required rings exist',()=>{
    expect(hostSkyProjectionHF1(.001,10,.2,1,1,[{extentRadius:1.1,enabled:true}])).toEqual(hf11r1HostSkyProjection(.001,10,.2,1,1,[1.1]));
    const p=hostSkyProjectionHF1(.001,10,.1,1,1,[ring])!;
    expect(Math.asin(p.scale/p.distance)).toBeCloseTo(.1,12);
  });
  it('keeps the host ring enabled across frames and respects the explicit infrastructure toggle',()=>{
    const env:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,
      pressurePascal:42000,temperatureKelvin:250,atmospherePresent:true,function:'RECONSTRUCTION'};
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
    scene.add(site);scene.background=new THREE.Color('#000000');
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,env)!;
    const object=new THREE.Group(),naturalRing=new THREE.Group(),artificialRing=new THREE.Group(),satellites=new THREE.Group();
    object.add(naturalRing,artificialRing,satellites);
    let enabled=true,created=0,updates=0;
    const host:ColsurfN1Moon={id:'host-planet',directionWorld:new THREE.Vector3(0,1,0),angularRadiusRadians:.1,colorHex:'#778899',
      createVisual:()=>{created++;return {object,nativeRadius:1,coreExtentRadius:1,optionalSkyLayers:[
        {object:satellites,extentRadius:9,enabled:()=>enabled},
        {object:naturalRing,extentRadius:2,stableRingHF1:true},
        {object:artificialRing,extentRadius:3.2,stableRingHF1:true,enabled:()=>enabled}],
        updateHostAtmosphereHF1:()=>{updates++;},resources:[]};}};
    const update=(angle:number)=>binding.update(camera,[{x:0,y:1,z:0,weight01:1,physicallyResolved:true}],
      [{...host,visualAngularRadiusRadians:angle}],800);
    try{
      for(const angle of [.15,.3,.5,.75,.3,.15]){
        update(angle);expect(object.visible).toBe(true);expect(artificialRing.visible).toBe(true);expect(naturalRing.visible).toBe(true);
      }
      enabled=false;update(.5);expect(artificialRing.visible).toBe(false);expect(naturalRing.visible).toBe(true);
      enabled=true;update(.5);expect(artificialRing.visible).toBe(true);expect(created).toBe(1);expect(updates).toBe(8);
    }finally{binding.dispose();}
  });
  it('uses the same veil on the globe, transparent rings, clouds and host atmosphere without modifying alpha or depth',()=>{
    const root=new THREE.Group(),geometry=new THREE.BufferGeometry();
    const surface=new THREE.MeshStandardMaterial(),cloud=new THREE.MeshStandardMaterial({transparent:true,opacity:.35,depthWrite:false}),
      lamp=new THREE.MeshBasicMaterial(),atmos=new THREE.ShaderMaterial({name:'GENESIS atmosphere limb 25.6',fragmentShader:'void main(){ vec3 genesisTint=vec3(1.0); float genesisAlpha=0.4; gl_FragColor = vec4(genesisTint, genesisAlpha); }'});
    const materials=[surface,cloud,lamp,atmos];
    for(const material of materials)root.add(new THREE.Mesh(geometry,material));
    surface.onBeforeCompile=shader=>{shader.fragmentShader='// existing lighting\n'+shader.fragmentShader;};
    const binding=bindHostAtmosphereHF1(root);
    binding.update(.8,0,.3,new THREE.Color('#96805f'));
    const shaders=[surface,cloud,lamp].map(material=>{
      const shader={uniforms:{},vertexShader:'',fragmentShader:'#include <tonemapping_fragment>\n#include <colorspace_fragment>'} as unknown as Parameters<THREE.Material['onBeforeCompile']>[0];
      material.onBeforeCompile(shader,{} as THREE.WebGLRenderer);
      expect(shader.fragmentShader).toContain('gl_FragColor.rgb = mix');
      expect(shader.fragmentShader).toContain('if (hostVeilHF1 > 0.0)');
      expect(shader.fragmentShader).toContain('linearToOutputTexel(vec4(hostSkyHF1, 1.0))');
      expect(shader.fragmentShader.indexOf('hostDisplaySkyHF2')).toBeGreaterThan(shader.fragmentShader.indexOf('#include <colorspace_fragment>'));
      expect(shader.fragmentShader).toContain('clamp(gl_FragColor.rgb, 0.0, 1.0)');
      expect(shader.fragmentShader).not.toContain('gl_FragColor.a =');return shader;
    });
    expect(shaders[0]!.fragmentShader).toContain('// existing lighting');
    expect(shaders[0]!.uniforms['hostVeilHF1']).toBe(shaders[1]!.uniforms['hostVeilHF1']);
    expect(shaders[0]!.uniforms['hostVeilHF1']).toBe(atmos.uniforms['hostVeilHF1']);
    expect(cloud.opacity).toBe(.35);expect(cloud.depthWrite).toBe(false);
    expect(atmos.fragmentShader).toContain('vec4(genesisTint, genesisAlpha)');
    binding.update(0,0,.3,new THREE.Color('#000000'));
    expect(shaders[0]!.uniforms['hostVeilHF1']!.value).toBe(0);
    geometry.dispose();materials.forEach(m=>m.dispose());
  });
});
