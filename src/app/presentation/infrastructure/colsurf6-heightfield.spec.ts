import {describe,it,expect} from 'vitest';
import {colsurf6SampleTerrain,type Colsurf6TerrainFieldInput} from './colsurf6-heightfield';

describe('GENESIS COLSURF.6G · relieve 3D determinista y distinto por lugar',()=>{
  const cfg={seed:91234,radius:118,surfaceClass:'DESERT' as const,landform:'GENERAL' as const};
  it('mismo sitio + misma semilla = misma geometría y materiales',()=>{
    const a=Array.from({length:120},(_,i)=>colsurf6SampleTerrain((i*19)%103-51,(i*31)%107-53,cfg));
    const b=Array.from({length:120},(_,i)=>colsurf6SampleTerrain((i*19)%103-51,(i*31)%107-53,cfg));
    expect(a).toEqual(b);
  });
  it('incluye lomas y cuencas: el resultado no es un plano texturizado',()=>{
    const h:number[]=[];
    for(let z=-80;z<=80;z+=6)for(let x=-80;x<=80;x+=6)
      h.push(colsurf6SampleTerrain(x,z,cfg).height);
    expect(Math.max(...h)).toBeGreaterThan(2);
    expect(new Set(h.map(x=>Math.round(x*10))).size).toBeGreaterThan(18);
    expect(h.every(v=>v>=0&&Number.isFinite(v))).toBe(true);
  });
  it('no crea una meseta dura bajo la colonia ni un corte en el borde',()=>{
    const c=colsurf6SampleTerrain(0,0,cfg);
    const edge=colsurf6SampleTerrain(118,0,cfg);
    expect(c.height).toBe(0);
    expect(edge.height).toBe(0);
    expect(colsurf6SampleTerrain(117,2,cfg).height).toBeLessThan(.1);
  });
  it('llanura, altiplano y semillas diferentes tienen estadísticas distintas',()=>{
    const pts=Array.from({length:140},(_,i)=>[(i*23)%137-67,(i*29)%139-69] as const);
    const heights=(configuration:Colsurf6TerrainFieldInput)=>pts.reduce((sum,[x,z])=>
      sum+colsurf6SampleTerrain(x,z,configuration).height,0);
    const plain=heights({...cfg,landform:'PLAIN'});
    const high=heights({...cfg,landform:'HIGHLAND'});
    const other=heights({...cfg,seed:374221});
    expect(high).toBeGreaterThan(plain*1.4);
    expect(other).not.toBeCloseTo(high,0);
  });
  it('COLSURF.6H mantiene relieve en regiones medias y lejanas del campo visible',()=>{
    const far={...cfg,radius:850};
    const bands:[[number,number],[number,number],[number,number]]=[
      [60,130],[210,360],[450,700],
    ];
    for(const [lo,hi] of bands){
      const heights:number[]=[];
      for(let a=0;a<16;a++)for(let i=0;i<6;i++){
        const radius=lo+(hi-lo)*i/5;
        const theta=a*Math.PI/8;
        heights.push(colsurf6SampleTerrain(Math.cos(theta)*radius,Math.sin(theta)*radius,far).height);
      }
      expect(Math.max(...heights)).toBeGreaterThan(1.2);
      expect(new Set(heights.map(h=>Math.round(h*10))).size).toBeGreaterThan(14);
    }
    expect(colsurf6SampleTerrain(850,0,far).height).toBe(0);
  });
  it('huellas de camino reducen altura e introducen suelo intervenido',()=>{
    const samples=[];
    for(let x=0;x<55;x+=2)for(let z=-20;z<20;z+=2)
      samples.push(colsurf6SampleTerrain(x,z,cfg));
    expect(samples.some(p=>p.road>.25)).toBe(true);
    expect(samples.some(p=>p.rock>.40)).toBe(true);
  });
});
