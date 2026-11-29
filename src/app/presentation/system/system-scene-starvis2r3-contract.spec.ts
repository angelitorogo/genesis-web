import {ExtremeType} from '../../domain/galactic-object/extreme-object-type';
import {stellarLightPresentationSTARVIS2R3,compactPresentationTierSTARVIS2R3,
  compactAnimationTimeSTARVIS2R3,starvisDenseOrbitSceneRadiiSTARVIS2R3,
  starvisMoonSemiMajorSTARVIS2R3} from './system-scene-starvis2r3-contract';

describe('STARVIS.2R3 — presentation contract',()=>{
  it('colors stellar illumination by the visual host, preserving the scientific color outside the policy',()=>{
    const giant=stellarLightPresentationSTARVIS2R3({colorHex:'#FFE4AC',family:'RGB'});
    expect(parseInt(giant.colorHex.slice(1,3),16)).toBeGreaterThan(parseInt(giant.colorHex.slice(5,7),16));
    const brown=stellarLightPresentationSTARVIS2R3({colorHex:'#E94C44',family:'BROWN_DWARF'});
    expect(brown.intensityScale).toBeLessThan(1);
    expect(brown.colorHex).not.toBe('#E94C44');
    expect(stellarLightPresentationSTARVIS2R3({colorHex:'#DDECFF',family:'WHITE_DWARF'}).intensityScale).toBe(1);
  });
  it('orders real-time inspection speeds and glow for neutron/pulsar/millisecond/magnetar',()=>{
    const kinds=[ExtremeType.NEUTRON_STAR,ExtremeType.PULSAR,
      ExtremeType.MILLISECOND_PULSAR,ExtremeType.MAGNETAR];
    const tiers=kinds.map(compactPresentationTierSTARVIS2R3);
    for(let i=1;i<tiers.length;i++) {
      expect(tiers[i]!.visualSecondsPerRealSecond).toBeGreaterThan(tiers[i-1]!.visualSecondsPerRealSecond);
      expect(tiers[i]!.glareDiameter).toBeGreaterThan(tiers[i-1]!.glareDiameter);
    }
    expect(compactAnimationTimeSTARVIS2R3(kinds[2]!,60,2))
      .toBeCloseTo(compactAnimationTimeSTARVIS2R3(kinds[2]!,30,1));
  });
  it('separates all eccentric planet corridors and their moon envelopes without changing scientific periods',()=>{
    const radii=starvisDenseOrbitSceneRadiiSTARVIS2R3([
      {id:'p3',semiMajorScene:.8,eccentricity:.18,radiusScene:.27,moonEnvelopeScene:.18},
      {id:'p1',semiMajorScene:.5,eccentricity:.07,radiusScene:.24,moonEnvelopeScene:.12},
      {id:'p2',semiMajorScene:.65,eccentricity:.14,radiusScene:.25,moonEnvelopeScene:.14},
    ]);
    expect(radii.size).toBe(3);
    expect(radii.get('p2')!*(1-.14)-(.25+.14)).toBeGreaterThan(
      radii.get('p1')!*(1+.07)+(.24+.12));
    expect(radii.get('p3')!*(1-.18)-(.27+.18)).toBeGreaterThan(
      radii.get('p2')!*(1+.14)+(.25+.14));
    const moon=starvisMoonSemiMajorSTARVIS2R3({desiredScene:.20,eccentricity:.4,
      hostRadiusScene:.2,moonRadiusScene:.05});
    expect(moon*(1-.4)).toBeGreaterThan(.2+.05);
  });
});
