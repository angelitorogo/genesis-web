/** AQUA.1: reconstruction only. All lengths are in the colony's scene units. */
export interface Aqua1Mask {readonly width:number;readonly height:number;readonly mask:Uint8Array}
export interface Aqua1Point {readonly x:number;readonly y:number;readonly z:number}
export type Aqua1Class='LAND'|'COAST'|'MIXED'|'SHALLOW'|'DEEP';
const clamp=(v:number,a:number,b:number):number=>Math.max(a,Math.min(b,v));
export function aqua1AtlasSampler(atlas:Aqua1Mask):((u:number,v:number)=>number)|null{
 const {width,height,mask}=atlas,span=width-1;
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<2||height<2||
  (mask.length!==width*height&&mask.length!==span*height)||!mask.includes(1))return null;
 const stride=mask.length===width*height?width:span;
 const wrap=(x:number)=>((x%span)+span)%span;
 const wet=(x:number,y:number)=>mask[clamp(y,0,height-1)*stride+wrap(x)]===1;
 const cache=new Map<number,number>();
 const signed=(x:number,y:number):number=>{
  x=wrap(x);y=clamp(y,0,height-1);const i=y*span+x;
  const old=cache.get(i);if(old!==undefined)return old;
  const water=wet(x,y);let distance=5;
  for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
   const d=Math.hypot(dx,dy);if(d>=distance||d===0||wet(x+dx,y+dy)===water)continue;
   distance=d;
  }
  const value=(water?1:-1)*Math.max(.5,distance-.5);cache.set(i,value);return value;
 };
 return (u,v)=>{
  const x=(((u%1)+1)%1)*span,y=clamp(v,0,1)*height-.5;
  const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
  return (signed(i,j)*(1-a)+signed(i+1,j)*a)*(1-b)+(signed(i,j+1)*(1-a)+signed(i+1,j+1)*a)*b;
 };
}
/** Local curved equipotential: flat tangent, no terrain displacement. */
export function aqua1SeaLevel(x:number,z:number,centre:Aqua1Point,radius:number,offset:number):number{
 const r2=(x-centre.x)**2+(z-centre.z)**2;
 const root=Math.sqrt(Math.max(0,radius*radius-r2));
 return centre.y+radius-r2/Math.max(radius+root,1e-20)+offset;
}
/** Bed sign follows the atlas; relief cannot raise a submerged vertex above sea. */
export function aqua1BedHeight(level:number,shore:number,relief:number,footprint:number):number{
 const scale=Math.max(0,footprint),h=Math.max(0,relief);
 if(shore>=0)return level-scale*Math.min(18,shore*(1.4+Math.min(3,h*.3)));
 return level+scale*Math.min(1,-shore*.9)*(.16+h);
}
export function aqua1Classify(centre:number,samples:readonly number[]):Aqua1Class{
 const anyWet=samples.some(s=>s>0),anyLand=samples.some(s=>s<=0);
 if(anyWet&&anyLand)return 'MIXED';
 if(centre>0)return centre<1.6?'SHALLOW':'DEEP';
 return anyWet||centre>-.8?'COAST':'LAND';
}
export interface Aqua1Bounds {readonly minX:number;readonly maxX:number;readonly minZ:number;readonly maxZ:number;readonly minY:number}
export interface Aqua1Support {readonly x:number;readonly z:number;readonly bottom:number;readonly top:number;readonly floating:boolean}
export interface Aqua1Deck {readonly bounds:Aqua1Bounds;readonly top:number;readonly thickness:number;readonly lift:number;readonly supports:readonly Aqua1Support[];readonly floating:boolean}
export function aqua1Deck(bounds:Aqua1Bounds,footprint:number,level:(x:number,z:number)=>number,
 bed:(x:number,z:number)=>number|null,advanced:boolean):Aqua1Deck|null{
 if(!Object.values(bounds).every(Number.isFinite)||!Number.isFinite(footprint)||footprint<=0||bounds.maxX<=bounds.minX||bounds.maxZ<=bounds.minZ)return null;
 const margin=footprint*.075, b={...bounds,minX:bounds.minX-margin,maxX:bounds.maxX+margin,minZ:bounds.minZ-margin,maxZ:bounds.maxZ+margin};
 const width=b.maxX-b.minX,depth=b.maxZ-b.minZ;
 const nx=clamp(Math.ceil(width/(footprint*.48)),2,9),nz=clamp(Math.ceil(depth/(footprint*.48)),2,9);
 const points:{x:number;z:number;level:number;ground:number}[]=[];
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const x=b.minX+width*(.08+.84*i/(nx-1)),z=b.minZ+depth*(.08+.84*j/(nz-1));
  const l=level(x,z),g=bed(x,z);if(g===null||!Number.isFinite(g)||!Number.isFinite(l))return null;
  points.push({x,z,level:l,ground:g});
 }
 const thickness=footprint*.075;
 const top=Math.max(...points.map(p=>Math.max(p.level,p.ground)),bounds.minY)+footprint*(advanced?.26:.20)+thickness;
 const floating=points.every(p=>p.ground<p.level-footprint*5)&&points.every(p=>p.ground<p.level-footprint*.6);
 const supports=points.map(p=>({x:p.x,z:p.z,top:top-thickness,
  bottom:floating?Math.max(p.ground,p.level-footprint*.65):p.ground-footprint*.008,floating}));
 return {bounds:b,top,thickness,lift:top-bounds.minY,supports,floating};
}
/** Beer–Lambert optical proxy; no inference of physical water chemistry. */
export function aqua1Opacity(depthFootprints:number,viewCosine:number):number{
 return 1-Math.exp(-Math.max(0,depthFootprints)*1.7/Math.max(.12,Math.abs(viewCosine)));
}
export function aqua1TimePhase(astronomicalSeconds:number):number{
 return Number.isFinite(astronomicalSeconds)?((astronomicalSeconds%86400)+86400)%86400:0;
}

