import {describe,it,expect,vi} from 'vitest';
import * as THREE from 'three';
import {createPhenomenaShell4013} from './sky-phenomena-render-4013';
import {DEFAULT_PHENOMENA4013,galaxyStars4013,GALAXY_STAR_COUNT4013,galaxyDisplayGain4013,galaxyFrame4013,type GalaxySky4013} from '../../simulation/astronomy/sky-phenomena-4013';
import {attachColsurfN1LocalNight,type PhenomenaContext4013} from './colsurf-n1-local-night';
const galaxy:GalaxySky4013={seed:'fixture',morphology:'SPIRAL',x:.4,y:.1,flattening:.8,concentration:.5,asymmetry:.1};
const context:PhenomenaContext4013={galaxy,magnetic:{field:.6,wind:1},activity:.7,oxygen:.2,nitrogen:.78,water:.01,irradiance:1,latitude:75,day:0,orientation:new THREE.Quaternion(),options:DEFAULT_PHENOMENA4013};
describe('GENESIS 40.13 · recursos y paridad del fondo',()=>{
  it('separa instancias, no crea luces y libera recursos',()=>{
    const a=createPhenomenaShell4013(),b=createPhenomenaShell4013(),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();scene.add(a.mesh,b.mesh);a.configure(galaxy);b.configure(galaxy);
    const disposeGeometry=vi.spyOn(a.mesh.geometry,'dispose'),disposeMaterial=vi.spyOn(a.mesh.material,'dispose');
    // La intensidad w de ambos halos debe empezar en cero (Vector4 usa w=1 por defecto).
    expect(a.uniforms.extraHalos419.value.map(h=>h.toArray())).toEqual([[0,0,0,0],[0,0,0,0]]);
    expect(b.uniforms.extraHalos419.value.map(h=>h.toArray())).toEqual([[0,0,0,0],[0,0,0,0]]);
    a.update(camera,10,1,null);b.update(camera,10,0,null);expect(a.mesh.visible).toBe(true);expect(a.uniforms.band.value).toBeCloseTo(galaxyDisplayGain4013(galaxyFrame4013(galaxy).strength,1));expect(b.uniforms.band.value).toBe(0);expect(b.mesh.visible).toBe(false);expect(a.mesh.material.depthWrite).toBe(false);expect(scene.children.every(x=>!(x instanceof THREE.Light))).toBe(true);
    const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),1);a.update(camera,10,1,q);expect(a.uniforms.pole.value.distanceTo(b.uniforms.pole.value)).toBeGreaterThan(0);
    expect(a.uniforms.extraHalos419.value).not.toBe(b.uniforms.extraHalos419.value);
    a.uniforms.extraHalos419.value[0]!.w=.2;a.update(camera,10,0,null,{...DEFAULT_PHENOMENA4013,galaxy:false});expect(a.mesh.visible).toBe(true);expect(b.uniforms.extraHalos419.value[0]!.w).toBe(0);
    a.uniforms.extraHalos419.value[0]!.set(0,0,0,0);a.update(camera,10,0,null);expect(a.mesh.visible).toBe(false);
    a.uniforms.extraHalos419.value[1]!.set(0,1,0,.2);a.update(camera,10,0,null);expect(a.mesh.visible).toBe(true);expect(b.mesh.visible).toBe(false);
    a.uniforms.extraHalos419.value[1]!.set(0,0,0,0);a.update(camera,10,0,null);expect(a.mesh.visible).toBe(false);
    a.dispose();expect(disposeGeometry).toHaveBeenCalledOnce();expect(disposeMaterial).toHaveBeenCalledOnce();expect(scene.children).toEqual([b.mesh]);b.dispose();
  });
  it('la misma reconstrucción se conserva al mover el observador y apagar los efectos',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.01,100);scene.add(site);
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,{moon:true,surfaceStyle:'rocky',baseColorHex:'#888888',iceCoverage01:0,pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'HABITATION'})!;
    const source={x:0,y:-1,z:0,weight01:1,sourceStarId:'A'};
    try{binding.configurePhenomena4013?.(context);binding.update(camera,[source],[]);
      const stars=scene.getObjectByName('COLSURF.N1 cielo estelar de reconstrucción') as THREE.Points<THREE.BufferGeometry,THREE.PointsMaterial>;
      const position=stars.geometry.getAttribute('position');expect(position.count).toBe(GALAXY_STAR_COUNT4013);expect(new THREE.Vector3().fromBufferAttribute(position,0).distanceTo(new THREE.Vector3().fromArray([...galaxyStars4013(galaxy)[0]!.direction]))).toBeLessThan(1e-6);
      const sources=binding.localSourcesHF11R4();const before=stars.geometry.getAttribute('position');
      binding.configurePhenomena4013?.({...context,day:10,options:{aurora:false,halo:false,refraction:false,airglow:false,galaxy:false}});camera.position.set(1,2,3);binding.update(camera,[source],[]);
      expect(stars.geometry.getAttribute('position')).toBe(before);expect(stars.material.opacity).toBe(0);expect(binding.localSourcesHF11R4()).toEqual(sources);expect(binding.phenomenaRows4013?.().some(r=>r.label==='Espejismos'&&r.value.includes('falta'))).toBe(true);
    }finally{binding.dispose();}expect(scene.getObjectByName('40.13 Reconstrucción estadística y óptica')).toBeUndefined();
  });
});

