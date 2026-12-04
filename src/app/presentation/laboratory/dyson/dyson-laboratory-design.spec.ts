import { createDysonDesign, dysonDesignMetrics, DYSON_SPHERES, DYSON_RINGS, DYSON_STYLES, type DysonDesignOptions } from './dyson-laboratory-design';
import { createDysonLabLayout } from './dyson-laboratory-model';

const options:DysonDesignOptions={seed:8,state:'OPERATIONAL',progress:45,structure:'SPHERE',variant:'CLASSIC',style:'HUMANOID',ringCount:1,inclination:0,density:100,rotation:'ALTERNATING'};
describe('DYSON.LAB.3 — diseños y órbitas independientes',()=>{
  it('conserva exactamente las dos distribuciones clásicas aprobadas',()=>{
    for(const structure of ['SPHERE','RING'] as const)for(const state of ['NONE','BUILDING','OPERATIONAL'] as const)for(const seed of [0,8,194,99999]){
      const layer=createDysonDesign({...options,structure,state,seed})[0];
      expect(layer.layout).toEqual(createDysonLabLayout(seed,state,45,structure));
      expect(layer.radius).toBe(4.2);expect(layer.width).toBe(1);
    }
  });
  it('preserva huecos reales, determinismo y montaje incremental en todas las familias',()=>{
    for(const structure of ['SPHERE','RING'] as const){
      const variants=structure==='SPHERE'?DYSON_SPHERES:DYSON_RINGS;
      for(const {id:variant} of variants)for(const density of [50,100]){
        const input={...options,structure,variant,density};
        const full=createDysonDesign(input)[0].layout;
        expect(full.target.length).toBeGreaterThan(0);
        expect(full.installed.length).toBe(full.target.length);
        expect(full.installed.length/full.cells.length).toBeLessThanOrEqual(.70);
        expect(new Set(full.installed.map(c=>c.id)).size).toBe(full.installed.length);
        expect(createDysonDesign(input)[0].layout).toEqual(full);
        expect(createDysonDesign({...input,state:'NONE'})[0].layout.installed).toHaveLength(0);
        const partial=createDysonDesign({...input,state:'BUILDING',progress:38})[0].layout;
        expect(partial.installed).toEqual(full.target.slice(0,Math.floor(full.target.length*.38)));
      }
    }
  });
  it('genera diseños no equivalentes por familia y estilos seleccionables',()=>{
    for(const structure of ['SPHERE','RING'] as const){
      const variants=structure==='SPHERE'?DYSON_SPHERES:DYSON_RINGS;
      const keys=variants.map(({id:variant})=>createDysonDesign({...options,structure,variant})[0].layout.target.map(c=>c.id).sort((a,b)=>a-b).join(','));
      expect(new Set(keys).size).toBe(variants.length);
    }
    for(const {id:style} of DYSON_STYLES)expect(createDysonDesign({...options,style})[0].style).toBe(style);
  });
  it('separa hasta ocho radios, planos y velocidades sin solapamiento radial de centros',()=>{
    for(let ringCount=1;ringCount<=8;ringCount++){
      const input={...options,structure:'RING' as const,ringCount,inclination:75};
      const layers=createDysonDesign(input);
      expect(layers).toHaveLength(ringCount);
      for(let i=0;i<layers.length;i++){
        expect(Math.sign(layers[i].speed)).toBe(i%2?-1:1);
        if(i){expect(layers[i].radius-layers[i-1].radius).toBeCloseTo(1.25,8);expect(layers[i].tilt).toBeGreaterThan(layers[i-1].tilt);expect(layers[i].node).not.toBe(layers[i-1].node);}
      }
      expect(createDysonDesign({...input,inclination:0}).every(l=>l.tilt===.30&&l.node===0)).toBe(true);
      expect(createDysonDesign({...input,rotation:'SAME'}).every(l=>l.speed>0)).toBe(true);
      expect(dysonDesignMetrics(layers).cells).toBe(864*ringCount);
      expect(dysonDesignMetrics(layers).installed).toBe(layers.reduce((n,l)=>n+l.layout.installed.length,0));
      expect(layers.every(l=>l.density>=50&&l.density<=100)).toBe(true);
      expect(layers[0].layout.installed.length).toBe(604);
    }
    expect(createDysonDesign({...options,structure:'RING',ringCount:99})).toHaveLength(8);
    expect(createDysonDesign({...options,structure:'RING',ringCount:-5})).toHaveLength(1);
  });
  it('completa los carriles finos y dobles sin cerrar los polos',()=>{
    for(const variant of ['FINE','DOUBLE'] as const){
      const {layout}=createDysonDesign({...options,structure:'RING',variant})[0];
      for(let i=0;i<144;i++){
        const cells=layout.installed.filter(c=>Math.floor(c.id/6)===i);
        expect(cells.length).toBeGreaterThan(0);
        if(variant==='DOUBLE'){expect(cells.some(c=>c.center[1]<0)).toBe(true);expect(cells.some(c=>c.center[1]>=0)).toBe(true);}
      }
    }
  });
});
