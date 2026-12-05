import type { Object3D, PerspectiveCamera } from 'three';

/** Local coordinates of the rendered cargo instance, not a second orbital model. */
export interface DysonShipMarker {
  x: number; y: number; z: number;
  visible: boolean; docked: boolean;
}
export interface DysonShipMarkerPlacement { x: number; y: number; docked: boolean; }
type Matrix = ArrayLike<number>;
type Point = Readonly<{x:number;y:number;z:number}>;
function affine(p:Point,m:Matrix):Point {
  return {x:m[0]!*p.x+m[4]!*p.y+m[8]!*p.z+m[12]!,
    y:m[1]!*p.x+m[5]!*p.y+m[9]!*p.z+m[13]!,
    z:m[2]!*p.x+m[6]!*p.y+m[10]!*p.z+m[14]!};
}

/** Project an actual visible instance using the current camera. Do not mark
 * hidden routes, objects behind the camera or outside the view frustum. */
export function projectDysonShipMarker(marker:Readonly<DysonShipMarker>,model:Matrix,view:Matrix,projection:Matrix,
  width:number,height:number,edgeMarginPx=0):DysonShipMarkerPlacement|null {
  if(!marker.visible||!(width>0&&height>0))return null;
  const {x,y,z}=affine(affine(marker,model),view);
  const w=projection[3]!*x+projection[7]!*y+projection[11]!*z+projection[15]!;
  if(!(w>0)||z>=0)return null;
  const nx=(projection[0]!*x+projection[4]!*y+projection[8]!*z+projection[12]!)/w;
  const ny=(projection[1]!*x+projection[5]!*y+projection[9]!*z+projection[13]!)/w;
  const nz=(projection[2]!*x+projection[6]!*y+projection[10]!*z+projection[14]!)/w;
  if(!Number.isFinite(nx+ny+nz)||Math.abs(nx)>1+2*edgeMarginPx/width||Math.abs(ny)>1+2*edgeMarginPx/height||Math.abs(nz)>1)return null;
  return {x:(nx+1)*width/2,y:(1-ny)*height/2,docked:marker.docked};
}

/** Pick the same projected circle/diamond that was drawn, in CSS pixels.
 * Prefer the nearest marker centre; break overlaps by camera depth. */
export function pickDysonShipMarker(markers:readonly DysonShipMarker[],model:Matrix,view:Matrix,projection:Matrix,
  width:number,height:number,x:number,y:number,selectedIndex=-1):number|null {
  let best:number|null=null, distance=Infinity, depth=Infinity;
  for(const [i,marker] of markers.entries()){
    const p=projectDysonShipMarker(marker,model,view,projection,width,height,i===selectedIndex?17:12);if(!p)continue;
    const d=Math.hypot(p.x-x,p.y-y);if(d>(i===selectedIndex?17:12))continue;
    const z=-affine(affine(marker,model),view).z;
    if(d<distance || (d===distance && z<depth)){best=i;distance=d;depth=z;}
  }
  return best;
}

/** A single non-interactive canvas. Markers are navigational locators, not
 * depth-tested geometry: a ship behind a solid can still be located on screen.
 * No additional lights or meshes. Picking is delegated to the scene canvas. */
export class DysonShipMarkerOverlay {
  private canvas:HTMLCanvasElement|null=null;
  constructor(private readonly host:HTMLCanvasElement){}
  draw(markers:readonly DysonShipMarker[],root:Object3D,camera:PerspectiveCamera,selectedIndex=-1,all=true):void {
    const width=this.host.clientWidth,height=this.host.clientHeight;
    if(!(width>0&&height>0)){this.clear();return;}
    if(!this.canvas){
      const parent=this.host.parentElement;if(!parent)return;
      this.canvas=this.host.ownerDocument.createElement('canvas');
      this.canvas.className='system-scene__dyson-ship-markers';
      this.canvas.setAttribute('aria-hidden','true');
      Object.assign(this.canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'2'});
      parent.appendChild(this.canvas);
    }
    const canvas=this.canvas,ratio=Math.min(2,this.host.ownerDocument.defaultView?.devicePixelRatio??1);
    const pw=Math.max(1,Math.round(width*ratio)),ph=Math.max(1,Math.round(height*ratio));
    if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
    const ctx=canvas.getContext('2d');if(!ctx)return;
    ctx.setTransform(pw/width,0,0,ph/height,0,0);ctx.clearRect(0,0,width,height);
    root.updateWorldMatrix(true,false);camera.updateMatrixWorld(true);
    // Paint the selected locator last: overlapping fleets must never erase
    // its ring. Let the canvas clip partial circles at the viewport edge.
    const order=markers.map((_,i)=>i).filter(i=>i!==selectedIndex);
    if(selectedIndex>=0&&selectedIndex<markers.length)order.push(selectedIndex);
    for(const i of order){
      const marker=markers[i]!;
      if(!all && i!==selectedIndex)continue;
      const p=projectDysonShipMarker(marker,root.matrixWorld.elements,camera.matrixWorldInverse.elements,camera.projectionMatrix.elements,width,height,i===selectedIndex?17:12);
      if(!p)continue;
      const {x,y,docked}=p;
      ctx.beginPath();
      if(docked){ctx.moveTo(x,y-10);ctx.lineTo(x+10,y);ctx.lineTo(x,y+10);ctx.lineTo(x-10,y);ctx.closePath();}
      else{ctx.arc(x,y,10,0,2*Math.PI);}
      ctx.strokeStyle='rgba(2,7,13,.9)';ctx.lineWidth=4;ctx.stroke();
      ctx.strokeStyle=docked?'#ffc278':'#70ddff';ctx.lineWidth=i===selectedIndex?2.5:1.5;ctx.stroke();
      if(i===selectedIndex){ctx.beginPath();ctx.arc(x,y,15,0,2*Math.PI);ctx.strokeStyle='#e3f7ff';ctx.lineWidth=1;ctx.stroke();}
    }
  }
  clear():void{this.canvas?.remove();this.canvas=null;}
}
