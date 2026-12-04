import { DYSON_STAR_CATEGORIES, DYSON_MAIN_SEQUENCE, dysonStarSample } from './dyson-laboratory-stars';
import { systemSceneStarvis1Profile } from '../../system/system-scene-star-visual-profile-starvis1';

describe('DYSON.LAB.2 — taxonomía estelar del Archivo',()=>{
  it('incluye las nueve categorías elegibles, nunca los agujeros negros',()=>{
    expect(DYSON_STAR_CATEGORIES.map(s=>s.id)).toEqual(['MAIN_SEQUENCE','BROWN_DWARF','WHITE_DWARF','GIANT','SUPERGIANT','NEUTRON_STAR','PULSAR','MILLISECOND_PULSAR','MAGNETAR']);
    for(const {id} of DYSON_STAR_CATEGORIES){
      const sample=dysonStarSample(id);
      expect(sample.category).toBe(id);
      const profile=systemSceneStarvis1Profile({evolutionState:sample.evolution,spectralFamily:sample.spectral,giantStage:sample.stage,radiusSolar:sample.radiusSolar,effectiveTemperatureKelvin:sample.temperature});
      if(sample.compact){expect(profile).toBeNull();expect(sample.compact).toBe(id);}else{expect(profile?.family).toBe(sample.family);}
    }
  });
  it('conserva las siete clases de secuencia principal y las dos ramas gigantes',()=>{
    for(const {id} of DYSON_MAIN_SEQUENCE)expect(dysonStarSample('MAIN_SEQUENCE',id).family).toBe(id);
    expect(dysonStarSample('GIANT','G','RGB').stage).toBe('RED_GIANT_BRANCH');
    expect(dysonStarSample('GIANT','G','AGB').stage).toBe('ASYMPTOTIC_GIANT_BRANCH');
  });
});
