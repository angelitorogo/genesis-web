import { DYSON_STYLES } from '../laboratory/dyson/dyson-laboratory-design';
import { resolveDysonShipDesign, dysonShipDesignKey } from './system-scene-dyson-ship-design';

describe('DYSON.6-HF3 — deterministic fleet morphology',()=>{
  it('chooses a stable bounded morphology independently of navigation state',()=>{
    const keys=new Set<string>();
    for(const {id:lineage} of DYSON_STYLES)for(const tier of ['ADVANCED','VERY_ADVANCED'] as const){
      const variants=new Set<number>();
      for(let i=0;i<100;i++){
        const input={id:`dyson-ship:species-${i}`,lineage,tier,structure:'RING' as const};
        const design=resolveDysonShipDesign(input);
        expect(resolveDysonShipDesign({...input})).toEqual(design);
        expect(design.lineage).toBe(lineage);expect(design.refined).toBe(tier==='VERY_ADVANCED');
        variants.add(design.variant);keys.add(dysonShipDesignKey(design));
      }
      expect(variants.size).toBe(3);
    }
    expect(keys.size).toBe(18);
  });
});
