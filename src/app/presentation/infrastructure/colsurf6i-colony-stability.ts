/** GENESIS COLSURF.6I — reconciliación del contacto después de crear el terreno
 * final. Solo en inspección planetaria; no cambia los planos VIDA/COLVIS ni
 * las matrices persistidas, y devuelve exactamente las instancias al cerrar.
 */
import * as THREE from 'three';
import type {Colsurf6NativePatch} from './colsurf6-native-patch';

export interface Colsurf6IColonyStability {
 readonly checked:number;
 readonly lifted:number;
 readonly integratedFoundations:number;
 dispose():void;
}
const scratch=new THREE.Matrix4();

export function attachColsurf6IColonyStability(
 colony:THREE.Object3D,patch:Colsurf6NativePatch,footprint:number,
 mineralHex:string,
 shoreAt?:(x:number,z:number)=>number,
):Colsurf6IColonyStability {
 if(!Number.isFinite(footprint)||footprint<=0)
   return Object.freeze({checked:0,lifted:0,integratedFoundations:0,dispose:()=>{}});
 colony.updateWorldMatrix(true,true);
 const localFromWorld=new THREE.Matrix4().copy(colony.matrixWorld).invert();
 const restore:Array<{
   mesh:THREE.InstancedMesh;matrices:THREE.Matrix4[];
   material:THREE.Material|THREE.Material[];
   replacement?:THREE.MeshStandardMaterial;
   excludedBefore?:unknown;
 }>=[];
 let checked=0,lifted=0,integratedFoundations=0;
 const v=new THREE.Vector3();
 colony.traverse(object=>{
   if(!(object instanceof THREE.InstancedMesh))return;
   const architecture=object.userData['colonialVisual386c']===true;
   if(!architecture&&(!patch.riverBankClearance395||object.userData['colonialNightIndicators386c3']!==true))return;
   object.updateWorldMatrix(true,false);
   if(!object.geometry.boundingBox)object.geometry.computeBoundingBox();
   const bounds=object.geometry.boundingBox;
   if(!bounds)return;
   const roles=object.userData['elementRoles'];
   const foundation=Array.isArray(roles)&&roles.length===1&&roles[0]==='FOUNDATION';
   const originals:THREE.Matrix4[]=[];
   const modelToSite=new THREE.Matrix4().multiplyMatrices(localFromWorld,object.matrixWorld);
   let modified=false;
   const excluded=new Set<number>(),excludedBefore=object.userData['riverExcluded395'];
   for(let i=0;i<object.count;i++){
     object.getMatrixAt(i,scratch);originals.push(scratch.clone());
     const toSite=new THREE.Matrix4().multiplyMatrices(modelToSite,scratch);
     // Preserve deliberately marine AQUA installations. A land-based module
     // or its light may not occupy a new fluvial bank or the channel itself.
     if(patch.riverBankClearance395){
       const b=bounds.clone().applyMatrix4(toSite),x=(b.min.x+b.max.x)*.5,z=(b.min.z+b.max.z)*.5;
       const distance=patch.riverBankClearance395(x,z),margin=Math.hypot(b.max.x-b.min.x,b.max.z-b.min.z)*.5;
       if((!shoreAt||shoreAt(x,z)<0)&&distance<=margin){
         excluded.add(i);const position=new THREE.Vector3().setFromMatrixPosition(scratch);
         object.setMatrixAt(i,new THREE.Matrix4().makeScale(0,0,0).setPosition(position));modified=true;
         if(architecture)checked++;continue;
       }
     }
     if(!architecture)continue;
     let maxLift=0,hasGround=false,wet=false;
     // Centro y esquinas reales de la envolvente de la pieza en su plano de
     // apoyo. No usamos solo el centro, que enterraba paredes en una pendiente.
     for(const x of [bounds.min.x,(bounds.min.x+bounds.max.x)*.5,bounds.max.x]){
       for(const z of [bounds.min.z,(bounds.min.z+bounds.max.z)*.5,bounds.max.z]){
         v.set(x,bounds.min.y,z).applyMatrix4(toSite);
         if(shoreAt&&shoreAt(v.x,v.z)>0)wet=true;
         const support=patch.sampleSurfaceAt(v.x,v.z);
         if(!support)continue;
         hasGround=true;
         const margin=foundation?footprint*.002:footprint*.018;
         maxLift=Math.max(maxLift,support.height+margin-v.y);
       }
     }
     checked++;
     if(wet||!hasGround||maxLift<=footprint*1e-5)continue;
     // Terreno generado y edificios quedan dentro de la misma huella de
     // colonia: correcciones mayores suelen indicar un transform inválido.
     if(maxLift>footprint*.65)continue;
     const desiredSite=new THREE.Vector3().setFromMatrixPosition(toSite).add(new THREE.Vector3(0,maxLift,0));
     const siteToMesh=new THREE.Matrix4().copy(modelToSite).invert();
     desiredSite.applyMatrix4(siteToMesh);
     scratch.setPosition(desiredSite);
     object.setMatrixAt(i,scratch);modified=true;lifted++;
   }
   if(excluded.size)object.userData['riverExcluded395']=excluded;
   let replacement:THREE.MeshStandardMaterial|undefined;
   const material=object.material;
   if(foundation&&material instanceof THREE.MeshStandardMaterial){
     // Hexágonos oscuros: cimentación REAL, no helper. Conservamos su
     // arquitectura, pero con acabado mineral similar al suelo anfitrión.
     replacement=material.clone();
     replacement.color.lerp(new THREE.Color(mineralHex),.76);
     // Los materiales de la colonia pueden incorporar sombreado estelar VISCIV.
     replacement.onBeforeCompile=material.onBeforeCompile;
     replacement.customProgramCacheKey=material.customProgramCacheKey;
     replacement.roughness=Math.max(.92,replacement.roughness);
     replacement.metalness=Math.min(.05,replacement.metalness);
     replacement.depthTest=true;replacement.depthWrite=true;
     object.material=replacement;integratedFoundations++;
   }
   if(modified){
     object.instanceMatrix.needsUpdate=true;
     object.computeBoundingBox();object.computeBoundingSphere();
   }
   if(modified||replacement)restore.push({mesh:object,matrices:originals,
     material,replacement,excludedBefore});
 });
 let disposed=false;
 return Object.freeze({checked,lifted,integratedFoundations,dispose:()=>{
   if(disposed)return;disposed=true;
   for(const entry of restore){
     entry.matrices.forEach((m,i)=>entry.mesh.setMatrixAt(i,m));
     entry.mesh.instanceMatrix.needsUpdate=true;
     entry.mesh.computeBoundingBox();entry.mesh.computeBoundingSphere();
     entry.mesh.material=entry.material;
     if(entry.excludedBefore===undefined)delete entry.mesh.userData['riverExcluded395'];else entry.mesh.userData['riverExcluded395']=entry.excludedBefore;
     entry.replacement?.dispose();
   }
 }});
}
