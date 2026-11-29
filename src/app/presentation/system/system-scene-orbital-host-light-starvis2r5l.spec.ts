import { ExtremeType } from '../../domain/galactic-object/extreme-object-type';
import {
  compactHostVisualLightReferenceSTARVIS2R5l,
  orbitalHostDisplayFluxSTARVIS2R5l,
  secondaryOrbitalLightFluxSTARVIS2R5l,
  orbitalHomeLightingIndexSTARVIS2R5l,
} from './system-scene-orbital-host-light-starvis2r5l';
import { resolveOrbitalHomeStarIdsVISCIV6d } from './system-scene-civilization-host-light-visciv6d';

describe('STARVIS.2R5l — iluminación visual de anfitriones orbitales', () => {
  it('activa la luz local de los cuatro compactos emisivos con planetas', () => {
    for (const kind of [ExtremeType.NEUTRON_STAR, ExtremeType.PULSAR,
      ExtremeType.MILLISECOND_PULSAR, ExtremeType.MAGNETAR]) {
      expect(compactHostVisualLightReferenceSTARVIS2R5l(kind, undefined, undefined, true))
        .toBeGreaterThanOrEqual(1.15);
    }
  });

  it('no inventa irradiación de agujeros negros inactivos ni de compactos sin planetas', () => {
    expect(compactHostVisualLightReferenceSTARVIS2R5l(
      ExtremeType.STELLAR_MASS_BLACK_HOLE, 0, 0, true)).toBe(0);
    expect(compactHostVisualLightReferenceSTARVIS2R5l(
      ExtremeType.STELLAR_MASS_BLACK_HOLE, 0, 1.1, true)).toBe(1.1);
    expect(compactHostVisualLightReferenceSTARVIS2R5l(
      ExtremeType.NEUTRON_STAR, 0, 0, false)).toBe(0);
  });

  it('el compacto local domina aunque la compañera sea muchísimo más luminosa', () => {
    const stars = [{id:'ns', label:'A'}, {id:'companion', label:'B'}];
    const home = resolveOrbitalHomeStarIdsVISCIV6d(
      {id:'planet-2', orbitalHomeStarIds:['ns']}, stars);
    expect(home).toEqual(['ns']);
    const neutronFlux = orbitalHostDisplayFluxSTARVIS2R5l(0, 1.15, 100);
    const companionFlux = secondaryOrbitalLightFluxSTARVIS2R5l(1000000, neutronFlux);
    expect(neutronFlux).toBeGreaterThan(0);
    expect(Math.sqrt(neutronFlux) / (Math.sqrt(neutronFlux) + Math.sqrt(companionFlux)))
      .toBeGreaterThan(0.94);
  });

  it('el lado diurno se orienta al anfitrión real y nunca a la fuente remota', () => {
    const local = orbitalHostDisplayFluxSTARVIS2R5l(0, 1.15, 4);
    const remote = secondaryOrbitalLightFluxSTARVIS2R5l(5000, local);
    const weights = [Math.sqrt(local), Math.sqrt(remote)];
    const dayFacingHome = weights[0]! / (weights[0]! + weights[1]!);
    const dayFacingAway = weights[1]! / (weights[0]! + weights[1]!);
    expect(dayFacingHome).toBeGreaterThan(0.94);
    expect(dayFacingAway).toBeLessThan(0.06);
  });

  it('las lunas heredan la estrella anfitriona de su planeta y cada subsistema conserva la suya', () => {
    const stars = [{id:'A',label:'A'},{id:'B',label:'B'}];
    const homeA=resolveOrbitalHomeStarIdsVISCIV6d({id:'planet-A',orbitalHomeStarIds:['A']},stars);
    const homeB=resolveOrbitalHomeStarIdsVISCIV6d({id:'planet-B',orbitalHomeStarIds:['B']},stars);
    const index = orbitalHomeLightingIndexSTARVIS2R5l([
      {id:'planet-A',orbitalHomeStarIds:homeA},
      {id:'planet-B',orbitalHomeStarIds:homeB},
    ], [{id:'moon-A1',hostPlanetId:'planet-A'},
        {id:'moon-B1',hostPlanetId:'planet-B'},
        {id:'orphan',hostPlanetId:'missing'}], stars);
    expect(index.get('planet-A')).toEqual(['A']);
    expect(index.get('planet-B')).toEqual(['B']);
    expect(index.get('moon-A1')).toEqual(['A']);
    expect(index.get('moon-B1')).toEqual(['B']);
    expect(index.has('orphan')).toBe(false);
  });

  it('un anfitrión oscuro no elimina la iluminación secundaria disponible', () => {
    expect(secondaryOrbitalLightFluxSTARVIS2R5l(3.5, 0)).toBe(3.5);
    expect(orbitalHostDisplayFluxSTARVIS2R5l(0, 0, 4)).toBe(0);
  });
});
