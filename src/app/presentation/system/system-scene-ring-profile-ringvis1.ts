/** RINGVIS.1: renderer-only optical reconstruction. No domain state or time. */
export const RINGVIS1_WIDTH = 2048;
export const RINGVIS1_MAX_TAU = 3.5;
export interface RingProfileInputRINGVIS1 {
  readonly seed: number;
  readonly ordinal: number;
  readonly opacity: number;
  readonly ice: number;
  readonly dust: number;
  readonly inner: number;
  readonly outer: number;
}
const unit = (v: number): number => Math.max(0, Math.min(1, v));
const lerp = (a: number,b: number,t: number): number => a+(b-a)*t;
const smooth = (a: number,b: number,x: number): number => { const t=unit((x-a)/(b-a)); return t*t*(3-2*t); };
function hash(seed: number, x: number): number {
  let h=seed^Math.imul(x,0x9e3779b1); h=Math.imul(h^(h>>>16),0x7feb352d); h=Math.imul(h^(h>>>15),0x846ca68b);
  return ((h^(h>>>16))>>>0)/0xffffffff;
}
function noise(seed: number, x: number): number { const i=Math.floor(x), t=x-i; return lerp(hash(seed,i),hash(seed,i+1),t*t*(3-2*t)); }
export function ringTransmissionRINGVIS1(tau: number, cosine: number): number {
  return Math.exp(-Math.max(0,Math.min(RINGVIS1_MAX_TAU,tau))/Math.max(.075,Math.min(1,Math.abs(cosine))));
}
/** Packed linear reflectance RGB and normal optical depth / MAX_TAU in A.
 * Band boundaries and large gaps remain owned by the original geometry. */
export function buildRingProfileRINGVIS1(input: RingProfileInputRINGVIS1): Uint8Array {
  if(![input.seed,input.ordinal,input.opacity,input.ice,input.dust,input.inner,input.outer].every(Number.isFinite)||input.outer<=input.inner||input.opacity<0||input.opacity>1)throw new RangeError('RINGVIS.1 invalid band');
  const seed=(input.seed^Math.imul(input.ordinal+1,0x85ebca6b))>>>0;
  const ice=unit(input.ice),dust=unit(input.dust),out=new Uint8Array(RINGVIS1_WIDTH*4);
  const tau0=-Math.log(Math.max(.035,1-input.opacity));
  // Irregular, nonperiodic gaps of several widths. Their centers and widths
  // are stable per band and never fill the pre-existing macroscopic gaps.
  const gaps=Array.from({length:5+Math.floor(hash(seed,73)*8)},(_,i)=>({
    center:.035+.93*hash(seed,100+i*3),width:.002+.017*hash(seed,101+i*3)**2,
    depth:.25+.68*hash(seed,102+i*3),
  }));
  const edge=.007+.015*dust;
  for(let i=0;i<RINGVIS1_WIDTH;i++){
    const t=i/(RINGVIS1_WIDTH-1), radial=lerp(input.inner,input.outer,t);
    const macro=noise(seed^0x15bc42ad,radial*11.3);
    const meso=noise(seed^0x729f1571,t*37.7+macro*2.7);
    const fine=noise(seed^0x53817ac9,t*183.3+meso*2.1);
    const grain=noise(seed^0x4ab73599,t*713.1+fine*2.3);
    let gap=1;
    for(const g of gaps)gap*=1-g.depth*(1-smooth(g.width*.2,g.width,Math.abs(t-g.center)));
    const taper=smooth(0,edge,t)*(1-smooth(1-edge,1,t));
    const tau=Math.min(RINGVIS1_MAX_TAU,tau0*(.28+1.12*macro+.63*meso+.45*fine+.20*grain)*gap*taper*(1-.45*dust));
    const brightness=unit(lerp(.24,.76,ice)*(1-.19*dust)*(.78+.36*meso+.14*fine));
    const warmth=(1-ice)*(.08+.07*macro)+.025*dust;
    out[i*4]=Math.round(255*unit(brightness*(1+warmth)));
    out[i*4+1]=Math.round(255*brightness);
    out[i*4+2]=Math.round(255*unit(brightness*(1-warmth*.85)));
    out[i*4+3]=Math.round(255*tau/RINGVIS1_MAX_TAU);
  }
  return out;
}
// CPU-only LRU, 64 x 8 KiB = 512 KiB. GPU textures remain owned by the view.
// A detached entry is never mutated; extant textures can safely retain it.
const cache=new Map<string,Uint8Array>();
export function acquireRingProfileRINGVIS1(input: RingProfileInputRINGVIS1): Uint8Array {
  const key=JSON.stringify([input.seed,input.ordinal,input.opacity,input.ice,input.dust,input.inner,input.outer,RINGVIS1_WIDTH]);
  const hit=cache.get(key); if(hit){cache.delete(key);cache.set(key,hit);return hit;}
  const value=buildRingProfileRINGVIS1(input);cache.set(key,value);
  if(cache.size>64){const oldest=cache.keys().next().value;if(oldest!==undefined)cache.delete(oldest);}
  return value;
}
export function ringProfileCacheEntriesRINGVIS1(): number { return cache.size; }
