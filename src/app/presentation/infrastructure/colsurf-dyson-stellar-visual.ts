/** DYSON.6-HF5: read-only, low angular resolution projection of installed Dyson cells.
 * Uses the same design, layer radii and orientation as the system renderer.
 * No change to stellar irradiance, atmospheric optics, or astronomical time. */
import * as THREE from 'three';
import {createDysonDesign,DYSON_BASE_RADIUS,type DysonLayer} from '../laboratory/dyson/dyson-laboratory-design';
import {dysonSceneLayerScales,type DysonScaleScene,type SystemSceneDysonPlan} from '../system/system-scene-dyson';

export interface ColsurfDysonLayer {
  readonly layer:DysonLayer;
  readonly radiusInStars:number;
}
export type ColsurfDysonSky=ReadonlyMap<string,readonly ColsurfDysonLayer[]>;
export const EMPTY_COLSURF_DYSON_SKY:ColsurfDysonSky=new Map();
export function colsurfDysonSky(snapshot:DysonScaleScene & {readonly visualDysonPlans?:readonly SystemSceneDysonPlan[]}):ColsurfDysonSky {
  const result=new Map<string,readonly ColsurfDysonLayer[]>();
  for(const star of snapshot.stars){
    const plans=snapshot.visualDysonPlans?.filter(p=>p.hostStarId===star.id)??[];
    if(!plans.length)continue;
    const layers:DysonLayer[]=[];
    let offset=0;
    for(const plan of plans){
      for(const layer of createDysonDesign(plan.design))layers.push({...layer,radius:layer.radius+offset});
      const last=layers.at(-1);
      if(last)offset=last.radius+Math.max(1.5,last.radius*.22)-DYSON_BASE_RADIUS;
    }
    const scales=dysonSceneLayerScales(snapshot,star.id,layers.map(l=>l.radius));
    if(!scales)continue;
    const installed=layers.flatMap((layer,i)=>layer.layout.installed.length?[{layer,radiusInStars:layer.radius*scales[i]!/star.radiusScene}]:[]);
    if(installed.length)result.set(star.id,installed);
  }
  return result;
}

const SIZE=256;
export interface ColsurfDysonProjection {
  readonly pixels:Uint8Array<ArrayBuffer>;
  readonly size:number;
  readonly extentInStars:number;
  readonly up:THREE.Vector3;
}
/** Rasterize the actual installed cells, including gaps and inclined rings.
 * Rear cells cannot cover the photosphere. Keep their visible limbs. A
 * stable in-world basis prevents the pattern from rotating with the camera. */
export function projectColsurfDyson(layers:readonly ColsurfDysonLayer[],direction:THREE.Vector3):ColsurfDysonProjection {
  const sight=direction.clone().normalize();
  const right=new THREE.Vector3().crossVectors(sight,Math.abs(sight.y)>.98?new THREE.Vector3(0,0,1):new THREE.Vector3(0,1,0)).normalize();
  const up=new THREE.Vector3().crossVectors(right,sight).normalize();
  const extentInStars=Math.max(1,...layers.map(l=>l.radiusInStars))*1.13;
  const pixels=new Uint8Array(SIZE*SIZE*4);
  const depth=new Float32Array(SIZE*SIZE);depth.fill(Infinity);
  const scale=SIZE/(2*extentInStars);
  const draw=(x:number,y:number,z:number,rgb:readonly number[])=>{
    if(x<0||y<0||x>=SIZE||y>=SIZE)return;
    const sx=(x+.5-SIZE/2)/scale,sy=(y+.5-SIZE/2)/scale;
    if(z>0&&sx*sx+sy*sy<1)return;
    const i=y*SIZE+x;if(z>=depth[i]!)return;
    depth[i]=z;pixels[i*4]=rgb[0]!;pixels[i*4+1]=rgb[1]!;pixels[i*4+2]=rgb[2]!;pixels[i*4+3]=255;
  };
  for(const {layer,radiusInStars} of layers){
    const tilt=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),layer.tilt);
    const node=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),layer.node);
    const point=(p:readonly number[])=>{
      const v=new THREE.Vector3(p[0],p[1]!*layer.width,p[2]);
      if(layer.variant!=='CLASSIC'||layer.style!=='HUMANOID')v.normalize();
      v.multiplyScalar(radiusInStars).applyQuaternion(tilt).applyQuaternion(node);
      return {x:SIZE/2+v.dot(right)*scale,y:SIZE/2+v.dot(up)*scale,z:v.dot(sight)};
    };
    for(const cell of layer.layout.installed){
      const centre=point(cell.center);
      const rear=centre.z>0;
      const dark=layer.style==='REPTILIAN'?[35,27,22]:layer.style==='INSECTOID'?[19,40,36]:[26,37,48];
      const lit=layer.style==='REPTILIAN'?[240,177,106]:layer.style==='INSECTOID'?[185,226,164]:[188,221,244];
      const rgb=rear?lit:dark;
      const inset=layer.variant==='SWARM'?.38:layer.variant==='PANELS'?.62:.87;
      const v=cell.vertices.map(p=>{const a=point(p);return {x:centre.x+(a.x-centre.x)*inset,y:centre.y+(a.y-centre.y)*inset,z:centre.z+(a.z-centre.z)*inset};});
      const [a,b,c]=v as [typeof centre,typeof centre,typeof centre];
      const area=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
      if(Math.abs(area)>1e-8){
        for(let y=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y)));y<=Math.min(SIZE-1,Math.ceil(Math.max(a.y,b.y,c.y)));y++){
          for(let x=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x)));x<=Math.min(SIZE-1,Math.ceil(Math.max(a.x,b.x,c.x)));x++){
            const px=x+.5,py=y+.5;
            const w=((b.x-px)*(c.y-py)-(b.y-py)*(c.x-px))/area;
            const u=((c.x-px)*(a.y-py)-(c.y-py)*(a.x-px))/area;
            const t=1-w-u;
            if(w<0||u<0||t<0)continue;
            if((layer.variant==='LATTICE'||layer.variant==='FINE'||layer.variant==='DOUBLE')&&Math.min(w,u,t)>.16)continue;
            draw(x,y,w*a.z+u*b.z+t*c.z,rgb);
          }
        }
      }
      // Small installed collectors must survive mipmapping at sky distances.
      draw(Math.floor(centre.x),Math.floor(centre.y),centre.z-.0001,rear?lit:cell.id%4===0?lit:dark);
    }
  }
  return {pixels,size:SIZE,extentInStars,up};
}
export function colsurfDysonTexture(projection:ColsurfDysonProjection):THREE.DataTexture {
  const texture=new THREE.DataTexture(projection.pixels,projection.size,projection.size,THREE.RGBAFormat);
  texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.LinearFilter;
  texture.minFilter=THREE.LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.needsUpdate=true;
  return texture;
}
