import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {createVida38InfrastructureSurfaceVisual386} from './vida38-infrastructure-render-38-6';
import type {Vida38InfrastructurePlan386} from './vida38-infrastructure-plan-38-6';
import {nativeSurfaceScaleHF6c,nativeSurfaceReliefAnchorHF6c} from './surface-native-scale-hf6c-39';
import {attachSurfaceSettlements39} from './surface-settlement-render-39';
import {buildUrbanReliefHF4R2} from './surface-urban-relief-hf4r2-39';

// Real 38.6 producer, not an HF5-only fixture: it emits the tall cylinders
// and the hemisphere above the central tower that are absent from PORT.
const plan:Vida38InfrastructurePlan386={revision:'VIDA.38.6/physical-infrastructure/v1',
 id:'native-hf6c',provenance:'VIDA7_NATIVE_SETTLEMENT',bodyStorageKey:'0:1:2:3:PLANET:-',
 seedUint32:0x38d85fa4,locationStatus:'RECONSTRUCTED_NOT_OBSERVED',latitudeRadians:0,longitudeRadians:0,
 form:'INTEGRATED_HABITAT',scale:'LARGE',tier:'VERY_ADVANCED',lineage:'INSECTOID',
 habitat:'SURFACE_OPEN_TERRAIN',purpose:'HABITATION',habitatTechnology:null};

function actualBoundsInFrame(native:THREE.Group,frame:THREE.Group):THREE.Box3{
 native.updateWorldMatrix(true,true);frame.updateWorldMatrix(true,false);
 const inv=frame.matrixWorld.clone().invert(),out=new THREE.Box3();
 native.traverse(o=>{
  if(!(o instanceof THREE.Mesh))return;
  o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;if(!b)return;
  const transform=inv.clone().multiply(o.matrixWorld);
  for(let i=0;i<(o instanceof THREE.InstancedMesh?o.count:1);i++){
   const m=new THREE.Matrix4();if(o instanceof THREE.InstancedMesh)o.getMatrixAt(i,m);
   out.union(b.clone().applyMatrix4(transform.clone().multiply(m)));
  }
 });return out;
}
function snapshot(native:THREE.Group){
 const result:number[][]=[];
 native.traverse(o=>{
  result.push([...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray(),Number(o.visible)]);
  if(o instanceof THREE.InstancedMesh)for(let i=0;i<o.count;i++){const m=new THREE.Matrix4();o.getMatrixAt(i,m);result.push(m.toArray());}
 });return result;
}

