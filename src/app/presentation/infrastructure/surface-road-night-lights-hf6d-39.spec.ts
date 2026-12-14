import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachSurfaceSettlements39} from './surface-settlement-render-39';
import {createVida38InfrastructureSurfaceVisual386} from './vida38-infrastructure-render-38-6';
import type {Vida38InfrastructurePlan386} from './vida38-infrastructure-plan-38-6';
import type {Vida38DayUrbanPlan386a} from './vida38-day-urban-38-6a';

describe('GENESIS 39.4-HF6d · luces nocturnas viales en superficie',()=>{
  it('mantiene las carreteras principales completamente iluminadas y dependientes de la noche',()=>{
    const radius=.8;
    const plan:Vida38DayUrbanPlan386a={
      revision:'VIDA.38.6a/day-night-geography/v1',tier:'VERY_ADVANCED',bodyStorageKey:'0:1:2:3:PLANET:-',
      clusters:[
        {id:'city0',kind:'CORE',latitudeRadians:0,longitudeRadians:0,sourcePixelX:1,sourcePixelY:1,brightness:300,seedUint32:8},
        {id:'city1',kind:'SECONDARY',latitudeRadians:.06,longitudeRadians:.14,sourcePixelX:20,sourcePixelY:16,brightness:220,seedUint32:9},
      ],
      links:[{from:0,to:1}],
    };
    const root=new THREE.Group(),site=new THREE.Group(),old=new THREE.Group();
    const surface=new THREE.Mesh(new THREE.SphereGeometry(radius,16,12),new THREE.MeshStandardMaterial());
    root.add(site,old,surface);site.position.set(radius,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
    const binding=attachSurfaceSettlements39(site,surface,radius,.0001*radius,plan,null,old,[],[],()=>({ground:0,water:null}),{tier:'VERY_ADVANCED',lineage:'HUMANOID'});
    try{
      const layer=site.children[0]!;
      const road=layer.getObjectByName('HF5 inter-settlement roads');
      const metros=layer.children.filter((o):o is THREE.InstancedMesh=>o instanceof THREE.InstancedMesh&&o.name.startsWith('HF6f-R1 metropolis '));
      if(!(road instanceof THREE.Mesh)||!metros.length)throw new Error('Missing road or city illumination');
      const cityGains=metros.map(m=>{
       const gain=m.geometry.getAttribute('hfMetroNight');
       if(!(gain instanceof THREE.InstancedBufferAttribute)||!(gain.array instanceof Float32Array))throw new Error('Missing metropolitan night gain');
       expect(gain.count).toBe(m.count);return gain.array;
      });
      expect(layer.getObjectByName('HF6 windows')).toBeUndefined();
      const position=road.geometry.getAttribute('position'),emission=road.geometry.getAttribute('hfRoadNight');
      if(!(emission instanceof THREE.BufferAttribute)||!(emission.array instanceof Float32Array))throw new Error('Expected Float32Array road emission attribute');
      const emissionValues:Float32Array=emission.array;
      expect(emission.count).toBe(position.count);expect(emission.count).toBeGreaterThan(0);
      expect(layer.userData['hf3RoadCoverage'].coverage).toBeCloseTo(1,10);
      expect(metros.reduce((sum,m)=>sum+m.count,0)).toBe(binding.count);
      expect(binding.count).toBeGreaterThanOrEqual(270);
      expect(binding.count).toBeLessThanOrEqual(280);
      for(let i=0;i<position.count;i++)expect(position.getY(i)).toBeGreaterThan(0);
      const camera=new THREE.PerspectiveCamera(50,1,.1,10);
      camera.position.set(0,0,2);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
      binding.update([{x:-1,y:0,z:0,weight01:1}],camera);
      expect(Array.from(emissionValues).every(v=>v>.99)).toBe(true);
      expect(cityGains.every(a=>a.every(v=>v>.99))).toBe(true);
      binding.update([{x:1,y:0,z:0,weight01:1}],camera);
      expect(Array.from(emissionValues).every(v=>v<.01)).toBe(true);
      expect(cityGains.every(a=>a.every(v=>v<.01))).toBe(true);
      binding.update([{x:1,y:0,z:0,weight01:1,directTransmissionHF14:0}],camera);
      expect(Array.from(emissionValues).every(v=>v>.99)).toBe(true);
      expect(cityGains.every(a=>a.every(v=>v>.99))).toBe(true);
    } finally {
      binding.dispose();surface.geometry.dispose();surface.material.dispose();
    }
  });
  it('usa la red exterior suministrada, sin reconstruir otras conexiones al abrir la superficie',()=>{
    const radius=.8;
    const plan:Vida38DayUrbanPlan386a={revision:'VIDA.38.6a/day-night-geography/v1',tier:'ADVANCED',bodyStorageKey:'0:1:2:3:PLANET:-',
      clusters:[0,.015,.03].map((longitudeRadians,i)=>({id:`city${i}`,kind:'SECONDARY' as const,latitudeRadians:0,longitudeRadians,sourcePixelX:i+1,sourcePixelY:1,brightness:300,seedUint32:8+i})),links:[{from:0,to:1},{from:1,to:2}]};
    const directions=plan.clusters.map(c=>[Math.cos(c.longitudeRadians),0,Math.sin(c.longitudeRadians)] as const);
    // Deliberately different fixture: only the supplied principal route must be rendered.
    const shared={nodes:directions,edges:[{from:0,to:2,kind:'MAIN' as const,original:true}]};
    const root=new THREE.Group(),site=new THREE.Group(),surface=new THREE.Mesh(new THREE.SphereGeometry(radius,16,12),new THREE.MeshStandardMaterial());
    root.add(site,surface);site.position.set(radius,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
    const binding=attachSurfaceSettlements39(site,surface,radius,.0001*radius,plan,null,null,[],[],()=>({ground:0,water:null}),{tier:'ADVANCED',lineage:'HUMANOID'},undefined,shared);
    try{
      const coverage=site.children[0]!.userData['hf3RoadCoverage'];
      expect(coverage.mainRoutes).toBe(1);expect(coverage.requestedMainAngle).toBeCloseTo(.03,9);expect(coverage.coverage).toBeCloseTo(1,9);
    }finally{binding.dispose();surface.geometry.dispose();surface.material.dispose();}
  });
  it('ilumina las torres nativas reales después de HF6c y restaura sus transformaciones',()=>{
    const plan:Vida38InfrastructurePlan386={revision:'VIDA.38.6/physical-infrastructure/v1',id:'native-HF3',provenance:'VIDA7_NATIVE_SETTLEMENT',bodyStorageKey:'0:1:2:3:MOON:0',seedUint32:17,locationStatus:'RECONSTRUCTED_NOT_OBSERVED',latitudeRadians:0,longitudeRadians:0,form:'INTEGRATED_HABITAT',scale:'LARGE',tier:'VERY_ADVANCED',lineage:'INSECTOID',habitat:'SURFACE_OPEN_TERRAIN',purpose:'HABITATION',habitatTechnology:null};
    const radius=.08,visual=createVida38InfrastructureSurfaceVisual386([plan],radius);
    visual.updateProjectedDiameterPixels(1200);
    const urban=visual.surfaceUrban39!,native=urban.nativeSites[0]!;
    const root=new THREE.Group(),site=new THREE.Group(),sphere=new THREE.Mesh(new THREE.SphereGeometry(radius,16,12),new THREE.MeshStandardMaterial());
    site.position.set(radius,0,0);site.rotation.z=-Math.PI/2;root.add(visual.group,site,sphere);root.updateMatrixWorld(true);
    const originalScale=native.scale.clone(),originalPosition=native.position.clone();
    const binding=attachSurfaceSettlements39(site,sphere,radius,radius*.0001,null,null,urban.high,[native],[],()=>({ground:0,water:null}));
    try{
      const lights=site.children[0]!.getObjectByName('HF6 windows');
      if(!(lights instanceof THREE.InstancedMesh))throw new Error('Native city has no facade lights');
      expect(lights.count).toBeGreaterThan(binding.count*2);
      const matrix=new THREE.Matrix4();for(let i=0;i<lights.count;i++){lights.getMatrixAt(i,matrix);expect(matrix.elements[13]).toBeGreaterThan(0);}
      binding.update([{x:-1,y:0,z:0,weight01:1}],new THREE.PerspectiveCamera());
      const color=new THREE.Color();lights.getColorAt(0,color);expect(color.r+color.g+color.b).toBeGreaterThan(1);
    }finally{binding.dispose();visual.resources.forEach(r=>r.dispose());sphere.geometry.dispose();sphere.material.dispose();}
    expect(native.scale.equals(originalScale)).toBe(true);expect(native.position.equals(originalPosition)).toBe(true);
  });
});
