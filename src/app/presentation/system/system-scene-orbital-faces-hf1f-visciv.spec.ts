import * as THREE from 'three';
import {createSystemSceneOrbitalRingVisualV1,updateOrbitalRingNightLightsVISCIV6g,
 type SystemSceneOrbitalRingPlanV1,type SystemSceneOrbitalRingKindV1} from './system-scene-artificial-satellites-visciv2';
import {structuralFaceLayoutHF1f} from './system-scene-orbital-illumination-visciv6j';
import {createSurfaceOrbitalProfile39,enhanceSurfaceOrbitalLights39,restoreSurfaceOrbitalLights39} from '../infrastructure/surface-orbital-light-39';

const kinds: SystemSceneOrbitalRingKindV1[]=['HABITAT','INDUSTRIAL','TRANSPORT'];
const plan=(ringKind:SystemSceneOrbitalRingKindV1):SystemSceneOrbitalRingPlanV1=>({ringKind,
 orbitRadiusPlanetRadii:1.75, inclinationRadians:.37, ascendingNodeRadians:.61,phaseRadians:.8,
 angularSpeedRadiansPerDay:.1,structureColorHex:'#718396',moduleColorHex:'#aabbcc',moduleCount:16,
 structuralThicknessFactor:1.2,bandWidthPlanetRadii:.24});

describe('GENESIS 39.4-HF1f — shared structural face illumination',()=>{
 for(const kind of kinds)it(`mounts lights on every actual ${kind} rail/deck face, not on fake offsets`,()=>{
  const p=plan(kind),v=createSystemSceneOrbitalRingVisualV1(p,1);
  try{
   v.rotationPivot.rotation.y=.83;v.group.updateMatrixWorld(true);
   const layers=v.architecturalLightsVISCIV6j!.filter(l=>l.role==='STRUCTURAL_FACES');
   const targets:THREE.InstancedMesh[]=[];
   v.rotationPivot.traverse(o=>{if(o instanceof THREE.InstancedMesh&&['Segmented structural ring','VISCIV6g orbital ring rail','VISCIV6i monumental deck band'].includes(o.name))targets.push(o);});
   expect(layers.map(l=>l.sourceHF1f)).toEqual(targets);
   expect(new Set(layers.map(l=>l.sourceHF1f)).size).toBe(targets.length);
   const bands=new Set<number>();
   for(const l of layers){
    const source=l.sourceHF1f!;const g=source.geometry;
    if(!(g instanceof THREE.BoxGeometry))throw Error('Expected structural BoxGeometry');
    const {width:w,height:h,depth:d}=g.parameters;
    const deck=source.name==='VISCIV6i monumental deck band';
    const faces=structuralFaceLayoutHF1f(w,h,d,deck);
    expect(l.mesh.count).toBe(source.count*faces.length);
    expect(faces.length).toBe(deck?6:4);
    expect(l.mesh.material).toBeInstanceOf(THREE.MeshBasicMaterial);
    const mat=l.mesh.material as THREE.MeshBasicMaterial;
    expect(mat.depthTest).toBe(true);expect(mat.depthWrite).toBe(false);expect(mat.polygonOffset).toBe(true);
    const sourceM=new THREE.Matrix4(),lightM=new THREE.Matrix4();
    for(const i of [0,Math.floor(source.count/3),source.count-1]){
     source.getMatrixAt(i,sourceM);
     const srcCenter=new THREE.Vector3().setFromMatrixPosition(sourceM);
     if(deck)bands.add(Math.round(Math.hypot(srcCenter.x,srcCenter.z)*1e5));
     const inv=source.matrixWorld.clone().multiply(sourceM).invert();
     faces.forEach((face,j)=>{
      l.mesh.getMatrixAt(i*faces.length+j,lightM);
      const pos=new THREE.Vector3().setFromMatrixPosition(lightM).applyMatrix4(l.mesh.matrixWorld).applyMatrix4(inv);
      expect(pos.x).toBeCloseTo(face.x,5);expect(pos.y).toBeCloseTo(face.y,5);expect(pos.z).toBeCloseTo(face.z,5);
      if(face.face==='INWARD')expect(pos.x+face.sx/2).toBeLessThan(-w/2);
      else if(face.face==='OUTWARD')expect(pos.x-face.sx/2).toBeGreaterThan(w/2);
      else if(face.face==='UPPER')expect(pos.y-face.sy/2).toBeGreaterThan(h/2);
      else expect(pos.y+face.sy/2).toBeLessThan(-h/2);
     });
    }
   }
   if(kind!=='TRANSPORT'){expect(bands.size).toBe(2);expect(Math.min(...bands)).toBeLessThan(p.orbitRadiusPlanetRadii*1e5);expect(Math.max(...bands)).toBeGreaterThan(p.orbitRadiusPlanetRadii*1e5);}
   v.group.rotation.set(0,0,0);v.rotationPivot.rotation.set(0,0,0);v.group.updateMatrixWorld(true);
   const day=[{direction:new THREE.Vector3(1,0,0),weight:1}],night=[{direction:new THREE.Vector3(-1,0,0),weight:1}];
   updateOrbitalRingNightLightsVISCIV6g(v,day);
   const base=layers.map(l=>new Float32Array(l.mesh.instanceColor!.array));
   const matrices=layers.map(l=>new Float32Array(l.mesh.instanceMatrix.array));
   updateOrbitalRingNightLightsVISCIV6g(v,night);
   layers.forEach((l,i)=>expect(l.mesh.instanceColor!.array[0]!).toBeGreaterThan(base[i]![0]!*30));
   const colors=layers.map(l=>new Float32Array(l.mesh.instanceColor!.array));
   const profile=createSurfaceOrbitalProfile39(),root=new THREE.Group();root.add(v.group);
   const obs={night01:1,opticalDensity01:.2,up:new THREE.Vector3(0,1,0),sky:new THREE.Color(0)};
   const count=v.rotationPivot.children.length;
   for(let i=0;i<3;i++)enhanceSurfaceOrbitalLights39(v.materials,v,profile,v.rotationPivot,root,night,obs);
   expect(v.rotationPivot.children.length).toBe(count);
   restoreSurfaceOrbitalLights39(profile);
   layers.forEach((l,i)=>{expect(l.mesh.instanceColor!.array).toEqual(colors[i]);expect(l.mesh.instanceMatrix.array).toEqual(matrices[i]);expect(l.mesh.parent).not.toBeNull();});
  }finally{v.resources.forEach(r=>r.dispose());}
 });
});
