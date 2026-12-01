import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {hf14Eclipse,hf14Snapshot,hf14VisualStarRadius,type HF14Disc} from './colsurf-n2-hf14-eclipses';
import {attachColsurfN1LocalNight,type ColsurfN1Moon,type ColsurfN1Source} from './colsurf-n1-local-night';
import {colsurfN2CreateStellarHorizonGate,colsurfN2HF7Exposure} from './colsurf-n2-stellar-horizon-occlusion';
import {colsurfN2HF10Activity} from './colsurf-n2-hf10-colony-lighting';
import {hf12AdvanceClock} from './colsurf-n2-hf12-clock';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const direction=(angle:number,azimuth=0)=>new THREE.Vector3(Math.sin(angle)*Math.cos(azimuth),Math.sin(angle)*Math.sin(azimuth),Math.cos(angle));
const disc=(id:string,radius:number,angle=0,distance=10,azimuth=0):HF14Disc=>({id,direction:direction(angle,azimuth),angularRadius:radius,distance});
const star=disc('sun',.01,0,1000);
const up=new THREE.Vector3(0,1,0);
const env:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,
  pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'RECONSTRUCTION'};
const source=(id:string,angle:number,weight01:number,color:string):ColsurfN1Source=>({sourceStarId:id,
  x:Math.sin(angle),y:Math.cos(angle),z:0,weight01,sourceStarColorHex:color,angularRadiusRadians:.002,distanceAuHF14:1});
const moon=(angle:number,visual=.1,physical=.005,id='host-planet'):ColsurfN1Moon=>({id,label:id,
  directionWorld:new THREE.Vector3(Math.sin(angle),Math.cos(angle),0),angularRadiusRadians:physical,
  visualAngularRadiusRadians:visual,distancePlanetRadii:100,hostRadiusEarth:1,colorHex:'#777777'});

