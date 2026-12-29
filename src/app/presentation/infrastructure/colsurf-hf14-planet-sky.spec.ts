import {describe,it,expect} from 'vitest';
import type {SystemSceneBodySnapshot,SystemSceneSnapshot} from '../system/system-scene-snapshot';
import {EARTH_RADIUS_AU_HF14,planetSkyPhaseHF14,planetSkyReflectedFluxHF14,planetSkyMagnitudeHF14,
  planetSkyOpacityHF14,planetSkyBlockedHF14,projectColsurfPlanetsHF14} from './colsurf-hf14-planet-sky';

const motion=(id:string,a:number,periodDays:number,anomaly:number)=>({id,semiMajorAxisAu:a,periodDays,eccentricity:0,
  epochMeanAnomalyDegrees:anomaly,rotationDegrees:0,inclinationDegrees:0});
const part=(motionId:string,scale=1)=>({motionId,scale,linearScenePerAu:9999,presentationTimeScale:73});
const planet=(id:string,motionContributions:readonly ReturnType<typeof part>[],radius=1)=>({id,title:id,kind:'planet',
  physicalRadiusEarthCOLVIS1:radius,surfaceStyle:'rocky',colorHex:'#aabbcc',motionContributions,
  position:{x:999,y:999,z:999},radiusScene:999,orbitalHomeStarIds:['A']}) as unknown as SystemSceneBodySnapshot;
const star=(id:string,luminosity:number,motionContributions:readonly ReturnType<typeof part>[]=[])=>({id,title:id,kind:'star',
  sourceLuminositySolar:luminosity,sourceRadiusSolar:1,motionContributions}) as unknown as SystemSceneBodySnapshot;
const ref=[{x:0,y:0,z:-1,sourceStarId:'A',weight01:1,physicallyResolved:true}];
const zero={x:0,y:0,z:0};
const scene:Pick<SystemSceneSnapshot,'planets'|'stars'|'motions'>={stars:[star('A',1)],
  planets:[planet('host',[part('host')]),planet('other',[part('other')],5),planet('inner',[part('inner')])],
  motions:[motion('host',1,365,0),motion('other',2,800,60),motion('inner',.6,170,0)]};
const norm=(v:{x:number;y:number;z:number})=>Math.hypot(v.x,v.y,v.z);

