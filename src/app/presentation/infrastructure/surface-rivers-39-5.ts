/** 39.5-R1 — geomorphological reconciliation of fluvial channels and naturalized drainage.
 * Coordinates follow the canonical equirectangular atlas (duplicate seam excluded).
 * Priority flood resolves depressions towards existing water; accumulation is a
 * deterministic runoff proxy, not a measured discharge. Visible channels are then
 * routed through distributed coastal outlets and curved without deleting upstream catchments. */
export interface RiverAtlas395 {
 readonly width:number;readonly height:number;readonly surfaceClassMask:Uint8Array;
 readonly elevation:Float32Array;
}
export interface RiverClimate395 {
 readonly surfaceLiquidWaterCoverageFraction01:number|null;
 readonly hasPersistentSurfaceLiquidWater?:boolean|null;
 readonly meanSurfaceTemperatureKelvin:number|null;
 readonly retainedSurfacePressurePascal:number|null;
 readonly waterVaporFraction01:number|null;
}
export interface RiverReach395 {
 readonly from:number;readonly to:number;readonly runoff:number;readonly halfWidth:number;readonly basin:number;readonly bend:number;
 /** 1 is the sea/lake-bound main stem; higher values are tributary tiers. */
 readonly hierarchy:number;
 readonly ax:number;readonly ay:number;readonly mx:number;readonly my:number;readonly bx:number;readonly by:number;
}
export interface RiverNetwork395 {
 readonly span:number;readonly height:number;readonly reaches:readonly RiverReach395[];
 readonly downstream:Int32Array;readonly filled:Float32Array;readonly runoff:Float32Array;
 /** signed distance in atlas cells, positive inside the channel/water corridor */
 channel(u:number,v:number):number;
 sample(u:number,v:number):RiverSample395|null;
}
export interface RiverSample395 {readonly reach:RiverReach395;readonly t:number;readonly distance:number;readonly halfWidth:number;readonly x:number;readonly y:number}
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
const wrap=(x:number,n:number)=>((x%n)+n)%n;
const wrappedDx395=(to:number,from:number,span:number)=>wrap(to-from+span/2,span)-span/2;
/** R11: source-distance taper. Existing reach identities, flux and ordering are untouched. */
const sourceStepsCacheR11=new WeakMap<readonly RiverReach395[],ReadonlyMap<number,number>>();
export function riverSourceStepsR11(reaches:readonly RiverReach395[]):ReadonlyMap<number,number>{
 const cached=sourceStepsCacheR11.get(reaches);if(cached)return cached;
 const steps=new Map<number,number>(),incoming=new Map<number,number>();
 for(const r of reaches){incoming.set(r.from,incoming.get(r.from)??0);incoming.set(r.to,(incoming.get(r.to)??0)+1);}
 const byFrom=new Map(reaches.map(r=>[r.from,r]));
 const queue=[...incoming].filter(([,n])=>n===0).map(([id])=>id);
 for(let k=0;k<queue.length;k++){const id=queue[k]!,r=byFrom.get(id);if(!r)continue;
  steps.set(r.to,Math.max(steps.get(r.to)??0,Math.min(3,(steps.get(id)??0)+1)));
  const left=(incoming.get(r.to)??1)-1;incoming.set(r.to,left);if(!left)queue.push(r.to);
 }
 sourceStepsCacheR11.set(reaches,steps);return steps;
}
export function riverSourceGainR11(steps:number,t:number):number{
 const s=clamp((steps+clamp(t,0,1))/3,0,1);return .14+.86*s*s*(3-2*s);
}
const distanceToSegment395=(x:number,y:number,ax:number,ay:number,bx:number,by:number)=>{
 const dx=bx-ax,dy=by-ay,den=dx*dx+dy*dy;
 const t=den>1e-12?clamp(((x-ax)*dx+(y-ay)*dy)/den,0,1):0;
 return Math.hypot(x-ax-t*dx,y-ay-t*dy);
};
const quadraticPoint395=(t:number,ax:number,ay:number,mx:number,my:number,bx:number,by:number)=>{
 const s=1-t;return [s*s*ax+2*s*t*mx+t*t*bx,s*s*ay+2*s*t*my+t*t*by] as const;
};
function distanceToQuadratic395(x:number,y:number,ax:number,ay:number,mx:number,my:number,bx:number,by:number):{distance:number;t:number}{
 let best=Infinity,bt=0,px=ax,py=ay;
 for(let i=1;i<=8;i++){
  const q=quadraticPoint395(i/8,ax,ay,mx,my,bx,by),d=distanceToSegment395(x,y,px,py,q[0],q[1]);
  if(d<best){best=d;const dx=q[0]-px,dy=q[1]-py;bt=(i-1+clamp(((x-px)*dx+(y-py)*dy)/Math.max(1e-12,dx*dx+dy*dy),0,1))/8;}px=q[0];py=q[1];
 }
 return {distance:best,t:bt};
}
function bend395(from:number,to:number,slope:number,runoff:number,threshold:number,span:number):number{
 const x=(from%span+wrappedDx395(to%span,from%span,span)*.5)*Math.PI*2/span;
 const y=(Math.floor(from/span)+Math.floor(to/span))*.5;
 const wave=.65*Math.sin(x*17+y*.91)+.35*Math.sin(x*31-y*.47);
 return wave*clamp(.24+.075*Math.log2(Math.max(1,runoff/threshold)),.24,.42)*(1-clamp(slope*25,0,.78));
}
function computeReachGeometry395(from:number,to:number,span:number,bend:number){
 const ax=from%span,ay=Math.floor(from/span),bx=ax+wrappedDx395(to%span,ax,span),by=Math.floor(to/span);
 const vx=bx-ax,vy=by-ay,l=Math.hypot(vx,vy)||1;
 const mx=(ax+bx)/2-vy/l*bend,my=(ay+by)/2+vx/l*bend;
 return {ax,ay,mx,my,bx,by};
}
export function riverClimateEligible395(c:RiverClimate395):boolean{
 const t=c.meanSurfaceTemperatureKelvin,p=c.retainedSurfacePressurePascal,l=c.surfaceLiquidWaterCoverageFraction01;
 return l!==null&&l>0&&l<1&&c.hasPersistentSurfaceLiquidWater!==false&&t!==null&&t>=235&&t<=370&&p!==null&&p>=611;
}
class MinHeap395 {
 private readonly ids:number[]=[];
 constructor(private readonly levels:Float32Array){}
 private less(a:number,b:number){return this.levels[a]!<this.levels[b]!||(this.levels[a]===this.levels[b]&&a<b);}
 push(id:number){const a=this.ids;let i=a.length;a.push(id);while(i){const p=(i-1)>>>1;if(!this.less(id,a[p]!))break;a[i]=a[p]!;i=p;}a[i]=id;}
 pop():number|undefined{const a=this.ids;if(!a.length)return undefined;const first=a[0]!,last=a.pop()!;if(a.length){let i=0;while(i*2+1<a.length){let c=i*2+1;if(c+1<a.length&&this.less(a[c+1]!,a[c]!))c++;if(!this.less(a[c]!,last))break;a[i]=a[c]!;i=c;}a[i]=last;}return first;}
}
export function buildRiverNetwork395(a:RiverAtlas395,climate:RiverClimate395):RiverNetwork395|null{
 const span=a.width-1,h=a.height,n=span*h;
 if(!riverClimateEligible395(climate)||!Number.isInteger(span)||!Number.isInteger(h)||span<4||h<3||n>262144||a.surfaceClassMask.length!==a.width*h||a.elevation.length!==n)return null;
 const kind=new Uint8Array(n),filled=new Float32Array(n),downstream=new Int32Array(n).fill(-1),basins=new Int32Array(n).fill(-1),seen=new Uint8Array(n),order:number[]=[];
 const heap=new MinHeap395(filled),queue:number[]=[];
 for(let i=0;i<n;i++){
  const y=Math.floor(i/span),x=i%span;kind[i]=a.surfaceClassMask[y*a.width+x]!;filled[i]=a.elevation[i]!;
  if(!Number.isFinite(filled[i]))return null;
 }
 for(let i=0;i<n;i++)if(kind[i]===1&&basins[i]===-1){queue.length=0;queue.push(i);basins[i]=i;
  for(let k=0;k<queue.length;k++){
   const j=queue[k]!,x=j%span,y=Math.floor(j/span);
   for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]] as const){const yy=y+dy;if(yy<0||yy>=h)continue;const q=yy*span+wrap(x+dx,span);if(kind[q]===1&&basins[q]===-1){basins[q]=i;queue.push(q);}}
  }
 }
 // First drainage pass measures the natural catchments. The second pass
 // consolidates neighbouring coastal exits without dropping the tributaries.
 const waterBasin=basins.slice();
 const eligible=(i:number)=>kind[i]!>=3&&kind[i]!==6;
 const neighbours=(i:number,visit:(j:number,dx:number,dy:number)=>void)=>{
  const x=i%span,y=Math.floor(i/span);
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   if(!dx&&!dy)continue;const yy=y+dy;if(yy<1||yy>=h-1)continue;
   visit(yy*span+wrap(x+dx,span),dx,dy);
  }
 };
 const flood=(outlets:Uint8Array|null)=>{
  downstream.fill(-1);seen.fill(0);basins.set(waterBasin);filled.set(a.elevation);order.length=0;
  for(let i=0;i<n;i++)if(kind[i]===1){filled[i]=0;seen[i]=1;heap.push(i);}
  const drain=(restricted:boolean)=>{
   for(let i=heap.pop();i!==undefined;i=heap.pop()){
    const parent=i;order.push(parent);
    neighbours(parent,(j)=>{
     if(seen[j]||!eligible(j)||(restricted&&kind[parent]===1&&!outlets?.[j]))return;
     seen[j]=1;downstream[j]=parent;basins[j]=basins[parent]!;
     filled[j]=Math.max(a.elevation[j]!,filled[parent]!+0.000001);heap.push(j);
    });
   }
  };
  drain(outlets!==null);
  // Only disconnected islands/land pockets get a fallback outlet, never
  // remove a catchment just because its coast is separated by another biome.
  if(outlets){for(let i=0;i<n;i++)if(kind[i]===1)neighbours(i,(j)=>{
    if(seen[j]||!eligible(j))return;seen[j]=1;downstream[j]=i;basins[j]=basins[i]!;
    filled[j]=Math.max(a.elevation[j]!,.000001);heap.push(j);
   });drain(false);}
 };
 const runoff=new Float32Array(n),mountain=new Float32Array(n);
 const peak=new Int32Array(n).fill(-1),peakChild=new Int32Array(n).fill(-1);
 const moisture=clamp((climate.waterVaporFraction01??.025)*12+.35,.35,1.3);
 const accumulate=()=>{
  runoff.fill(0);mountain.fill(0);peak.fill(-1);peakChild.fill(-1);
  for(const i of order){if(kind[i]===1)continue;const lat=Math.abs((Math.floor(i/span)+.5)/h*2-1);
   const high=clamp((a.elevation[i]!-.48)/.25,0,1);
   runoff[i]=moisture*(kind[i]===4?.12:kind[i]===5?1.15:.66)*(1-.55*lat)*(.25+.75*high);
   mountain[i]=high>.25?runoff[i]!:0;if(mountain[i]!>0)peak[i]=i;
  }
  for(let k=order.length-1;k>=0;k--){const i=order[k]!,p=downstream[i]!;if(p>=0){runoff[p]=runoff[p]!+runoff[i]!;mountain[p]=mountain[p]!+mountain[i]!;
   if(peak[i]!>=0&&(peak[p]!<0||a.elevation[peak[i]!]!>a.elevation[peak[p]!]!)){peak[p]=peak[i]!;peakChild[p]=i;}
  }}
 };
 flood(null);accumulate();
 const coast=order.filter(i=>downstream[i]!>=0&&kind[downstream[i]!]===1).sort((a,b)=>runoff[b]!-runoff[a]!||a-b);
 const outlets=new Uint8Array(n),covered=new Int32Array(n).fill(-1);
 const separation=clamp(Math.round(span/80),3,7);
 for(const i of coast){
  if(covered[i]===basins[i])continue;outlets[i]=1;
  const x=i%span,y=Math.floor(i/span);
  for(let dy=-separation;dy<=separation;dy++)for(let dx=-separation;dx<=separation;dx++){
   if(dx*dx+dy*dy>separation*separation)continue;const yy=y+dy;if(yy<0||yy>=h)continue;
   const j=yy*span+wrap(x+dx,span);
   if(basins[j]===basins[i]&&Math.abs(a.elevation[j]!-a.elevation[i]!)<.12)covered[j]=basins[i]!;
  }
 }
 flood(outlets);
 // Reuse the filled, acyclic field but choose the physically steeper of
 // already lower neighbours. Prefer a pre-existing runoff axis on near ties.
 const initialRunoff=runoff.slice(),rank=new Int32Array(n).fill(-1);
 for(let k=0;k<order.length;k++)rank[order[k]!]=k;
 for(const i of order){if(downstream[i]!<0)continue;let best=downstream[i]!,score=-Infinity;
  neighbours(i,(j,dx,dy)=>{
   if(!seen[j]||rank[j]!>=rank[i]!||filled[j]!>=filled[i]!||basins[j]!==basins[i]||(kind[j]===1&&!outlets[i]&&j!==downstream[i]))return;
   const gradient=(filled[i]!-filled[j]!)/Math.hypot(dx,dy);
   const value=gradient*(1+.12*Math.log1p(initialRunoff[j]!))+.00000015*Math.log1p(initialRunoff[j]!);
   if(value>score){best=j;score=value;}
  });downstream[i]=best;
 }
 accumulate();
 // R7: construct complete named branches from water receivers upstream.
 // No deletion of individual reaches after a branch is accepted.
 const reaches:RiverReach395[]=[];
 const threshold=clamp(n/18000,1.4,8),kept=new Uint8Array(n),tier=new Uint8Array(n);
 const firstChild=new Int32Array(n).fill(-1),sibling=new Int32Array(n).fill(-1);
 const length=new Uint32Array(n),bestChild=new Int32Array(n).fill(-1);
 for(let k=order.length-1;k>=0;k--){const i=order[k]!,p=downstream[i]!;if(p<0)continue;
  sibling[i]=firstChild[p]!;firstChild[p]=i;
  if(length[i]===0)length[i]=1;
  const old=bestChild[p]!;
  // Prefer a long headwater with meaningful contributing area, not simply
  // the first neighbour visited by priority flood.
  const score=(j:number)=>(length[j]!+1)*Math.sqrt(Math.max(.01,runoff[j]!))*(mountain[j]!>0?1:.45);
  if(old<0||score(i)>score(old)){bestChild[p]=i;length[p]=length[i]!+1;}
 }
 const trace=(start:number)=>{const path:number[]=[];for(let q=start;q>=0&&!kept[q];q=bestChild[q]!)path.push(q);return path;};
 // Reject entire competing branches if they shadow a retained channel for
 // several consecutive cells. Check their routes, not just their sources.
 const spacing=clamp(Math.round(span/55),3,6);
 const shadows=(path:readonly number[],joining:boolean)=>{
  let consecutive=0,total=0;const limit=path.length;
  for(let k=joining?Math.min(2,path.length):0;k<limit;k++){
   const i=path[k]!,p=downstream[i]!;if(p<0)continue;
   const x=i%span,y=Math.floor(i/span),vx=wrappedDx395(p%span,x,span),vy=Math.floor(p/span)-y;
   let parallel=false;
   for(let dy=-spacing;dy<=spacing&&!parallel;dy++)for(let dx=-spacing;dx<=spacing;dx++){
    const yy=y+dy;if(yy<0||yy>=h||dx*dx+dy*dy>spacing*spacing||(!dx&&!dy))continue;
    const j=yy*span+wrap(x+dx,span);if(!kept[j])continue;const q=downstream[j]!;if(q<0)continue;
    const wx=wrappedDx395(q%span,j%span,span),wy=Math.floor(q/span)-yy;
    const dot=Math.abs(vx*wx+vy*wy)/(Math.hypot(vx,vy)*Math.hypot(wx,wy));
    const side=Math.abs(dx*vy-dy*vx)/(Math.hypot(dx,dy)*Math.hypot(vx,vy));
    if(dot>=.70&&side>=.65){parallel=true;break;}
   }
   if(parallel){total++;consecutive++;if(consecutive>=3)return true;}else consecutive=0;
  }
  return total>=3&&total>Math.max(1,path.length-(joining?2:0))*.4;
 };
 const add=(path:readonly number[],level:number)=>{for(const i of path){kept[i]=1;tier[i]=level;}};
 const mouths=order.filter(i=>downstream[i]!>=0&&kind[downstream[i]!]===1&&length[i]!>=3&&mountain[i]!>0)
   .sort((a,b)=>runoff[b]!-runoff[a]!||length[b]!-length[a]!||a-b);
 const retainedMouths:number[]=[];
 for(const i of mouths){
  if(runoff[i]!<threshold*2&&retainedMouths.some(j=>basins[i]===basins[j]))continue;
  const x=i%span,y=Math.floor(i/span);
  if(retainedMouths.some(j=>Math.hypot(wrappedDx395(j%span,x,span),Math.floor(j/span)-y)<spacing*2))continue;
  const path=trace(i);if(path.length<3||shadows(path,false))continue;
  add(path,1);retainedMouths.push(i);
 }
 // Branches are grown from an accepted receiver. They cannot end on dry land.
 // Multi-pass allows tributaries of tributaries; no global headwater cap.
 for(let level=2;level<=4;level++){
  const candidates:number[]=[];
  for(const i of order){if(!kept[i]||tier[i]!==level-1)continue;
   for(let j=firstChild[i]!;j>=0;j=sibling[j]!)if(!kept[j]&&length[j]!>=4&&mountain[j]!>0&&runoff[j]!>=threshold*.65)candidates.push(j);
  }
  candidates.sort((a,b)=>runoff[b]!-runoff[a]!||length[b]!-length[a]!||a-b);
  for(const j of candidates){if(kept[j])continue;const path=trace(j);if(path.length<4||shadows(path,true))continue;add(path,level);}
 }
 // Width grows along each connected branch. Only main stems meet the sea.
 // Distinct tiers keep tributaries visibly smaller without subpixel widths.
 const widths=new Float32Array(n);
 for(let k=order.length-1;k>=0;k--){const i=order[k]!,p=downstream[i]!;if(!kept[i]||p<0)continue;
  const flux=Math.max(1,runoff[i]!/threshold),f=clamp(Math.log2(flux)/7,0,1),level=tier[i]!;
  const natural=level===1?.055+.125*f:level===2?.030+.038*f:level===3?.021+.023*f:.017+.015*f;
  widths[i]=Math.max(widths[i]!,natural);
  if(kept[p])widths[p]=Math.max(widths[p]!,widths[i]!*(tier[p]!<level?1.22:1));
  else widths[i]=Math.max(widths[i]!,.13);
 }
 for(const i of order){const p=downstream[i]!;if(p<0||!kept[i])continue;
  const halfWidth=widths[i]!,outlet=kind[p]===1;
  const bend=bend395(i,p,filled[i]!-filled[p]!,runoff[i]!,threshold,span)*(outlet ? .55 : 1);
  const r={from:i,to:p,runoff:runoff[i]!,halfWidth,basin:basins[i]!,bend,hierarchy:tier[i]!,...computeReachGeometry395(i,p,span,bend)};
  reaches.push(r);
 }
 if(!reaches.length)return null;
 return {span,height:h,reaches,downstream,filled,runoff,...riverSampler398(span,h,reaches)};
}
/** Rehydrate the exact original reach sampler from the canonical immutable catalog. */
export function riverSampler398(span:number,h:number,reaches:readonly RiverReach395[]):Pick<RiverNetwork395,'channel'|'sample'>{
 const buckets=new Map(reaches.map(r=>[r.from,r]));
 const sourceStepsR11=riverSourceStepsR11(reaches);
 const sample=(u:number,v:number):RiverSample395|null=>{
  if(!Number.isFinite(u)||!Number.isFinite(v)||v<0||v>1)return null;
  const x=wrap(u,1)*span,y=v*h-.5,ix=Math.round(x),iy=Math.round(y);let best:RiverSample395|null=null,bestSigned=-1.2;
  for(let dy=-2;dy<=2;dy++){const row=iy+dy;if(row<0||row>=h)continue;
   for(let dx=-2;dx<=2;dx++){
    const col=ix+dx,r=buckets.get(row*span+wrap(col,span));if(!r)continue;
    const shift=col-r.ax,ax=r.ax+shift,mx=r.mx+shift,bx=r.bx+shift;
    if(x<Math.min(ax,mx,bx)-.8||x>Math.max(ax,mx,bx)+.8||y<Math.min(r.ay,r.my,r.by)-.8||y>Math.max(r.ay,r.my,r.by)+.8)continue;
    let px=ax,py=r.ay;
    for(let k=1;k<=8;k++){
     const q=quadraticPoint395(k/8,ax,r.ay,mx,r.my,bx,r.by),vx=q[0]-px,vy=q[1]-py;
     const f=clamp(((x-px)*vx+(y-py)*vy)/Math.max(1e-12,vx*vx+vy*vy),0,1);
     const cx=px+vx*f,cy=py+vy*f,t=(k-1+f)/8,d=Math.hypot(x-cx,y-cy);
     const next=buckets.get(r.to),nominal=r.halfWidth+(next?next.halfWidth-r.halfWidth:0)*t*t*t;
     // A short branch still reaches its receptor continuously. At a confluence
     // the receiver owns the wetted overlap, not a second wide source.
     const width=nominal*riverSourceGainR11(sourceStepsR11.get(r.from)??0,t);
     const signed=width-d;
     if(signed>bestSigned){bestSigned=signed;best={reach:r,t,distance:d,halfWidth:width,x:cx,y:cy};}
     px=q[0];py=q[1];
    }
   }
  }return best;
 };
 const channel=(u:number,v:number)=>{const s=sample(u,v);return s?s.halfWidth-s.distance:-1;};
 return {channel,sample};
}
/** Overlay only display RGB, retaining the canonical semantic/settlement atlas.
 * Rasterize the visible dendritic network sparsely; never scan the whole planet. */
