/** Synthetic laboratory only: no domain generation, observation or persistence. */
export type DysonLabState = 'NONE' | 'BUILDING' | 'OPERATIONAL';
export type DysonLabStructure = 'SPHERE' | 'RING';
export type DysonLabStar = 'A' | 'B' | 'C';
export type DysonVector = readonly [number, number, number];
export interface DysonCell {
  readonly vertices: readonly [DysonVector, DysonVector, DysonVector];
  readonly center: DysonVector;
  readonly id: number;
}
export interface DysonLayout {
  readonly cells: readonly DysonCell[];
  readonly target: readonly DysonCell[];
  readonly installed: readonly DysonCell[];
  readonly progress: number;
}
export const DYSON_LAB_TARGET_FRACTION = .70;
export const DYSON_LAB_DISTRIBUTION = Object.freeze({NONE: .5, BUILDING: .3, OPERATIONAL: .2});
export function dysonEligibleHosts(count: 1|2|3, natal: readonly DysonLabStar[]): DysonLabStar[] {
  // With unknown natal architecture no host is authorized. Protect all natal hosts.
  const stars: DysonLabStar[] = ['A','B','C'];
  const available = stars.slice(0,count);
  return count < 2 || !natal.length || natal.some(s=>!available.includes(s)) ? [] : available.filter(s=>!natal.includes(s));
}
function random(seed:number):()=>number {
  let s=seed>>>0;
  return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
}
/** An exact illustrative cohort, not a population generator. */
export function dysonLabCohort(seed:number): DysonLabState[] {
  const states:DysonLabState[]=['NONE','NONE','NONE','NONE','NONE','BUILDING','BUILDING','BUILDING','OPERATIONAL','OPERATIONAL'];
  const r=random(seed);
  for(let i=states.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[states[i],states[j]]=[states[j],states[i]];}
  return states;
}
const normalize=(p:DysonVector):DysonVector=>{const n=Math.hypot(...p);return [p[0]/n,p[1]/n,p[2]/n];};
const phi=(1+Math.sqrt(5))/2;
const base:DysonVector[]=[[-1,phi,0],[1,phi,0],[-1,-phi,0],[1,-phi,0],[0,-1,phi],[0,1,phi],[0,-1,-phi],[0,1,-phi],[phi,0,-1],[phi,0,1],[-phi,0,-1],[-phi,0,1]];
const faces=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
function makeCells(n:number):DysonCell[] {
  const out:DysonCell[]=[];
  for(const [ia,ib,ic] of faces){
    const a=base[ia],b=base[ib],c=base[ic];
    const v=(i:number,j:number):DysonVector=>normalize([(a[0]*(n-i-j)+b[0]*i+c[0]*j)/n,(a[1]*(n-i-j)+b[1]*i+c[1]*j)/n,(a[2]*(n-i-j)+b[2]*i+c[2]*j)/n]);
    const add=(a:DysonVector,b:DysonVector,c:DysonVector)=>out.push({id:out.length,vertices:[a,b,c],center:normalize([(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3])});
    for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){
      add(v(i,j),v(i+1,j),v(i,j+1));
      if(i+j<n-1)add(v(i+1,j),v(i+1,j+1),v(i,j+1));
    }
  }
  return out;
}
const sphereCells=makeCells(9);
/** An equatorial collector belt: 144 azimuth sectors, three rows, two
 * triangles per slot. The poles are entirely open, even at full operation. */
function makeRingCells():DysonCell[] {
  const out:DysonCell[]=[];
  const point=(i:number,j:number):DysonVector=>{
    const t=2*Math.PI*(i%144)/144,lat=-.16+.32*j/3;
    return [Math.cos(lat)*Math.cos(t),Math.sin(lat),Math.cos(lat)*Math.sin(t)];
  };
  const add=(a:DysonVector,b:DysonVector,c:DysonVector)=>out.push({id:out.length,vertices:[a,b,c],center:normalize([(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3])});
  for(let i=0;i<144;i++)for(let j=0;j<3;j++){
    const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
    add(a,b,c);add(a,c,d);
  }
  return out;
}
const ringCells=makeRingCells();
export function createDysonLabLayout(seed:number,state:DysonLabState,requestedProgress:number,structure:DysonLabStructure='SPHERE'):DysonLayout {
  const cells=structure==='RING'?ringCells:sphereCells;
  const r=random(seed);const phase=r()*Math.PI*2;
  // Broad permanent openings, plus seams. Progress fills a coherent construction front.
  const scores=cells.map(cell=>{const [x,y,z]=cell.center;const longitude=Math.atan2(z,x);return {cell,aperture:structure==='RING'?Math.abs(y)+(r()-.5)*.024:Math.cos(3*longitude+phase+1.6*y)*.68+Math.sin(y*12+phase)*.32+(r()-.5)*.12,build:structure==='RING'?((longitude+phase+Math.PI*4)%(Math.PI*2))+(r()-.5)*.02:y+.32*Math.sin(longitude+phase)+(r()-.5)*.08};});
  const target=scores.sort((a,b)=>a.aperture-b.aperture||a.cell.id-b.cell.id).slice(0,Math.floor(cells.length*DYSON_LAB_TARGET_FRACTION)).sort((a,b)=>a.build-b.build||a.cell.id-b.cell.id).map(s=>s.cell);
  const progress=state==='NONE'?0:state==='OPERATIONAL'?100:Math.max(1,Math.min(99,Math.round(Number.isFinite(requestedProgress)?requestedProgress:45)));
  return {cells,target,installed:target.slice(0,Math.floor(target.length*progress/100)),progress};
}
