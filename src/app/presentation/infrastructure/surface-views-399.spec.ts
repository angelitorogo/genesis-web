import {describe,expect,it,vi} from 'vitest';
import * as THREE from 'three';
import {terrainPlan398} from './surface-chunks-398';
import {attachTerrainChunks398} from './surface-chunks-render-398';
import {surfaceTerrainLayout39,surfaceTerrainIndices39} from './surface-terrain-detail-39';
import {surfaceResourceCache398} from './surface-resource-cache-398';
import {environmentWorkerSnapshot398} from '../environment/environment-parallel-398';
import type {Job398,Result398} from '../environment/environment-parallel-398-core';

describe('GENESIS 39.9 — vistas y recursos de sectores',()=>{
 it('dos consumidores del mismo terreno tienen decisiones y liberaciones independientes',async()=>{
  vi.useFakeTimers();
  // Exercise the real worker dispatcher through its public message protocol.
  // Angular's unit-test builder does not support mocking relative modules.
  type Message={id:number;job:Job398};
  class FakeWorker{
   private terminated=false;
   onmessage?: (event:{data:{id:number;result:Result398|null}})=>void;
   onerror?:()=>void;
   onmessageerror?:()=>void;
   postMessage({id,job}:Message){
    const result:Result398|null=job.kind==='terrain'?{kind:'terrain',plan:terrainPlan398(job.input)}:null;
    queueMicrotask(()=>{if(!this.terminated)this.onmessage?.({data:{id,result}});});
   }
   terminate(){this.terminated=true;}
  }
  vi.stubGlobal('Worker',FakeWorker);
  const layout=surfaceTerrainLayout39(Array.from({length:90},(_,i)=>(i+1)*2),52,168),positions=new Float32Array(layout.vertexCount*3);
  for(const ring of layout.rings)for(let j=0;j<ring.sectors;j++){const a=j*Math.PI*2/ring.sectors,k=(ring.offset+j)*3;positions[k]=ring.radius*Math.cos(a);positions[k+2]=ring.radius*Math.sin(a);}
  const geometry=new THREE.BufferGeometry(),attribute=new THREE.BufferAttribute(positions,3);geometry.setAttribute('position',attribute);geometry.setIndex(surfaceTerrainIndices39(layout));
  const ma=new THREE.MeshStandardMaterial(),mb=new THREE.MeshStandardMaterial(),a=new THREE.Mesh(geometry,ma),b=new THREE.Mesh(geometry,mb);
  const first=attachTerrainChunks398(a,layout,false,1),second=attachTerrainChunks398(b,layout,false,1);
  try{
   expect(first).not.toBeNull();expect(second).not.toBeNull();await vi.advanceTimersByTimeAsync(100);expect(environmentWorkerSnapshot398().active).toBe(0);
   const ca=new THREE.PerspectiveCamera(38,1,.1,1000),cb=new THREE.PerspectiveCamera(38,1,.1,1000);for(const camera of [ca,cb]){camera.position.set(0,20,0);camera.lookAt(0,40,0);camera.updateMatrixWorld(true);}
   first!.update(ca,800);expect(a.userData['surfaceChunks398']?.active).toBe(true);expect(b.material).toBe(mb);second!.update(cb,800);expect(b.userData['surfaceChunks398']?.active).toBe(true);
   const child=a.children.find(o=>o instanceof THREE.Mesh) as THREE.Mesh<THREE.BufferGeometry>;expect(child).toBeDefined();let disposed=0;child.geometry.addEventListener('dispose',()=>{disposed++;expect(child.geometry.hasAttribute('position')).toBe(false);});
   first!.dispose();first!.dispose();expect(disposed).toBe(1);expect(a.material).toBe(ma);expect(geometry.getAttribute('position')).toBe(attribute);expect(b.userData['surfaceChunks398']?.active).toBe(true);
   second!.update(cb,800);expect(b.children.length).toBeGreaterThan(0);second!.dispose();expect(b.material).toBe(mb);
  }finally{first?.dispose();second?.dispose();geometry.dispose();ma.dispose();mb.dispose();surfaceResourceCache398.clear();try{await vi.advanceTimersByTimeAsync(16000);}finally{vi.unstubAllGlobals();vi.useRealTimers();}}
 },15_000);
});
