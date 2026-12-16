/** R4: independent longitudinal water datum + an actual transverse channel.
 * Ground is unchanged outside the valley. The water mesh is clipped by the
 * very same signed bed depths used for roads, not by the orbital RGB atlas. */
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(t:number)=>{t=clamp(t);return t*t*(3-2*t);};
/** Local model-unit depth proportional to the actual atlas half-width, not
 * to a fixed fraction of the surface patch. Keep small tributaries shallow. */
export function riverDepth395(halfWidth:number,cellSize:number,footprint:number):number{
 return .30*clamp(halfWidth*cellSize*.085,footprint*.012,footprint*.36);
}
export interface RiverSection395 {readonly ground:number;readonly water:number;readonly wet:boolean}
export function riverSection395(ground:number,level:number,q:number,depth:number,fade:number,basinWet:boolean,stableBankR11=false):RiverSection395{
 const dry=()=>({ground,water:ground-depth,wet:false});
 if(basinWet||q>=2.2||fade<=0||depth<=0)return dry();
 const d=Math.max(0,q),f=clamp(fade);
 // The two banks meet the water at q=1; the bed is below water in the core.
 // The profile is not y(vertex)+offset: it removes the local microrelief.
 const bank=d<=1?d:1+Math.min(1.4,d-1);
 const inner=bank<=1?level-depth*(1-bank*bank):level+depth*.48*smooth((bank-1)/1.4);
 const blend=d<=1?1:1-smooth((d-1)/1.55);
 const shaped=ground+(inner-ground)*blend*f;
 const bed=Math.min(ground,shaped);
 const water=d<1?level:stableBankR11?Math.min(level,bed-depth*.015):bed-depth*Math.max(.008,.18*(d-1));
 return {ground:bed,water,wet:d<1&&water>bed};
}

/** Conforming local refinement: adjacent triangles always share midpoint IDs.
 * The original radial triangle lookup remains valid through the children map. */
export function refineRiverTriangles395(original:readonly number[],shouldSplit:(a:number,b:number)=>boolean,
 midpoint:(a:number,b:number)=>number,budget:number,passes=2,priority?:(a:number,b:number)=>boolean,candidatePERF1?:(a:number,b:number)=>boolean):{indices:number[];children:Map<string,number[]>;added:number}{
 const edgeKey=(a:number,b:number)=>Math.min(a,b)*1000000+Math.max(a,b);
 const key=(a:number,b:number,c:number)=>`${a},${b},${c}`;
 let indices=Array.from(original),roots=Array.from({length:indices.length/3},(_,i)=>i),added=0;
 for(let pass=0;pass<passes&&added<budget;pass++){
  const edges=new Map<number,number>(),seen=new Set<number>();
  const passLimit=Math.min(budget,Math.ceil(budget*(pass+1)/passes)),remaining=passLimit-added;
  const critical:[number,number][]=[],ordinary:[number,number][]=[];
  for(let i=0;i<indices.length&&critical.length<remaining&&(priority||ordinary.length<remaining);i+=3){
   const a=indices[i]!,b=indices[i+1]!,c=indices[i+2]!;
   for(let side=0;side<3;side++){
    if(critical.length>=remaining||!priority&&ordinary.length>=remaining)break;
    const u=side===0?a:side===1?b:c,v=side===0?b:side===1?c:a;
    // The caller can prove dry edges cannot split. No change to ordering,
    // priority, midpoint creation or budget for any eligible edge.
    if(candidatePERF1&&!candidatePERF1(u,v))continue;
    const k=edgeKey(u,v);if(seen.has(k))continue;seen.add(k);
    const important=priority?.(u,v)??false;
    const target=important?critical:ordinary;if(target.length>=remaining||!shouldSplit(u,v))continue;
    target.push([u,v]);
   }
  }
  // Reserve the available budget for actual headwaters and mouths first.
  // Regular river edges use the remaining slots in their original order.
  for(const [u,v] of [...critical,...ordinary]){if(added>=passLimit)break;edges.set(edgeKey(u,v),midpoint(u,v));added++;}
  if(!edges.size)break;
  const next:number[]=[],nextRoots:number[]=[];
  for(let i=0;i<indices.length;i+=3){
   const a=indices[i]!,b=indices[i+1]!,c=indices[i+2]!,ab=edges.get(edgeKey(a,b)),bc=edges.get(edgeKey(b,c)),ca=edges.get(edgeKey(c,a));
   const emit=(...t:number[])=>{next.push(...t);for(let j=0;j<t.length;j+=3)nextRoots.push(roots[i/3]!);};
   if(ab!==undefined&&bc!==undefined&&ca!==undefined)emit(a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca);
   else if(ab!==undefined&&bc!==undefined)emit(b,bc,ab,a,ab,c,ab,bc,c);
   else if(bc!==undefined&&ca!==undefined)emit(c,ca,bc,b,bc,a,bc,ca,a);
   else if(ca!==undefined&&ab!==undefined)emit(a,ab,ca,c,ca,b,ca,ab,b);
   else if(ab!==undefined)emit(a,ab,c,ab,b,c);
   else if(bc!==undefined)emit(b,bc,a,bc,c,a);
   else if(ca!==undefined)emit(c,ca,b,ca,a,b);
   else emit(a,b,c);
  }
  indices=next;roots=nextRoots;
 }
 const children=new Map<string,number[]>();
 for(let i=0;i<indices.length;i+=3){const j=roots[i/3]!*3,a=original[j]!,b=original[j+1]!,c=original[j+2]!;
  if(indices[i]===a&&indices[i+1]===b&&indices[i+2]===c)continue;
  const k=key(a,b,c),list=children.get(k)??[];list.push(indices[i]!,indices[i+1]!,indices[i+2]!);children.set(k,list);
 }
 return {indices,children,added};
}

