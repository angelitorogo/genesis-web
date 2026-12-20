import {describe,it,expect} from 'vitest';
import {hostTerrainGainsHF5,patchHostTerrainFillHF5} from './host-night-fill-hf5';
import {hf11r5Reflection} from './colsurf-n2-hf11r5-optics';
import {hf11r4LinearHex} from './colsurf-n2-hf11r4-optics';
const z={x:0,y:0,z:1},red=hf11r4LinearHex('#ae4738');
const light={direction:z,gain:1,colorHex:'#ffffff'};
const reflection=hf11r5Reflection(.02,0,z,.25,red,[light]);
describe('40.1-HF5 · relleno local del anfitrión',()=>{
  it('revela un anfitrión rasante iluminado, con ganancia acotada y sin modificar la reflexión',()=>{
    const before=JSON.stringify(reflection),g=hostTerrainGainsHF5(reflection,1);
    expect(g.directional).toBeGreaterThan(0);expect(g.hemisphere).toBeGreaterThan(.005);
    expect(g.directional).toBeLessThan(.084);expect(g.hemisphere).toBeLessThan(.062);
    expect(JSON.stringify(reflection)).toBe(before);
    expect(hostTerrainGainsHF5(reflection,1,.5).hemisphere).toBeCloseTo(g.hemisphere*.5,12);
  });
  it('no inventa luz con día, ocultación, fase nueva, datos inválidos o eclipse total efectivo',()=>{
    for(const result of [hostTerrainGainsHF5(reflection,0),hostTerrainGainsHF5(reflection,1,0),hostTerrainGainsHF5(null,1),
      hostTerrainGainsHF5({...reflection,visual01:0},1),hostTerrainGainsHF5({...reflection,physical01:NaN},1),
      hostTerrainGainsHF5(hf11r5Reflection(.02,-.03,z,.25,red,[light]),1),
      hostTerrainGainsHF5(hf11r5Reflection(.02,0,z,.25,red,[{...light,direction:{x:0,y:0,z:-1}}]),1)]){
      expect(result).toEqual({directional:0,hemisphere:0});
    }
  });
  it('refuerza el material estándar y tiene en cuenta las máscaras conocidas antes de composición final',()=>{
    const legacy='#include <common>\nfloat genesisNightVisibility=0.01;\noutgoingLight *= genesisNightVisibility;\n#include <opaque_fragment>';
    const r7=legacy.replace('outgoingLight *=','float genesisR7Indirect=0.01;\nreflectedLight.indirectDiffuse *= genesisR7Indirect;\ngenesisNightVisibility = 1.0;\noutgoingLight *=');
    const patched=patchHostTerrainFillHF5(r7);
    expect(patched).toContain('clamp(genesisR7Indirect,0.0,1.0)');
    expect(patched.indexOf('outgoingLight+=hostRecoveryHF5R1')).toBeGreaterThan(patched.indexOf('outgoingLight *= genesisNightVisibility'));
    expect(patchHostTerrainFillHF5(patched)).toBe(patched);
    const standard=patchHostTerrainFillHF5('#include <common>\n#include <opaque_fragment>');
    expect(standard).toContain('outgoingLight+=hostRecoveryHF5R1');
    expect(standard).not.toContain('genesisNightVisibility');
    expect(standard).not.toContain('genesisR7Indirect');
  });
});
