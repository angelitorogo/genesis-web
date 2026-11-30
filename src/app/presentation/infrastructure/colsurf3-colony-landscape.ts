/** GENESIS COLSURF.6R1 — Parche local conforme al anfitrión.
 * Nunca dibujar un parche marrón autónomo contra la esfera texturizada.
 * La malla planetaria se alinea con raycasts reales de la superficie y recibe
 * el mismo material decorado que el cuerpo para evitar placas/recortes.
 */
import * as THREE from 'three';
import {
 colsurf3Craters,colsurf3GeologyKind,colsurf3Hash,colsurf3Sample,
 colsurf3TerrainRingRadii,colsurf3LocalityProfile,type Colsurf3Environment,
} from './colsurf3-colonial-geology';
export interface Colsurf3Landscape {
 readonly terrain:THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
 readonly rocks:THREE.InstancedMesh;
 readonly accessTracks:readonly THREE.Mesh[];
 readonly environment:Colsurf3Environment;
 readonly radiusFootprints:number;
 readonly triangles:number;
 dispose():void;
}
const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(a:number,b:number,x:number)=>{const v=clamp((x-a)/(b-a));return v*v*(3-2*v);};

/** Proyección sobre la malla que realmente ve WebGL (incluye forma irregular,
 * escalas anidadas y desplazamiento respecto del enclave). El resultado está
 * en el marco LOCAL de la colonia, no en coordenadas de la esfera ideal.
 * Sin intersección válida: se omite el bloque en vez de mostrarlo flotando.
 */
export function colsurf4r6NativeGroundY(
 surface:THREE.Mesh,site:THREE.Object3D,xScene:number,zScene:number,
 bodyRadiusScene:number,raycaster?:THREE.Raycaster,
):number|null{
 if(!Number.isFinite(bodyRadiusScene)||bodyRadiusScene<=0)return null;
 if(!raycaster){site.updateWorldMatrix(true,false);surface.updateWorldMatrix(true,false);}
 const caster=raycaster??new THREE.Raycaster();
 const origin=site.localToWorld(new THREE.Vector3(xScene,bodyRadiusScene*.24,zScene));
 const down=new THREE.Vector3(0,-1,0).transformDirection(site.matrixWorld);
 const extent=site.localToWorld(new THREE.Vector3(0,bodyRadiusScene*.8,0))
   .distanceTo(site.localToWorld(new THREE.Vector3(0,0,0)));
 caster.set(origin,down);
 caster.near=0;
 caster.far=extent;
 const hit=caster.intersectObject(surface,false)[0];
 if(!hit)return null;
 const local=site.worldToLocal(hit.point.clone());
 return Number.isFinite(local.y)?local.y:null;
}