/** R10: only terminal reaches may widen at the actual receiving shoreline.
 * The sea/lake datum is shared, with no overlapping second sheet. */
export function riverMouthR10(terminal:boolean,shore:number,centreShore:number,t:number):{widthGain:number;gradeKeep:number}{
 const coast=terminal?(1-smooth(Math.abs(shore)/.65))*smooth(t):0;
 return {widthGain:1+.18*coast,gradeKeep:terminal?smooth(Math.max(0,-centreShore)/.8):1};
}
/** R11: narrow headwater depth without the old minimum trench floor.
 * Preserve the R10 depth law for full-size reaches. */
export function riverHeadDepthR11(width:number,cellSize:number,footprint:number):number{
 return Math.min(riverDepth395(width,cellSize,footprint),Math.max(footprint*.00012,width*cellSize*.085*.30));
}
/** Taper the terminal datum into the receiving water, and carve through the
 * actual wet/dry interface instead of stopping at the last dry texel. */
export function riverMouthSectionR11(ground:number,sea:number,grade:number,q:number,depth:number,fade:number,shore:number,terminal:boolean):RiverSection395{
 if(!terminal||shore>=0||q>=1||fade<=0)return riverSection395(ground,sea+grade,q,depth,fade,shore>=0,true);
 const blend=1-smooth(Math.abs(shore)/1.2);
 const level=sea+Math.max(0,grade);
 const section=riverSection395(ground,level,q,depth,fade,false,true);
 if(blend<=0)return section;
 // A positive, continuous depth through the last dry coastal triangles.
 const floor=level-depth*Math.max(.015,1-q*q)*fade;
 const bed=Math.min(section.ground,floor);
 return {ground:bed,water:level,wet:level>bed};
}
/** A deck spans dry approaches, not a polyline draped down the wet valley. */
export function riverBridgeDeckR11(start:number,end:number,t:number,waterFloor:number,groundFloor:number):number{
 return Math.max(start+(end-start)*clamp(t),waterFloor,groundFloor);
}
/** Reduce the artificial reduction, not the untouched natural relief. */
export function retainedReliefR10(keep:number):number{return 1-.30*(1-clamp(keep));}

/** HF4: the original atlas coastline must NOT become a second bank across
 * a connected mouth. Reconcile the actual bed AND the shared water datum
 * on both sides of that coastline; the optical mask is exported separately.
 * q is measured from the terminal reach (not from the old shoreline).
 * No new channel, global datum or change to a non-terminal reach. */
export function reconcileRiverMouthHF4(section:RiverSection395,rawGround:number,sea:number,q:number,shore:number,depth:number,footprint:number,fade:number,terminal:boolean):RiverSection395&{mouthMask:number}{
 const unchanged={...section,mouthMask:0};
 if(!terminal||q>=1||Math.abs(shore)>=2||fade<=0||depth<=0||footprint<=0)return unchanged;
 const across=1-smooth((Math.max(0,q)-.72)/.28);
 const along=1-smooth((Math.abs(shore)-.75)/1.25);
 const mouthMask=across*along*clamp(fade);
 if(mouthMask<=0)return unchanged;
 // Basin vertices already use the native sea datum, even if the river
 // section API returns a dry marker there. Do not reuse that marker.
 const originalLevel=shore>=0?sea:section.water;
 const water=originalLevel+(sea-originalLevel)*mouthMask;
 // Positive depth at the old zero-depth contour, on land AND water.
 // Do not fill the valley or lower the surrounding terrain.
 const minDepth=Math.max(depth*.55,footprint*.025)*mouthMask;
 const ground=Math.min(rawGround,section.ground,water-minDepth);
 return {ground,water,wet:water>ground,mouthMask};
}

/** HF5: soften only the *basin* incision of small/medium rivers.
 * The wetted core and immediate bank edge remain governed by the existing
 * section law; only the outer cut is raised back towards the untouched relief.
 * retain=0.40 means 60% less incision; retain=0.20 means 80% less incision. */
export function softenRiverBasinHF5(rawGround:number,carvedGround:number,water:number,q:number,fade:number,retain:number):number{
 if(!(retain<1)||retain<=0||fade<=0||q<=0)return carvedGround;
 const incision=Math.max(0,rawGround-carvedGround);if(incision<=0)return carvedGround;
 // Leave the channel and the wet bank edge intact. Relax progressively only
 // across the outer valley walls, where the exaggerated trench is visible.
 const outer=smooth((Math.max(0,q)-.98)/1.12)*clamp(fade);
 if(outer<=0)return carvedGround;
 const keep=1-(1-clamp(retain,.05,1))*outer;
 let ground=rawGround-incision*keep;
 // Never let the softened outer bank collapse below the carved floor, and
 // never build an artificial berm above the untouched terrain.
 ground=Math.min(rawGround,Math.max(carvedGround,ground));
 // Close to the active water edge, keep a small freeboard above the water.
 if(q<1.25)ground=Math.min(ground,water+Math.max(0,rawGround-water)*.92);
 return ground;
}
