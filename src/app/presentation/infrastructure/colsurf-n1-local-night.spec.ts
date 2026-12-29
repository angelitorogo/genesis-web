import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {
  attachColsurfN1LocalNight,colsurfN1EvaluateDaylight,colsurfN1MoonAboveHorizon,
} from './colsurf-n1-local-night';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const sunny=[{x:0,y:1,z:0,weight01:1}];
const normal=new THREE.Vector3(0,1,0);
const env:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,
  baseColorHex:'#a47b5c',pressurePascal:101325,temperatureKelvin:280,
  atmospherePresent:true,cloudCoverageFraction01:.2,function:'HABITATION'};

describe('GENESIS COLSURF.N1 — noche local, visibilidad y cuerpos físicos',()=>{
  it('distingue día, noche y crepúsculo mediante la orientación estelar',()=>{
    const day=colsurfN1EvaluateDaylight(normal,sunny,0,101325);
    expect(day.state).toBe('DAY');expect(day.night01).toBe(0);
    expect(day.starVisibility01).toBe(0);
    const night=colsurfN1EvaluateDaylight(normal,[{x:0,y:-1,z:0,weight01:1}],0,101325);
    expect(night.state).toBe('NIGHT');expect(night.night01).toBe(1);
    expect(night.starVisibility01).toBeGreaterThan(.1);
    const dusk=colsurfN1EvaluateDaylight(normal,[{x:1,y:-.02,z:0,weight01:1}],0,101325);
    expect(dusk.state).toBe('CIVIL_TWILIGHT');
    expect(dusk.night01).toBeGreaterThan(0);expect(dusk.night01).toBeLessThan(1);
  });
  it('respeta nubes, presión y falta de direcciones estelares',()=>{
    const star=[{x:0,y:-1,z:0,weight01:1}];
    const clear=colsurfN1EvaluateDaylight(normal,star,0,101325);
    const cloudy=colsurfN1EvaluateDaylight(normal,star,1,101325);
    const thin=colsurfN1EvaluateDaylight(normal,star,0,20);
    expect(clear.starVisibility01).toBeGreaterThan(cloudy.starVisibility01);
    expect(thin.starVisibility01).toBeGreaterThan(clear.starVisibility01);
    expect(colsurfN1EvaluateDaylight(normal,[],0,101325).starVisibility01).toBe(0);
  });
  it('no dibuja luna bajo horizonte ni con radio angular inválido',()=>{
    const moon={id:'1',directionWorld:new THREE.Vector3(0,1,0),angularRadiusRadians:.02,colorHex:'#bfc5c8'};
    expect(colsurfN1MoonAboveHorizon(normal,moon)).toBe(true);
    expect(colsurfN1MoonAboveHorizon(normal,{...moon,directionWorld:new THREE.Vector3(0,-1,0)})).toBe(false);
    expect(colsurfN1MoonAboveHorizon(normal,{...moon,angularRadiusRadians:0})).toBe(false);
  });
  it('actualiza cielo, estrellas, lunas y luces en el tiempo, restaurando recursos',()=>{
    const scene=new THREE.Scene();
    const original=new THREE.Color('#789abc');scene.background=original;
    const fog=new THREE.Fog('#8b8176',.03,3);scene.fog=fog;
    const originalFog=fog.color.clone();
    const site=new THREE.Group();scene.add(site);
    const context=attachColsurfN1LocalNight(scene,site,.01,123,env)!;
    const camera=new THREE.PerspectiveCamera();
    site.updateMatrixWorld(true);
    context.update(camera,sunny,[]);
    const dayColor=(scene.background as THREE.Color).clone();
    const moon={id:'1',directionWorld:new THREE.Vector3(0,1,0),angularRadiusRadians:.025,colorHex:'#b6ada0'};
    context.update(camera,[{x:0,y:-1,z:0,weight01:1}],[moon]);
    expect((scene.background as THREE.Color).getHexString()).not.toBe(dayColor.getHexString());
    const skyMoon=scene.children.find(o=>o.name==='COLSURF.N1 luna orbital 1') as THREE.Object3D;
    expect(skyMoon).toBeInstanceOf(THREE.Object3D);
    expect(skyMoon.visible).toBe(true);
    const before=skyMoon.position.clone();
    context.update(camera,[{x:0,y:-1,z:0,weight01:1}],[{...moon,directionWorld:new THREE.Vector3(.35,.9,0).normalize()}]);
    expect(skyMoon.position.distanceTo(before)).toBeGreaterThan(0);
    context.update(camera,[{x:0,y:-1,z:0,weight01:1}],[{...moon,directionWorld:new THREE.Vector3(0,-1,0)}]);
    expect(skyMoon.visible).toBe(false);
    context.dispose();
    expect(scene.children.filter(o=>o.name.includes('COLSURF.N1'))).toHaveLength(0);
    expect(site.children.filter(o=>o.name.includes('COLSURF.N1'))).toHaveLength(0);
    // COLSURF.4 restituye fondo y niebla al cerrar la inspección.
    scene.background=original;fog.color.copy(originalFog);
  });
  it('publica centros celestes solo bajo demanda, sin inventar etiquetas bajo el horizonte',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.01,100);
    scene.add(site);site.updateMatrixWorld(true);
    const context=attachColsurfN1LocalNight(scene,site,.01,123,env)!;
    const direction=new THREE.Vector3(0,.6,-.8),source={...direction,weight01:1,sourceStarId:'estrella-confirmada',angularRadiusRadians:.005,distanceAuHF14:1};
    camera.lookAt(direction);camera.updateMatrixWorld(true);
    try{
      context.update(camera,[source],[]);expect(context.skyCentres4010?.()).toEqual([]);
      context.enableSkyCentres4010?.(true);context.update(camera,[source],[]);
      expect(context.skyCentres4010?.().map(p=>p.id)).toContain('estrella-confirmada');
      context.update(camera,[{...source,y:-.6}],[]);expect(context.skyCentres4010?.().map(p=>p.id)).not.toContain('estrella-confirmada');
      context.enableSkyCentres4010?.(false);expect(context.skyCentres4010?.()).toEqual([]);
    }finally{context.dispose();}
  });
  it('40.11 añade luz lunar calibrada sin cambiar el reloj ni las fuentes estelares y la elimina al ocultarse',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera();scene.add(site);
    const context=attachColsurfN1LocalNight(scene,site,.01,123,env)!;
    const direction={x:0,y:-1,z:0};
    const source={...direction,weight01:1,sourceStarId:'A',distanceAuHF14:1,angularRadiusRadians:.00465,
      geometry403:{direction,distanceAu:1,angularRadius:.00465,hostDirection:direction,hostDistanceAu:1,hostAngularRadius:.00465,fluxEarth:1,luminositySolar:1}};
    const moon={id:'1',label:'Luna I',directionWorld:new THREE.Vector3(.25,.97,0).normalize(),angularRadiusRadians:Math.asin(.27/60),distancePlanetRadii:60,hostRadiusEarth:1,colorHex:'#bbbbbb',albedo4011:.12};
    const local={observerBody:{id:'observer-body',centre:{x:0,y:-1,z:0},radius:1}};
    const update=(body:typeof moon)=>context.update(camera,[source],[body],720,undefined,[],undefined,[],undefined,undefined,[],0,undefined,undefined,local);
    try{
      update(moon);
      const fill=context.orbitalObserverHF1b?.()?.naturalNight4011;
      expect(fill).toBeDefined();expect((fill?.directional??0)+(fill?.hemisphere??0)).toBeGreaterThan(0);
      expect(context.localSourcesHF11R4()).toHaveLength(1);
      expect(context.localSourcesHF11R4()[0]?.weight01).toBe(1);
      update({...moon,directionWorld:new THREE.Vector3(0,-1,0)});
      expect(context.orbitalObserverHF1b?.()?.naturalNight4011?.directional).toBe(0);
      expect(context.orbitalObserverHF1b?.()?.naturalNight4011?.hemisphere).toBe(0);
    }finally{context.dispose();}
    expect(scene.children.filter(o=>o.name.includes('GENESIS 40.11'))).toHaveLength(0);
  });
  it('crea y libera el contexto nocturno lunar',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group();
    const binding=attachColsurfN1LocalNight(scene,site,.01,1,{...env,moon:true});
    expect(binding).not.toBeNull();
    binding?.dispose();
    expect(scene.children).toHaveLength(0);
  });
});