describe('DYSON.6-HF14 — planetas en el cielo, efemérides y fotometría aproximada',()=>{
  it('respeta fase, tamaño, distancia a observador y estrellas y magnitud límite',()=>{
    expect(planetSkyPhaseHF14(1)).toBeCloseTo(1,12);
    expect(planetSkyPhaseHF14(0)).toBeCloseTo(1/Math.PI,12);
    expect(planetSkyPhaseHF14(-1)).toBe(0);
    const flux=planetSkyReflectedFluxHF14(1,.3,EARTH_RADIUS_AU_HF14,1,1,1);
    expect(planetSkyReflectedFluxHF14(1,.3,EARTH_RADIUS_AU_HF14,2,1,1)).toBeCloseTo(flux/4,18);
    expect(planetSkyReflectedFluxHF14(1,.3,EARTH_RADIUS_AU_HF14,1,2,1)).toBeCloseTo(flux/4,18);
    expect(planetSkyReflectedFluxHF14(0,.3,EARTH_RADIUS_AU_HF14,1,1,1)).toBe(0);
    expect(planetSkyMagnitudeHF14(1)).toBeCloseTo(-26.74);
    expect(planetSkyOpacityHF14(7,1,Math.PI)).toBe(0);
    expect(planetSkyOpacityHF14(2,1,Math.PI)).toBeGreaterThan(0);
    expect(planetSkyOpacityHF14(2,0,Math.PI)).toBe(0);
    expect(planetSkyOpacityHF14(-4,1,.01)).toBe(0);
    expect(planetSkyOpacityHF14(3,.01,Math.PI)).toBe(0);
    expect(planetSkyOpacityHF14(1,.05,Math.PI)).toBeLessThan(planetSkyOpacityHF14(1,1,Math.PI)+1e-12);
  });
  it('ignora escalas visuales y excluye el anfitrión; avanza y retrocede con el mismo instante orbital',()=>{
    const p0=projectColsurfPlanetsHF14(scene,'host',0,ref,zero);
    expect(p0.map(p=>p.id)).toEqual(['other','inner']);
    const other=p0[0]!;
    expect(other.distanceAu).toBeCloseTo(Math.sqrt(3),10);
    expect(norm(other.direction)).toBeCloseTo(1,12);
    expect(other.angularRadius).toBeCloseTo(Math.asin(5*EARTH_RADIUS_AU_HF14/Math.sqrt(3)),12);
    expect(Number.isFinite(other.magnitude)).toBe(true);
    expect(p0[1]!.occulted).toBe(true); // conjunction with its host star
    const changed={...scene,planets:scene.planets.map(p=>({...p,radiusScene:1,position:{x:-1,y:0,z:0},
      motionContributions:p.motionContributions.map(m=>({...m,linearScenePerAu:.01,presentationTimeScale:.2}))}))};
    expect(projectColsurfPlanetsHF14(changed,'host',0,ref,zero)).toEqual(p0);
    const later=projectColsurfPlanetsHF14(scene,'host',50,ref,zero);
    expect(later[0]!.direction).not.toEqual(other.direction);
    expect(projectColsurfPlanetsHF14(scene,'host',0,ref,zero)).toEqual(p0);
    const lunar=projectColsurfPlanetsHF14(scene,'host',0,ref,{x:.001,y:.002,z:0});
    expect(lunar[0]!.distanceAu).not.toBe(other.distanceAu);
    expect(projectColsurfPlanetsHF14(scene,'unknown',0,ref,zero)).toEqual([]);
    expect(projectColsurfPlanetsHF14(scene,'host',0,[],zero)).toEqual([]);
  });
  it('suma fuentes reales de binarios/triples y mantiene planetas de los otros subsistemas',()=>{
    const binaryMotion=motion('binary',12,5000,90),thirdMotion=motion('third',25,15000,230);
    const target=planet('companion-world',[part('binary'),part('other')],8);
    const binary={...scene,planets:[scene.planets[0]!,target],motions:[...scene.motions,binaryMotion,thirdMotion],
      stars:[star('A',1),star('B',0,[part('binary')]),star('C',0,[part('third')])]};
    const singleFlux=projectColsurfPlanetsHF14(binary,'host',12,ref,zero)[0]!;
    const two=projectColsurfPlanetsHF14({...binary,stars:[star('A',1),star('B',2,[part('binary')])]},'host',12,ref,zero)[0]!;
    const three=projectColsurfPlanetsHF14({...binary,stars:[star('A',1),star('B',2,[part('binary')]),star('C',3,[part('third')])]},'host',12,ref,zero)[0]!;
    expect(three.id).toBe('companion-world');
    expect(three.distanceAu).toBeGreaterThan(10);
    expect(two.magnitude).toBeLessThan(singleFlux.magnitude);
    expect(three.magnitude).toBeLessThan(two.magnitude);
    expect(three.direction).toEqual(two.direction);
  });
  it('40.2: shares orbital samples and observer with the stellar catalogue without changing planet presentation',()=>{
    const binary={...scene,stars:[...scene.stars,star('B',0,[part('binary')])],motions:[...scene.motions,motion('binary',12,5000,90)]};
    const expected=projectColsurfPlanetsHF14(binary,'host',0,ref,zero);
    let stars:readonly import('./colsurf-hf14-planet-sky').StellarSkyPoint402[]=[];
    const actual=projectColsurfPlanetsHF14(binary,'host',0,ref,zero,s=>{stars=s;});
    expect(actual).toEqual(expected);
    expect(stars.map(s=>s.id)).toEqual(['A','B']);
    expect(stars[0]!.distanceAu).toBeCloseTo(1,10);
    expect(stars[1]!.distanceAu).toBeGreaterThan(10);
    const later=projectColsurfPlanetsHF14(binary,'host',0,ref,{x:earthOffset(),y:0,z:0});
    expect(later[0]!.parallaxRadians402).toBeGreaterThan(0);
    expect(later[0]!.distanceAu).not.toBe(expected[0]!.distanceAu);
    function earthOffset(){return EARTH_RADIUS_AU_HF14;}
  });
  it('40.11 publica el flujo planetario sin alterar la óptica ni el calendario',()=>{
    const base=projectColsurfPlanetsHF14(scene,'host',0,ref,zero);
    const result=projectColsurfPlanetsHF14(scene,'host',0,ref,zero,undefined,{referenceDay:0,nightReflection4011:true});
    expect(result.map(({reflectedFluxEarth4011,...p})=>p)).toEqual(base);
    expect(result[0]!.reflectedFluxEarth4011).toBeGreaterThan(0);
    expect(base[0]!.reflectedFluxEarth4011).toBeUndefined();
  });
  it('solo oculta por sólidos interpuestos, no por cuerpos situados detrás',()=>{
    const target={x:10,y:0,z:0};
    expect(planetSkyBlockedHF14(zero,target,{x:5,y:.01,z:0},.02)).toBe(true);
    expect(planetSkyBlockedHF14(zero,target,{x:15,y:0,z:0},1)).toBe(false);
    expect(planetSkyBlockedHF14(zero,target,{x:-5,y:0,z:0},1)).toBe(false);
    expect(planetSkyBlockedHF14(zero,target,{x:5,y:.03,z:0},.02)).toBe(false);
  });
});
