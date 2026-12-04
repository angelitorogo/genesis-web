import * as THREE from 'three';
import { createDysonLabShell, DYSON_LAB_RADIUS } from './dyson-laboratory-visual';
import type { DysonLayer } from './dyson-laboratory-design';

/** A bounded batch per primitive/material, rather than a mesh per collector. */
export function createDysonDesignVisual(layer:DysonLayer):THREE.Group {
  if(layer.variant==='CLASSIC'&&layer.style==='HUMANOID'){
    const classic=createDysonLabShell(layer.layout,layer.seed);
    classic.scale.set(layer.radius/DYSON_LAB_RADIUS,layer.radius/DYSON_LAB_RADIUS*layer.width,layer.radius/DYSON_LAB_RADIUS);
    return classic;
  }
  const root=new THREE.Group();
  if(!layer.layout.installed.length)return root;
  const insect=layer.style==='INSECTOID', reptile=layer.style==='REPTILIAN';
  const metallic=new THREE.MeshStandardMaterial({color:insect?'#527d69':reptile?'#736453':'#657e93',metalness:.63,roughness:.43});
  const collector=new THREE.MeshStandardMaterial({color:insect?'#1c413d':reptile?'#373039':'#234c71',metalness:.55,roughness:.34});
  const glow=new THREE.MeshBasicMaterial({color:insect?'#b4ff9d':reptile?'#ff9b56':'#83dfff',toneMapped:false});
  const hull=insect?new THREE.CylinderGeometry(.5,.5,1,6):reptile?new THREE.CylinderGeometry(.29,.64,1,4):new THREE.BoxGeometry(1,1,1);
  const box=new THREE.BoxGeometry(1,1,1), spike=new THREE.ConeGeometry(.5,1,4);
  const matrices:THREE.Matrix4[][]=[[],[],[],[],[]];
  const dummy=new THREE.Object3D(), up=new THREE.Vector3(0,1,0);
  const at=(batch:number,p:THREE.Vector3,q:THREE.Quaternion,x:number,y:number,z:number)=>{
    dummy.position.copy(p);dummy.quaternion.copy(q);dummy.scale.set(x,y,z);dummy.updateMatrix();matrices[batch].push(dummy.matrix.clone());
  };
  const point=(v:readonly [number,number,number])=>new THREE.Vector3(v[0],v[1]*layer.width,v[2]).normalize().multiplyScalar(layer.radius);
  const beam=(a:THREE.Vector3,b:THREE.Vector3,w:number,batch=4)=>{
    const delta=b.clone().sub(a);if(delta.lengthSq()<1e-10)return;
    at(batch,a.clone().lerp(b,.5),new THREE.Quaternion().setFromUnitVectors(up,delta.clone().normalize()),w,delta.length(),w);
  };
  if(layer.variant==='FINE'||layer.variant==='DOUBLE'){
    // Rails follow the actual installed sectors. No hidden full torus during construction.
    const lanes=new Set<string>();
    for(const cell of layer.layout.installed){const lane=layer.variant==='DOUBLE'?(cell.center[1]<0?-1:1):0;lanes.add(`${Math.floor(cell.id/6)}:${lane}`);}
    for(const key of lanes){
      const [sector,lane]=key.split(':').map(Number);
      const lat=lane*.115, a=sector*2*Math.PI/144,b=(sector+1)*2*Math.PI/144;
      const path=(t:number)=>point([Math.cos(lat)*Math.cos(t),Math.sin(lat),Math.cos(lat)*Math.sin(t)]);
      const width=layer.radius*.006*(reptile?1.5:1);
      beam(path(a),path(b),width);
      if(layer.variant==='DOUBLE'&&lane===1&&sector%3===0&&lanes.has(`${sector}:-1`)){
        beam(path(a),point([Math.cos(lat)*Math.cos(a),-Math.sin(lat),Math.cos(lat)*Math.sin(a)]),width*.7);
      }
    }
  }
  const structuralEdges=new Set<string>(), structuralNodes=new Set<string>();
  const keyOf=(p:THREE.Vector3)=>p.toArray().map(n=>n.toFixed(5)).join(',');
  for(const cell of layer.layout.installed){
    const p=point(cell.center), normal=p.clone().normalize(), q=new THREE.Quaternion().setFromUnitVectors(up,normal);
    const vertices=cell.vertices.map(point);
    const size=Math.min(...vertices.map((v,i)=>v.distanceTo(vertices[(i+1)%3])));
    const inset=vertices.map(v=>p.clone().lerp(v,.83));
    const r=layer.variant;
    if(r==='LATTICE'||r==='FINE'||r==='DOUBLE'||r==='NODES'){
      const corners=r==='LATTICE'?vertices:inset;
      for(let i=0;i<3;i++){
        const a=corners[i], b=corners[(i+1)%3], edge=[keyOf(a),keyOf(b)].sort().join('|');
        if(!structuralEdges.has(edge)){structuralEdges.add(edge);beam(a,b,size*(reptile?.16:.085));}
        if(r==='LATTICE'&&!structuralNodes.has(keyOf(a))){
          structuralNodes.add(keyOf(a));
          at(0,a,new THREE.Quaternion().setFromUnitVectors(up,a.clone().normalize()),size*.20,.05,size*.20);
        }
      }
      if(r==='LATTICE'&&cell.id%3!==0)continue;
    }
    if(r==='SWARM'||(insect&&r!=='ARMORED'&&r!=='NODES')){
      const units=r==='SWARM'?5:3;
      for(let i=0;i<units;i++){
        const a=i*2.399963+cell.id*.79, d=size*(i===0?0:.26);
        const offset=new THREE.Vector3(Math.cos(a)*d,0,Math.sin(a)*d).applyQuaternion(q);
        const center=p.clone().add(offset).addScaledVector(normal,r==='SWARM'?size*(.15*Math.sin(cell.id+i)):0);
        const w=size*(r==='SWARM'?.25:.38);
        at(0,center,q,w,.035,w);at(1,center.clone().addScaledVector(normal,.025),q,w*.72,.018,w*.72);
        if(i===0)at(2,center.clone().addScaledVector(normal,.045),q,w*.35,.015,w*.12);
        if(r==='SWARM'&&!insect){
          const lateral=new THREE.Vector3(w*.58,0,0).applyQuaternion(q);
          at(1,center.clone().add(lateral),q,w*.48,.009,w*.72);
          at(1,center.clone().sub(lateral),q,w*.48,.009,w*.72);
        }
      }
      continue;
    }
    const armored=r==='ARMORED'||reptile, node=r==='NODES'&&cell.id%5===0;
    const w=size*(r==='PANELS'?.62:r==='FINE'?.48:.76), h=armored?.15:node?.17:.045;
    at(0,p,q,w,h,w*.82);
    at(1,p.clone().addScaledVector(normal,h*.55),q,w*.72,.024,w*.56);
    at(2,p.clone().addScaledVector(normal,h*.7+.015),q,w*.58,.012,w*.08);
    if(armored||node){at(3,p.clone().addScaledVector(normal,h*.65+.065),q,w*.45,node?.25:.14,w*.45);}
    else if(r==='SEGMENTED'){beam(inset[0],inset[1],size*.095);}
  }
  const geometries=[hull,box,box,spike,box],materials=[metallic,collector,glow,metallic,metallic];
  for(let i=0;i<geometries.length;i++)if(matrices[i].length){
    const mesh=new THREE.InstancedMesh(geometries[i],materials[i],matrices[i].length);
    matrices[i].forEach((m,j)=>mesh.setMatrixAt(j,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();root.add(mesh);
  }
  // Empty batches must not leak resources. Used resources are freed by the lab's existing disposer.
  for(const g of new Set(geometries))if(!geometries.some((v,i)=>v===g&&matrices[i].length))g.dispose();
  for(const m of new Set(materials))if(!materials.some((v,i)=>v===m&&matrices[i].length))m.dispose();
  return root;
}
