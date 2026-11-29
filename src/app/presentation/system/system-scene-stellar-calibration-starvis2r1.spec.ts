import {ExtremeType} from '../../domain/galactic-object/extreme-object-type';
import {stellarPresentationColorSTARVIS2R1,stellarOpticsSTARVIS2R1,
  compactVisualTimeSTARVIS2R1,compactInspectionLightingSTARVIS2R1}
  from './system-scene-stellar-calibration-starvis2r1';

function channels(hex:string):readonly number[] {
  return [parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];
}
describe('GENESIS STARVIS.2R1 — perfiles de presentación sin alterar parámetros físicos',()=>{
  it('la enana marrón queda ocre, no roja saturada, y la gigante RGB es rojiza',()=>{
    const brown=channels(stellarPresentationColorSTARVIS2R1('#FF3611','BROWN_DWARF',1900));
    const giant=channels(stellarPresentationColorSTARVIS2R1('#FFD78A','RGB',3600));
    expect(brown[1]!).toBeGreaterThan(brown[2]! * 1.4);
    expect(brown[1]!).toBeGreaterThan(brown[0]! * 0.5);
    expect(giant[0]!).toBeGreaterThan(giant[1]! * 1.7);
    expect(giant[1]!).toBeGreaterThan(giant[2]!);
    expect(stellarPresentationColorSTARVIS2R1('#B8D5FF','O',33000)).toBe('#B8D5FF');
  });
  it('diferencia supergigante azul de supergigante roja usando temperatura',()=>{
    expect(stellarPresentationColorSTARVIS2R1('#B8D5FF','SUPERGIANT',16000)).toBe('#B8D5FF');
    expect(stellarPresentationColorSTARVIS2R1('#FFD78A','SUPERGIANT',3800)).not.toBe('#FFD78A');
  });
  it('garantiza corona, bloom y destello positivos a todas las familias',()=>{
    for(const family of ['WHITE_DWARF','BROWN_DWARF','RGB','AGB','SUPERGIANT','M','K','G','F','A','B','O'] as const){
      const optics=stellarOpticsSTARVIS2R1(family);
      expect(optics.diameterMultiplier).toBeGreaterThan(1);
      expect(optics.minCoronaOpacity).toBeGreaterThan(0);
      expect(optics.minBloomOpacity).toBeGreaterThan(0);
      expect(optics.minGlareOpacity).toBeGreaterThan(0);
    }
  });
  it('ralentiza el laboratorio SOLO en la escena: cada compacta tiene reloj visual acotado',()=>{
    for(const type of [ExtremeType.NEUTRON_STAR,ExtremeType.PULSAR,
      ExtremeType.MILLISECOND_PULSAR,ExtremeType.MAGNETAR,
      ExtremeType.STELLAR_MASS_BLACK_HOLE]){
      const t=compactVisualTimeSTARVIS2R1(type,100);
      expect(t).toBeGreaterThan(0);
      expect(t).toBeLessThanOrEqual(15);
      expect(compactVisualTimeSTARVIS2R1(type,200)).toBeCloseTo(t*2,10);
    }
  });
  it('relleno de inspección con límites; agujero negro inactivo sin luminosidad ficticia',()=>{
    const quiet=compactInspectionLightingSTARVIS2R1(ExtremeType.STELLAR_MASS_BLACK_HOLE,0,null);
    expect(quiet.isIllustrative).toBe(true);
    expect(quiet.inspectionFlux).toBeGreaterThan(0);
    expect(quiet.planetFill01).toBeGreaterThan(0.3);
    const active=compactInspectionLightingSTARVIS2R1(ExtremeType.NEUTRON_STAR,3,null);
    expect(active.isIllustrative).toBe(false);
    expect(active.inspectionFlux).toBe(0);
    expect(active.planetFill01).toBeLessThanOrEqual(1);
  });
});
