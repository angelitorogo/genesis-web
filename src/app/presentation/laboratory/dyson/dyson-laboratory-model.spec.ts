import { createDysonLabLayout, dysonEligibleHosts, dysonLabCohort } from './dyson-laboratory-model';

describe('DYSON.LAB.1 — synthetic open modular shell',()=>{
  it('only authorizes companion stars, never natal or unknown hosts',()=>{
    expect(dysonEligibleHosts(1,['A'])).toEqual([]);
    expect(dysonEligibleHosts(2,['A'])).toEqual(['B']);
    expect(dysonEligibleHosts(2,['B'])).toEqual(['A']);
    expect(dysonEligibleHosts(3,['B'])).toEqual(['A','C']);
    expect(dysonEligibleHosts(3,['A','B'])).toEqual(['C']);
    expect(dysonEligibleHosts(3,['A','B','C'])).toEqual([]);
    expect(dysonEligibleHosts(3,[])).toEqual([]);
    expect(dysonEligibleHosts(2,['C'])).toEqual([]);
  });
  it('keeps an illustrative 5/3/2 cohort deterministic',()=>{
    for(let seed=0;seed<20;seed++){
      const sample=dysonLabCohort(seed);
      expect(sample.filter(s=>s==='NONE')).toHaveLength(5);
      expect(sample.filter(s=>s==='BUILDING')).toHaveLength(3);
      expect(sample.filter(s=>s==='OPERATIONAL')).toHaveLength(2);
      expect(sample).toEqual(dysonLabCohort(seed));
    }
  });
  it('has a deterministic construction front and permanent open cells at full operation',()=>{
    const none=createDysonLabLayout(8,'NONE',45),partial=createDysonLabLayout(8,'BUILDING',45),full=createDysonLabLayout(8,'OPERATIONAL',45);
    expect(none.installed).toHaveLength(0);
    expect(full.progress).toBe(100);
    expect(full.cells).toHaveLength(1620);
    expect(full.installed).toHaveLength(1134);
    expect(full.installed.length/full.cells.length).toBeCloseTo(.70,8);
    expect(partial.installed).toEqual(full.installed.slice(0,Math.floor(full.installed.length*.45)));
    expect(partial).toEqual(createDysonLabLayout(8,'BUILDING',45));
    expect(createDysonLabLayout(9,'OPERATIONAL',45).target.map(c=>c.id)).not.toEqual(full.target.map(c=>c.id));
    expect(createDysonLabLayout(8,'BUILDING',100).progress).toBe(99);
    expect(createDysonLabLayout(8,'BUILDING',0).progress).toBe(1);
    for(const c of full.cells){for(const v of c.vertices)expect(Math.hypot(...v)).toBeCloseTo(1,10);}
  });
});

describe('DYSON.LAB.2 — anillo modular abierto',()=>{
  it('mantiene una banda ecuatorial determinista con los polos abiertos',()=>{
    const full=createDysonLabLayout(8,'OPERATIONAL',45,'RING');
    const partial=createDysonLabLayout(8,'BUILDING',45,'RING');
    expect(full.cells).toHaveLength(864);
    expect(full.installed).toHaveLength(604);
    expect(full.progress).toBe(100);
    expect(partial.installed).toEqual(full.installed.slice(0,Math.floor(full.target.length*.45)));
    expect(createDysonLabLayout(8,'NONE',45,'RING').installed).toHaveLength(0);
    expect(full).toEqual(createDysonLabLayout(8,'OPERATIONAL',45,'RING'));
    for(const c of full.cells)for(const v of c.vertices){expect(Math.hypot(...v)).toBeCloseTo(1,10);expect(Math.abs(v[1])).toBeLessThanOrEqual(Math.sin(.16)+1e-10);}
    for(let i=0;i<144;i++)expect(full.installed.some(c=>Math.floor(c.id/6)===i)).toBe(true);
    expect(createDysonLabLayout(8,'OPERATIONAL',45,'SPHERE')).toEqual(createDysonLabLayout(8,'OPERATIONAL',45));
  });
});
