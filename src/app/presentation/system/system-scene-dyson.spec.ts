import { createDysonDesign, DYSON_RINGS, DYSON_SPHERES } from '../laboratory/dyson/dyson-laboratory-design';
import { dysonDesignForCivilization, dysonSceneLayerScales, planSystemSceneDyson,
  type DysonNativeWorld, type DysonScaleScene, type DysonSceneIdentity } from './system-scene-dyson';

const native: DysonNativeWorld = {planetId:'p', tier:'VERY_ADVANCED', lineage:'INSECTOID', founderSpeciesId:'species-1'};
const binary: DysonSceneIdentity = {multiplicityName:'BINARY', componentCount:2, universeSeed:'test', generatorVersionCode:3,
  proceduralIdentity:'system', stars:[{id:'A'},{id:'B'}], planets:[{id:'p',orbitalHomeStarIds:['A']}]};
const triple: DysonSceneIdentity = {...binary, multiplicityName:'TRIPLE',componentCount:3,stars:[...binary.stars,{id:'C'}]};

describe('DYSON.1 — deterministic native civilization plans',()=>{
  it('respects the new distributions without modifying the base VIDA tiers',()=>{
    let completed=0, advanced=0;
    for(let i=0;i<10000;i++) {
      const key=`seed|system|${i}`;
      const very=dysonDesignForCivilization(key,'VERY_ADVANCED','HUMANOID')!;
      if(very.state==='OPERATIONAL') completed++;
      expect(very.progress).toBeGreaterThanOrEqual(5);
      expect(very.state==='OPERATIONAL').toBe(very.progress===100);
      const a=dysonDesignForCivilization(key,'ADVANCED','REPTILIAN');
      if(a) {advanced++;expect(a.state).toBe('BUILDING');expect(a.progress).toBeLessThanOrEqual(80);}
      expect(dysonDesignForCivilization(key,'PRIMITIVE','INSECTOID')).toBeNull();
    }
    expect(completed/10000).toBeGreaterThan(.67);expect(completed/10000).toBeLessThan(.73);
    expect(advanced/10000).toBeGreaterThan(.27);expect(advanced/10000).toBeLessThan(.33);
  },15_000);
  it('protects the real natal hosts, including circumbinary planets and ineligible stars',()=>{
    for(const host of ['A','B']) {
      const s={...binary,planets:[{id:'p',orbitalHomeStarIds:[host]}]};
      const plans=planSystemSceneDyson(s,[native]);expect(plans).toHaveLength(1);
      expect(plans[0]!.hostStarId).toBe(host==='A'?'B':'A');
    }
    expect(planSystemSceneDyson({...binary,multiplicityName:'SINGLE',componentCount:1,stars:[{id:'A'}]},[native])).toEqual([]);
    expect(planSystemSceneDyson({...binary,planets:[{id:'p',orbitalHomeStarIds:['A','B']}]},[native])).toEqual([]);
    expect(planSystemSceneDyson({...triple,planets:[{id:'p',orbitalHomeStarIds:['A','B']}]},[native])[0]!.hostStarId).toBe('C');
    expect(planSystemSceneDyson({...binary,planets:[{id:'p'}]},[native])).toEqual([]);
    expect(planSystemSceneDyson({...binary,planets:[{id:'p',orbitalHomeStarIds:['A','X']}]},[native])).toEqual([]);
    expect(planSystemSceneDyson({...binary,stars:[{id:'A'},{id:'B',compactHostKind:'STELLAR_MASS_BLACK_HOLE'}]},[native])).toEqual([]);
    expect(planSystemSceneDyson({...binary,stars:[{id:'A'},{id:'B',compactHostKind:'NEUTRON_STAR'}]},[native])[0]!.hostStarId).toBe('B');
  });
  it('keeps all eligible builders stable, distinct, and away from every known native home',()=>{
    const other={...native,planetId:'q',founderSpeciesId:'species-2',lineage:'REPTILIAN' as const};
    const s={...triple,planets:[...triple.planets,{id:'q',orbitalHomeStarIds:['A']}]};
    const plans=planSystemSceneDyson(s,[native,other]);
    expect(plans).toHaveLength(2);expect(new Set(plans.map(p=>p.hostStarId)).size).toBe(2);
    expect(plans).toEqual(planSystemSceneDyson({...s,stars:[...s.stars].reverse()},[other,native]));
    expect(plans.every(p=>p.hostStarId!=='A')).toBe(true);
    expect(plans[0]!.design.style).toBe('INSECTOID');expect(plans[1]!.design.style).toBe('REPTILIAN');
    const shared=planSystemSceneDyson({...s,multiplicityName:'BINARY',componentCount:2,stars:binary.stars},[native,other]);
    expect(shared).toHaveLength(2);expect(shared.every(p=>p.hostStarId==='B')).toBe(true);
    const primitive:DysonNativeWorld={...other,tier:'PRIMITIVE'};
    expect(planSystemSceneDyson({...s,planets:[...triple.planets,{id:'q',orbitalHomeStarIds:['B']}]},[native,primitive])[0]!.hostStarId).toBe('C');
  });
  it('uses the approved geometries with permanent openings and family-specific styles',()=>{
    const seen=new Set<string>();
    for(const lineage of ['HUMANOID','REPTILIAN','INSECTOID'] as const)for(let i=0;i<16;i++) {
      const design=dysonDesignForCivilization(`seed|${i}`,'VERY_ADVANCED',lineage)!;
      const variants=design.structure==='SPHERE'?DYSON_SPHERES:DYSON_RINGS;
      expect(variants.some(v=>v.id===design.variant)).toBe(true);expect(design.style).toBe(lineage);
      const layers=createDysonDesign(design);
      expect(layers).toHaveLength(design.ringCount);
      for(const layer of layers) {
        expect(layer.layout.progress).toBe(design.progress);
        expect(layer.layout.installed.length/layer.layout.cells.length).toBeLessThanOrEqual(.70);
        expect(layer.layout.installed.length).toBeGreaterThan(0);
      }
      seen.add(design.structure+design.variant);
    }
    expect(seen.size).toBeGreaterThan(5);
  },15_000);
  it('fits a shared visual corridor without touching the existing stellar or planetary radii',()=>{
    const s:DysonScaleScene={stars:[{id:'A',radiusScene:1,position:{x:0,y:0,z:0}},{id:'B',radiusScene:1,position:{x:100,y:0,z:0}}],planets:[{id:'p',orbitalHomeStarIds:['A'],orbitId:'o',radiusScene:.1}],orbits:[{id:'o',semiMajorScene:5,focusOffsetScene:0}]};
    const before=JSON.stringify(s), radii=[4.2,5.45,6.7,7.95,9.2,10.45,11.7,12.95];
    const scales=dysonSceneLayerScales(s,'A',radii)!;
    expect(scales).toHaveLength(8);
    const projected=radii.map((r,i)=>r*scales[i]!);
    expect(projected[0]).toBeGreaterThan(1);expect(projected.at(-1)!).toBeLessThan(3.675);
    expect(projected.every((r,i)=>i===0||r>projected[i-1]!)).toBe(true);
    expect(JSON.stringify(s)).toBe(before);
    expect(dysonSceneLayerScales({...s,orbits:[{id:'o',semiMajorScene:1.2,focusOffsetScene:0}]},'A',radii)).toBeNull();
  });
});
