/** HF3: geometry-derived luminous panels. Never change the source building,
 * and never attach panels to the native root measured by HF6c. */
import * as THREE from 'three';
const UP=new THREE.Vector3(0,1,0);
export function createUrbanFacadeSamplerHF3(){
 const placeholder=new THREE.BoxGeometry(1,1,1);
 const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const probe=new THREE.Mesh<THREE.BufferGeometry,THREE.MeshBasicMaterial>(placeholder,material),ray=new THREE.Raycaster();
 probe.updateMatrixWorld(true);
 return {dispose(){placeholder.dispose();material.dispose();},sample(geometry:THREE.BufferGeometry,frame:THREE.Matrix4,radius:number,lineage:string,veryAdvanced:boolean,port=false,exterior=false):THREE.Matrix4[]{
  if(!geometry.boundingBox)geometry.computeBoundingBox();const bounds=geometry.boundingBox;
  if(!bounds||bounds.isEmpty()||!Number.isFinite(radius)||radius<=0)return [];
  const size=bounds.getSize(new THREE.Vector3()),mid=bounds.getCenter(new THREE.Vector3());
  const scale=new THREE.Vector3().setFromMatrixScale(frame);
  const height=size.y*scale.y,width=Math.max(size.x*scale.x,size.z*scale.z);
  if(!(height>radius*1e-9&&width>radius*1e-9))return [];
  const rectangular=geometry.type==='BoxGeometry';
  const rows=Math.max(1,Math.min(exterior?3:12,Math.ceil(height/(radius*(exterior?.003:.000075)))));
  const sides=rectangular?4:exterior?6:lineage==='INSECTOID'?12:8;
  const normalMatrix=new THREE.Matrix3().getNormalMatrix(frame),up=UP.clone().transformDirection(frame);
  const result:THREE.Matrix4[]=[];probe.geometry=geometry;
  for(let side=0;side<sides;side++){
   const angle=side*2*Math.PI/sides+(rectangular?0:Math.PI/sides),radial=new THREE.Vector3(Math.cos(angle),0,Math.sin(angle));
   const lateral=new THREE.Vector3(-radial.z,0,radial.x);
   const sideWidth=Math.hypot(lateral.x*size.x*scale.x,lateral.z*size.z*scale.z);
   const cols=rectangular?Math.max(1,Math.min(exterior?2:4,Math.ceil(sideWidth/(radius*(exterior?.002:.00010))))):1;
   for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const origin=mid.clone().addScaledVector(radial,Math.max(size.x,size.z)*2)
      .addScaledVector(lateral,((col+.5)/cols-.5)*Math.min(size.x,size.z)*.76);
    origin.y=bounds.min.y+size.y*(port?.25+.48*(row+.5)/rows:.12+.76*(row+.5)/rows);
    ray.set(origin,radial.clone().negate());const hit=ray.intersectObject(probe,false)[0];if(!hit?.face)continue;
    const normal=hit.face.normal.clone().applyMatrix3(normalMatrix).normalize();if(Math.abs(normal.dot(up))>.85)continue;
    const tangent=new THREE.Vector3().crossVectors(up,normal).normalize(),vertical=new THREE.Vector3().crossVectors(normal,tangent).normalize();
    const rotation=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(tangent,vertical,normal));
    const pos=hit.point.clone().applyMatrix4(frame);
    const thickness=Math.max(radius*1e-9,Math.min(width,height)*.018);
    // Panels are deliberately small on curved/tapered façades. Their centres
    // lie on actual triangle hits, offset outward along the face normal.
    pos.addScaledVector(normal,thickness*1.1);
    const panelWidth=(rectangular?sideWidth/cols:width/sides)* (lineage==='REPTILIAN'?.40:lineage==='INSECTOID'?.30:.55);
    const panelHeight=height/rows*(port?.18:veryAdvanced?.32:.25);
    result.push(new THREE.Matrix4().compose(pos,rotation,new THREE.Vector3(panelWidth,panelHeight,thickness)));
   }
  }
  if(port){
   // Perimeter fixtures on the actual upper surface, not a floating plane.
   const tangent=new THREE.Vector3(1,0,0).transformDirection(frame);
   for(const axis of [0,2])for(const sign of [-1,1])for(const t of [-.30,0,.30]){
    const origin=mid.clone();origin.y=bounds.max.y+size.y;
    if(axis===0){origin.x+=sign*size.x*.40;origin.z+=t*size.z;}else{origin.z+=sign*size.z*.40;origin.x+=t*size.x;}
    ray.set(origin,new THREE.Vector3(0,-1,0));const hit=ray.intersectObject(probe,false)[0];if(!hit?.face)continue;
    const normal=hit.face.normal.clone().applyMatrix3(normalMatrix).normalize();if(normal.dot(up)<.5)continue;
    const side=tangent.clone().addScaledVector(normal,-tangent.dot(normal)).normalize();if(side.lengthSq()<.5)continue;
    const vertical=new THREE.Vector3().crossVectors(normal,side).normalize();
    const rotation=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,vertical,normal));
    const thickness=Math.max(radius*1e-9,Math.min(width,height)*.02);
    const pos=hit.point.clone().applyMatrix4(frame).addScaledVector(normal,thickness*1.1);
    const fixture=Math.min(size.x*scale.x,size.z*scale.z)*.07;
    result.push(new THREE.Matrix4().compose(pos,rotation,new THREE.Vector3(fixture,fixture,thickness)));
   }
  }
  return result;
 }};
}
