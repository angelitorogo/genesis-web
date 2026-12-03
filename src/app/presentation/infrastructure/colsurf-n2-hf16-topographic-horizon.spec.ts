import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {hf16CreateHorizonBuilder,hf16DiscVisibility,type HF16HorizonProfile} from './colsurf-n2-hf16-topographic-horizon';
import {hf14Snapshot,hf14Eclipse,hf14VisualStarRadius} from './colsurf-n2-hf14-eclipses';
import {colsurfN2HF5OpticalFloorPixels} from './colsurf-n2-hf5-star-targets';
import {colsurfN2CreateStellarHorizonGate,colsurfN2HF7Exposure} from './colsurf-n2-stellar-horizon-occlusion';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import {attachColsurfN1LocalNight,type ColsurfN1Source} from './colsurf-n1-local-night';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const direction=(altitude:number,azimuth=0)=>({x:Math.cos(altitude)*Math.sin(azimuth),y:Math.sin(altitude),z:Math.cos(altitude)*Math.cos(azimuth)});
const star=(altitude:number,azimuth=0,id='A',weight01=1):ColsurfN1Source=>({...direction(altitude,azimuth),sourceStarId:id,sourceStarColorHex:'#aabbff',weight01,physicallyResolved:true,angularRadiusRadians:.006,distanceAuHF14:1});
function ridge(height:(azimuth:number)=>number):HF16HorizonProfile{
  const builder=hf16CreateHorizonBuilder({x:0,y:0,z:0});
  const n=2048,vertices=Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n;return {x:Math.sin(a),z:Math.cos(a),y:Math.tan(height(a))};});
  for(let i=0;i<n;i++)builder.edge(vertices[i]!,vertices[(i+1)%n]!);
  return builder.finish()!;
}
const env:Colsurf3Environment={moon:false,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'HABITATION'};