export function attachColsurf3ColonyLandscape(
 site:THREE.Object3D,footprint:number,bodyRadius:number,seed:number,
 environment:Colsurf3Environment,nativeSurface?:THREE.Mesh,
):Colsurf3Landscape|null{
 if(!Number.isFinite(footprint)||footprint<=0||!Number.isFinite(bodyRadius)||bodyRadius<=0||
    !Number.isFinite(seed)||footprint/bodyRadius>.025)return null;
 const outer=environment.moon
  ?Math.min(108,bodyRadius*.088/footprint)
  :Math.min(56,Math.max(24,bodyRadius*.046/footprint));
 if(outer<9)return null;
 const kind=colsurf3GeologyKind(environment);
 const locality=colsurf3LocalityProfile(environment);
 const craters=colsurf3Craters(seed,kind,environment),radii=colsurf3TerrainRingRadii(outer);
 const ANGULAR=104;
 const vertices:number[]=[],uvs:number[]=[],colors:number[]=[],indices:number[]=[];
 const base=new THREE.Color(environment.baseColorHex);
 const geologicalAccent=kind==='ICE'?new THREE.Color('#c8d5df'):
   kind==='REGOLITH'?new THREE.Color('#a2a8b1'):
   kind==='VOLCANIC'?new THREE.Color('#4f4c48'):new THREE.Color('#9f8a71');
 const depositAccent=kind==='ICE'?new THREE.Color('#e3edf4'):
   kind==='REGOLITH'?new THREE.Color('#c5cad3'):
   kind==='VOLCANIC'?new THREE.Color('#6a584e'):new THREE.Color('#b08d63');
 const rockAccent=base.clone().lerp(kind==='ICE'?new THREE.Color('#8da1af'):
   kind==='REGOLITH'?new THREE.Color('#7f8794'):
   kind==='VOLCANIC'?new THREE.Color('#413b36'):new THREE.Color('#78644f'),.27);
 const ground=base.clone().lerp(geologicalAccent,kind==='REGOLITH'?.035:kind==='ICE'?.065:.03);
 const tempColor=new THREE.Color();
 // R6R1: referencia geométrica REAL (incluye escala, inclinación y relieve del
 // anfitrión). Una rejilla de raycasts es suficiente; interpolación suave para
 // que los miles de vértices locales no requieran miles de intersecciones.
 const GRID_SIZE=15;
 const nativeGrid:number[][]=[];
 let nativeMisses=0;
 let nativeCentreHit=false;
 if(nativeSurface && !environment.moon){
   site.updateWorldMatrix(true,false);
   nativeSurface.updateWorldMatrix(true,false);
   const caster=new THREE.Raycaster();
   for(let j=0;j<GRID_SIZE;j++){
     const row:number[]=[];
     for(let i=0;i<GRID_SIZE;i++){
       const x=(-outer+2*outer*i/(GRID_SIZE-1))*footprint;
       const z=(-outer+2*outer*j/(GRID_SIZE-1))*footprint;
       const hit=colsurf4r6NativeGroundY(nativeSurface,site,x,z,bodyRadius,caster);
       if(i===(GRID_SIZE-1)/2 && j===(GRID_SIZE-1)/2)nativeCentreHit=hit!==null;
       if(hit===null)nativeMisses++;
       const r2=x*x+z*z;
       row.push(hit??(Math.sqrt(Math.max(0,bodyRadius*bodyRadius-r2))-bodyRadius));
     }
     nativeGrid.push(row);
   }
 }
 const nativeAligned=!!nativeSurface && nativeCentreHit && nativeMisses<GRID_SIZE*GRID_SIZE*.08;
 const baseElevation=(x:number,z:number):number=>{
   if(nativeAligned){
     const fx=clamp((x+outer)/(2*outer)*(GRID_SIZE-1),0,GRID_SIZE-1);
     const fz=clamp((z+outer)/(2*outer)*(GRID_SIZE-1),0,GRID_SIZE-1);
     const i=Math.min(GRID_SIZE-2,Math.floor(fx)),j=Math.min(GRID_SIZE-2,Math.floor(fz));
     const u=fx-i,v=fz-j;
     return (nativeGrid[j]![i]!*(1-u)+nativeGrid[j]![i+1]!*u)*(1-v)+
       (nativeGrid[j+1]![i]!*(1-u)+nativeGrid[j+1]![i+1]!*u)*v;
   }
   const rr=Math.hypot(x,z)*footprint;
   return Math.sqrt(Math.max(0,bodyRadius*bodyRadius-rr*rr))-bodyRadius;
 };
 const radialElevation=(x:number,z:number):number=>{
   const r=Math.hypot(x,z);
   if(environment.moon){
     const sample=colsurf3Sample(x,z,seed,kind,craters,outer,environment);
     const reliefScale=locality.kind==='PLAIN'?.34:locality.kind==='COAST'?.36:.40;
     return baseElevation(x,z)+sample.elevation*footprint*reliefScale;
   }
   const sample=colsurf3Sample(x,z,seed,kind,craters,outer,environment);
   const inner=smooth(4.0,10.0,r);
   const edge=1-smooth(outer*.63,outer*.96,r);
   // La explanación de la base evita que los módulos queden sumergidos.
   const reliefScale=locality.kind==='PLAIN'?.40:locality.kind==='COAST'?.32:.56;
   const macroA=Math.sin(x*.12+seed*.00063)*Math.cos(z*.10-seed*.00041);
   const macroB=Math.sin((x+z)*.056+seed*.00027)*Math.cos((x-z)*.065+seed*.00017);
   const shape=Math.max(0,macroA*.23+macroB*.18);
   const height=(sample.elevation*.58+shape*.56)*inner*edge*reliefScale;
   // Desplazamiento mínimo para mantener la malla visible y evitar Z-fighting.
   return baseElevation(x,z)+footprint*(.009+height);
 };
 for(let i=0;i<radii.length;i++){
  const radial=radii[i]!;
  for(let j=0;j<ANGULAR;j++){
   const theta=j/ANGULAR*Math.PI*2,x=Math.cos(theta)*radial,z=Math.sin(theta)*radial;
   const sample=colsurf3Sample(x,z,seed,kind,craters,outer,environment);
   const y=radialElevation(x,z);
   vertices.push(x*footprint,y,z*footprint);
   if(nativeSurface && nativeAligned){
     const worldPoint=site.localToWorld(new THREE.Vector3(x*footprint,y,z*footprint));
     const bodyPoint=nativeSurface.worldToLocal(worldPoint);
     const sphereU=(Math.atan2(bodyPoint.z,-bodyPoint.x)/(2*Math.PI)+1)%1;
     const sphereV=1-Math.acos(clamp(bodyPoint.y/Math.max(1e-12,bodyPoint.length()),-1,1))/Math.PI;
     uvs.push(sphereU,sphereV);
   }else{
     uvs.push(x*.041+.5,z*.041+.5);
   }
   const integration=Math.pow(sample.edgeBlend01,environment.moon?1.45:1.18);
   const strata=.5+.5*Math.sin(x*.17+seed*.00031)+.25*Math.cos(z*.13-seed*.00021);
   const dustMask=clamp(sample.deposit01*.74+(1-sample.rock01)*.16,0,1);
   const rockMask=clamp(sample.rock01*.56+sample.relief01*.28,0,1);
   tempColor.copy(ground)
     .lerp(rockAccent,clamp(rockMask*integration))
     .lerp(depositAccent,clamp((dustMask*.42+locality.water01*.06+strata*.06)*integration));
   if(!environment.moon){
     tempColor.offsetHSL((strata-.5)*.015, .04, (sample.relief01-.5)*.03);
   }
   // La identidad del cuerpo domina: pequeñas variaciones y fusión suave.
   const shade=clamp(1.0+(sample.relief01*.085-sample.deposit01*.03+(environment.moon?0:strata*.02))*integration, .92, 1.12);
   const alpha=environment.moon?clamp(.90*integration,0,.92):clamp(.98*integration,0,.98);
   colors.push(clamp(tempColor.r*shade),clamp(tempColor.g*shade),clamp(tempColor.b*shade),alpha);
  }
 }
 for(let i=0;i<radii.length-1;i++)for(let j=0;j<ANGULAR;j++){
  const next=(j+1)%ANGULAR;
  const a=i*ANGULAR+j,b=i*ANGULAR+next,c=(i+1)*ANGULAR+j,d=(i+1)*ANGULAR+next;
  indices.push(a,b,c,b,d,c);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setIndex(indices);
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
 geometry.computeVertexNormals();
 const material=new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,
  depthWrite:false,opacity:.34,roughness:kind==='ICE'?.82:.97,
  metalness:0,side:THREE.DoubleSide});
 const mesh=new THREE.Mesh(geometry,material);
 mesh.name='COLSURF.6 terreno local procedural 3D';
 // Planetas: la malla vuelve a dibujarse como parche de alta fidelidad cerca
 // de la colonia. Lunas: se mantiene como soporte no visible hasta una fase
 // dedicada, para no mezclar ambos objetivos.
 mesh.visible=!environment.moon && nativeAligned;
 mesh.receiveShadow=!environment.moon;mesh.castShadow=false;mesh.frustumCulled=false;site.add(mesh);

 const rockGeo=new THREE.IcosahedronGeometry(1,1);
 const rockPositions=rockGeo.getAttribute('position') as THREE.BufferAttribute;
 for(let vertex=0;vertex<rockPositions.count;vertex++){
   const x=rockPositions.getX(vertex),y=rockPositions.getY(vertex),z=rockPositions.getZ(vertex);
   const distortion=.82+.28*colsurf3Hash(Math.round(x*97+y*41),Math.round(z*113),seed);
   rockPositions.setXYZ(vertex,x*distortion,y*(.72+.22*distortion),z*distortion);
 }
 rockGeo.computeVertexNormals();
 const rockMat=new THREE.MeshStandardMaterial({color:rockAccent.clone().multiplyScalar(.92),roughness:.99});
 const rockCount=environment.moon
  ?Math.min(156,Math.max(92,Math.round(outer*1.26)))
  :Math.min(320,Math.max(168,Math.round(outer*2.08))); 
 const rocks=new THREE.InstancedMesh(rockGeo,rockMat,rockCount);
 rocks.name='COLSURF.3R1 bloques minerales procedurales';
 const matrix=new THREE.Matrix4(),position=new THREE.Vector3(),scale=new THREE.Vector3(),
   quat=new THREE.Quaternion(),axis=new THREE.Vector3(0,1,0);
 const raycaster=new THREE.Raycaster();
 const rockPositionsForGround=rockGeo.getAttribute('position') as THREE.BufferAttribute;
 let lowestRockVertex=0;
 for(let j=0;j<rockPositionsForGround.count;j++)
   lowestRockVertex=Math.min(lowestRockVertex,rockPositionsForGround.getY(j));
 let placedRocks=0;
 if(nativeSurface){site.updateWorldMatrix(true,false);nativeSurface.updateWorldMatrix(true,false);}
 for(let i=0;i<rockCount;i++){
  const theta=colsurf3Hash(i,19,seed+209)*Math.PI*2;
  const clusterJitter=(colsurf3Hash(i,73,seed+507)-.5)*.28;
  const spreadBias=Math.pow(colsurf3Hash(i,63,seed+97),environment.moon?.76:.58);
  const radialBase=environment.moon?5.0:4.2;
  const radial=radialBase+spreadBias*Math.min(environment.moon?outer*.82:outer*.92,outer-2.2);
  const x=Math.cos(theta+clusterJitter)*radial,z=Math.sin(theta-clusterJitter)*radial;
  const size=footprint*(environment.moon
    ?(.018+.118*Math.pow(colsurf3Hash(i,41,seed+183),2.55))
    :(.022+.165*Math.pow(colsurf3Hash(i,41,seed+183),2.10)));
  // El anfitrión puede ser una luna irregular o estar escalado respecto a la
  // colonia: NO usar la curvatura de una esfera ideal si existe malla real.
  const idealY=Math.sqrt(Math.max(0,bodyRadius*bodyRadius-(radial*footprint)**2))-bodyRadius;
  const sampledY=nativeSurface
    ?colsurf4r6NativeGroundY(nativeSurface,site,x*footprint,z*footprint,bodyRadius,raycaster)
    :null;
  const localSurfaceY=(!environment.moon && nativeAligned)
    ?colsurf4r6NativeGroundY(mesh,site,x*footprint,z*footprint,bodyRadius,raycaster)
    :null;
  const nativeY=localSurfaceY??sampledY??(nativeSurface?null:idealY);
  if(nativeY===null)continue; // Nunca inventar apoyo en una esfera si falta suelo real.
  quat.setFromAxisAngle(axis,colsurf3Hash(i,13,seed+387)*Math.PI*2);
  scale.set(size,size*(.42+.58*colsurf3Hash(i,32,seed)),size*(.76+.66*colsurf3Hash(i,59,seed)));
  // El punto más bajo de la geometría deformada queda enterrado ligeramente.
  // Así no hay una separación visible entre roca y regolito, ni con pendiente.
  const burial=.22*scale.y;
  position.set(x*footprint,nativeY-lowestRockVertex*scale.y-burial,z*footprint);
  matrix.compose(position,quat,scale);rocks.setMatrixAt(placedRocks++,matrix);
 }
 rocks.count=placedRocks;
 rocks.instanceMatrix.needsUpdate=true;rocks.frustumCulled=false;rocks.receiveShadow=true;rocks.castShadow=true;
 site.add(rocks);
 const accessTracks:THREE.Mesh[]=[];
 if(environment.function==='EXTRACTION'||environment.function==='HABITATION'||
    environment.function==='RESEARCH'){
   const tracks=environment.function==='EXTRACTION'?2:1;
   for(let t=0;t<tracks;t++){
     const angle=colsurf3Hash(t,719,seed)*Math.PI*2;
     const pts:number[]=[],alpha:number[]=[],tris:number[]=[];
     const steps=36;
     for(let j=0;j<=steps;j++){
       const radial=2.8+(outer*.18)*j/steps;
       const heading=angle+.10*Math.sin(j/steps*Math.PI*1.5+seed*.001);
       const cx=Math.cos(heading)*radial,cz=Math.sin(heading)*radial;
       const tangentX=-Math.sin(heading),tangentZ=Math.cos(heading);
       const width=.20+Math.sin(j/steps*Math.PI)*.10;
       const fade=Math.sin(j/steps*Math.PI)*.13;
       for(const side of [-1,1]){
         const x=cx+tangentX*width*side,z=cz+tangentZ*width*side;
         pts.push(x*footprint,radialElevation(x,z)+footprint*.006,z*footprint);
         alpha.push(ground.r*.82,ground.g*.82,ground.b*.82,fade);
       }
       if(j<steps){const k=j*2;tris.push(k,k+1,k+2,k+1,k+3,k+2);}
     }
     const trackGeo=new THREE.BufferGeometry();
     trackGeo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
     trackGeo.setAttribute('color',new THREE.Float32BufferAttribute(alpha,4));
     trackGeo.setIndex(tris);trackGeo.computeVertexNormals();
     const trackMat=new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,
       depthWrite:!environment.moon,roughness:1,side:THREE.DoubleSide,opacity:environment.moon?.0:.72,
       polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
     const track=new THREE.Mesh(trackGeo,trackMat);
     track.visible=false; // Camino integrado por shader, sin cinta geométrica suelta.
     track.name='COLSURF.6 acceso compactado de reconstrucción procedural';
     track.frustumCulled=false;site.add(track);accessTracks.push(track);
   }
 }
 let disposed=false;
 return Object.freeze({terrain:mesh,rocks,accessTracks:Object.freeze(accessTracks),environment,radiusFootprints:outer,
  triangles:indices.length/3,dispose:()=>{
   if(disposed)return;disposed=true;
   site.remove(mesh,rocks,...accessTracks);
   geometry.dispose();material.dispose();rockGeo.dispose();rockMat.dispose();
   for(const road of accessTracks){road.geometry.dispose();(road.material as THREE.Material).dispose();}
  }});
}