export function riverAlbedo395(base:Uint8Array,width:number,height:number,network:RiverNetwork395|null,wet?:(u:number,v:number)=>boolean,restore?:number[]):Uint8Array{
 if(!network||!network.reaches.length)return base;
 const data=new Uint8Array(base),span=width-1,sx=span/network.span,sy=height/network.height;
 const coverage=new Map<number,number>();
 const sourceStepsR11=riverSourceStepsR11(network.reaches);
 for(const r of network.reaches){
  // Every retained branch is connected; never hide intermediate reaches.
  const ax=r.ax*sx,ay=(r.ay+.5)*sy-.5,mx=r.mx*sx,my=(r.my+.5)*sy-.5,bx=r.bx*sx,by=(r.by+.5)*sy-.5;
  const half=Math.max(.08,r.halfWidth*Math.min(sx,sy)),margin=half+.55;
  const minX=Math.floor(Math.min(ax,mx,bx)-margin),maxX=Math.ceil(Math.max(ax,mx,bx)+margin),minY=Math.floor(Math.min(ay,my,by)-margin),maxY=Math.ceil(Math.max(ay,my,by)+margin);
  for(let j=Math.max(0,minY);j<=Math.min(height-1,maxY);j++)for(let i=minX;i<=maxX;i++){
   const hit=distanceToQuadratic395(i,j,ax,ay,mx,my,bx,by),gain=riverSourceGainR11(sourceStepsR11.get(r.from)??0,hit.t);
   const alpha=clamp(Math.max(.035,half*gain)+.48-hit.distance,0,1)*(.46+.40*clamp(r.halfWidth*gain/.15,0,1));
   if(alpha<=0)continue;const col=wrap(i,span),key=j*width+col;coverage.set(key,Math.max(coverage.get(key)??0,alpha));
  }
 }
 for(const [i,alpha] of coverage){
  const x=i%width,y=Math.floor(i/width);if(wet?.(x/span,(y+.5)/height))continue;const p=i*4;
  if(restore)restore.push(i,(base[p]!|(base[p+1]!<<8)|(base[p+2]!<<16)|(base[p+3]!<<24))>>>0);
  for(let c=0;c<3;c++)data[p+c]=Math.round(data[p+c]!*(1-alpha)+[30,91,117][c]!*alpha);
  if(x===0){const seam=y*width+span,j=seam*4;if(restore)restore.push(seam,(base[j]!|(base[j+1]!<<8)|(base[j+2]!<<16)|(base[j+3]!<<24))>>>0);data.set(data.subarray(p,p+4),j);}
 }
 return data;
}
export function riverDirectionChannel395(network:RiverNetwork395,x:number,y:number,z:number,flipY:boolean):number{
 const l=Math.hypot(x,y,z);if(!l)return -1;
 const u=wrap(Math.atan2(z,-x)/(2*Math.PI),1),v=.5+Math.asin(clamp(y/l,-1,1))/Math.PI;
 return network.channel(u,flipY?1-v:v);
}

export function riverDirectionSample395(network:Pick<RiverNetwork395,'sample'>,x:number,y:number,z:number,flipY:boolean):RiverSample395|null{
 const l=Math.hypot(x,y,z);if(!l)return null;
 const u=wrap(Math.atan2(z,-x)/(2*Math.PI),1),v=.5+Math.asin(clamp(y/l,-1,1))/Math.PI;
 return network.sample(u,flipY?1-v:v);
}

/** Recover the untinted terrain albedo on demand; no second full orbital atlas in cache. */
export function restoreRiverGroundAlbedo395(display:Uint8Array|Uint8ClampedArray,restore:Uint32Array):Uint8Array{
 const clean=new Uint8Array(display);
 for(let i=0;i+1<restore.length;i+=2){const p=restore[i]!*4,rgb=restore[i+1]!;if(p+3>=clean.length)continue;clean[p]=rgb&255;clean[p+1]=(rgb>>>8)&255;clean[p+2]=(rgb>>>16)&255;clean[p+3]=rgb>>>24;}
 return clean;
}
