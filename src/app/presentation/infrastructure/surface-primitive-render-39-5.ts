/** PRIM.1 local scene only. Existing terrain and global optical atlas are read-only. */
import * as THREE from 'three';
import {primitiveVillageNightGainHF1,PRIM_HF1_POINT_SIZE} from './surface-primitive-night-hf1-39';
import {primitiveLayout39,PRIM1_MAX_HUTS,PRIM1_MAX_FIRES,type PrimitiveAnchor39} from './surface-primitive-settlement-39-5';
import {surfaceLightDirection39,surfaceArtificialNightXYZ39} from './surface-settlement-catalog-39';
import type {SurfaceSettlementContact39} from './surface-settlement-render-39';
import type {ColsurfN2IlluminatingSource} from './colsurf-n2-stellar-horizon-occlusion';
export interface PrimitiveBinding39 {readonly count:number;readonly performance:Readonly<{anchors:number;villages:number;huts:number;fires:number;rejected:number;contacts:number;buildMs:number}>;update(sources:readonly ColsurfN2IlluminatingSource[],camera:THREE.Camera,elapsed:number):void;dispose():void}
type Entry={matrix:THREE.Matrix4;color:THREE.Color};
type Fire={position:THREE.Vector3;up:THREE.Vector3;seed:number;gain:number};
type VillageGlowHF1={position:THREE.Vector3;up:THREE.Vector3;hasFire:boolean;gain:number};
const UP=new THREE.Vector3(0,1,0);
export function attachPrimitiveSettlements39(site:THREE.Group,surface:THREE.Mesh,radius:number,anchors:readonly PrimitiveAnchor39[],legacy:readonly THREE.Group[],sample:(x:number,z:number,building?:boolean)=>SurfaceSettlementContact39|null,environment:{cold:boolean;dry:boolean;combustion:boolean},localExtent=radius*.13):PrimitiveBinding39{
 const started=performance.now(),layer=new THREE.Group();layer.name='PRIM.1 native primitive settlements (reconstructed, not observed)';site.add(layer);
 const old=legacy.map(g=>({g,visible:g.visible}));for(const {g} of old)g.visible=false;
 const resources:{dispose():void}[]=[],details:THREE.Object3D[]=[],fires:Fire[]=[];
 const buckets=new Map<string,Entry[]>();
 const villageGlowsHF1:VillageGlowHF1[]=[];
 const paths:number[]=[],hutPositions:{x:number;z:number;r:number}[]=[];
 let contacts=0,count=0,villages=0,rejected=0;
 site.updateWorldMatrix(true,false);surface.updateWorldMatrix(true,false);
 const bodyToSite=site.matrixWorld.clone().invert().multiply(surface.matrixWorld);
 surface.geometry.computeBoundingSphere();const nativeRadius=surface.geometry.boundingSphere?.radius??radius;
 const observer=surface.worldToLocal(site.getWorldPosition(new THREE.Vector3())).normalize();
 // Bounded reconstruction scale (not inferred physical building dimensions).
 const u=radius*.000008;
 const at=(x:number,z:number,margin=0)=>{if(Math.hypot(x,z)+margin>localExtent)return null;contacts++;const c=sample(x,z,true);return c&&Number.isFinite(c.ground)&&(c.water===null||c.water<=c.ground+radius*1e-8)&&(c.riverWater395==null||c.riverWater395<=c.ground+radius*1e-8)&&(c.riverBankClearance395??Infinity)>margin?c.ground:null;};
 const q=new THREE.Quaternion(),m=new THREE.Matrix4(),v=new THREE.Vector3(),s=new THREE.Vector3();
 const entry=(key:string,x:number,y:number,z:number,w:number,h:number,d:number,yaw:number,color:THREE.Color)=>{
  q.setFromAxisAngle(UP,yaw);m.compose(v.set(x,y,z),q,s.set(w,h,d));const b=buckets.get(key)??[];b.push({matrix:m.clone(),color});buckets.set(key,b);
 };
 const candidates=anchors.map(a=>({a,d:new THREE.Vector3(...surfaceLightDirection39(a.latitude,a.longitude))})).map(o=>({...o,dot:observer.dot(o.d)})).filter(o=>o.dot>.78).sort((a,b)=>b.dot-a.dot||a.a.id.localeCompare(b.a.id));
 for(const {a,d} of candidates){
  if(count>=PRIM1_MAX_HUTS)break;
  const p=d.clone().multiplyScalar(nativeRadius).applyMatrix4(bodyToSite),before=count;
  if(Math.hypot(p.x,p.z)>localExtent+u*24)continue;
  // A river introduced after the atlas was generated may occupy the centre.
  // Reconstruct on the nearest dry bank inside a small part of the same
  // optical cell; the atlas coordinate and scientific identity never move.
  if(at(p.x,p.z,u)===null){
   let found=false;for(let ring=1;ring<=5&&!found;ring++)for(let j=0;j<12;j++){
    const angle=j*Math.PI/6,offset=ring*u*8,x=p.x+Math.cos(angle)*offset,z=p.z+Math.sin(angle)*offset;
    if(at(x,z,u*2)!==null){p.x=x;p.z=z;found=true;break;}
   }
   if(!found){rejected++;continue;}
  }
  // Body-fixed tangent basis: opening an adjacent parcel must not rotate
  // the village around its canonical atlas point. Only vertical contact is
  // resolved against the currently rendered terrain.
  const east=new THREE.Vector3(-Math.sin(a.longitude),0,Math.cos(a.longitude)).transformDirection(bodyToSite);
  const south=new THREE.Vector3(Math.sin(a.latitude)*Math.cos(a.longitude),-Math.cos(a.latitude),Math.sin(a.latitude)*Math.sin(a.longitude)).transformDirection(bodyToSite);
  const localHuts:{x:number;z:number;r:number;group:number;ground:number}[]=[];
  const huts=primitiveLayout39(a,environment.cold,environment.dry);
  for(const h of huts){
   if(count>=PRIM1_MAX_HUTS)break;
   const w=h.width*u,dep=h.depth*u,height=h.height*u,r=Math.hypot(w,dep)*.60;
   const ox=(east.x*h.x+south.x*h.z)*u,oz=(east.z*h.x+south.z*h.z)*u;
   const yaw=Math.atan2(east.x*Math.sin(h.yaw)+south.x*Math.cos(h.yaw),east.z*Math.sin(h.yaw)+south.z*Math.cos(h.yaw));
   let x=p.x+ox,z=p.z+oz,ground:number|null=null,low=0;
   // A compact dry-site search never changes the body-fixed settlement anchor.
   for(let attempt=0;attempt<7;attempt++){
    const angle=attempt*2.399963+a.seed%31; x=p.x+ox+(east.x*Math.cos(angle)+south.x*Math.sin(angle))*attempt*u*.55;z=p.z+oz+(east.z*Math.cos(angle)+south.z*Math.sin(angle))*attempt*u*.55;
    if(hutPositions.some(b=>Math.hypot(x-b.x,z-b.z)<r+b.r))continue;
    const center=at(x,z,r);if(center===null)continue;
    const values=[center,at(x-r,z),at(x+r,z),at(x,z-r),at(x,z+r)];
    if(values.some(y=>y===null))continue;
    const hi=Math.max(...values as number[]),lo=Math.min(...values as number[]);
    if(hi-lo>u*.65)continue;ground=hi;low=lo;break;
   }
   if(ground===null){rejected++;continue;}
   hutPositions.push({x,z,r});localHuts.push({x,z,r,group:h.group,ground});count++;
   const wall=new THREE.Color(h.shape==='STONE'?0x77705e:h.shape==='DOME'?0x967649:0x9a7752).multiplyScalar(.78+h.tint*.40);
   const roof=new THREE.Color(h.shape==='STONE'?0x68675b:h.shape==='DOME'?0x987346:0x70603b).multiplyScalar(.8+h.tint*.35);
   if(ground-low>u*.03)entry('foundation',x,(ground+low)/2,z,w*.91,ground-low+u*.02,dep*.91,yaw,wall.clone().multiplyScalar(.75));
   if(h.shape==='DOME')entry('dome',x,ground+height*.40,z,w,height*.80,dep,yaw,wall);
   else{
    entry(h.shape==='ROUND'?'round':'wall',x,ground+height*.26,z,w,height*.52,dep,yaw,wall);
    entry(h.shape==='ROUND'?'cone':h.shape==='GABLE'?'gable':'stoneRoof',x,ground+height*.73,z,w*1.14,height*.49,dep*1.14,yaw,roof);
   }
   const front=dep*(h.shape==='DOME'?.40:.505);
   entry('door',x+Math.sin(yaw)*front,ground+height*.19,z+Math.cos(yaw)*front,w*.22,height*.35,u*.025,yaw,new THREE.Color(0x261d15));
  }
  if(count===before)continue;villages++;
  const firstFireHF1=fires.length;
  // One common fire per occupied family cluster, positioned on dry ground
  // away from walls. No individual dynamic lights or particles per building.
  const groups=new Map<number,typeof localHuts>();for(const h of localHuts){const g=groups.get(h.group)??[];g.push(h);groups.set(h.group,g);}
  for(const [g,members] of groups){
   if(fires.length>=PRIM1_MAX_FIRES)break;
   const cx=members.reduce((n,h)=>n+h.x,0)/members.length,cz=members.reduce((n,h)=>n+h.z,0)/members.length;
   let fire:THREE.Vector3|null=null;
   for(let i=0;i<12;i++){const angle=i*2.399963,x=cx+Math.cos(angle)*i*u*.23,z=cz+Math.sin(angle)*i*u*.23;
    if(hutPositions.some(h=>Math.hypot(x-h.x,z-h.z)<h.r+u*.35))continue;
    const y=at(x,z,u*.24);if(y===null)continue;fire=new THREE.Vector3(x,y+u*.07,z);break;}
   if(!fire)continue;
   const up=fire.clone().sub(new THREE.Vector3().setFromMatrixPosition(bodyToSite)).normalize();
   fires.push({position:fire,up,seed:a.seed+g,gain:-1});
   if(environment.combustion){
    // Shared low-poly stones and logs create an actual hearth instead of a
    // floating luminous marker. All feet use the same rendered ground.
    for(let i=0;i<6;i++){const angle=i*Math.PI/3,dx=Math.cos(angle)*u*.19,dz=Math.sin(angle)*u*.19;
     const y=at(fire.x+dx,fire.z+dz);if(y!==null)entry('hearthStone',fire.x+dx,y+u*.026,fire.z+dz,u*.11,u*.07,u*.10,angle,new THREE.Color(0x756b60));}
    for(let i=0;i<2;i++)entry('hearthLog',fire.x,fire.y-u*.035,fire.z,u*.34,u*.055,u*.065,i*Math.PI/2+.4,new THREE.Color(0x473224));
   }
   // Short unlit earth paths: separate mesh, no carving, only dry samples.
   for(const h of members.filter((_,i)=>i%2===0)){const dx=fire.x-h.x,dz=fire.z-h.z,length=Math.hypot(dx,dz);if(length<h.r+u*.3||length>u*8)continue;
    const nx=dx/length,nz=dz/length,half=u*.045;let prev:number[]|null=null;
    for(let i=0;i<=4;i++){const t=h.r+(length-h.r-u*.25)*i/4,x=h.x+nx*t,z=h.z+nz*t;
     const x1=x-nz*half,z1=z+nx*half,x2=x+nz*half,z2=z-nx*half,y1=at(x1,z1),y2=at(x2,z2);
     if(y1===null||y2===null){prev=null;continue;}const row=[x1,y1+u*.016,z1,x2,y2+u*.016,z2];
     if(prev)paths.push(...prev,...row.slice(0,3),...prev.slice(3),...row.slice(0,3),...row.slice(3));prev=row;
    }
   }
  }
  // Exactly one distant optical signature per actually occupied village.
  // If no hearth could be placed, use the dry support of an occupied hut
  // as an unresolved warm interior source, not a new fire or settlement.
  const first=fires[firstFireHF1],hut=localHuts[0]!;
  const position=(first?.position.clone()??new THREE.Vector3(hut.x,hut.ground+u*.8,hut.z));
  position.y+=u*.20;
  const up=position.clone().sub(new THREE.Vector3().setFromMatrixPosition(bodyToSite)).normalize();
  villageGlowsHF1.push({position,up,hasFire:!!first,gain:-1});
 }
 if(!count){
  const stats=Object.freeze({anchors:anchors.length,villages:0,huts:0,fires:0,rejected,contacts,buildMs:performance.now()-started});
  layer.userData['primitiveStats39']=stats;let disposed=false;
  return {count:0,performance:stats,update(){},dispose(){if(disposed)return;disposed=true;for(const {g,visible} of old)g.visible=visible;layer.removeFromParent();}};
 }
 const material=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.96,metalness:0});resources.push(material);
 // Approximate fire bounce on nearby hut walls without one dynamic light per
 // hearth. A single shared night uniform; static instance weights at build.
 const ambientNight={value:0};
 material.onBeforeCompile=shader=>{
  shader.uniforms['primAmbientNight']=ambientNight;
  shader.vertexShader='attribute float primHearthGain; varying float vPrimHearthGain;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPrimHearthGain=primHearthGain;');
  shader.fragmentShader='uniform float primAmbientNight; varying float vPrimHearthGain;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(0.13,0.038,0.009)*vPrimHearthGain*primAmbientNight;');
 };
 material.customProgramCacheKey=()=> 'GENESIS-PRIM1-hearth-bounce-v1';
 const geometries:Record<string,THREE.BufferGeometry>={foundation:new THREE.BoxGeometry(1,1,1),wall:new THREE.BoxGeometry(1,1,1),round:new THREE.CylinderGeometry(.5,.5,1,10),cone:new THREE.ConeGeometry(.5,1,10),gable:new THREE.CylinderGeometry(.57,.57,1,3),stoneRoof:new THREE.CylinderGeometry(.38,.5,1,6),dome:new THREE.SphereGeometry(.5,10,7),door:new THREE.BoxGeometry(1,1,1),hearthStone:new THREE.DodecahedronGeometry(.5,0),hearthLog:new THREE.BoxGeometry(1,1,1)};
 // A triangular prism with ridge along local z and a horizontal floor.
 geometries['gable']!.dispose();const gable=new THREE.BufferGeometry();gable.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,-.5,.5,-.5,-.5,0,.5,-.5, -.5,-.5,.5,0,.5,.5,.5,-.5,.5, -.5,-.5,-.5,0,.5,-.5,0,.5,.5, -.5,-.5,-.5,0,.5,.5,-.5,-.5,.5, .5,-.5,-.5,.5,-.5,.5,0,.5,.5, .5,-.5,-.5,0,.5,.5,0,.5,-.5],3));const gp=gable.getAttribute('position');for(let i=0;i<gp.count;i+=3){const x=gp.getX(i+1),y=gp.getY(i+1),z=gp.getZ(i+1);gp.setXYZ(i+1,gp.getX(i+2),gp.getY(i+2),gp.getZ(i+2));gp.setXYZ(i+2,x,y,z);}gable.computeVertexNormals();geometries['gable']=gable;
 for(const [key,geometry] of Object.entries(geometries)){resources.push(geometry);const b=buckets.get(key);if(!b?.length)continue;const hearthWeights=new Float32Array(b.length);for(let i=0;i<b.length;i++){const pos=new THREE.Vector3().setFromMatrixPosition(b[i]!.matrix);let closest=Infinity;for(const f of fires)closest=Math.min(closest,Math.hypot(pos.x-f.position.x,pos.z-f.position.z)/u);hearthWeights[i]=Math.max(0,1-closest/5)**2;}geometry.setAttribute('primHearthGain',new THREE.InstancedBufferAttribute(hearthWeights,1));const mesh=new THREE.InstancedMesh(geometry,material,b.length);mesh.name=`PRIM.1 ${key}`;b.forEach((e,i)=>{mesh.setMatrixAt(i,e.matrix);mesh.setColorAt(i,e.color);});mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();layer.add(mesh);resources.push(mesh);if(key==='door'||key.startsWith('hearth'))details.push(mesh);}
 if(paths.length){const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(paths,3));geometry.computeVertexNormals();const mat=new THREE.MeshStandardMaterial({color:0x786344,roughness:1,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});const mesh=new THREE.Mesh(geometry,mat);mesh.name='PRIM.1 unlit footpaths';layer.add(mesh);resources.push(geometry,mat);details.push(mesh);}
 const elapsedUniform={value:0};
 const fireMaterial=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false,transparent:false});resources.push(fireMaterial);
 if(environment.combustion)fireMaterial.onBeforeCompile=shader=>{shader.uniforms['primTime']=elapsedUniform;shader.vertexShader='uniform float primTime; varying float vPrimPhase;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPrimPhase=0.0;\n#ifdef USE_INSTANCING\n vPrimPhase=fract(sin(dot(instanceMatrix[3].xz,vec2(12345.7,9876.1)))*43758.54)*6.28318;\n#endif\n transformed.y *= 0.94 + 0.11*sin(primTime*7.0+vPrimPhase);');shader.fragmentShader='uniform float primTime; varying float vPrimPhase;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb *= 0.88+0.12*sin(primTime*7.0+vPrimPhase)+0.06*sin(primTime*13.0+vPrimPhase*1.9);');};
 fireMaterial.customProgramCacheKey=()=>environment.combustion?'GENESIS-PRIM1-fire-v1':'GENESIS-PRIM1-amber-v1';
 const flameGeo=environment.combustion?new THREE.ConeGeometry(.5,1,7):new THREE.SphereGeometry(.5,8,6);resources.push(flameGeo);
 const flame=new THREE.InstancedMesh(flameGeo,fireMaterial,fires.length*(environment.combustion?3:1));flame.name=environment.combustion?'PRIM.1 fire flames':'PRIM.1 unresolved warm sources';resources.push(flame);if(fires.length)layer.add(flame);
 const glowTexData=new Uint8Array(32*32*4);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const i=(y*32+x)*4,t=Math.max(0,1-Math.hypot((x-15.5)/15.5,(y-15.5)/15.5));glowTexData.set([255,255,255,Math.round(t*t*210)],i);}
 const glowTex=new THREE.DataTexture(glowTexData,32,32,THREE.RGBAFormat);glowTex.needsUpdate=true;glowTex.magFilter=THREE.LinearFilter;glowTex.minFilter=THREE.LinearFilter;
 const glowGeo=new THREE.PlaneGeometry(1,1);glowGeo.rotateX(-Math.PI/2);
 const glowMat=new THREE.MeshBasicMaterial({map:glowTex,color:0xffffff,transparent:true,opacity:.65,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide});
 const glow=new THREE.InstancedMesh(glowGeo,glowMat,fires.length);glow.name='PRIM.1 local fire pools';resources.push(glowTex,glowGeo,glowMat,glow);if(fires.length)layer.add(glow);
 // A single batched, depth-tested optical LOD. Fixed screen size prevents
 // the physical hearth geometry becoming subpixel during aerial navigation.
 // No labels, no x-ray markers, no light objects or terrain queries.
 const villageGeoHF1=new THREE.BufferGeometry();
 const villagePositionsHF1=new Float32Array(villageGlowsHF1.length*3),villageColorsHF1=new Float32Array(villageGlowsHF1.length*3);
 villageGlowsHF1.forEach((g,i)=>{villagePositionsHF1[i*3]=g.position.x;villagePositionsHF1[i*3+1]=g.position.y;villagePositionsHF1[i*3+2]=g.position.z;});
 villageGeoHF1.setAttribute('position',new THREE.BufferAttribute(villagePositionsHF1,3));
 const villageColorHF1=new THREE.BufferAttribute(villageColorsHF1,3).setUsage(THREE.DynamicDrawUsage);
 villageGeoHF1.setAttribute('color',villageColorHF1);villageGeoHF1.computeBoundingSphere();
 const villageMatHF1=new THREE.PointsMaterial({color:0xffffff,map:glowTex,vertexColors:true,size:PRIM_HF1_POINT_SIZE,sizeAttenuation:false,transparent:true,opacity:1,depthTest:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false});
 const villageMeshHF1=new THREE.Points(villageGeoHF1,villageMatHF1);villageMeshHF1.name='PRIM.1-HF1 distant village fire glow';
 villageMeshHF1.frustumCulled=false;villageMeshHF1.visible=false;layer.add(villageMeshHF1);resources.push(villageGeoHF1,villageMatHF1);
 const villageTintHF1=new THREE.Color(0xffa13d);
 const fireParts=environment.combustion?3:1;
 const colors=[new THREE.Color(0xff631e),new THREE.Color(0xffc33e),new THREE.Color(0xffe6a3)];
 fires.forEach((f,i)=>{for(let j=0;j<fireParts;j++){const h=u*(j===0?.37:j===1?.26:.19),w=u*(j===0?.24:j===1?.13:.10);m.compose(v.copy(f.position).add(new THREE.Vector3((j-1)*u*.046,h*.45,0)),q.identity(),s.set(w,h,w));flame.setMatrixAt(i*fireParts+j,m);flame.setColorAt(i*fireParts+j,colors[j]!);}
  m.compose(v.copy(f.position).add(new THREE.Vector3(0,u*.025,0)),q.identity(),s.set(u*2.7,1,u*2.7));glow.setMatrixAt(i,m);glow.setColorAt(i,new THREE.Color(0xff7b24));});
 flame.instanceMatrix.needsUpdate=true;glow.instanceMatrix.needsUpdate=true;if(flame.instanceColor)flame.instanceColor.needsUpdate=true;if(glow.instanceColor)glow.instanceColor.needsUpdate=true;if(fires.length){flame.computeBoundingSphere();glow.computeBoundingSphere();}
 // Only two local, non-shadowing lights; no global atmospheric changes.
 const lamps=Array.from({length:Math.min(2,fires.length)},()=>{const l=new THREE.PointLight(0xffa045,0,u*3.2,2);layer.add(l);resources.push(l);return l;});
 const cameraLocal=new THREE.Vector3(),worldUp=new THREE.Vector3(),color=new THREE.Color();let disposed=false,lastDetail=true;
 const stats=Object.freeze({anchors:anchors.length,villages,huts:count,fires:fires.length,rejected,contacts,buildMs:performance.now()-started});layer.userData['primitiveStats39']=stats;
 return {count,performance:stats,update(sources,camera,elapsed){if(disposed)return;site.updateWorldMatrix(true,false);elapsedUniform.value=elapsed;
  site.worldToLocal(camera.getWorldPosition(cameraLocal));let changed=false;let nearest=Infinity,nightTotal=0;
  for(let i=0;i<fires.length;i++){const f=fires[i]!;nearest=Math.min(nearest,cameraLocal.distanceToSquared(f.position));worldUp.copy(f.up).transformDirection(site.matrixWorld);const gain=surfaceArtificialNightXYZ39(worldUp.x,worldUp.y,worldUp.z,sources);nightTotal+=gain;if(Math.abs(gain-f.gain)>.005){f.gain=gain;changed=true;for(let j=0;j<fireParts;j++)flame.setColorAt(i*fireParts+j,color.copy(colors[j]!).multiplyScalar(.22+.78*gain));glow.setColorAt(i,color.setHex(0xff7b24).multiplyScalar(gain*.65));}}
  ambientNight.value=fires.length?nightTotal/fires.length:0;
  let villageChangedHF1=false,villageVisibleHF1=false;
  for(let i=0;i<villageGlowsHF1.length;i++){
   const g=villageGlowsHF1[i]!;worldUp.copy(g.up).transformDirection(site.matrixWorld);
   const night=surfaceArtificialNightXYZ39(worldUp.x,worldUp.y,worldUp.z,sources);
   const gain=primitiveVillageNightGainHF1(night,cameraLocal.distanceTo(g.position)/u,g.hasFire);
   villageVisibleHF1||=gain>0;
   if(g.gain===gain)continue;g.gain=gain;villageChangedHF1=true;
   villageColorHF1.setXYZ(i,villageTintHF1.r*gain,villageTintHF1.g*gain,villageTintHF1.b*gain);
  }
  villageMeshHF1.visible=villageVisibleHF1;if(villageChangedHF1)villageColorHF1.needsUpdate=true;
  if(changed){if(flame.instanceColor)flame.instanceColor.needsUpdate=true;if(glow.instanceColor)glow.instanceColor.needsUpdate=true;}
  const detail=nearest<(u*900)**2;if(detail!==lastDetail){lastDetail=detail;for(const o of details)o.visible=detail;}
  const closest:[Fire|null,Fire|null]=[null,null];let d0=Infinity,d1=Infinity;for(const f of fires){const d=f.position.distanceToSquared(cameraLocal);if(d<d0){closest[1]=closest[0];d1=d0;closest[0]=f;d0=d;}else if(d<d1){closest[1]=f;d1=d;}}lamps.forEach((l,i)=>{const f=closest[i];if(!f){l.intensity=0;return;}l.position.copy(f.position);l.position.y+=u*.35;l.intensity=(u*1.5)**2*2*f.gain*(.9+.1*Math.sin(elapsed*7+f.seed));});
 },dispose(){if(disposed)return;disposed=true;for(const {g,visible} of old)g.visible=visible;layer.removeFromParent();for(const r of resources)r.dispose();}};
}
