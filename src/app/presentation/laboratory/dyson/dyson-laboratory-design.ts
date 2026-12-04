import { createDysonLabLayout, type DysonCell, type DysonLayout, type DysonLabState, type DysonLabStructure } from './dyson-laboratory-model';

export const DYSON_STYLES = [
  {id:'HUMANOID',label:'Humanoide · ingeniería modular'},
  {id:'REPTILIAN',label:'Reptiliano · arquitectura acorazada'},
  {id:'INSECTOID',label:'Insectoide · arquitectura celular'},
] as const;
export type DysonStyle=typeof DYSON_STYLES[number]['id'];
export const DYSON_SPHERES=[{id:'CLASSIC',label:'Clásica abierta'}, {id:'SEGMENTED',label:'Pétalos y sectores'}, {id:'LATTICE',label:'Retícula portante'}, {id:'SWARM',label:'Enjambre de colectores'}, {id:'ARMORED',label:'Bastiones acorazados'}] as const;
export const DYSON_RINGS=[{id:'CLASSIC',label:'Banda modular clásica'}, {id:'FINE',label:'Aro fino con carriles'}, {id:'SEGMENTED',label:'Arcos segmentados'}, {id:'PANELS',label:'Paneles discontinuos'}, {id:'DOUBLE',label:'Carriles dobles paralelos'}, {id:'NODES',label:'Nodos de infraestructura'}, {id:'LATTICE',label:'Retícula orbital'}, {id:'SWARM',label:'Enjambre orbital'}] as const;
export type DysonVariant=(typeof DYSON_SPHERES[number]|typeof DYSON_RINGS[number])['id'];
export type DysonRotation='SAME'|'ALTERNATING'|'MIXED';
export interface DysonDesignOptions {
  seed:number; state:DysonLabState; progress:number; structure:DysonLabStructure; variant:DysonVariant; style:DysonStyle;
  ringCount:number; inclination:number; density:number; rotation:DysonRotation;
}
export interface DysonLayer {
  readonly layout:DysonLayout; readonly seed:number; readonly radius:number; readonly width:number;
  readonly tilt:number; readonly node:number; readonly speed:number; readonly density:number; readonly variant:DysonVariant; readonly style:DysonStyle;
}
export const DYSON_BASE_RADIUS=4.2;
const clamp=(v:number,min:number,max:number,fallback:number)=>Math.max(min,Math.min(max,Number.isFinite(v)?v:fallback));
function noise(seed:number,id:number):number {let v=Math.imul(seed+31,0x45d9f3b)^Math.imul(id+1,0x27d4eb2d);v=Math.imul(v^(v>>>16),0x45d9f3b);return ((v^(v>>>16))>>>0)/4294967296;}
function variantLayout(seed:number,options:DysonDesignOptions,variant:DysonVariant):DysonLayout {
  const base=createDysonLabLayout(seed,options.state,options.progress,options.structure);
  const density=clamp(options.density,50,100,100)/100;
  if(variant==='CLASSIC'&&density===1)return base;
  const phase=noise(seed,90)*Math.PI*2;
  const score=(c:DysonCell):number=>{
    const [x,y,z]=c.center, a=Math.atan2(z,x)+phase, r=noise(seed,c.id);
    switch(variant){
      case 'SEGMENTED':return Math.cos((options.structure==='RING'?6:5)*a+ (options.structure==='RING'?0:2*y))+.15*r;
      case 'LATTICE':return -Math.max(Math.abs(Math.sin(a*6)),Math.abs(Math.cos(y*10)))+.15*r;
      case 'SWARM':return Math.sin(4*a+5*y)*.45+r*.55;
      case 'ARMORED':return Math.cos(4*a)*.5+Math.cos(y*8)*.5+.1*r;
      case 'FINE':return Math.abs(y)+.02*r;
      case 'DOUBLE':return -Math.abs(y)+.02*r;
      case 'PANELS':return r;
      case 'NODES':return Math.cos(a*12)+.35*Math.abs(y)+.08*r;
      default:return r;
    }
  };
  const fractions:Record<DysonVariant,number>={CLASSIC:.70,SEGMENTED:.52,LATTICE:.48,SWARM:.56,ARMORED:.61,FINE:.69,DOUBLE:.60,PANELS:.48,NODES:.62};
  let candidates=variant==='CLASSIC'?[...base.target]:[...base.cells].sort((a,b)=>score(a)-score(b)||a.id-b.id);
  if(options.structure==='RING'&&(variant==='FINE'||variant==='DOUBLE')){
    // Reserve one cell per azimuthal sector (per lane for DOUBLE). At full
    // default density the carrier rails are complete, even though panels are open.
    const reserved=new Map<string,DysonCell>();
    for(const c of candidates){const key=`${Math.floor(c.id/6)}:${variant==='DOUBLE'?(c.center[1]<0?0:1):0}`;if(!reserved.has(key))reserved.set(key,c);}
    const ids=new Set([...reserved.values()].map(c=>c.id));
    candidates=[...reserved.values(),...candidates.filter(c=>!ids.has(c.id))];
  }
  const target=candidates.slice(0,Math.floor(base.cells.length*fractions[variant]*density));
  if(variant!=='CLASSIC')target.sort((a,b)=>{
    const order=(c:DysonCell)=>options.structure==='RING'?(Math.atan2(c.center[2],c.center[0])+phase+4*Math.PI)%(2*Math.PI):c.center[1]+.28*Math.sin(Math.atan2(c.center[2],c.center[0])+phase);
    return order(a)-order(b)||a.id-b.id;
  });
  return {...base,target,installed:target.slice(0,Math.floor(target.length*base.progress/100))};
}
export function createDysonDesign(options:DysonDesignOptions):readonly DysonLayer[] {
  const ring=options.structure==='RING', count=ring?Math.round(clamp(options.ringCount,1,8,1)):1;
  const variants=ring?DYSON_RINGS:DYSON_SPHERES;
  const variant=variants.some(v=>v.id===options.variant)?options.variant:'CLASSIC';
  const spread=clamp(options.inclination,0,85,0)*Math.PI/180;
  return Array.from({length:count},(_,i)=>{
    const seed=options.seed+i*7919;
    const width=ring?(variant==='FINE'?.45:i===0?1:.75+noise(seed,91)*.40):1;
    const direction=options.rotation==='ALTERNATING'?(i%2?-1:1):options.rotation==='MIXED'&&noise(seed,92)<.5?-1:1;
    const density=clamp(options.density,50,100,100);
    // The global control is the maximum design density. Outer rings have
    // independent modular populations, seeded and fixed across build states.
    const layerDensity=ring&&i>0?Math.max(50,Math.round(density*(.82+noise(seed,94)*.18))):density;
    return {seed,layout:variantLayout(seed,{...options,density:layerDensity},variant),variant,style:options.style,density:layerDensity,
      radius:DYSON_BASE_RADIUS+i*1.25,width,
      tilt:ring?.30+(count>1?spread*i/(count-1):spread):0,
      node:ring&&i>0&&spread>0?i*2.399963:0,
      speed:direction*.045*(i===0?1:.55+noise(seed,93)*.85)};
  });
}
export function dysonDesignMetrics(layers:readonly DysonLayer[]){
  const sum=(f:(layer:DysonLayer)=>number)=>layers.reduce((a,b)=>a+f(b),0);
  const cells=sum(l=>l.layout.cells.length), target=sum(l=>l.layout.target.length), installed=sum(l=>l.layout.installed.length);
  return {cells,target,installed,progress:layers[0]?.layout.progress??0,occupied:cells?Math.round(installed/cells*100):0};
}