describe('GENESIS COLSURF.N2-HF14 — eclipse geométrico y respuesta local',()=>{
  it('distingue contactos, ocultaciones, anular, totalidad y orden físico',()=>{
    expect(hf14Eclipse(star,[disc('moon',.01,.04)]).transmission).toBe(1);
    expect(hf14Eclipse(star,[disc('moon',.01,.02)]).transmission).toBeCloseTo(1,10);
    expect(hf14Eclipse(star,[disc('moon',.02,0,2000)]).transmission).toBe(1);
    const annular=hf14Eclipse(star,[disc('moon',.005)]);
    expect(annular.kind).toBe('ANNULAR');
    expect(annular.transmission).toBeCloseTo(1-(Math.sin(.005)/Math.sin(.01))**2,10);
    expect(hf14Eclipse(star,[disc('moon',.02)]).kind).toBe('TOTAL');
    expect(hf14Eclipse(star,[disc('moon',.01,.01)]).transmission).toBeCloseTo(.609,3);
  });
  it('une ocultadores superpuestos sin sumar dos veces y conserva el horizonte',()=>{
    const a=disc('a',.008,.008),b=disc('b',.008,.008,12,Math.PI);
    const one=hf14Eclipse(star,[a]).transmission;
    expect(hf14Eclipse(star,[a,{...a,id:'clone'}]).transmission).toBeCloseTo(one,12);
    const both=hf14Eclipse(star,[a,b]).transmission;
    expect(both).toBeLessThan(one);expect(both).toBeGreaterThanOrEqual(0);
    expect(hf14Eclipse(star,[b,a]).transmission).toBeCloseTo(both,12);
    const under=hf14Eclipse(star,[disc('under',.003,.006,10,-Math.PI/2)],up);
    expect(under.transmission).toBeLessThan(1);expect(under.directTransmission).toBeCloseTo(1,10);
  });
  it('un anfitrión magnificado bloquea visualmente sin alterar el eclipse físico',()=>{
    const s=source('A',0,1,'#ffffff');
    const m={id:'host',direction:moon(.1).directionWorld,distance:100,physicalAngle:.005,visualAngle:.3};
    const [a]=hf14Snapshot([s],[m],up,[.01]);
    const [b]=hf14Snapshot([s],[{...m,visualAngle:.005}],up,[.01]);
    expect(a?.physical.transmission).toBe(1);expect(a?.transmission).toBe(0);
    expect(b?.physical.transmission).toBe(a?.physical.transmission);expect(b?.transmission).toBe(1);
    expect(s.weight01).toBe(1);
  });
  it('aplica eclipse doble al terreno PBR, al cielo, a los halos y a HF10, sin renormalizar',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(38,1,.001,80);
    scene.add(site);scene.background=new THREE.Color('#445577');
    const a=source('A',-.12,.8,'#aabbff'),b=source('B',.12,.2,'#ffb080');
    const lights=[new THREE.DirectionalLight('#ffffff',.8),new THREE.DirectionalLight('#ffffff',.2)];
    const hemi=new THREE.HemisphereLight('#ffffff','#555555',.28);
    const gate=colsurfN2CreateStellarHorizonGate([...lights,hemi],[a,b]);
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,env,true)!;
    const update=(moons:readonly ColsurfN1Moon[])=>{binding.update(camera,[a,b],moons,840);
      const s=binding.localSourcesHF11R4();gate.update(up,s);return colsurfN2HF10Activity(colsurfN2HF7Exposure(up,s));};
    try{
      const day=update([]);expect(lights[0]!.intensity+lights[1]!.intensity).toBeCloseTo(1,12);
      const partial=update([moon(-.12,.06)]);expect(lights[0]!.intensity).toBe(0);expect(lights[1]!.intensity).toBeCloseTo(.2,12);
      expect(partial).toBeGreaterThan(day);expect(lights[1]!.color.getHexString()).toBe('ffb080');
      const total=update([moon(0,.3)]);expect(lights[0]!.intensity+lights[1]!.intensity).toBe(0);expect(total).toBe(1);
      expect(hemi.intensity).toBe(.0025);
      for(const id of ['0:A','1:B'])for(const prefix of ['COLSURF.N1R1 disco estelar ','COLSURF.N1R1 halo estelar ','COLSURF.N2.HF13 halo exterior ','COLSURF.N2.HF13 destellos ']){
        expect(scene.getObjectByName(prefix+id)?.visible).toBe(false);
      }
      camera.lookAt(0,-1,0);camera.zoom=2;camera.updateProjectionMatrix();
      expect(update([moon(0,.3)])).toBe(total);expect(lights[0]!.intensity+lights[1]!.intensity).toBe(0);
      expect(update([])).toBeCloseTo(day,12);expect(lights[0]!.intensity+lights[1]!.intensity).toBeCloseTo(1,12);
      // Exercise the existing actual scene binding through an eclipse in both directions.
      // Sampling by time (rather than a history of light intensities) is reversible.
      const sample=(t:number)=>{
        const artificial=update([moon(t*.12,.3)]);
        return [lights[0]!.intensity,lights[1]!.intensity,hemi.intensity,artificial];
      };
      let t=-4;const history=[sample(t)];
      for(let j=0;j<16;j++){
        t=hf12AdvanceClock(t,.5,5,false,1).astronomicalSeconds;history.push(sample(t));
      }
      expect(history.some(values=>values[0]===0&&values[1]===0)).toBe(true);
      expect(history.some(values=>values[0]!+values[1]!>0)).toBe(true);
      for(let j=15;j>=0;j--){
        t=hf12AdvanceClock(t,.5,5,false,-1).astronomicalSeconds;
        sample(t).forEach((value,k)=>expect(value).toBeCloseTo(history[j]![k]!,10));
      }
      expect(t).toBe(-4);
    }finally{binding.dispose();gate.update(null);}
  });
  it('oscurece cielo, bruma y sprites de nubes en una colonia planetaria con atmósfera',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(38,1,.001,80);
    scene.add(site);scene.background=new THREE.Color('#667799');scene.fog=new THREE.Fog('#667799',1,10);
    const clouds=new THREE.Group();clouds.name='bancos nubosos';site.add(clouds);
    const material=new THREE.SpriteMaterial({color:'#eeeeee',opacity:.8});clouds.add(new THREE.Sprite(material));
    const environment:Colsurf3Environment={...env,moon:false,pressurePascal:101325,atmospherePresent:true};
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,environment,true)!;
    try{
      const s=source('A',0,1,'#aabbff');binding.update(camera,[s],[],840);
      const sky=(scene.background as THREE.Color).r,cloud=material.color.r,fog=(scene.fog as THREE.Fog).color.r;
      binding.update(camera,[s],[moon(0,.1,.1,'luna-1')],840);
      expect((scene.background as THREE.Color).r).toBeLessThan(sky*.01);
      expect((scene.fog as THREE.Fog).color.r).toBeLessThan(fog*.01);
      expect(material.color.r).toBeLessThan(cloud*.01);expect(material.opacity).toBe(.8);
      binding.update(camera,[s],[],840);expect(material.color.r).toBeCloseTo(cloud,10);
    }finally{binding.dispose();material.dispose();}
  });
  it('conserva planetshine del anfitrión independientemente del eclipse visual local',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(38,1,.001,80);
    scene.add(site);scene.background=new THREE.Color('#000000');
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,env,true)!;
    const a=source('A',.1,.8,'#aabbff'),b=source('B',Math.PI,.2,'#ffb080');
    const host:ColsurfN1Moon={...moon(0,.01,Math.asin(.01)),reflectionHF11R4:{
      albedo:.3,color:{r:.2,g:.4,b:.8},observer:new THREE.Vector3(0,-100,0),occluders:[]}};
    try{
      binding.update(camera,[a,b],[host],840);const previous=binding.reflectionHF11R4();
      expect(previous?.visual01).toBeGreaterThan(0);
      expect(binding.localSourcesHF11R4()[0]?.transmission01).toBe(1);
      binding.update(camera,[a,b],[{...host,visualAngularRadiusRadians:.3}],840);
      expect(binding.localSourcesHF11R4()[0]?.transmission01).toBe(0);
      expect(binding.reflectionHF11R4()).toEqual(previous);
    }finally{binding.dispose();}
  });
  it('no atenúa dos veces una transmisión histórica y no cambia con el reloj pausado',()=>{
    const s={...source('A',0,1,'#ffffff'),transmission01:.5};
    const optical=hf14VisualStarRadius(.002,16,38,840);
    const sample=(t:number)=>hf14Snapshot([s],[{id:'m',direction:moon(t).directionWorld,distance:100,physicalAngle:.005,visualAngle:.1}],up,[optical])[0];
    expect(sample(.5)?.transmission).toBe(.5);expect(sample(0)?.transmission).toBe(0);
    let t=hf12AdvanceClock(0,.1,5,false).astronomicalSeconds;const before=sample(t);
    for(let i=0;i<6;i++)t=hf12AdvanceClock(t,1,i,true).astronomicalSeconds;
    expect(sample(t)).toEqual(before);
    // Same physical and optical eclipse geometry on both passes through an instant.
    const steps=Array.from({length:9},(_,i)=>({dt:.05+i*.02,index:i%6}));
    const history=steps.map(({dt,index})=>{const previous=t;t=hf12AdvanceClock(t,dt,index,false,1).astronomicalSeconds;return {previous,dt,index};});
    for(const {previous,dt,index} of history.reverse()){
      t=hf12AdvanceClock(t,dt,index,false,-1).astronomicalSeconds;
      expect(t).toBeCloseTo(previous,12);
      expect(sample(t)?.transmission).toBeCloseTo(sample(previous)?.transmission??NaN,9);
    }
    expect(sample(t)?.transmission).toBeCloseTo(before?.transmission??NaN,9);
  });
});
