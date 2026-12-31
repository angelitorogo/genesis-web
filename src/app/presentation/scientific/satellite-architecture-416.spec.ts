import { describe, expect, it } from 'vitest';
import { GeneratorVersion } from '../../domain/generation/generator-version';
import { BodyLocator, SystemLocator } from '../../domain/generation/procedural-locator';
import { UniverseGenerationKey } from '../../domain/generation/universe-generation-key';
import { UniverseSeed } from '../../domain/universe/universe-seed';
import { StellarMultihostFormation } from '../../simulation/stellar/stellar-multihost-formation';
import { StellarMultihostScientificTargetResolver } from '../../simulation/stellar/stellar-multihost-scientific-target-resolver';
import { projectPlanetSpecialPresentation } from '../system/system-scene-snapshot';
import { buildSystemSceneRingBandSpecsV1 } from '../system/system-scene-ring-bands-ringvis1-hf2';
import { PlanetScientificSectionsAssembler } from '../planet-detail/planet-scientific-sections';
import { MoonScientificSectionsAssembler } from '../moon-detail/moon-scientific-sections';
import { compactMoonSectionsVIDA9e } from '../moon-detail/moon-scientific-compact-vida9e';
import { satelliteOrbitScreen416, satelliteOrbitFields416, satelliteArchitecture416, satellitePopulationFields416, satelliteSizeFields416, periodCandidate416, ringDiagnosticFields416, type SatelliteSample416 } from './satellite-architecture-416';
const key=new UniverseGenerationKey(UniverseSeed.parse('7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5'),GeneratorVersion.V3);
const riakis=42949672974n, baetia=-30064771048n;
const moon=(designation:string,a:number,p:number,e=.02,mass=.001):SatelliteSample416=>({designation,semiMajorAxisPlanetRadii:a,eccentricity:e,orbitalPeriodDays:p,massEarth:mass,radiusEarth:.2,rocheLimitPlanetRadii:2,hillSphereRadiusPlanetRadii:100});
const val=(fields:readonly {label:string;value:string}[],label:string)=>fields.find(f=>f.label===label)?.value;
const fmt=(n:number)=>new Intl.NumberFormat('es-ES',{maximumFractionDigits:3}).format(n);
function system(sec:bigint){const formation=StellarMultihostFormation.generateOrNull(key,new SystemLocator(0n,sec,0n));if(!formation)throw Error('Sistema V3 ausente');return {formation,resolver:new StellarMultihostScientificTargetResolver(formation)};}

