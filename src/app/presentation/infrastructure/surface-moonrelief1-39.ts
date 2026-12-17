/** MOONRELIEF.1: only reshape existing D.3 impact profiles. No new centres,
 * no new noise, no extra vertical amplitude, no change of radius or age. */
const unit=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(a:number,b:number,x:number)=>{const t=unit((x-a)/(b-a));return t*t*(3-2*t);};
export function moonRelief1Shape39(d:number,angularRadius:number,age:number,refine:boolean):{floor:number;rim:number}{
 if(!Number.isFinite(d)||d<0||d>=1.24)return {floor:0,rim:0};
 const a=unit(age);
 // Gradual selection of the already resolved medium/large catalogue impacts.
 // Leave the smallest impacts and eroded basins closer to the legacy profile.
 // HF2: widen the existing floor and concentrate the wall slightly more.
 const focus=refine?smooth(.018,.055,angularRadius)*(1-.55*a):0;
 const inner=.23+.14*a+focus*.28;
 const rimStart=.72-.12*a+focus*.14;
 return {floor:1-smooth(inner,.96,d),rim:smooth(rimStart,1.02,d)*(1-smooth(1.02,1.24,d))};
}
/** Local mineral contrast, not an emissive light or a baked directional
 * shadow. The input is the signed canonical D.3 crater (negative bowl,
 * positive rim), never the synthetic unresolved/local impact channels. */
export function moonRelief1Tint39(primaryCrater:number,weight=1):number{
 if(!Number.isFinite(primaryCrater)||!Number.isFinite(weight))return 1;
 return 1+unit(weight)*(.16*smooth(0,.30,primaryCrater)-.26*smooth(0,.55,-primaryCrater));
}
