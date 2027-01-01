import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {createCompactHostLaboratoryVisual} from '../system/system-compact-host-laboratory-visual';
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
  it('41.7-HF1: muestra un compacto puntual, conserva su trayectoria y localiza un agujero negro sin fingir emisión',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.01,100);
    scene.add(site);site.updateMatrixWorld(true);
    const context=attachColsurfN1LocalNight(scene,site,.01,123,env)!;
    const source={x:0,y:.6,z:-.8,weight01:1,sourceStarId:'compact-host-A',sourceCompactKind:'NEUTRON_STAR' as const,
      sourceStarColorHex:'#BCDFFF',physicallyResolved:true,distanceAuHF14:1,sourceRadiusSolar:null,sourceLuminositySolar:null};
    const key='COLSURF.N1R1 disco estelar 0:compact-host-A';
    camera.lookAt(new THREE.Vector3(source.x,source.y,source.z));camera.updateMatrixWorld(true);
    try{
      context.enableSkyCentres4010?.(true);context.update(camera,[source],[],800);
      const point=scene.getObjectByName(key)!;
      expect(point.visible).toBe(true);
      expect(context.skyCentres4010?.().map(p=>p.id)).toContain(source.sourceStarId);
      const initial=point.position.clone();
      context.update(camera,[{...source,x:.2}],[],800);
      expect(point.position.distanceTo(initial)).toBeGreaterThan(0);
      context.update(camera,[{...source,y:-.6}],[],800);
      expect(context.skyCentres4010?.().map(p=>p.id)).not.toContain(source.sourceStarId);
      const dark={...source,weight01:0,sourceCompactKind:'STELLAR_MASS_BLACK_HOLE' as const};
      context.update(camera,[dark],[],800);
      expect(scene.getObjectByName(key)).toBeUndefined();
      expect(scene.getObjectByName('COLSURF.N1R1 halo estelar 0:compact-host-A')).toBeUndefined();
      expect(context.skyCentres4010?.().map(p=>p.id)).toContain(dark.sourceStarId);
      expect(context.localSourcesHF11R4()[0]?.weight01).toBe(0);
      context.update(camera,[{...dark,y:-.6}],[],800);
      expect(context.skyCentres4010?.().map(p=>p.id)).not.toContain(dark.sourceStarId);
      context.update(camera,[{...dark,physicallyResolved:false}],[],800);
      expect(context.skyCentres4010?.()).toEqual([]);
    }finally{context.dispose();}
  });
  it('41.7-HF3: proyecta el disco de acreción, incluso con peso cero, sin alterar la noche ni dejar objetos residuales',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.01,100);
    scene.add(site);site.updateMatrixWorld(true);
    const context=attachColsurfN1LocalNight(scene,site,.01,123,env)!;
    const source={x:0,y:.6,z:-.8,weight01:0,sourceStarId:'compact-host-A',sourceCompactKind:'STELLAR_MASS_BLACK_HOLE' as const,
      sourceAccretionDiskVisual417HF3:true,sourceCompactVisualIdentity417HF4:'G1 / S-21474836479 / O0',physicallyResolved:true,distanceAuHF14:1};
    const name='COLSURF.41.7-HF3 disco de acreción visual 0:compact-host-A';
    camera.lookAt(new THREE.Vector3(source.x,source.y,source.z));camera.updateMatrixWorld(true);
    try{
      context.enableSkyCentres4010?.(true);context.update(camera,[source],[],800);
      const disk=scene.getObjectByName(name) as THREE.Group;
      expect(disk).toBeInstanceOf(THREE.Group);expect(disk.visible).toBe(true);
      const meshes:THREE.Mesh[]=[];disk.traverse(object=>{if(object instanceof THREE.Mesh)meshes.push(object);});
      expect(meshes.length).toBeGreaterThan(5);
      expect(meshes.some(mesh=>mesh.material instanceof THREE.ShaderMaterial)).toBe(true);
      expect(meshes.some(mesh=>mesh.geometry instanceof THREE.SphereGeometry)).toBe(true);
      const canonical=createCompactHostLaboratoryVisual('STELLAR_MASS_BLACK_HOLE',source.sourceCompactVisualIdentity417HF4,.82,null,true);
      try {
        const signature=(root:THREE.Object3D)=>{
          const rows:unknown[]=[];
          root.traverse(object=>{if(object instanceof THREE.Mesh)rows.push({
            geometry:object.geometry.type,vertices:object.geometry.getAttribute('position').count,
            order:object.renderOrder,shaders:(Array.isArray(object.material)?object.material:[object.material]).map(material=>
              material instanceof THREE.ShaderMaterial?[material.vertexShader,material.fragmentShader]:material.type),
          });});
          return rows;
        };
        expect(signature(disk)).toEqual(signature(canonical.root));
      } finally { canonical.dispose(); }
      expect(context.skyCentres4010?.().map(p=>p.id)).toContain(source.sourceStarId);
      expect(context.localSourcesHF11R4()[0]?.weight01).toBe(0);
      const before=disk.position.clone(),dayState=context.dayState401?.();
      context.update(camera,[{...source,x:.2}],[],800);
      expect(disk.position.distanceTo(before)).toBeGreaterThan(0);
      expect(context.dayState401?.()?.state).toBe(dayState?.state);
      const scale=disk.scale.x;camera.zoom=2;camera.updateProjectionMatrix();
      context.update(camera,[{...source,x:.2}],[],800);expect(disk.scale.x).toBeCloseTo(scale,10);
      context.update(camera,[{...source,y:-.6}],[],800);
      expect(disk.visible).toBe(false);expect(context.skyCentres4010?.().map(p=>p.id)).not.toContain(source.sourceStarId);
      context.update(camera,[{...source,sourceAccretionDiskVisual417HF3:false}],[],800);
      expect(scene.getObjectByName(name)).toBeUndefined();
      context.update(camera,[source],[],800);expect(scene.getObjectByName(name)).toBeDefined();
    }finally{context.dispose();}
    expect(scene.getObjectByName(name)).toBeUndefined();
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
