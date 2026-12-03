/** Screen-space, bounded layout. No scene raycasts, no DOM per label. */
export interface Orbvis2LabelCandidate {
 readonly id:string;readonly title:string;readonly x:number;readonly y:number;readonly depth:number;
 readonly radius:number;readonly priority:number;readonly eligible:boolean;
}
export interface Orbvis2LabelPlacement {readonly id:string;readonly title:string;readonly x:number;readonly y:number;readonly width:number;readonly height:number;}
export function orbvis2PlaceLabels(candidates:readonly Orbvis2LabelCandidate[],width:number,height:number,
 measure:(title:string)=>number,previous:ReadonlySet<string>,budget:number):readonly Orbvis2LabelPlacement[]{
 const valid=candidates.filter(c=>Number.isFinite(c.x+c.y+c.depth+c.radius)&&c.depth>0&&c.radius>=0);
 const ranked=valid.filter(c=>c.eligible&&c.x>=0&&c.x<=width&&c.y>=0&&c.y<=height)
  .sort((a,b)=>(b.priority+(previous.has(b.id)?2:0))-(a.priority+(previous.has(a.id)?2:0))||a.depth-b.depth||a.id.localeCompare(b.id));
 const placed:Orbvis2LabelPlacement[]=[];
 // Bounded number of layout attempts even in a crowded view. All visible solids
 // remain eligible as occluders, including those with no displayed label.
 const attempts=Math.min(ranked.length,Math.max(128,budget*8));
 for(let i=0;i<attempts;i++){if(placed.length>=budget)break;const c=ranked[i]!;
  // Conservative disk-centre occlusion; only an actually closer solid may hide a label.
  if(valid.some(o=>o.id!==c.id&&o.depth< c.depth&&o.radius>0&&Math.hypot(o.x-c.x,o.y-c.y)+Math.min(c.radius,2)<o.radius))continue;
  const w=Math.min(width-4,Math.ceil(measure(c.title))+10),h=17;
  if(w<=0)continue;
  const d=Math.min(45,Math.max(6,c.radius+4));
  for(const [x,y] of [[c.x-w/2,c.y+d],[c.x-w/2,c.y-d-h],[c.x+d,c.y-h/2],[c.x-d-w,c.y-h/2]] as const){
   if(x<2||y<2||x+w>width-2||y+h>height-2)continue;
   if(placed.some(p=>x<p.x+p.width+3&&x+w+3>p.x&&y<p.y+p.height+3&&y+h+3>p.y))continue;
   placed.push({id:c.id,title:c.title,x,y,width:w,height:h});break;
  }
 }
 return placed;
}
export class Orbvis2LabelOverlay {
 private canvas:HTMLCanvasElement|null=null;
 private previous=new Set<string>();
 private readonly widths=new Map<string,number>();
 constructor(private readonly hostCanvas:HTMLCanvasElement){}
 draw(candidates:readonly Orbvis2LabelCandidate[]):void {
  const w=this.hostCanvas.clientWidth,h=this.hostCanvas.clientHeight;
  if(w<=0||h<=0)return;
  if(!this.canvas){const parent=this.hostCanvas.parentElement;if(!parent)return;
   this.canvas=this.hostCanvas.ownerDocument.createElement('canvas');this.canvas.className='system-scene__labels-orbvis2';this.canvas.setAttribute('aria-hidden','true');Object.assign(this.canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'2'});parent.appendChild(this.canvas);}
  const canvas=this.canvas;const ratio=Math.min(2,this.hostCanvas.ownerDocument.defaultView?.devicePixelRatio??1);
  const pw=Math.max(1,Math.round(w*ratio)),ph=Math.max(1,Math.round(h*ratio));
  if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
  const ctx=canvas.getContext('2d');if(!ctx)return;
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);ctx.font='11px monospace';ctx.textBaseline='middle';
  const placements=orbvis2PlaceLabels(candidates,w,h,t=>{let v=this.widths.get(t);if(v===undefined){v=ctx.measureText(t).width;this.widths.set(t,v);}return v;},this.previous,w<500?14:w<900?24:40);
  this.previous.clear();for(const p of placements){this.previous.add(p.id);ctx.fillStyle='rgba(4,17,26,.84)';ctx.fillRect(p.x,p.y,p.width,p.height);ctx.strokeStyle='rgba(112,204,229,.5)';ctx.strokeRect(p.x+.5,p.y+.5,p.width-1,p.height-1);ctx.fillStyle='#b9e8f7';ctx.fillText(p.title,p.x+5,p.y+p.height/2,p.width-10);}
 }
 clear():void {this.canvas?.remove();this.canvas=null;this.previous.clear();this.widths.clear();}
}