describe('41.6 — diagnósticos satelitales CT-0',()=>{
  it('evalúa periapsis y apoapsis, no solo semieje; respeta límites estrictos',()=>{
    const inner=satelliteOrbitScreen416(moon('a',2.2,1,.1))!;
    expect(inner.periapsis).toBeCloseTo(1.98,9);expect(inner.rocheClear).toBe(false);expect(inner.hillClear).toBe(true);
    const outer=satelliteOrbitScreen416(moon('b',49,5,.03))!;
    expect(outer.apoapsis).toBeCloseTo(50.47,9);expect(outer.hillClear).toBe(false);
    expect(satelliteOrbitScreen416(moon('b',40,5,0),.4)?.hillClear).toBe(false);
    expect(satelliteOrbitScreen416(moon('a',2,1,0))?.rocheClear).toBe(false);
    expect(satelliteOrbitFields416(moon('a',5,1)).at(-1)?.note).toContain('No certifica estabilidad');
  });
  it('no inventa extremos ni cribado para datos inválidos',()=>{
    for(const bad of [{...moon('a',5,1),eccentricity:1},{...moon('a',5,1),semiMajorAxisPlanetRadii:NaN},{...moon('a',5,1),rocheLimitPlanetRadii:0}])expect(satelliteOrbitScreen416(bad)).toBeNull();
    expect(val(satelliteOrbitFields416(moon('a',5,1,1)),'Cribado orbital radial')).toBe('No determinado');
    expect(val(satelliteSizeFields416({massEarth:NaN,radiusEarth:NaN},1),'Masa respecto al planeta')).toBe('No determinada');
  });
  it('detecta relaciones vecinas y cadenas sin modificar entradas ni afirmar resonancia',()=>{
    const moons=Object.freeze([moon('c',16,4),moon('a',4,1),moon('b',8,2)]);const before=JSON.stringify(moons);
    const a=satelliteArchitecture416(moons,1);expect(a.chains).toEqual([['a','b','c']]);expect(a.pairs[0]?.candidate?.p).toBe(2);expect(a.pairs[0]?.candidate?.q).toBe(1);
    expect(a.pairs[0]?.radialGap).toBeCloseTo(3.76,9);expect(a.pairs[0]?.mutualHillSeparation).toBeGreaterThan(0);
    expect(JSON.stringify(moons)).toBe(before);expect(periodCandidate416(1,2.018)?.p).toBe(2);expect(periodCandidate416(1,2.03)).toBeNull();expect(periodCandidate416(1,1.51)?.p).toBe(3);expect(periodCandidate416(0,2)).toBeNull();
    expect(satellitePopulationFields416(moons,1,0).find(f=>f.label==='Posibles conmensurabilidades orbitales')?.note).toContain('No demuestra resonancia');
  });
  it('separa solapamiento radial de colisión, y ausencia de datos de cero',()=>{
    const moons=[moon('a',4,1,.2),moon('b',5,2,.2)];const a=satelliteArchitecture416(moons,1);
    expect(a.pairs[0]?.radialGap).toBeLessThan(0);expect(val(satellitePopulationFields416(moons,1,10),'Solapamientos radiales vecinos')).toBe('1');
    expect(val(satellitePopulationFields416([moon('a',4,1)],1,10),'Posibles conmensurabilidades orbitales')).toBe('No aplicable');
    expect(val(satellitePopulationFields416([moon('a',4,1),moon('b',5,NaN)],1,10),'Posibles conmensurabilidades orbitales')).toBe('Evaluación parcial');
    expect(val(satellitePopulationFields416([moon('a',4,1,.01,NaN)],1,10),'Masa lunar respecto al planeta')).toBe('No determinada');
    expect(satellitePopulationFields416([],1,99)).toEqual([]);
  });
  it('los anillos no acreditan física y la falta de perfil no se convierte en ausencia física',()=>{
    expect(ringDiagnosticFields416(undefined,1,0)).toEqual([]);
    expect(val(ringDiagnosticFields416(null,1,0),'Anillos naturales')).toBe('Sin reconstrucción visual');
    expect(ringDiagnosticFields416(null,1,0)[0]?.note).toContain('no está determinada');
  });
  for(const [sec,idx,total,minor,ringExpected] of [[riakis,4n,100,92,true],[riakis,5n,55,47,true],[riakis,13n,3,0,true],[riakis,15n,84,76,false],[riakis,14n,53,45,false],[baetia,14n,16,8,true]] as const){
    it(`preserva la población y el perfil real ${sec}/${idx}`,()=>{
      const {formation,resolver}=system(sec);const target=resolver.resolveDetailed(key,new BodyLocator(0n,sec,0n,idx));const source=formation.publicPlanets.find(p=>p.publicLocator.bodyIndex===idx);if(!target||!source)throw Error('Planeta ausente');
      const before=JSON.stringify(target.detail);const d=target.detail;const special=projectPlanetSpecialPresentation(source.planet,source.moonSystem),ring=special.rings;
      expect(!!ring).toBe(ringExpected);expect(d.moons.moonCount).toBe(total);expect(d.moons.unmaterializedMinorMoonCount).toBe(minor);
      const sections=PlanetScientificSectionsAssembler.build(target,undefined,ring),f=sections.sections.find(s=>s.id==='moons')!.fields;
      expect(sections.allMoons.length).toBe(total);expect(sections.allMoons.filter(m=>m.kind==='IDENTITY_ONLY').every(m=>m.fields.length===0)).toBe(true);
      expect(val(f,'Anillos naturales')).toBe(ring?'Reconstrucción visual':'Sin reconstrucción visual');
      const a=satelliteArchitecture416(d.moons.relevantMoons,d.general.massEarth);expect(a.screens.every(s=>s?.rocheClear&&s?.hillClear)).toBe(true);expect(a.pairs.every(p=>p.radialGap!==null&&p.radialGap>0)).toBe(true);
      expect(val(f,'Mayor radio caracterizado')).toContain(a.largest!.designation);
      if(ring){const bands=buildSystemSceneRingBandSpecsV1(ring);expect(val(f,'Bandas / divisiones visuales')).toBe(`${bands.length} / ${ring.gapCount}`);expect(val(f,'Borde exterior visual')).toContain(`${fmt(bands.at(-1)!.outerRadiusPlanetRadii)} radios planetarios`);
        expect(bands.every((b,i)=>b.outerRadiusPlanetRadii>b.innerRadiusPlanetRadii&&b.innerRadiusPlanetRadii>=ring.innerRadiusPlanetRadii&&b.outerRadiusPlanetRadii<=ring.outerRadiusPlanetRadii&&(i===0||b.innerRadiusPlanetRadii>bands[i-1]!.outerRadiusPlanetRadii))).toBe(true);
        expect(projectPlanetSpecialPresentation(source.planet,source.moonSystem)).toEqual(special);
      }
      if(sec===riakis&&idx===4n){expect(a.largest?.designation).toBe('Riakis B-5 IV');expect(a.largest!.radiusEarth*6371).toBeCloseTo(2048.402913,4);expect(a.largeGiantCount).toBe(4);expect(a.pairs[0]?.candidate?.p).toBe(2);expect(val(f,'Posibles conmensurabilidades orbitales')).toBe('1');}
      if(sec===baetia){expect(a.pairs.some(p=>p.candidate?.p===3&&p.candidate?.q===2)).toBe(true);}
      expect(JSON.stringify(target.detail)).toBe(before);
    });
  }
  it('la ficha lunar compacta publica tamaño, Roche/Hill y excursión radial reales',()=>{
    const {resolver}=system(riakis);const target=resolver.resolveMoonDetailed(key,new BodyLocator(0n,riakis,0n,4n),3n);if(!target)throw Error('Luna ausente');
    const before=JSON.stringify(target.detail);const model=MoonScientificSectionsAssembler.build(target);const compact=compactMoonSectionsVIDA9e(model);const orbit=compact.find(s=>s.id==='orbit')!.fields;const general=compact.find(s=>s.id==='general')!.fields;
    expect(val(orbit,'Límite de Roche')).toContain('radios planetarios');expect(val(orbit,'Radio de esfera de Hill')).toContain('radios planetarios');expect(val(orbit,'Cribado orbital radial')).toBe('Dentro de los límites de referencia');
    expect(val(general,'Clase de tamaño')).toBe('Luna grande del sistema gigante');expect(val(general,'Tamaño respecto a la Luna terrestre')).toContain('× su radio');expect(JSON.stringify(target.detail)).toBe(before);
  });
});