describe('GENESIS COLSURF.N2-HF16 · horizonte topográfico y luz',()=>{
  it('el relieve decide los contactos, también bajo la tangente y en montañas',()=>{
    const p=ridge(a=>.03*Math.cos(a));
    const sample=(altitude:number,azimuth:number)=>hf16DiscVisibility({id:'s',direction:direction(altitude,azimuth),angularRadius:.006,distance:100},[],p,1).available;
    expect(sample(.015,0)).toBe(0);expect(sample(-.015,Math.PI)).toBe(1);
    expect(sample(.03,0)).toBeCloseTo(.5,3);expect(sample(-.03,Math.PI)).toBeCloseTo(.5,3);
    const rise=Array.from({length:101},(_,i)=>sample(.02+.02*i/100,0));
    const set=Array.from({length:101},(_,i)=>sample(.02+.02*(100-i)/100,0));
    expect(rise).toEqual(set.reverse());expect(rise[0]).toBe(0);expect(rise.at(-1)).toBe(1);
    for(let i=1;i<rise.length;i++)expect(rise[i]!).toBeGreaterThanOrEqual(rise[i-1]!);
  });
  it('combina la unión de horizonte y eclipses, sin bloquear dos veces la misma zona',()=>{
    const p=ridge(()=>0),s={id:'s',direction:direction(0),angularRadius:.01,distance:100};
    const lower={id:'lower',direction:direction(-.012),angularRadius:.01,distance:10};
    const upper={...lower,id:'upper',direction:direction(.012)};
    const a=hf16DiscVisibility(s,[lower],p,hf14Eclipse(s,[lower]).transmission);
    const b=hf16DiscVisibility(s,[upper],p,hf14Eclipse(s,[upper]).transmission);
    expect(a.available).toBeCloseTo(.5,5);expect(a.conditional).toBeCloseTo(1,5);
    expect(b.available).toBeCloseTo(.5,5);expect(b.conditional).toBeLessThan(.6);
    expect(hf16DiscVisibility(s,[upper,{...upper,id:'duplicate'}],p,hf14Eclipse(s,[upper]).transmission)).toEqual(b);
    const total={...upper,direction:direction(0),angularRadius:.1};
    expect(hf16DiscVisibility(s,[total],p,0).conditional).toBe(0);
  });
  it('conecta la instantánea HF14 con los focos de producción, sin renormalizar fuentes',()=>{
    const p=ridge(a=>.03*Math.cos(a)),sources=[star(.03,0,'A',.7),star(-.01,Math.PI,'B',.2),star(-.02,0,'C',.1)];
    const up=new THREE.Vector3(0,1,0),lights=sources.map(s=>new THREE.DirectionalLight('#ffffff',s.weight01));
    const ambient=new THREE.HemisphereLight('#ffffff','#ffffff',.28),gate=colsurfN2CreateStellarHorizonGate([...lights,ambient],sources);
    const snapshots=hf14Snapshot(sources,[],up,[.006,.006,.006],undefined,(s,o,t)=>hf16DiscVisibility(s,o,p,t));
    const effective=sources.map((source,i)=>({...source,horizonTransmissionHF16:snapshots[i]!.horizonTransmissionHF16,
      directTransmissionHF14:snapshots[i]!.directTransmission,horizonDiffuseHF16:snapshots[i]!.horizonTransmissionHF16,diffuseTransmissionHF16:snapshots[i]!.directTransmission}));
    gate.update(up,effective);
    expect(lights[0]!.intensity).toBeCloseTo(.35,3);expect(lights[1]!.intensity).toBeCloseTo(.2,8);expect(lights[2]!.intensity).toBe(0);
    expect(colsurfN2HF7Exposure(up,effective)).toBeCloseTo(.55,3);
    gate.update(null);expect(lights.map(l=>l.intensity)).toEqual([.7,.2,.1]);expect(ambient.intensity).toBe(.28);
  });
  it('conserva el crepúsculo atmosférico, pero no anticipa la luz en vacío',()=>{
    const up=new THREE.Vector3(0,1,0),hidden={...star(.015),horizonTransmissionHF16:0};
    expect(colsurfN2HF7Exposure(up,[hidden])).toBeGreaterThan(0);
    expect(colsurfN2HF7Exposure(up,[{...hidden,horizonDiffuseHF16:0,diffuseTransmissionHF16:1}])).toBe(0);
  });
  it('mide una malla esférica real, coincide con rayos y conserva el perfil al girar el cuerpo',()=>{
    const root=new THREE.Group(),site=new THREE.Group();site.position.y=1;
    const geometry=new THREE.SphereGeometry(1,64,48),material=new THREE.MeshStandardMaterial(),surface=new THREE.Mesh(geometry,material);
    root.add(surface,site);root.updateMatrixWorld(true);
    const context=attachColvis3NativeTerrainT7i(surface,site,11,false,.001,1)!;
    try{
      const p=context.horizonHF16()!;expect(p).not.toBeNull();expect(p.maximum).toBeLessThan(0);
      const eye=new THREE.Vector3(0,context.sampleGroundAt(0,0)!+.00185,0);site.localToWorld(eye);
      const ray=new THREE.Raycaster();
      for(const az of [0,.5,1.3,2.4,Math.PI,4.7,6.1]){
        const h=p.elevationAt(az);
        for(const [offset,blocked] of [[-.002,true],[.002,false]] as const){
          const d=direction(h+offset,az);ray.set(eye,new THREE.Vector3(d.x,d.y,d.z));
          expect(ray.intersectObject(surface,false).length>0).toBe(blocked);
        }
      }
      root.rotation.set(.4,.8,.2);root.updateMatrixWorld(true);expect(context.horizonHF16()).toBe(p);
    }finally{context.dispose();geometry.dispose();material.dispose();}
  },15000);
  it.each([false,true])('fuentes reales del cielo, independientes del ángulo y posición de cámara (luna=%s)',moon=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
    scene.add(site);scene.background=new THREE.Color('#000000');
    const surface=new THREE.Mesh(new THREE.SphereGeometry(1),new THREE.MeshBasicMaterial());scene.add(surface);
    const p=ridge(()=>-.025),binding=attachColsurfN1LocalNight(scene,site,.01,123,{...env,moon},true,surface,p)!;
    try{
      const up=new THREE.Vector3(0,1,0),s=star(-.025),viewportHeight=840;
      const opticalRadius=hf14VisualStarRadius(s.angularRadiusRadians!,colsurfN2HF5OpticalFloorPixels(s.weight01),camera.fov,viewportHeight);
      const update=()=>{binding.update(camera,[s],[],viewportHeight);return colsurfN2HF7Exposure(up,binding.localSourcesHF11R4());};
      const expectedAt=(azimuth:number)=>hf16DiscVisibility({id:'star:0',direction:direction(-.025,azimuth),angularRadius:opticalRadius,distance:1},[],p,1).available;
      const verify=(value:number|null,azimuth:number)=>{
        const expected=expectedAt(azimuth);
        // A nonzero-altitude small circle is curved in the projected disc.
        // Half illumination is approximate; the actual HF16 integral is the contract.
        expect(expected).toBeCloseTo(.5,4);
        expect(binding.localSourcesHF11R4()[0]!.horizonTransmissionHF16).toBeCloseTo(expected,9);
        expect(value).toBeCloseTo(expected,9);
      };
      camera.position.set(0,0,0);camera.lookAt(0,0,1);const first=update();verify(first,0);
      camera.position.set(.03,.02,.01);camera.lookAt(-1,.1,-1);expect(update()).toBe(first);
      site.rotation.y=Math.PI/3;verify(update(),-Math.PI/3);
    }finally{binding.dispose();surface.geometry.dispose();surface.material.dispose();}
  });
});
