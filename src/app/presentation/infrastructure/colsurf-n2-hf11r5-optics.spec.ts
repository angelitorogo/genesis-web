import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {hf11r4Planetshine,hf11r4LinearHex} from './colsurf-n2-hf11r4-optics';
import {hf11r5Reflection,hf11r5ReflectionLights,hf11r5OpticalHorizon,hf11r5OpticalVisibleFraction,hf11r5DepthRange} from './colsurf-n2-hf11r5-optics';
import {hf11r5BindHorizon,hf11r5UpdateHorizon,hf11r5StabilizeAtmosphere} from './colsurf-n2-hf11r5-sky';
import {hf11r4SkyCompositor,type HF11R4SkyDraw} from './colsurf-n2-hf11r4-sky-compositor';
import {attachColsurfN1LocalNight,type ColsurfN1Moon} from './colsurf-n1-local-night';
import {ATMOSPHERE_VERTEX_SHADER_V1,ATMOSPHERE_FRAGMENT_SHADER_V1} from '../system/system-scene-atmosphere-material';
import {colsurfN2HF10Activity} from './colsurf-n2-hf10-colony-lighting';
import {colsurfN2HF7Exposure} from './colsurf-n2-stellar-horizon-occlusion';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(0,0,1),X=new THREE.Vector3(1,0,0);
const blue=hf11r4LinearHex('#287ac6');
const source=(direction:THREE.Vector3,gain=1,colorHex='#ffffff')=>({direction,gain,colorHex});
const env:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,
  pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'HABITATION'};

