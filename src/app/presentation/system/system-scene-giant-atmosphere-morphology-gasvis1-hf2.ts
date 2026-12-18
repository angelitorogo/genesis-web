import type { SystemSceneGiantAtmospherePresentationSnapshot } from './system-scene-giant-atmosphere-presentation';

// Presentation-only morphology. The independent palette seed and scientific
// snapshot are unchanged; these are not atmospheric observations.
export const GASVIS_HF2_FAMILIES = [
  'SMOOTH', 'SMOOTH_STORM', 'SMOOTH_CLOUDS', 'SOFT_BANDS', 'STRONG_BANDS',
  'WIDE_BANDS', 'BICOLOR', 'TRICOLOR', 'GRADIENT', 'VEILED', 'TURBULENT', 'VORTICES',
] as const;
export type GasvisFamilyHF2 = typeof GASVIS_HF2_FAMILIES[number];
const weights: Record<SystemSceneGiantAtmospherePresentationSnapshot['regime'], readonly number[]> = {
  GAS_GIANT:    [10, 10, 8, 15, 20, 10, 5, 5, 4, 3, 6, 4],
  ICE_GIANT:    [22, 18, 12, 12, 5, 5, 5, 3, 8, 5, 2, 3],
  MINI_NEPTUNE: [20, 13, 14, 14, 7, 7, 5, 3, 7, 6, 2, 2],
};
export function gasvisUnitHF2(seed: number, salt: number): number {
  let h = seed ^ Math.imul(salt, 0x9e3779b9);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 0x100000000;
}
export function gasvisFamilyHF2(atmosphere: SystemSceneGiantAtmospherePresentationSnapshot, seed: number): GasvisFamilyHF2 {
  let q = gasvisUnitHF2(seed, 0x75b13) * 100;
  const w = weights[atmosphere.regime];
  for (let i = 0; i < GASVIS_HF2_FAMILIES.length; i++) {
    q -= w[i]!;
    if (q < 0) return GASVIS_HF2_FAMILIES[i]!;
  }
  return 'SMOOTH';
}
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const mix = (a: number,b: number,t: number) => a+(b-a)*t;
const smooth = (a: number,b: number,x: number) => {const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const TAU = Math.PI*2;
interface Feature {u:number;v:number;rx:number;ry:number;phase:number;polarity:number;}
interface Band {end:number;value:number;}
export interface GasvisSampleHF2 { readonly tone: number; readonly storm: number; readonly cloud: number; readonly third: number; readonly brightness: number; }
export interface GasvisMorphologyHF2 { readonly family: GasvisFamilyHF2; readonly detail: number; sample(u:number,v:number): GasvisSampleHF2; }
// Periodic, low-order coherent flow. No per-pixel fBm stacks or allocations
// of noise lattices. The same coordinates produce the same circulation.
function flow(u:number,v:number,phase:number):number {
  const a=TAU*u;
  return .54*Math.sin(3*a+9*v+phase)+.29*Math.sin(7*a-15*v+phase*1.7)+.17*Math.sin(11*a+24*v-phase);
}
function bandProfile(seed:number,count:number): Band[] {
  const widths=Array.from({length:count},(_,i)=>.55+1.25*gasvisUnitHF2(seed,100+i));
  const total=widths.reduce((a,b)=>a+b,0);
  let edge=0;
  return widths.map((w,i)=>({end:i===count-1?1:(edge+=w/total),value:i%2===0?.12+.25*gasvisUnitHF2(seed,200+i):.70+.29*gasvisUnitHF2(seed,200+i)}));
}
function evaluateBands(bands:readonly Band[],v:number,softness:number):number {
  for(let i=0;i<bands.length-1;i++){
    const boundary=bands[i]!.end;
    const left=boundary-(i===0?0:bands[i-1]!.end);
    const right=bands[i+1]!.end-boundary;
    const feather=Math.min(left,right)*softness;
    if(v<boundary-feather)return bands[i]!.value;
    if(v<=boundary+feather)return mix(bands[i]!.value,bands[i+1]!.value,smooth(boundary-feather,boundary+feather,v));
  }
  return bands[bands.length-1]!.value;
}
export function gasvisDetailHF2(family:GasvisFamilyHF2):number {
  switch(family){
    case 'STRONG_BANDS': return 1;
    case 'TURBULENT': case 'VORTICES': return .9;
    case 'SMOOTH_STORM': case 'SMOOTH_CLOUDS': return .55;
    case 'SOFT_BANDS': case 'WIDE_BANDS': return .35;
    case 'VEILED': return .18;
    default: return 0;
  }
}
export function createGasvisMorphologyHF2(atmosphere:SystemSceneGiantAtmospherePresentationSnapshot,seed:number):GasvisMorphologyHF2 {
  const family=gasvisFamilyHF2(atmosphere,seed);
  const r=(salt:number)=>gasvisUnitHF2(seed,salt);
  const phase=r(301)*TAU;
  const turbulence=clamp(atmosphere.presentationTurbulence01);
  const detail=gasvisDetailHF2(family);
  const bandCount=family==='WIDE_BANDS'?3+Math.floor(r(302)*3):family==='SOFT_BANDS'?7+Math.floor(r(302)*7):
    Math.max(10,Math.min(25,Math.round(atmosphere.presentationBandCount*.65+7+r(302)*5)));
  const hasBands=family==='STRONG_BANDS'||family==='SOFT_BANDS'||family==='WIDE_BANDS'||family==='TURBULENT';
  const bands=hasBands?bandProfile(seed,bandCount):[];
  const stormCount=family==='SMOOTH_STORM'?1+Math.floor(r(303)*2):family==='VORTICES'?3+Math.floor(r(303)*3):
    family==='TURBULENT'?3+Math.floor(r(303)*4):family==='STRONG_BANDS'&&r(303)<.65?1+Math.floor(r(304)*2):0;
  const cloudCount=family==='SMOOTH_CLOUDS'?4+Math.floor(r(305)*5):family==='VEILED'?3:family==='SMOOTH_STORM'?2:0;
  const features=(count:number,salt:number,cloud:boolean):Feature[]=>Array.from({length:count},(_,i)=>{
    const n=salt+i*9;
    return {u:(r(n)+i*.381966)%1,v:.18+.64*r(n+1),rx:cloud?.045+.09*r(n+2):.035+.055*r(n+2),
      ry:cloud?.012+.022*r(n+3):.045+.065*r(n+3),phase:r(n+4)*TAU,polarity:r(n+5)<.5?-1:1};
  });
  const storms=features(stormCount,501,false), clouds=features(cloudCount,801,true);
  const baseTone=.25+.5*r(306);
  const flip=r(307)<.5?1:-1;
  const boundary=.32+.36*r(308);
  function sample(u:number,v:number):GasvisSampleHF2 {
    const poleFade=Math.sin(Math.PI*v);
    let tone=baseTone,storm=0,cloud=0,third=0,brightness=0;
    // Distinct composition paths, rather than one noise stack with new weights.
    switch(family){
      case 'SMOOTH': tone=baseTone+.035*(v-.5)*flip; break;
      case 'SMOOTH_STORM': tone=baseTone+.055*(v-.5)*flip; break;
      case 'SMOOTH_CLOUDS': tone=baseTone+.07*(v-.5)*flip; break;
      case 'GRADIENT': tone=.12+.76*smooth(0,1,flip>0?v:1-v);break;
      case 'BICOLOR': tone=.08+.84*smooth(boundary-.045,boundary+.045,v+.006*poleFade*Math.sin(TAU*u+phase));if(flip<0)tone=1-tone;break;
      case 'TRICOLOR': {
        const a=smooth(.23,.33,v+.006*poleFade*Math.sin(TAU*u+phase));
        const b=smooth(.64,.74,v+.008*poleFade*Math.sin(2*TAU*u+phase));
        tone=flip>0?.10+.80*a:.90-.80*a;third=b*.88;break;
      }
      case 'VEILED': tone=baseTone+.12*(v-.5)*flip;cloud=.10+.12*(.5+.5*flow(u,v,phase))*poleFade;break;
      case 'SOFT_BANDS': case 'WIDE_BANDS': case 'STRONG_BANDS': case 'TURBULENT': {
        const amp=family==='SOFT_BANDS'?.006:family==='WIDE_BANDS'?.012:family==='TURBULENT'?.045:.018+.012*turbulence;
        const f=flow(u,v,phase);
        const warped=clamp(v+amp*f*poleFade);
        const belt=evaluateBands(bands,warped,family==='SOFT_BANDS'?.49:family==='WIDE_BANDS'?.28:.30);
        const contrast=family==='SOFT_BANDS'?.33:family==='WIDE_BANDS'?.92:family==='TURBULENT'?.76:1;
        tone=mix(baseTone,belt,contrast);
        if(family==='STRONG_BANDS'||family==='TURBULENT'){
          const threads=Math.sin(warped*TAU*bandCount*1.7+f*2.7+phase);
          brightness=(threads*(family==='TURBULENT'?9:5)+f*(family==='TURBULENT'?15:4))*poleFade;
          if(family==='TURBULENT')cloud=.20*smooth(.25,.85,f)*poleFade;
        }
        break;
      }
      case 'VORTICES': tone=baseTone+.13*(v-.5)*flip;break;
    }
    const featureFade=smooth(0,.10,v)*smooth(0,.10,1-v);
    for(const s of storms){
      let du=u-s.u;if(du>.5)du-=1;if(du<-.5)du+=1;
      const x=du/s.rx,y=(v-s.v)/s.ry;
      const d=x*x+y*y;if(d>=4)continue;
      const radius=Math.sqrt(d),theta=Math.atan2(y,x);
      const envelope=(1-smooth(.70,2,radius))*featureFade;
      const spiral=.5+.5*Math.sin(2*theta+s.polarity*radius*8+s.phase);
      const core=(1-smooth(.18,.95,radius))*featureFade;
      const signal=envelope*(.38+.40*spiral)+.20*core;
      if(s.polarity<0){tone=mix(tone,.04,signal*.92);cloud=Math.max(cloud,envelope*(1-core)*spiral*.24);}
      else storm=Math.max(storm,signal*.94);
      brightness+=envelope*(spiral-.5)*15;
    }
    for(const c of clouds){
      let du=u-c.u;if(du>.5)du-=1;if(du<-.5)du+=1;
      const x=du/c.rx,y=(v-c.v)/c.ry;
      if(Math.abs(x)>1.8||Math.abs(y)>2)continue;
      const curved=y+.35*Math.sin(x*2+c.phase);
      const d=x*x+curved*curved;
      cloud=Math.max(cloud,featureFade*(1-smooth(.18,2.4,d))*(.38+.30*Math.sin(x*4+c.phase)**2));
    }
    return {tone:clamp(tone),storm:clamp(storm),cloud:clamp(cloud),third:clamp(third),brightness};
  }
  return {family,detail,sample};
}