describe('39.4-HF6c · reconciles legacy native geometry in the actual surface renderer',()=>{
 for(const body of ['PLANET','MOON'] as const)for(const tier of ['ADVANCED','VERY_ADVANCED'] as const)for(const lineage of ['HUMANOID','REPTILIAN','INSECTOID'] as const){
  it(`bounds actual geometry and restores orbital LOD (${body}/${tier}/${lineage})`,()=>{
   const radius=body==='PLANET'?1:.08;
   const visual=createVida38InfrastructureSurfaceVisual386([{...plan,tier,lineage,bodyStorageKey:`0:1:2:3:${body}:${body==='MOON'?'0':'-'}`}],radius);
   visual.updateProjectedDiameterPixels(1200);
   const urban=visual.surfaceUrban39!,native=urban.nativeSites[0]!;
   const root=new THREE.Group(),site=new THREE.Group(),colony=new THREE.Group();
   // Sphere has a different native geometry radius, as in scaled moon meshes.
   const surface=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial());surface.scale.setScalar(radius);
   site.position.set(radius,0,0);site.rotation.z=-Math.PI/2;
   colony.position.set(radius,0,.1*radius);
   root.add(surface,site,visual.group,colony);root.updateMatrixWorld(true);
   const original=snapshot(native),colonyOriginal=snapshot(colony),before=actualBoundsInFrame(native,site).getSize(new THREE.Vector3());
   const sizing=nativeSurfaceScaleHF6c(native,surface)!;
   expect(sizing.factor).toBeGreaterThan(0);expect(sizing.factor).toBeLessThan(.5);
   expect(sizing.footprint).toBeLessThanOrEqual(.0035000001);
   const anchor=nativeSurfaceReliefAnchorHF6c(native,surface)!;
   expect(anchor.outer).toBeLessThanOrEqual(.0047000001);
   const keep=buildUrbanReliefHF4R2(null,null,[anchor]);
   expect(keep(1,0,0)).toBe(0);expect(keep(Math.cos(.008),Math.sin(.008),0)).toBe(1);
   expect(snapshot(native)).toEqual(original); // terrain sizing must not mutate the source
   for(let visit=0;visit<2;visit++){
    const binding=attachSurfaceSettlements39(site,surface,radius,.0001*radius,null,null,urban.high,[native],[colony],()=>({ground:0,water:null}));
    try{
     expect(native.visible).toBe(true);
     expect(native.scale.x).toBeCloseTo(sizing.factor,9);
     const after=actualBoundsInFrame(native,site),size=after.getSize(new THREE.Vector3());
     expect(size.x).toBeLessThan(before.x*.5);expect(size.z).toBeLessThan(before.z*.5);
     expect(after.min.y).toBeGreaterThanOrEqual(-radius*1e-8);
     expect(after.max.y).toBeLessThanOrEqual(radius*.0035001);
     const layer=site.children[0]!;
     expect(layer.getObjectByName('HF5 local streets')).toBeDefined();
     // Central tower and its elevated hemisphere keep their original joint.
     if(tier==='VERY_ADVANCED'){
      const meshes=native.children.filter((o):o is THREE.Mesh=>o instanceof THREE.Mesh&&!(o instanceof THREE.InstancedMesh));
      expect(meshes).toHaveLength(2);
      meshes.forEach(o=>o.updateWorldMatrix(true,false));
      const frame=site.matrixWorld.clone().invert();
      const b=meshes.map(o=>{o.geometry.computeBoundingBox();return o.geometry.boundingBox!.clone().applyMatrix4(frame.clone().multiply(o.matrixWorld));});
      expect(b[1]!.min.y).toBeCloseTo(b[0]!.max.y,8);
     }
     expect(snapshot(colony)).toEqual(colonyOriginal);
    }finally{binding.dispose();}
    expect(snapshot(native)).toEqual(original);expect(site.children).toHaveLength(0);
   }
   visual.resources.forEach(r=>r.dispose());surface.geometry.dispose();surface.material.dispose();
  });
 }
 it('does not enlarge or rescale an already proportionate native assembly',()=>{
  const native=new THREE.Group(),surface=new THREE.Mesh(new THREE.SphereGeometry(1,16,12));
  native.position.x=1;native.rotation.z=-Math.PI/2;
  const part=new THREE.Mesh(new THREE.BoxGeometry(.0002,.0003,.0002));part.position.y=.00015;native.add(part);
  expect(nativeSurfaceScaleHF6c(native,surface)?.factor).toBe(1);
  part.geometry.dispose();surface.geometry.dispose();
 });
 it('keeps sloped native foundations inside the scaled footprint, not the old optical footprint',()=>{
  const visual=createVida38InfrastructureSurfaceVisual386([plan],1);visual.updateProjectedDiameterPixels(1200);
  const urban=visual.surfaceUrban39!,native=urban.nativeSites[0]!;
  const root=new THREE.Group(),site=new THREE.Group(),surface=new THREE.Mesh(new THREE.SphereGeometry(1,16,12));
  site.position.x=1;site.rotation.z=-Math.PI/2;root.add(site,surface,visual.group);root.updateMatrixWorld(true);
  const binding=attachSurfaceSettlements39(site,surface,1,.0001,null,null,urban.high,[native],[],(x,z)=>({ground:.04*x+.07*z,water:null}));
  try{
   const foundations=site.children[0]!.getObjectByName('HF6 building foundations');
   expect(foundations).toBeInstanceOf(THREE.InstancedMesh);
   const inst=foundations as THREE.InstancedMesh;
   expect(inst.count).toBeGreaterThan(0);
   for(let i=0;i<inst.count;i++){
    const m=new THREE.Matrix4();inst.getMatrixAt(i,m);const size=new THREE.Vector3().setFromMatrixScale(m);
    expect(size.x).toBeGreaterThan(0);expect(size.z).toBeGreaterThan(0);
    expect(Math.max(size.x,size.z)).toBeLessThan(.0035);
   }
  }finally{binding.dispose();visual.resources.forEach(r=>r.dispose());surface.geometry.dispose();}
 });
});