describe('GENESIS 40.13-HF3 · integración óptica de auroras',()=>{
  it('cambia el perfil del cuerpo, no el fondo ni las fuentes físicas; apagar elimina la emisión',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.01,100);scene.add(site);
    scene.background=new THREE.Color('#101820');
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,{moon:false,surfaceStyle:'rocky',baseColorHex:'#888888',iceCoverage01:0,pressurePascal:101325,temperatureKelvin:270,atmospherePresent:true,function:'HABITATION'},false,undefined,null,{column:{status:'MOLECULAR',pressurePascal:101325,radiusMeters:6371000,scaleHeightMeters:8000,densityKgM3:1.2,rayleigh:{at450Nm:.2,at550Nm:.1,at650Nm:.05},aerosols:null},molecularTintHex:null})!;
    const source={x:0,y:-1,z:0,weight01:1,sourceStarId:'A'};
    const ctx:PhenomenaContext4013={...context,auroraBody:{identity:'planet-A',radiusKm:6371,gravity:9.81,hydrogen:0},auroraBodyOrientation:new THREE.Quaternion()};
    const shell=scene.getObjectByName('40.13 Reconstrucción estadística y óptica') as THREE.Mesh<THREE.SphereGeometry,THREE.ShaderMaterial>;
    const u=shell.material.uniforms;
    try{
      binding.configurePhenomena4013?.(ctx);binding.update(camera,[source],[]);
      expect(u['aurora']!.value).toBeGreaterThan(0);
      const shape=u['auroraShape']!.value.clone(),pole=u['magneticPole']!.value.clone(),spectrum=u['auroraSpectrum']!.value.clone();
      const band=u['band']!.value,background=(scene.background as THREE.Color).clone(),sources=binding.localSourcesHF11R4();
      binding.configurePhenomena4013?.({...ctx,oxygen:0,nitrogen:1,auroraBody:{...ctx.auroraBody!,identity:'planet-B'}});binding.update(camera,[source],[]);
      expect(u['auroraSpectrum']!.value.toArray()).toEqual([0,1,0]);expect(spectrum.x).toBeGreaterThan(0);
      expect(u['auroraShape']!.value.equals(shape)).toBe(false);expect(u['magneticPole']!.value.equals(pole)).toBe(false);
      expect(u['band']!.value).toBe(band);expect((scene.background as THREE.Color).equals(background)).toBe(true);expect(binding.localSourcesHF11R4()).toEqual(sources);
      binding.configurePhenomena4013?.({...ctx,options:{...ctx.options,aurora:false}});binding.update(camera,[source],[]);
      expect(u['aurora']!.value).toBe(0);expect(u['band']!.value).toBe(band);
      binding.configurePhenomena4013?.(ctx);binding.update(camera,[source],[]);
      expect(u['aurora']!.value).toBeGreaterThan(0);expect(u['auroraShape']!.value.equals(shape)).toBe(true);
    }finally{binding.dispose();}
  });
});
