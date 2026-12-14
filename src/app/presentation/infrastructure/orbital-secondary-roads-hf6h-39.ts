/** HF6h · orbital secondary roads have no daytime land geometry. The same
 * geodesics feed surface reconstruction and the existing GPU night receiver. */
import * as THREE from 'three';
import {urbanAngleHF5,urbanArcHF5,type UrbanRoadHF5} from './surface-urban-network-hf5-39';
import {orbitalWetRoadIntervalsHF4hR2,type OrbitalRoadWaterHF4hR2} from './orbital-road-water-hf4h-r2';
import {HF6H_SECONDARY_GAIN,HF6H_SECONDARY_ORBITAL_HALF_WIDTH} from './surface-secondary-roads-hf6h-39';
export interface OrbitalSecondaryRoadsHF6h {
 readonly emission:THREE.Mesh<THREE.BufferGeometry,THREE.MeshBasicMaterial>|null;
 readonly bridges:THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>|null;
 readonly resources:readonly {dispose():void}[];
}
export function orbitalSecondaryRoadsHF6h(roads:readonly UrbanRoadHF5[],radius:number,surfaceRadiusAt:(d:THREE.Vector3)=>number,water:OrbitalRoadWaterHF4hR2|null,irregular=false):OrbitalSecondaryRoadsHF6h{
 const p:number[]=[],idx:number[]=[],deck:number[]=[],deckIdx:number[]=[],resources:{dispose():void}[]=[];
 let routes=0,wetSpans=0;
 const n=new THREE.Vector3(),before=new THREE.Vector3(),after=new THREE.Vector3(),side=new THREE.Vector3(),d=new THREE.Vector3();
 for(const road of roads){
  if(road.kind!=='LOCAL')continue;
  const {a,b}=road,angle=urbanAngleHF5(a,b);if(angle<1e-8)continue;
  const first=p.length/3,steps=Math.max(2,Math.ceil(angle/(irregular?.008:.018)));
  const frame=(t:number)=>{
   n.fromArray(urbanArcHF5(a,b,t));before.fromArray(urbanArcHF5(a,b,Math.max(0,t-1e-5)));after.fromArray(urbanArcHF5(a,b,Math.min(1,t+1e-5)));
   side.crossVectors(n,after.sub(before)).normalize();
  };
  const point=(target:number[],sign:number,width:number,lift:number)=>{
   d.copy(n).addScaledVector(side,sign*width).normalize();d.multiplyScalar(surfaceRadiusAt(d)+radius*lift);target.push(d.x,d.y,d.z);
  };
  for(let i=0;i<=steps;i++){
   frame(i/steps);for(const sign of [-1,1])point(p,sign,HF6H_SECONDARY_ORBITAL_HALF_WIDTH,.0015);
   if(i){const k=first+2*i;idx.push(k-2,k-1,k,k,k-1,k+1);}
  }
  routes++;
  if(water)for(const [lo,hi] of orbitalWetRoadIntervalsHF4hR2(a,b,water)){
   const start=deck.length/3,segments=Math.max(1,Math.ceil((hi-lo)*angle/water.maxStepRadians));
   for(let i=0;i<=segments;i++){
    frame(lo+(hi-lo)*i/segments);
    for(const lift of [.0012,.00065])for(const sign of [-1,1])point(deck,sign,HF6H_SECONDARY_ORBITAL_HALF_WIDTH*1.22,lift);
    if(i){const k=start+4*i,j=k-4;deckIdx.push(j,k,j+1,k,k+1,j+1,j,j+2,k,k,j+2,k+2,j+1,k+1,j+3,j+3,k+1,k+3);}
   }
   wetSpans++;
  }
 }
 let emission:OrbitalSecondaryRoadsHF6h['emission']=null,bridges:OrbitalSecondaryRoadsHF6h['bridges']=null;
 if(p.length){
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(p.length).fill(1),3));geometry.setIndex(idx);geometry.computeBoundingSphere();
  // HF4g assigns vColor from its night curve; diffuseColor still multiplies it.
  // This linear material multiplier leaves the existing primary shader untouched.
  const material=new THREE.MeshBasicMaterial({color:new THREE.Color().setRGB(HF6H_SECONDARY_GAIN,HF6H_SECONDARY_GAIN,HF6H_SECONDARY_GAIN),vertexColors:true,toneMapped:false,side:THREE.DoubleSide,depthTest:true,depthWrite:false,transparent:true,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  emission=new THREE.Mesh(geometry,material);emission.name='HF6h orbital secondary road emission only';emission.visible=false;
  emission.userData['routeCountHF6h']=routes;resources.push(geometry,material);
 }
 if(deck.length){
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(deck,3));geometry.setIndex(deckIdx);geometry.computeVertexNormals();geometry.computeBoundingSphere();
  const material=new THREE.MeshStandardMaterial({color:0x858c91,roughness:.82,metalness:.1,side:THREE.DoubleSide});
  bridges=new THREE.Mesh(geometry,material);bridges.name='HF6h orbital secondary bridges over water only';bridges.visible=false;
  bridges.userData['wetSpanCountHF6h']=wetSpans;resources.push(geometry,material);
 }
 return {emission,bridges,resources};
}
