import {describe,it,expect} from 'vitest';
import {lunarvisNativeOrbit,lunarvisOverviewRadius,lunarvisSolidHostRadius,viscorbLocalOrbitLayoutV1,viscorbPresentedMoonRadiusV1} from './viscorb-local-orbit-projection';
import {skyRelative402} from '../../simulation/astronomy/sky-geometry-402';
import {hf11r1HostGeometry,hf11r1HostSkyProjection} from '../infrastructure/colsurf-n2-hf11r1-host-projection';

const earthAu=6371/149597870.7;
const moons=[{periapsisPlanetRadii:5,apoapsisPlanetRadii:7,radiusEarth:.16},
  {periapsisPlanetRadii:21,apoapsisPlanetRadii:39,radiusEarth:.024}];

describe('GENESIS 40.7-LUNARVIS.1 · radios, órbitas y ángulos de mundos sólidos',()=>{
  it('recupera las órbitas físicas aunque la vista global use reglas distintas por luna',()=>{
    const original=JSON.stringify(moons);
    for(const [i,m] of moons.entries()){
      const ruler=(i+1)*140;
      const a=(m.periapsisPlanetRadii+m.apoapsisPlanetRadii)/2;
      const e=(m.apoapsisPlanetRadii-m.periapsisPlanetRadii)/2;
      const native=lunarvisNativeOrbit(a*earthAu*ruler,e*earthAu*ruler,ruler,1,m.radiusEarth)!;
      expect(native.periapsisPlanetRadii).toBeCloseTo(m.periapsisPlanetRadii,12);
      expect(native.apoapsisPlanetRadii).toBeCloseTo(m.apoapsisPlanetRadii,12);
      expect(lunarvisOverviewRadius(1,m.radiusEarth,ruler)).toBeCloseTo(m.radiusEarth*earthAu*ruler,12);
    }
    expect(JSON.stringify(moons)).toBe(original);
    expect(lunarvisNativeOrbit(1,1,100,1,.1)).toBeNull();
  });
  it('usa la misma regla lunar para elipses y discos, sin suelo de tamaño ficticio',()=>{
    const l=viscorbLocalOrbitLayoutV1(moons,1,1)!;
    for(const m of moons){
      const r=viscorbPresentedMoonRadiusV1(l,m.radiusEarth);
      expect(r/l.scenePerPlanetRadius).toBeCloseTo(m.radiusEarth,12);
      expect(r/(m.apoapsisPlanetRadii*l.scenePerPlanetRadius)).toBeCloseTo(m.radiusEarth/m.apoapsisPlanetRadii,12);
      expect(l.planetRadius+r).toBeLessThan(m.periapsisPlanetRadii*l.scenePerPlanetRadius);
    }
    expect(viscorbPresentedMoonRadiusV1(l,1e-7)).toBeLessThan(1e-7);
    expect(l.solidHostRadiusEarthLunarvis1).toBe(1);
    expect(viscorbPresentedMoonRadiusV1(l,moons[0]!.radiusEarth)/viscorbPresentedMoonRadiusV1(l,moons[1]!.radiusEarth)).toBeCloseTo(.16/.024,12);
  });
  it('conserva los tamaños de gas, hielo gaseoso y mini-Neptuno y rechaza datos inválidos',()=>{
    for(const regime of ['GAS_GIANT','ICE_GIANT','MINI_NEPTUNE']){
      expect(lunarvisSolidHostRadius('gaseous',{regime},1)).toBeUndefined();
      expect(lunarvisSolidHostRadius('rocky',{regime},1)).toBeUndefined();
    }
    expect(lunarvisSolidHostRadius('rocky',null,1)).toBe(1);
    expect(lunarvisSolidHostRadius('icy',null,1)).toBe(1);
    expect(lunarvisSolidHostRadius('rocky',null,NaN)).toBeUndefined();
    const legacy=viscorbLocalOrbitLayoutV1(moons)!;
    expect(viscorbPresentedMoonRadiusV1(legacy,1e-7)).toBe(.0187);
    expect(viscorbLocalOrbitLayoutV1([{periapsisPlanetRadii:.9,apoapsisPlanetRadii:2,radiusEarth:.1}],1,1)?.solidHostRadiusEarthLunarvis1).toBeUndefined();
  });
  it('resuelve ambos cielos desde la misma distancia física, incluidas las superficies del observador',()=>{
    const d=24,r=.14,host=1;
    const planetSky=skyRelative402({x:d,y:0,z:0},{x:1,y:0,z:0},r)!;
    const moonSky=hf11r1HostGeometry({x:d,y:0,z:0},{x:-1,y:0,z:0},r,host)!;
    expect(planetSky.angularRadiusRadians).toBeCloseTo(Math.asin(r/(d-1)),12);
    expect(moonSky.angularRadiusRadians).toBeCloseTo(Math.asin(1/(d-r)),12);
    for(const angle of [planetSky.angularRadiusRadians!,moonSky.angularRadiusRadians]){
      const p=hf11r1HostSkyProjection(.001,500,angle,1,1,[1.02])!;
      expect(Math.asin(p.scale/p.distance)).toBeCloseTo(angle,12);
    }
  });
});