describe('GENESIS COLSURF.N2-HF11R5 · planetshine y estabilidad óptica',()=>{
  it('levanta una reflexión débil sin alterar la irradiancia física ni introducir una luz permanente',()=>{
    const angle=.003,elevation=.4,lights=[source(Z)];
    const old=hf11r4Planetshine(angle,elevation,Z,.25,blue,lights);
    const result=hf11r5Reflection(angle,elevation,Z,.25,blue,lights);
    expect(result.physical01).toBe(old.physical01);
    expect(result.visual01).toBeGreaterThan(old.visual01*10);
    expect(result.visual01).toBeGreaterThan(.025);expect(result.visual01).toBeLessThanOrEqual(.16);
    expect(result.color.b).toBeGreaterThan(result.color.r);
    const gains=hf11r5ReflectionLights(result.visual01);
    expect(gains.directional).toBeGreaterThan(.05);expect(gains.hemisphere).toBeGreaterThan(.04);
    for(const dark of [hf11r5Reflection(angle,elevation,Z,.25,blue,[source(Z.clone().negate())]),
      hf11r5Reflection(angle,-.02,Z,.25,blue,lights),hf11r5Reflection(angle,elevation,Z,.25,blue,[source(Z,0)])]){
      expect(dark.visual01).toBe(0);expect(hf11r5ReflectionLights(dark.visual01)).toEqual({directional:0,hemisphere:0});
    }
  });
  it('mantiene respuesta progresiva de fase, distancia y primer/último contacto físico',()=>{
    let previous=0;
    for(let i=0;i<=200;i++){
      const phase=-1+i/100;
      const result=hf11r5Reflection(.02,.4,Z,.3,blue,[source(new THREE.Vector3(Math.sqrt(Math.max(0,1-phase*phase)),0,phase))]);
      expect(result.visual01).toBeGreaterThanOrEqual(previous-1e-10);previous=result.visual01;
    }
    expect(hf11r5Reflection(.02,.4,Z,.3,blue,[source(Z)]).visual01).toBeGreaterThan(hf11r5Reflection(.005,.4,Z,.3,blue,[source(Z)]).visual01);
    expect(hf11r5Reflection(.02,-.02,Z,.3,blue,[source(Z)]).visual01).toBe(0);
    expect(hf11r5Reflection(.02,-.02+1e-6,Z,.3,blue,[source(Z)]).visual01).toBeLessThan(.001);
    expect(hf11r5Reflection(.02,0,Z,.3,blue,[source(Z)]).visual01).toBeGreaterThan(.01);
  });
  it('la envolvente óptica se recorta en un horizonte fijo, con área continua hasta el último contacto visual',()=>{
    const radius=110*Math.PI/360;
    expect(hf11r5OpticalHorizon(-.2,radius)).toBe(true);
    expect(hf11r5OpticalHorizon(-radius,radius)).toBe(false);
    expect(hf11r5OpticalHorizon(-Math.PI/2,radius)).toBe(false);
    let prev=0;
    for(let i=0;i<=1000;i++){
      const e=-radius+2*radius*i/1000,f=hf11r5OpticalVisibleFraction(e,radius);
      expect(f).toBeGreaterThanOrEqual(prev-1e-10);expect(f-prev).toBeLessThan(.003);prev=f;
    }
    expect(prev).toBeCloseTo(1,12);
  });
  it('superficie, nubes, anillos y shader comparten literalmente el mismo plano, sin elevarlo sobre el horizonte',()=>{
    const root=new THREE.Group(),g=new THREE.SphereGeometry(1,8,6),surface=new THREE.MeshStandardMaterial(),cloud=new THREE.MeshStandardMaterial({transparent:true}),ring=new THREE.MeshBasicMaterial({transparent:true});
    const atmosphere=new THREE.ShaderMaterial({vertexShader:ATMOSPHERE_VERTEX_SHADER_V1,fragmentShader:ATMOSPHERE_FRAGMENT_SHADER_V1});
    root.add(new THREE.Mesh(g,surface),new THREE.Mesh(g,cloud),new THREE.Mesh(g,ring),new THREE.Mesh(g,atmosphere));
    const plane=hf11r5BindHorizon(root),eye=new THREE.Vector3(4,5,6);
    hf11r5UpdateHorizon(plane,eye,Y);
    expect(surface.clippingPlanes?.[0]).toBe(plane);expect(cloud.clippingPlanes?.[0]).toBe(plane);expect(ring.clippingPlanes?.[0]).toBe(plane);
    expect(atmosphere.uniforms['hf11r4HorizonNormal']?.value).toBe(plane.normal);
    expect(plane.normal.distanceTo(Y)).toBeLessThan(1e-12);expect(plane.distanceToPoint(eye)).toBeCloseTo(0,12);
    expect(plane.distanceToPoint(eye.clone().add(Z))).toBeCloseTo(0,12);
    expect(plane.distanceToPoint(eye.clone().addScaledVector(Y,.01))).toBeGreaterThan(0);
    expect(plane.distanceToPoint(eye.clone().addScaledVector(Y,-.01))).toBeLessThan(0);
    const rotated=X.clone().add(Y).normalize();hf11r5UpdateHorizon(plane,eye,rotated);expect(plane.normal.distanceTo(rotated)).toBeLessThan(1e-12);
    g.dispose();surface.dispose();cloud.dispose();ring.dispose();atmosphere.dispose();
  });
  it('prepara normales analíticas de la envolvente achatada, con la matriz real de cada pase y sin escribir profundidad',()=>{
    const mat=new THREE.ShaderMaterial({vertexShader:ATMOSPHERE_VERTEX_SHADER_V1,fragmentShader:ATMOSPHERE_FRAGMENT_SHADER_V1,transparent:true});
    const mesh=new THREE.Mesh(new THREE.SphereGeometry(1.05,16,12),mat),camera=new THREE.PerspectiveCamera();
    mesh.scale.set(1.3,.8,1.3);mesh.rotation.z=.4;mesh.position.set(1,2,-5);mesh.updateMatrixWorld(true);
    camera.position.set(1,.5,2);camera.lookAt(mesh.position);camera.updateMatrixWorld(true);
    expect(hf11r5StabilizeAtmosphere(mesh,mat,1.05)).toBe(true);
    expect(mat.fragmentShader).toContain('hf11r5B*hf11r5B-hf11r5C');
    expect(mat.fragmentShader).toContain('hf11r5NormalToView*(hf11r5Origin+hf11r5Ray*hf11r5T)');
    expect(mat.fragmentShader).not.toContain('normalize(vGenesisAtmosphereNormalView)');
    expect(mat.depthWrite).toBe(false);expect(mat.depthTest).toBe(true);expect(mat.side).toBe(THREE.FrontSide);
    mesh.onBeforeRender(null as never,new THREE.Scene(),camera,mesh.geometry,mat,null as never);
    const mv=new THREE.Matrix4().multiplyMatrices(camera.matrixWorldInverse,mesh.matrixWorld);
    expect((mat.uniforms['hf11r5ViewToLocal']!.value as THREE.Matrix4).equals(mv.clone().invert())).toBe(true);
    expect((mat.uniforms['hf11r5NormalToView']!.value as THREE.Matrix3).equals(new THREE.Matrix3().getNormalMatrix(mv))).toBe(true);
    expect(mat.uniforms['hf11r5ShellRadius']!.value).toBe(1.05);
    mesh.geometry.dispose();mat.dispose();
  });
  it('activa dos luces cromáticas sobre la escena lunar en noche física y las libera, sin modificar HF10 ni el cielo de vacío',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
    scene.add(site);scene.background=new THREE.Color('#000000');
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,env,true)!;
    const direction=new THREE.Vector3(0,.35,-.94).normalize();camera.lookAt(direction);
    const host:ColsurfN1Moon={id:'host-planet',directionWorld:direction,angularRadiusRadians:.003,visualAngularRadiusRadians:.5,
      distancePlanetRadii:1/Math.sin(.003),hostRadiusEarth:1,colorHex:'#287ac6',reflectionHF11R4:{albedo:.25,color:blue,observer:direction.clone().multiplyScalar(-1/Math.sin(.003)),occluders:[]}};
    const sources=[{x:-direction.x,y:-direction.y,z:-direction.z,weight01:1,sourceStarColorHex:'#ffffff'}];
    binding.update(camera,sources,[host]);
    const direct=scene.getObjectByName('COLSURF.N2.HF11R4 luz reflejada del anfitrión') as THREE.DirectionalLight;
    const fill=scene.getObjectByName('COLSURF.N2.HF11R5 relleno cromático del anfitrión') as THREE.HemisphereLight;
    expect(direct.intensity).toBeGreaterThan(.05);expect(fill.intensity).toBeGreaterThan(.04);
    expect(fill.color.b).toBeGreaterThan(fill.color.r);expect(fill.groundColor.b).toBeGreaterThan(fill.groundColor.r);
    expect(fill.position.distanceTo(Y)).toBeLessThan(1e-10);
    expect(colsurfN2HF10Activity(colsurfN2HF7Exposure(Y,binding.localSourcesHF11R4()))).toBe(1);
    expect((scene.background as THREE.Color).getHexString()).toBe('000000');
    const below=new THREE.Vector3(0,-.2,-1).normalize();
    binding.update(camera,sources,[{...host,directionWorld:below}]);
    expect(binding.moonRenderStateHF11R3('host-planet')).toMatchObject({active:true});
    expect(direct.intensity).toBe(0);expect(fill.intensity).toBe(0);
    binding.update(camera,sources,[{...host,directionWorld:Y.clone().negate()}]);
    expect(binding.moonRenderStateHF11R3('host-planet')).toMatchObject({active:false});
    binding.dispose();expect(direct.parent).toBeNull();expect(fill.parent).toBeNull();
  });
  it('acota profundidad del pase astronómico sin modificar la cámara ni el orden de composición',()=>{
    const scene=new THREE.Scene(),host=new THREE.Group(),ground=new THREE.Group(),background=new THREE.Group();scene.add(host,ground,background);
    const camera=new THREE.PerspectiveCamera(60,1.6,.0001,100);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    const originalProjection=camera.projectionMatrix.clone(),point=new THREE.Vector3(2,1,-50);
    const calls:{scene:THREE.Scene;camera:THREE.Camera;near:number;far:number;point:THREE.Vector3;children:THREE.Object3D[]}[]=[];
    const renderer={autoClear:true,localClippingEnabled:false,info:{autoReset:true,reset:()=>{}},clearDepth:()=>{},render:(s:THREE.Scene,c:THREE.PerspectiveCamera)=>{
      calls.push({scene:s,camera:c,near:c.near,far:c.far,point:point.clone().project(c),children:[...s.children]});
    }} as unknown as THREE.WebGLRenderer;
    const draw:HF11R4SkyDraw={id:'host',object:host,direction:Z.clone().negate(),distancePlanetRadii:100,visualAngle:.2,inFrame:true,renderDistance:50,renderRadius:10};
    hf11r4SkyCompositor().render(renderer,scene,camera,[background],[draw]);
    const pass=calls.find(c=>c.children.includes(host))!;
    expect(pass.camera).not.toBe(camera);expect(pass.near).toBeGreaterThan(1);expect(pass.far).toBeLessThanOrEqual(100);
    expect(pass.point.x).toBeCloseTo(point.clone().project(camera).x,12);expect(pass.point.y).toBeCloseTo(point.clone().project(camera).y,12);
    expect(calls.at(-1)?.camera).toBe(camera);expect(camera.projectionMatrix.equals(originalProjection)).toBe(true);
    expect(camera.near).toBe(.0001);expect(camera.far).toBe(100);expect(host.parent).toBe(scene);
    expect(hf11r5DepthRange(.001,100,.5,[{distance:50,radius:51}])).toBeNull();
  });
});
