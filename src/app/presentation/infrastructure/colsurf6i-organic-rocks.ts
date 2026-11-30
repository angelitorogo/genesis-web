/** GENESIS COLSURF.6I — mallas orgánicas cerradas, deterministas y reutilizables.
 * El acabado mineral se almacena en color de vértice; la geometría es cerrada,
 * indexada y tiene normales promediadas entre todas las caras compartidas.
 * No añade texturas, renders ni recursos globales permanentes.
 */
import * as THREE from 'three';

export type Colsurf6IRockFamily = 'GRAVEL'|'COBBLE'|'OUTCROP';
export type Colsurf6IRockLod = 'NEAR'|'FAR';
const clamp=(value:number,a:number,b:number)=>Math.max(a,Math.min(b,value));
export function colsurf6iRockHash(seed:number,index:number,salt:number):number{
 let h=(seed^Math.imul(index+1,0x9e3779b1)^Math.imul(salt+1,0x85ebca6b))>>>0;
 h=Math.imul(h^(h>>>16),0x7feb352d)>>>0;
 h=Math.imul(h^(h>>>15),0x846ca68b)>>>0;
 return ((h^(h>>>16))>>>0)/4294967296;
}
const noise=(x:number,y:number,z:number,seed:number):number=>
 Math.sin(x*2.371+y*1.721-z*1.839+seed*.000037)*.48+
 Math.cos(x*4.517-z*3.819+y*2.131+seed*.00019)*.29+
 Math.sin(z*8.7+x*5.9+y*6.3-seed*.00041)*.14;

/** Reindexamos la icosfera: computeVertexNormals() en una geometría no indexada
 * produciría una normal distinta por triángulo (el low-poly denunciado).
 */
export function colsurf6iOrganicRockGeometry(
 seed:number,family:Colsurf6IRockFamily,lod:Colsurf6IRockLod,variant=0,
):THREE.BufferGeometry {
 const detail=lod==='FAR'?(family==='OUTCROP'?3:2):
   family==='OUTCROP'?6:family==='COBBLE'?4:3;
 const raw=new THREE.IcosahedronGeometry(1,detail);
 const source=raw.getAttribute('position');
 const coordinates:number[]=[];
 const indices:number[]=[];
 const vertexIndex=new Map<string,number>();
 for(let i=0;i<source.count;i++){
   const x=source.getX(i),y=source.getY(i),z=source.getZ(i);
   const key=`${Math.round(x*1e6)},${Math.round(y*1e6)},${Math.round(z*1e6)}`;
   let idx=vertexIndex.get(key);
   if(idx===undefined){idx=coordinates.length/3;vertexIndex.set(key,idx);coordinates.push(x,y,z);}
   indices.push(idx);
 }
 raw.dispose();
 const geometry=new THREE.BufferGeometry();
 const pos=new Float32Array(coordinates.length);
 const colors=new Float32Array(coordinates.length);
 const morphology=family==='GRAVEL'?.53:family==='COBBLE'?.69:.77;
 const flatten=family==='GRAVEL'?.47:family==='COBBLE'?.59:.64;
 const shift=variant*19.13+colsurf6iRockHash(seed,variant,10)*7;
 const anisotropy=.77+colsurf6iRockHash(seed,variant,12)*.52;
 for(let i=0;i<coordinates.length;i+=3){
   const x=coordinates[i]!,y=coordinates[i+1]!,z=coordinates[i+2]!;
   const n=noise(x+shift*.11,y-shift*.06,z+shift*.04,seed+variant*187);
   const erosion=.53*Math.sin((x+z)*3.1+shift*.3)+.47*Math.cos((z-y)*2.1-shift*.17);
   const radius=clamp(1+morphology*(n*.24+erosion*.085),.71,1.27);
   pos[i]=x*radius*anisotropy;
   pos[i+1]=y*radius*flatten*(y<-.15?.89:1);
   pos[i+2]=z*radius*(1.22-.18*anisotropy);
   const grain=clamp(.81+n*.17+erosion*.055+(y<-.2?.06:0),.57,1.05);
   colors[i]=grain;
   colors[i+1]=clamp(grain*(.97+.02*n),.53,1.02);
   colors[i+2]=clamp(grain*(.94+.04*n),.51,1.02);
 }
 geometry.setAttribute('position',new THREE.BufferAttribute(pos,3));
 geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
 geometry.setIndex(indices);
 geometry.computeVertexNormals();
 geometry.computeBoundingBox();geometry.computeBoundingSphere();
 return geometry;
}

/** Altura y normal de contacto desde el MISMO heightfield triangulado del terreno.
 * Permite evaluar y comprobar el apoyo sin un segundo cálculo esférico ideal.
 */
export interface Colsurf6IRenderedContact {
 readonly height:number;
 readonly normal:THREE.Vector3;
}
export function colsurf6iContactOnTriangle(
 a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3,
 x:number,z:number,
):Colsurf6IRenderedContact|null{
 const denominator=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);
 if(Math.abs(denominator)<1e-13)return null;
 const u=((b.z-c.z)*(x-c.x)+(c.x-b.x)*(z-c.z))/denominator;
 const v=((c.z-a.z)*(x-c.x)+(a.x-c.x)*(z-c.z))/denominator;
 const w=1-u-v;
 if(Math.min(u,v,w)<-1e-5)return null;
 const normal=new THREE.Vector3().crossVectors(
   new THREE.Vector3().subVectors(b,a),new THREE.Vector3().subVectors(c,a)).normalize();
 if(normal.y<0)normal.negate();
 return {height:u*a.y+v*b.y+w*c.y,normal};
}
