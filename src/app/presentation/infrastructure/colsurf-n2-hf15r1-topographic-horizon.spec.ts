import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachColsurfN1LocalNight,type ColsurfN1Source,type ColsurfN1Moon} from './colsurf-n1-local-night';
import {hf13StellarOptics} from './colsurf-n2-hf13-stellar-optics';
import {hf12AdvanceClock,HF12_MAX_SPEED_INDEX} from './colsurf-n2-hf12-clock';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const env:Colsurf3Environment={moon:false,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,
  pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'HABITATION'};
const star=(altitude:number,id='A',azimuth=0,weight01=1):ColsurfN1Source=>({sourceStarId:id,sourceStarColorHex:'#aabbff',
  x:Math.cos(altitude)*Math.sin(azimuth),y:Math.sin(altitude),z:-Math.cos(altitude)*Math.cos(azimuth),
  angularRadiusRadians:.004,weight01,physicallyResolved:true,distanceAuHF14:1});
function fixture(environment=env){
  const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
  scene.add(site);scene.background=new THREE.Color('#000000');camera.lookAt(0,0,-1);camera.updateMatrixWorld(true);
  // Cross section of an opaque terrain, with a depression below the local
  // tangent plane on the left and a ridge above it on the right. The ray
  // tests exercise real Three.js triangles, not a second clipping plane.
  const profile=[[-2,-.03],[-.10,-.03],[.10,-.03],[.20,.06],[.40,.06],[2,-.03]] as const;
  const vertices:number[]=[];
  for(let i=1;i<profile.length;i++){
    const [x0,y0]=profile[i-1]!,[x1,y1]=profile[i]!;
    vertices.push(x0,-2,-1,x1,-2,-1,x1,y1,-1,x0,-2,-1,x1,y1,-1,x0,y0,-1);
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  const material=new THREE.MeshBasicMaterial({color:'#777777',side:THREE.DoubleSide,depthWrite:true});
  const terrain=new THREE.Mesh(geometry,material);terrain.name='Relieve nativo HF15R1';scene.add(terrain);scene.updateMatrixWorld(true);
  const binding=attachColsurfN1LocalNight(scene,site,.01,123,environment,true,terrain)!;
  const layers=(key='0:A')=>['COLSURF.N1R1 disco estelar ','COLSURF.N1R1 halo estelar ','COLSURF.N2.HF13 halo exterior ','COLSURF.N2.HF13 destellos ']
    .map(name=>scene.getObjectByName(name+key) as THREE.Sprite);
  const raycaster=new THREE.Raycaster();raycaster.near=camera.near;raycaster.far=camera.far;
  const clearFraction=(layer:THREE.Sprite,grid=24)=>{
    if(!layer.visible)return 0;
    let total=0,clear=0;
    const eye=camera.getWorldPosition(new THREE.Vector3()),orientation=camera.getWorldQuaternion(new THREE.Quaternion());
    for(let i=0;i<grid;i++)for(let j=0;j<grid;j++){
      const x=(i+.5)/grid*2-1,y=(j+.5)/grid*2-1;
      if(x*x+y*y>=1)continue;
      const point=new THREE.Vector3(x*layer.scale.x/2,y*layer.scale.y/2,0).applyQuaternion(orientation).add(layer.position);
      raycaster.set(eye,point.sub(eye).normalize());
      total++;if(raycaster.intersectObject(terrain,false).length===0)clear++;
    }
    return clear/total;
  };
  return {scene,site,camera,terrain,binding,layers,clearFraction,dispose:()=>{binding.dispose();geometry.dispose();material.dispose();}};
}

describe('GENESIS COLSURF.N2-HF15R1 · horizonte estelar topográfico',()=>{
  it('el disco y las tres capas ópticas no se recortan por planos en planetas y lunas, con y sin atmósfera',()=>{
    for(const moon of [false,true])for(const atmospherePresent of [false,true]){
      const f=fixture({...env,moon,atmospherePresent,pressurePascal:atmospherePresent?101325:0});
      try{
        // Centre below both the physical horizon and the old physical disk
        // contact; its upper part is still visible above the actual terrain.
        f.binding.update(f.camera,[star(-.03)],[],840);
        const [core,...optical]=f.layers();expect(core!.visible).toBe(true);
        for(const layer of [core!,...optical]){
          expect(layer.visible).toBe(true);expect(layer.material.clippingPlanes??[]).toHaveLength(0);
          expect(layer.material.depthWrite).toBe(false);expect(layer.position.equals(core!.position)).toBe(true);
        }
        expect(f.clearFraction(core!)).toBeGreaterThan(.1);expect(f.clearFraction(core!)).toBeLessThan(.9);
        f.binding.update(f.camera,[star(-.4)],[],840);
        for(const layer of f.layers())expect(f.clearFraction(layer)).toBe(0);
      }finally{f.dispose();}
    }
  });
  it('la cobertura depende de las montañas y depresiones reales, no del signo de la elevación',()=>{
    const f=fixture();try{
      f.binding.update(f.camera,[star(-.018,'A'),star(.018,'B',.30,.3)],[],840);
      expect(f.clearFraction(f.layers()[0]!)).toBe(1);
      expect(f.clearFraction(f.layers('1:B')[0]!)).toBe(0);
      const fractions:number[]=[];
      for(let i=0;i<=30;i++){
        f.binding.update(f.camera,[star(-.065+i*.002)],[],840);
        fractions.push(f.clearFraction(f.layers()[0]!));
      }
      expect(fractions[0]).toBe(0);expect(fractions.at(-1)).toBe(1);
      expect(fractions.some(fraction=>fraction>0&&fraction<1)).toBe(true);
      for(let i=1;i<fractions.length;i++)expect(fractions[i]!).toBeGreaterThanOrEqual(fractions[i-1]!);
    }finally{f.dispose();}
  });
  it('el compositor real dibuja todos los efectos antes del anfitrión y del relieve, sin overlay de pantalla',()=>{
    const f=fixture();try{
      const host:ColsurfN1Moon={id:'host-planet',directionWorld:new THREE.Vector3(.2,.3,-1).normalize(),angularRadiusRadians:.02,
        visualAngularRadiusRadians:.05,distancePlanetRadii:20,hostRadiusEarth:1,colorHex:'#777777'};
      f.binding.update(f.camera,[star(-.03)], [host],840);
      const passes:string[][]=[];
      const renderer={autoClear:true,localClippingEnabled:false,info:{autoReset:true,reset:()=>{}},clearDepth:()=>{},
        render:(scene:THREE.Scene)=>passes.push(scene.children.filter(o=>o.visible).map(o=>o.name))} as unknown as THREE.WebGLRenderer;
      f.binding.renderHF11R4(renderer,f.camera);
      for(const layer of f.layers())expect(passes[0]).toContain(layer.name);
      expect(passes[0]).not.toContain(f.terrain.name);
      expect(passes[1]).toContain('COLSURF.N1 luna orbital host-planet');
      expect(passes.at(-1)).toContain(f.terrain.name);
      for(const layer of f.layers()){expect(passes.at(-1)).not.toContain(layer.name);expect(layer.parent).toBe(f.scene);}
      expect(f.terrain.parent).toBe(f.scene);expect(renderer.autoClear).toBe(true);
    }finally{f.dispose();}
  });
  it('repite exactamente los contactos visuales al invertir el reloj o cambiar de velocidad estando pausado',()=>{
    const f=fixture();try{
      const sample=(t:number)=>{
        f.binding.update(f.camera,[star(-.03+t*.015)],[],840);
        return f.layers().flatMap(layer=>[Number(layer.visible),layer.material.opacity,...layer.position.toArray(),f.clearFraction(layer,16)]);
      };
      let time=-2;const states=[sample(time)];
      for(let i=0;i<16;i++){time=hf12AdvanceClock(time,.25,HF12_MAX_SPEED_INDEX,false,1).astronomicalSeconds;states.push(sample(time));}
      for(let i=0;i<6;i++){
        time=hf12AdvanceClock(time,.25,i,true,-1).astronomicalSeconds;expect(sample(time)).toEqual(states.at(-1));
      }
      for(let i=15;i>=0;i--){time=hf12AdvanceClock(time,.25,HF12_MAX_SPEED_INDEX,false,-1).astronomicalSeconds;expect(sample(time)).toEqual(states[i]);}
      expect(time).toBe(-2);
    }finally{f.dispose();}
  });
  it('conserva transmisión HF14, fotometría HF13 y las fuentes de iluminación independientes del relieve de cámara',()=>{
    const f=fixture();try{
      const input=star(-.03);
      f.binding.update(f.camera,[input],[],840);const full=f.layers()[3]!.material.opacity;
      const physical=f.binding.localSourcesHF11R4();
      expect(full).toBeGreaterThan(0);
      f.binding.update(f.camera,[{...input,transmission01:.5}],[],840);
      expect(f.layers()[3]!.material.opacity).toBeCloseTo(full*.5,12);
      f.binding.update(f.camera,[{...input,transmission01:0}],[],840);
      expect(f.layers().every(layer=>!layer.visible)).toBe(true);
      f.camera.lookAt(.2,0,-1);f.camera.updateMatrixWorld(true);
      f.binding.update(f.camera,[input],[],840);expect(f.binding.localSourcesHF11R4()).toEqual(physical);
      const optical=(altitude:number,topography:boolean)=>hf13StellarOptics(input,.1,10,.012,840,altitude,.004,.8,.7,topography);
      expect(optical(.5,true)).toEqual(optical(.5,false));
      expect(optical(-.03,true)).toEqual(optical(.5,true));
      expect(optical(-.03,false).glareOpacity).toBe(0);
    }finally{f.dispose();}
  });
});

describe('GENESIS COLSURF.N2-HF15R2 · horizonte topográfico de planetas y lunas',()=>{
  it('el anfitrión magnificado y sus capas mantienen el limbo bajo la tangente sin recortes planos',()=>{
    const f=fixture({...env,moon:true});
    const root=new THREE.Group(),geometry=new THREE.SphereGeometry(1,64,32);
    const solid=new THREE.MeshStandardMaterial({color:'#226688'});
    const cloud=new THREE.MeshBasicMaterial({transparent:true,opacity:.2,depthWrite:false});
    const atmosphere=new THREE.ShaderMaterial({transparent:true,depthWrite:false,
      vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:'void main(){gl_FragColor=vec4(0.1,0.2,0.5,0.2);}'});
    const ring=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide});
    const core=new THREE.Mesh(geometry,solid),cloudMesh=new THREE.Mesh(geometry,cloud),shell=new THREE.Mesh(geometry,atmosphere);
    cloudMesh.scale.setScalar(1.02);shell.scale.setScalar(1.05);
    const ringGeometry=new THREE.RingGeometry(1.1,1.4,64),ringMesh=new THREE.Mesh(ringGeometry,ring);
    root.add(core,cloudMesh,shell,ringMesh);
    const host=(altitude:number):ColsurfN1Moon=>({id:'host-planet',directionWorld:new THREE.Vector3(0,Math.sin(altitude),-Math.cos(altitude)),
      angularRadiusRadians:.003,visualAngularRadiusRadians:.02,distancePlanetRadii:100,hostRadiusEarth:1,colorHex:'#226688',
      createVisual:()=>({object:root,nativeRadius:1,resources:[geometry,ringGeometry,solid,cloud,atmosphere,ring],
        optionalSkyLayers:[{object:cloudMesh,extentRadius:1.02},{object:shell,extentRadius:1.05},{object:ringMesh,extentRadius:1.4}]})});
    try{
      f.binding.update(f.camera,[star(.5)], [host(-.035)],840);
      expect(f.binding.moonRenderStateHF11R3('host-planet')).toMatchObject({active:true,inFrame:true,horizonHF11R4:'Oclusión por relieve · cobertura no medida'});
      for(const m of [solid,cloud,atmosphere,ring])expect(m.clippingPlanes??[]).toHaveLength(0);
      expect(atmosphere.uniforms['hf11r4HorizonNormal']).toBeUndefined();
      expect(atmosphere.fragmentShader).not.toContain('vHF11R4Ray');
      f.scene.updateMatrixWorld(true);
      const raycaster=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-.025,-1).normalize(),0,20);
      expect(raycaster.intersectObject(core,false).length).toBeGreaterThan(0);
      expect(raycaster.intersectObject(f.terrain,false)).toHaveLength(0);
      raycaster.set(new THREE.Vector3(),new THREE.Vector3(0,-.04,-1).normalize());
      expect(raycaster.intersectObject(core,false).length).toBeGreaterThan(0);
      expect(raycaster.intersectObject(f.terrain,false).length).toBeGreaterThan(0);
      const size=root.scale.clone();
      f.binding.update(f.camera,[star(.5)],[host(.035)],840);
      f.binding.update(f.camera,[star(.5)],[host(-.035)],840);
      expect(root.scale.equals(size)).toBe(true);
      expect(root.visible).toBe(true);
    }finally{f.dispose();}
  });
  it('las lunas hermanas y las lunas de colonias planetarias también mantienen los contactos bajo la tangente',()=>{
    for(const moon of [false,true]){
      const f=fixture({...env,moon});try{
        const body:ColsurfN1Moon={id:'2',directionWorld:new THREE.Vector3(0,-.035,-1).normalize(),angularRadiusRadians:.02,
          visualAngularRadiusRadians:.02,distancePlanetRadii:20,hostRadiusEarth:1,colorHex:'#aaaaaa'};
        f.binding.update(f.camera,[star(.5)],[body],840);
        const mesh=f.scene.getObjectByName('COLSURF.N1 luna orbital 2') as THREE.Mesh<THREE.SphereGeometry,THREE.MeshStandardMaterial>;
        expect(mesh.visible).toBe(true);expect(mesh.material.clippingPlanes??[]).toHaveLength(0);
        f.scene.updateMatrixWorld(true);
        const raycaster=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-.025,-1).normalize(),0,20);
        expect(raycaster.intersectObject(mesh,false).length).toBeGreaterThan(0);
        expect(raycaster.intersectObject(f.terrain,false)).toHaveLength(0);
      }finally{f.dispose();}
    }
  });
});