/** A piece crossing the shoreline needs support even if its centre is dry. */
export function aqua1WetFootprint(bounds:Aqua1Bounds,shore:(x:number,z:number)=>number):boolean{
 for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){
  const x=bounds.minX+(bounds.maxX-bounds.minX)*i/4,z=bounds.minZ+(bounds.maxZ-bounds.minZ)*j/4;
  if(shore(x,z)>0)return true;
 }
 return false;
}
export function aqua1BoundsUnion(parts:readonly Aqua1Bounds[]):Aqua1Bounds|null{
 if(!parts.length)return null;
 return {minX:Math.min(...parts.map(p=>p.minX)),maxX:Math.max(...parts.map(p=>p.maxX)),
  minZ:Math.min(...parts.map(p=>p.minZ)),maxZ:Math.max(...parts.map(p=>p.maxZ)),minY:Math.min(...parts.map(p=>p.minY))};
}
/** Tiled partial deck. Every selected architectural footprint is covered;
 * disjoint wet modules do not turn an entire coast into a single pier. */
export function aqua1DeckTiles(parts:readonly Aqua1Bounds[],deck:Aqua1Deck,footprint:number,mixed:boolean):readonly Aqua1Bounds[]{
 if(!mixed)return [deck.bounds];
 const b=deck.bounds,step=Math.max(footprint*.15,(b.maxX-b.minX)/24,(b.maxZ-b.minZ)/24),tiles:Aqua1Bounds[]=[];
 const nx=Math.ceil((b.maxX-b.minX)/step),nz=Math.ceil((b.maxZ-b.minZ)/step);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const minX=b.minX+i*step,maxX=Math.min(b.maxX,minX+step),minZ=b.minZ+j*step,maxZ=Math.min(b.maxZ,minZ+step);
  if(parts.some(p=>minX<p.maxX+footprint*.025&&maxX>p.minX-footprint*.025&&minZ<p.maxZ+footprint*.025&&maxZ>p.minZ-footprint*.025))
   tiles.push({minX,maxX,minZ,maxZ,minY:b.minY});
 }
 return tiles;
}

/** Bounded connected-component classification, exclusively presentational.
 * Small disconnected water/land patches are inland water / islands; a large
 * component is left generic. Longitude wraps, latitude does not. */
export function aqua1AtlasRegion(atlas:Aqua1Mask,u:number,v:number):'INLAND_WATER'|'OPEN_WATER'|'ISLAND'|'LAND_MASS'{
 const span=atlas.width-1,h=atlas.height;
 const stride=atlas.mask.length===atlas.width*h?atlas.width:span;
 const wrap=(x:number)=>((x%span)+span)%span;
 const x=wrap(Math.round((((u%1)+1)%1)*span)),y=clamp(Math.round(v*h-.5),0,h-1);
 const isWater=(i:number)=>atlas.mask[Math.floor(i/span)*stride+i%span]===1;
 const first=y*span+x,water=isWater(first),queue=[first],seen=new Set<number>(queue);
 const limit=Math.max(16,Math.min(4096,Math.floor(span*h*.012)));
 let enclosed=true;
 for(let k=0;k<queue.length;k++){
  if(queue.length>limit){enclosed=false;break;}
  const i=queue[k]!,row=Math.floor(i/span),col=i%span;
  for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]] as const){
   const yy=row+dy;if(yy<0||yy>=h)continue;
   const j=yy*span+wrap(col+dx);
   if(seen.has(j)||isWater(j)!==water)continue;
   seen.add(j);queue.push(j);
  }
 }
 return water?(enclosed?'INLAND_WATER':'OPEN_WATER'):(enclosed?'ISLAND':'LAND_MASS');
}
