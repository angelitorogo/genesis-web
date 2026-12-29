import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {hf11r4FarToNear,hf11r4SkyBatches,hf11r4Overlap,hf11r4VisibleFraction,hf11r4HorizonCutoff,
  hf11r4LambertPhase,hf11r4Planetshine,hf11r4HostShadow,hf11r4PhysicalWeights,hf11r4LinearHex} from './colsurf-n2-hf11r4-optics';
import {hf11r4BindHorizon,hf11r4UpdateHorizon,hf11r4SkyCompositor,type HF11R4SkyDraw} from './colsurf-n2-hf11r4-sky-compositor';
import {attachColsurfN1LocalNight,type ColsurfN1Moon} from './colsurf-n1-local-night';
import {colsurfN2CreateStellarHorizonGate,colsurfN2HF7Exposure} from './colsurf-n2-stellar-horizon-occlusion';
import {colsurfN2HF10Activity} from './colsurf-n2-hf10-colony-lighting';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(0,0,1);
const white={r:1,g:1,b:1},blue=hf11r4LinearHex('#287ac6');
const light=(direction:THREE.Vector3,gain=1,colorHex='#ffffff')=>({direction,gain,colorHex});
const env:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,
  pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'RECONSTRUCTION'};
const body=(id:string,direction:THREE.Vector3,distancePlanetRadii:number,physicalAngle:number,visualAngle:number)=>
  ({id,direction,distancePlanetRadii,physicalAngle,visualAngle});

