import * as THREE from 'three';
import type { DysonLayout, DysonVector } from './dyson-laboratory-model';

export const DYSON_LAB_RADIUS = 4.2;
const vec = (p:DysonVector)=>new THREE.Vector3(...p);
/** A batched, double-walled modular shell. Each panel has chamfered corners,
 * recessed collectors and a separate metallic frame; gaps are real geometry. */
export function createDysonLabShell(layout:DysonLayout,seed:number):THREE.Group {
  const group=new THREE.Group();
  const positions:number[]=[],colors:number[]=[],glowPositions:number[]=[],glowColors:number[]=[];
  const frame=new THREE.Color('#657e93'), dark=new THREE.Color('#223348'), panel=new THREE.Color('#294e69');
  const accent=new THREE.Color(seed%2===0?'#63d6ff':'#ffb96a');
  function tri(a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3,color:THREE.Color,glow=false):void {
    const p=glow?glowPositions:positions, col=glow?glowColors:colors;
    p.push(...a.toArray(),...b.toArray(),...c.toArray());
    for(let i=0;i<3;i++)col.push(color.r,color.g,color.b);
  }
  function quad(a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3,d:THREE.Vector3,color:THREE.Color,glow=false):void {tri(a,b,c,color,glow);tri(a,c,d,color,glow);}
  for(const cell of layout.installed){
    const corners=cell.vertices.map(vec),center=vec(cell.center);
    // Real chamfers, narrow seams and several levels of relief.
    const poly:THREE.Vector3[]=[];
    for(let i=0;i<3;i++){
      poly.push(corners[i].clone().lerp(corners[(i+2)%3],.15),corners[i].clone().lerp(corners[(i+1)%3],.15));
    }
    const ring=(scale:number,radius:number)=>poly.map(p=>center.clone().lerp(p,scale).normalize().multiplyScalar(radius));
    const outer=ring(.94,DYSON_LAB_RADIUS), inner=ring(.77,DYSON_LAB_RADIUS+.025), base=ring(.94,DYSON_LAB_RADIUS-.045);
    const middle=center.clone().multiplyScalar(DYSON_LAB_RADIUS+.012);
    const tint=panel.clone().lerp(frame,((cell.id*73+seed*11)>>>0)%17/85);
    for(let i=0;i<6;i++){
      const j=(i+1)%6;
      quad(base[i],base[j],outer[j],outer[i],dark);
      quad(outer[i],outer[j],inner[j],inner[i],frame);
      tri(middle,inner[i],inner[j],tint);
      // Interior solar collectors visible through the opposite openings.
      tri(center.clone().multiplyScalar(DYSON_LAB_RADIUS-.06),base[j],base[i],dark);
      const a=inner[i].clone().lerp(inner[j],.18),b=inner[i].clone().lerp(inner[j],.82);
      if(i%2===0 && (cell.id+seed)%4===0){
        const c=b.clone().lerp(middle,.05),d=a.clone().lerp(middle,.05);
        for(const p of [a,b,c,d])p.addScaledVector(center,.009);
        quad(a,b,c,d,accent,true);
      }
      // Fine ribbing on the collector faces, not a separate mesh per module.
      if(i%2===1){
        for(const fraction of [.36,.58,.80]){
          const a=middle.clone().lerp(inner[i],fraction),b=middle.clone().lerp(inner[j],fraction);
          const c=middle.clone().lerp(inner[j],fraction+.018),d=middle.clone().lerp(inner[i],fraction+.018);
          for(const p of [a,b,c,d])p.addScaledVector(center,.008);
          quad(a,b,c,d,dark);
        }
      }
    }
  }
  const geometry=(p:number[],c:number[])=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g;};
  if(positions.length)group.add(new THREE.Mesh(geometry(positions,colors),new THREE.MeshStandardMaterial({vertexColors:true,metalness:.45,roughness:.48,side:THREE.DoubleSide})));
  if(glowPositions.length)group.add(new THREE.Mesh(geometry(glowPositions,glowColors),new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:THREE.DoubleSide})));
  return group;
}
export function disposeDysonLabObject(object:THREE.Object3D):void {
  const materials=new Set<THREE.Material>(),geometries=new Set<THREE.BufferGeometry>();
  object.traverse(o=>{if(o instanceof THREE.InstancedMesh)o.dispose();if(o instanceof THREE.Mesh||o instanceof THREE.Line||o instanceof THREE.Points){geometries.add(o.geometry);const m=o.material;for(const mat of Array.isArray(m)?m:[m])materials.add(mat);}});
  geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());object.removeFromParent();
}