describe('GENESIS COLSURF.N2-HF11R4 · composición física, horizonte y reflexión',()=>{
  it('una luna interior completa la órbita: tránsito delantero y ocultación trasera, con cambio de tamaño',()=>{
    const observer=new THREE.Vector3(0,0,10);
    const host=body('host',Z.clone().negate(),10,Math.asin(.1),110*Math.PI/360);
    const positions=[0,Math.PI/2,Math.PI,3*Math.PI/2,2*Math.PI].map(t=>new THREE.Vector3(4*Math.sin(t),0,4*Math.cos(t)).sub(observer));
    const moons=positions.map(p=>body('moon',p.clone().normalize(),p.length(),Math.asin(.2/p.length()),.05));
    expect(hf11r4Overlap(host,moons[0]!)?.foreground).toBe('moon');
    expect(hf11r4Overlap(host,moons[2]!)?.foreground).toBe('host');
    expect(moons[0]!.physicalAngle).toBeGreaterThan(moons[2]!.physicalAngle);
    expect(hf11r4FarToNear([moons[0]!,host]).map(b=>b.id)).toEqual(['host','moon']);
    expect(hf11r4FarToNear([moons[2]!,host]).map(b=>b.id)).toEqual(['moon','host']);
    expect(moons[0]!.direction.distanceTo(moons[4]!.direction)).toBeLessThan(1e-10);
  });
  it('distingue solapamiento estético de tránsito físico y agrupa solo envolventes disjuntas',()=>{
    const host=body('host',Z,10,.1,.8);
    const sibling=body('moon',new THREE.Vector3(Math.sin(.3),0,Math.cos(.3)),6,.01,.03);
    const disjoint=body('other',Z.clone().negate(),20,.01,.02);
    expect(hf11r4Overlap(host,sibling)).toMatchObject({physical:false,visual:true,foreground:'moon'});
    expect(hf11r4SkyBatches([sibling,disjoint,host]).map(batch=>batch.map(b=>b.id))).toEqual([['other','host'],['moon']]);
    expect(hf11r4SkyBatches([host,disjoint,sibling]).map(batch=>batch.map(b=>b.id))).toEqual([['other','host'],['moon']]);
  });
  it('el limbo magnificado empieza y termina con área nula, sin discontinuidad ni fundido global',()=>{
    for(const physical of [.004,.025,.1,.4])for(const visual of [physical,Math.max(physical,.4),110*Math.PI/360]){
      let previous=0;
      for(let i=0;i<=200;i++){
        const elevation=-physical+i*physical/100;
        const cutoff=hf11r4HorizonCutoff(elevation,physical,visual);
        const visible=hf11r4VisibleFraction(elevation-cutoff,visual);
        expect(visible).toBeGreaterThanOrEqual(previous-1e-10);
        if(elevation<=0)expect(visible).toBeCloseTo(hf11r4VisibleFraction(elevation,physical),9);
        previous=visible;
      }
      expect(hf11r4VisibleFraction(-physical-hf11r4HorizonCutoff(-physical,physical,visual),visual)).toBeCloseTo(0,10);
      expect(hf11r4VisibleFraction(-Math.PI/2,physical)).toBe(0);
      expect(hf11r4VisibleFraction(Math.PI/2,physical)).toBe(1);
    }
  });
  it('el recorte real usa planos por capa, también en el shader atmosférico',()=>{
    const root=new THREE.Group(),geometry=new THREE.SphereGeometry(1,8,6),surface=new THREE.MeshBasicMaterial();
    const atmosphere=new THREE.ShaderMaterial({vertexShader:'void main() { gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',fragmentShader:'void main() { gl_FragColor=vec4(1.0); }'});
    const core=new THREE.Mesh(geometry,surface),shell=new THREE.Mesh(geometry,atmosphere);root.add(core,shell);
    const plane=hf11r4BindHorizon(root,[shell]),shellPlane=hf11r4BindHorizon(shell);
    const eye=new THREE.Vector3(2,3,4),physical=.1,visual=.8,elevation=-.05;
    const direction=new THREE.Vector3(0,Math.sin(elevation),Math.cos(elevation));
    hf11r4UpdateHorizon(plane,eye,Y,direction,elevation,physical,visual);
    hf11r4UpdateHorizon(shellPlane,eye,Y,direction,elevation,physical,.85);
    expect(surface.clippingPlanes?.[0]).toBe(plane);
    expect(atmosphere.uniforms['hf11r4HorizonNormal']?.value).toBe(shellPlane.normal);
    expect(atmosphere.fragmentShader).toContain('discard');
    expect(plane.distanceToPoint(eye)).toBeCloseTo(0,12);
    expect(plane.distanceToPoint(eye.clone().add(Y))).toBeGreaterThan(0);
    expect(plane.distanceToPoint(eye.clone().add(Z))).toBeLessThan(0);
    expect(shellPlane.normal.distanceTo(plane.normal)).toBeGreaterThan(0);
    geometry.dispose();surface.dispose();atmosphere.dispose();
  });
  it('la composición conserva el depth interno y pinta el relieve al final; restaura escena y renderer',()=>{
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),background=new THREE.Group(),host=new THREE.Group(),moon=new THREE.Group(),terrain=new THREE.Group();
    scene.background=new THREE.Color('#010203');const original=scene.background;
    for(const [object,name] of [[background,'sky'],[host,'host'],[moon,'moon'],[terrain,'terrain']] as const)object.name=name;
    scene.add(background,host,moon,terrain);
    const events:string[]=[];let fail=false;
    const renderer={autoClear:true,localClippingEnabled:false,info:{autoReset:true,reset:()=>events.push('reset')},
      clearDepth:()=>events.push('depth'),render:(s:THREE.Scene)=>{events.push(s.children.map(o=>o.name).join(','));if(fail&&s.children.includes(host))throw new Error('test');}};
    const draw=(id:string,object:THREE.Object3D,distancePlanetRadii:number):HF11R4SkyDraw=>({id,object,distancePlanetRadii,direction:Z,visualAngle:.3,inFrame:true});
    const compositor=hf11r4SkyCompositor(),gpu=renderer as unknown as THREE.WebGLRenderer;
    compositor.render(gpu,scene,camera,[background],[draw('moon',moon,6),draw('host',host,10)]);
    expect(events).toEqual(['reset','sky','depth','host','depth','moon','depth','terrain']);
    expect(scene.background).toBe(original);expect(renderer.localClippingEnabled).toBe(false);expect(renderer.autoClear).toBe(true);expect(renderer.info.autoReset).toBe(true);
    expect([background,host,moon,terrain].every(o=>o.parent===scene)).toBe(true);
    events.length=0;compositor.render(gpu,scene,camera,[background],[draw('host',host,10),draw('moon',moon,14)]);
    expect(events).toEqual(['reset','sky','depth','moon','depth','host','depth','terrain']);
    fail=true;expect(()=>compositor.render(gpu,scene,camera,[background],[draw('host',host,10)])).toThrow('test');
    expect(host.parent).toBe(scene);expect(background.parent).toBe(scene);expect(scene.background).toBe(original);expect(renderer.info.autoReset).toBe(true);
  });
  it('40.11 activa sombras únicamente en el pase de terreno y restaura el renderer incluso si falla',()=>{
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),background=new THREE.Group();scene.add(background);
    const flags:boolean[]=[];let fail=false;
    const renderer={autoClear:true,localClippingEnabled:false,info:{autoReset:true,reset:()=>{}},shadowMap:{enabled:false},
      clearDepth:()=>{},render:(s:THREE.Scene)=>{flags.push(renderer.shadowMap.enabled);if(fail&&s===scene)throw new Error('test');}};
    const compositor=hf11r4SkyCompositor(),gpu=renderer as unknown as THREE.WebGLRenderer;
    compositor.render(gpu,scene,camera,[background],[],[],true);
    expect(flags).toEqual([false,true]);expect(renderer.shadowMap.enabled).toBe(false);
    fail=true;expect(()=>compositor.render(gpu,scene,camera,[background],[],[],true)).toThrow('test');
    expect(renderer.shadowMap.enabled).toBe(false);expect(background.parent).toBe(scene);
  });
  it('planetshine respeta fase Lambert, radio físico, distancia, reflectividad y eclipses',()=>{
    const evaluate=(direction:THREE.Vector3,angle=.04,albedo=.35,gain=1,elevation=1)=>hf11r4Planetshine(angle,elevation,Z,albedo,blue,[light(direction,gain)]);
    const full=evaluate(Z),quarter=evaluate(X),thin=evaluate(new THREE.Vector3(.1,0,-1).normalize()),dark=evaluate(Z.clone().negate());
    expect(full.physical01).toBeGreaterThan(quarter.physical01);expect(quarter.physical01).toBeGreaterThan(thin.physical01);expect(thin.physical01).toBeGreaterThan(dark.physical01);
    expect(dark.visual01).toBe(0);expect(full.color.b).toBeGreaterThan(full.color.r);
    expect(evaluate(Z,.02).physical01/full.physical01).toBeCloseTo((Math.sin(.02)/Math.sin(.04))**2,10);
    expect(evaluate(Z,.04,.175).physical01/full.physical01).toBeCloseTo(.5,10);
    expect(evaluate(Z,.04,.35,.4).physical01/full.physical01).toBeCloseTo(.4,10);
    expect(evaluate(Z,.04,.35,1,-.05).physical01).toBe(0);
    expect(evaluate(Z,.04,.35,1,0).physical01).toBeGreaterThan(0);
    expect(evaluate(Z,1.2,1,10).visual01).toBe(.16);
    expect(hf11r4LambertPhase(0)).toBeCloseTo(1/Math.PI,12);
    expect(hf11r4HostShadow(0,.5,0,5)).toBeCloseTo(.75,12);expect(hf11r4HostShadow(3,.5,0,5)).toBe(1);
    const weights=hf11r4PhysicalWeights([.8,.2]);expect(weights[0]).toBeCloseTo(.64/.68,12);expect(weights[1]).toBeCloseTo(.04/.68,12);
  });
  it('mezcla espectral lineal de una, dos y tres estrellas y no renormaliza eclipses',()=>{
    const red=light(Z,.8,'#ff5533'),cool=light(Z,.2,'#3355ff');
    const a=hf11r4Planetshine(.04,1,Z,.35,white,[red,cool]);
    const b=hf11r4Planetshine(.04,1,Z,.35,white,[{...red,gain:0},cool]);
    const c=hf11r4Planetshine(.04,1,Z,.35,white,[red,cool,light(Z,.5,'#ffffff')]);
    expect(a.color.r).toBeGreaterThan(a.color.b);expect(b.color.b).toBeGreaterThan(b.color.r);
    expect(b.physical01).toBeLessThan(a.physical01);expect(c.physical01).toBeGreaterThan(a.physical01);
    expect(hf11r4LinearHex('#808080').r).toBeCloseTo(.21586,4);
  });
  it('aplica planetshine direccional a la colonia lunar sin apagar HF10 ni colorear el firmamento de vacío',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
    scene.add(site);scene.background=new THREE.Color('#000000');
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,env,true)!;
    const direction=new THREE.Vector3(0,.8,-.6).normalize();camera.lookAt(direction);
    const observer=direction.clone().multiplyScalar(-8);
    const host:ColsurfN1Moon={id:'host-planet',directionWorld:direction,angularRadiusRadians:Math.asin(1/8),visualAngularRadiusRadians:.8,
      distancePlanetRadii:8,hostRadiusEarth:1,colorHex:'#287ac6',reflectionHF11R4:{albedo:.35,color:blue,observer,occluders:[]}};
    const sources=[{x:-direction.x,y:-direction.y,z:-direction.z,weight01:1,sourceStarColorHex:'#ffffff'}];
    binding.update(camera,sources,[host]);
    const lamp=scene.getObjectByName('COLSURF.N2.HF11R4 luz reflejada del anfitrión') as THREE.DirectionalLight;
    expect(lamp.intensity).toBeGreaterThan(0);expect(lamp.color.b).toBeGreaterThan(lamp.color.r);
    expect(lamp.position.clone().sub(lamp.target.position).normalize().distanceTo(direction)).toBeLessThan(1e-10);
    expect(colsurfN2HF10Activity(colsurfN2HF7Exposure(Y,binding.localSourcesHF11R4()))).toBe(1);
    expect((scene.background as THREE.Color).getHexString()).toBe('000000');
    binding.update(camera,sources,[{...host,directionWorld:direction.clone().negate()}]);expect(lamp.intensity).toBe(0);
    binding.dispose();expect(lamp.parent).toBeNull();
  });
  it('las fuentes directas reciben su color, horizonte y transmisión propios; al salir se restauran',()=>{
    const a=new THREE.DirectionalLight('#ffffff',2),b=new THREE.DirectionalLight('#ffffff',.5),c=new THREE.DirectionalLight('#ffffff',.3);
    const hemi=new THREE.HemisphereLight('#bcd9f3','#111318',.28),oldSky=hemi.color.clone();
    const sources=[{x:0,y:1,z:0,weight01:.7,sourceStarColorHex:'#ff5533'},
      {x:0,y:-1,z:0,weight01:.2,sourceStarColorHex:'#3355ff'},{x:1,y:0,z:0,weight01:.1,sourceStarColorHex:'#ffffdd'}];
    const gate=colsurfN2CreateStellarHorizonGate([hemi,a,b,c],sources);
    gate.update(Y);expect(a.color.getHexString()).toBe('ff5533');expect(a.intensity).toBe(2);expect(b.intensity).toBe(0);expect(c.intensity).toBe(0);
    gate.update(Y.clone().negate());expect(b.color.getHexString()).toBe('3355ff');expect(b.intensity).toBe(.5);expect(a.intensity).toBe(0);
    gate.update(Y,[{...sources[0]!,transmission01:0},sources[1]!,sources[2]!]);expect(a.intensity).toBe(0);
    gate.update(null);expect(a.color.getHexString()).toBe('ffffff');expect(b.intensity).toBe(.5);expect(hemi.color.equals(oldSky)).toBe(true);
  });
});
