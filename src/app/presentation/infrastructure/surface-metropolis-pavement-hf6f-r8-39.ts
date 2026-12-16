import * as THREE from 'three';
import {bridgeRowsHF1} from './surface-river-performance-r11-hf1';
import {riverBridgeDeckR11} from './surface-river-section-39-5-r4';
import {attachMetroStreetHazeR8} from './surface-metropolis-street-haze-hf6f-r8-39';
import {metroFabricR8,metroTileVertexR8,METRO_R8_SUBDIVISIONS,METRO_R8_STREET_GLSL,type MetroUrbanLayoutR8,type MetroParcelR8} from './surface-metropolis-urban-hf6f-r8-39';
import type {MetroBuildingHF6f} from './surface-metropolis-hf6f-r1-39';
import type {UrbanDirectionHF5} from './surface-urban-network-hf5-39';
type MetroContactR8={ground:number;water:number|null;riverWater395?:number|null;basinWater395?:number|null;riverBridgeClearanceR11?:number};
/** Surface-only resource. One opaque draw per city, no extra point lights,
 * no screen-wide bloom, no changes to terrain or existing road meshes. */
export function attachMetroPavementR8(layer:THREE.Group,layout:MetroUrbanLayoutR8,built:readonly MetroBuildingHF6f[],radius:number,
 point:(d:UrbanDirectionHF5)=>THREE.Vector3,contact:(x:number,z:number,bridge?:boolean)=>MetroContactR8|null,
 radial:(d:UrbanDirectionHF5)=>THREE.Vector3,planned?:readonly MetroParcelR8[],near=true,clearance?:(a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3)=>number,streetHaze=false){
 const allowed=planned?new Set(planned.map(c=>c.id)):null;
 const cells=metroFabricR8(built,layout.spacing).filter(c=>!allowed||allowed.has(c.id)),n=near?METRO_R8_SUBDIVISIONS:2;
 if(!cells.length)return null;
 const positions:number[]=[],grid:number[]=[],indices:number[]=[],cache=new Map<string,number>(),correction=new Map<number,number>();
 let exactChecks=0;
 const nearRiverAxesR11=new Set<string>();
 const riverVertices395=new Set<string>(),riverMissing395:{cell:MetroParcelR8;i:number;j:number}[]=[];
 const riverOnly395=(t:MetroContactR8|null)=>!!t&&t.riverWater395!=null&&t.riverWater395>t.ground+radius*1e-8&&(t.basinWater395==null||t.basinWater395<=t.ground+radius*1e-8);
 const key395=(cell:MetroParcelR8,i:number,j:number)=>`${(cell.i*n+i)/n}/${(cell.j*n+j)/n}`;
 const a3=new THREE.Vector3(),b3=new THREE.Vector3(),c3=new THREE.Vector3();
 function vertex(cell:typeof cells[number],i:number,j:number):number{
  const v=metroTileVertexR8(layout,cell,i,j,n),key=`${v.u}/${v.v}`,old=cache.get(key);if(old!==undefined)return old;
  const p=point(v.direction),corner=Number.isInteger(v.u)&&Number.isInteger(v.v),t=contact(p.x,p.z,corner);
  if(corner&&t&&(t.riverBridgeClearanceR11??Infinity)<=radius*layout.spacing*1.5){for(const k of [-1,0,1]){nearRiverAxesR11.add(`u/${v.v+k}`);nearRiverAxesR11.add(`v/${v.u+k}`);}}
  if(!t||!Number.isFinite(t.ground)||t.water!==null&&(!Number.isFinite(t.water)||t.water>t.ground+radius*1e-8)){if(riverOnly395(t))riverVertices395.add(key);cache.set(key,-1);return -1;}
  // Below the existing HF5 carriageway lift: old interurban roads stay visible.
  const index=positions.length/3;positions.push(p.x,t.ground+radius*1.1e-6,p.z);grid.push(v.u,v.v);cache.set(key,index);return index;
 }
 for(const cell of cells)for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const a=vertex(cell,i,j),b=vertex(cell,i+1,j),c=vertex(cell,i,j+1),d=vertex(cell,i+1,j+1);
  // Do not fill missing/wet cells or bridge water with an invented plaza.
  if(Math.min(a,b,c,d)<0){
   if([[i,j],[i+1,j],[i,j+1],[i+1,j+1]].some(([x,y])=>riverVertices395.has(key395(cell,x!,y!))))riverMissing395.push({cell,i,j});
   continue;
  }
  // Midpoint support also rejects narrow water crossings. Use shared
  // corrections on neighboring triangles instead of overlapping decals.
  const middle=point(metroTileVertexR8(layout,cell,i+.5,j+.5,n).direction),t=contact(middle.x,middle.z);
  if(!t||!Number.isFinite(t.ground)||t.water!==null&&(!Number.isFinite(t.water)||t.water>t.ground+radius*1e-8)){if(riverOnly395(t))riverMissing395.push({cell,i,j});continue;}
  const average=(positions[a*3+1]!+positions[b*3+1]!+positions[c*3+1]!+positions[d*3+1]!)/4;
  let lift=Math.max(0,t.ground+radius*1.1e-6-average);
  const ys=[positions[a*3+1]!,positions[b*3+1]!,positions[c*3+1]!,positions[d*3+1]!];
  // Reuse the actual terrain index for rough nearby segments, within a
  // bounded budget. Smooth and distant surfaces use the midpoint support.
  if(near&&clearance&&exactChecks<4096&&(Math.max(...ys)-Math.min(...ys)>radius*4e-6||lift>radius*5e-7)){
   const first=clearance(a3.fromArray(positions,a*3),b3.fromArray(positions,b*3),c3.fromArray(positions,c*3));
   const second=clearance(a3.fromArray(positions,b*3),b3.fromArray(positions,d*3),c3.fromArray(positions,c*3));
   exactChecks+=2;
   if(Number.isFinite(first)&&Number.isFinite(second))lift=Math.max(lift,first+radius*1e-7,second+radius*1e-7);
  }
  // Do not turn a steep ridge into a gigantic raised platform.
  if(lift>radius*5e-6)continue;
  if(lift>0)for(const k of [a,b,c,d])correction.set(k,Math.max(correction.get(k)??0,lift));
  const x1=positions[b*3]!-positions[a*3]!,z1=positions[b*3+2]!-positions[a*3+2]!;
  const x2=positions[c*3]!-positions[a*3]!,z2=positions[c*3+2]!-positions[a*3+2]!;
  if(z1*x2-x1*z2>=0)indices.push(a,b,c,b,d,c);else indices.push(a,c,b,b,c,d);
 }
 for(const [k,lift] of correction)positions[k*3+1]!+=lift;
 // R11: the existing R8 grid supplies the only permitted bridge paths.
 // Collect the street axes of flooded cells, merge their connected dry
 // neighbours, then find full valley runs using the exact water contact.
 let riverDeckQuads395=0,bridgeProbeRowsHF1=0,bridgeFullRowsR11=0;
 const bridgeSidesR11:number[]=[],abutmentsR11:number[][]=[];
 const candidateAxes=new Set<string>(nearRiverAxesR11);
 for(const {cell} of riverMissing395){candidateAxes.add(`u/${cell.j}`);candidateAxes.add(`u/${cell.j+1}`);candidateAxes.add(`v/${cell.i}`);candidateAxes.add(`v/${cell.i+1}`);}
 const streetAxes=new Map<string,Set<number>>();
 const addAxis=(key:string,k:number)=>{if(!candidateAxes.has(key))return;const set=streetAxes.get(key)??new Set<number>();set.add(k);streetAxes.set(key,set);};
 for(const cell of cells){addAxis(`u/${cell.j}`,cell.i);addAxis(`u/${cell.j+1}`,cell.i);addAxis(`v/${cell.i}`,cell.j);addAxis(`v/${cell.i+1}`,cell.j);}
 for(const [key,intervals] of streetAxes){
  const [axis,value]=key.split('/'),fixed=Number(value),half=Math.abs(fixed)%4===0?.115:.080;
  const ordered=[...intervals].sort((a,b)=>a-b),gap=Math.max(radius*4e-6,radius*layout.spacing*half*.20);
  const uvAt=(along:number,side:number):[number,number]=>axis==='u'?[along,fixed+side*half]:[fixed+side*half,along];
  const rowAt=(along:number)=>{
   const points:THREE.Vector3[]=[],uvs:number[][]=[],contacts:MetroContactR8[]=[];
   for(const side of [-1,0,1]){const uv=uvAt(along,side),p=point(layout.at(uv[0]*layout.spacing,uv[1]*layout.spacing)),c=contact(p.x,p.z,side===0);
    if(!c||!Number.isFinite(c.ground)||c.water!=null&&!Number.isFinite(c.water))return null;
    if(c.water!=null&&c.water>c.ground+radius*1e-8&&!riverOnly395(c))return null;
    points.push(p);uvs.push(uv);contacts.push(c);
   }
   const wet=contacts.some(riverOnly395),ground=Math.max(...contacts.map(c=>c.ground)),water=Math.max(...contacts.map(c=>c.riverWater395??-Infinity));
   const bank=contacts[1]!.riverBridgeClearanceR11,clearance=bank===undefined?undefined:bank-radius*layout.spacing*half;
   return {along,points,uvs,ground,water,wet,valley:wet||(clearance??Infinity)<=0,clearance};
  };
  for(let i=0;i<ordered.length;){let j=i+1;while(j<ordered.length&&ordered[j]===ordered[j-1]!+1)j++;
   const lo=ordered[i]!,hi=ordered[j-1]!+1,steps=(hi-lo)*48;
   const sampled=bridgeRowsHF1(steps,k=>rowAt(lo+(hi-lo)*k/steps),(a,b)=>radius*layout.spacing*(hi-lo)*(b-a)/steps);
   const rows=sampled.rows;bridgeProbeRowsHF1+=sampled.probes;bridgeFullRowsR11+=steps+1;
   for(let a=0;a<rows.length;){if(!rows[a]?.valley){a++;continue;}let b=a+1;while(b<rows.length&&rows[b]?.valley)b++;
    const start=rows[a-1],end=rows[b];
    // No bridge to nowhere at the boundary of the existing city fabric.
    if(!start||!end||start.wet||end.wet||!rows.slice(a,b).some(r=>r?.wet)){a=b;continue;}
    const run=rows.slice(a-1,b+1).filter((r):r is NonNullable<typeof r>=>r!==null),floor=Math.max(...run.map(r=>r.water))+gap;
    const startY=start.ground+radius*3e-6,endY=end.ground+radius*3e-6;
    const thickness=Math.max(radius*1e-7,Math.min(radius*layout.spacing*half*.25,radius*3e-6));
    let previous:number[]|null=null;
    for(const row of run){const t=(row.along-start.along)/(end.along-start.along),deck=riverBridgeDeckR11(startY,endY,t,floor,row.ground+radius*3e-6);
     const ids=row.points.map((p,k)=>{const index=positions.length/3;positions.push(p.x,deck,p.z);grid.push(...row.uvs[k]!);return index;});
     if(previous){for(let k=0;k<2;k++){const a0=previous[k]!,b0=previous[k+1]!,c0=ids[k]!,d0=ids[k+1]!;const ax=positions[b0*3]!-positions[a0*3]!,az=positions[b0*3+2]!-positions[a0*3+2]!,bx=positions[c0*3]!-positions[a0*3]!,bz=positions[c0*3+2]!-positions[a0*3+2]!;
       if(az*bx-ax*bz>=0)indices.push(a0,b0,c0,b0,d0,c0);else indices.push(a0,c0,b0,b0,c0,d0);riverDeckQuads395++;}
      for(const k of [0,2]){const ia=previous[k]!*3,ib=ids[k]!*3,x=positions[ia]!,y=positions[ia+1]!,z=positions[ia+2]!,xx=positions[ib]!,yy=positions[ib+1]!,zz=positions[ib+2]!;
       bridgeSidesR11.push(x,y,z,xx,yy,zz,x,y-thickness,z,x,y-thickness,z,xx,yy,zz,xx,yy-thickness,zz);}}
     if(row===start||row===end){const p=row.points[1]!,bottom=row.ground-thickness*2;abutmentsR11.push([p.x,(bottom+deck)*.5,p.z,radius*layout.spacing*half*1.6,Math.max(thickness,deck-bottom)]);}
     previous=ids;
    }
    a=b;
   }
   i=j;
  }
 }
 if(!indices.length)return null;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('hfMetroR8Grid',new THREE.Float32BufferAttribute(grid,2));g.setIndex(indices);g.computeVertexNormals();
 const u0=Math.min(...cells.map(c=>c.i)),u1=Math.max(...cells.map(c=>c.i+1)),v0=Math.min(...cells.map(c=>c.j)),v1=Math.max(...cells.map(c=>c.j+1));
 const normals=[[u0,v0],[u1,v0],[u0,v1],[u1,v1]].map(([u,v])=>radial(layout.at(u!*layout.spacing,v!*layout.spacing)));
 const gain={value:new THREE.Vector4()},bounds={value:new THREE.Vector4(u0,v0,u1,v1)};const material=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.65,metalness:.18,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-.5,polygonOffsetUnits:-1});
 material.onBeforeCompile=shader=>{
  shader.uniforms['uMetroR8Night']=gain;shader.uniforms['uMetroR8Bounds']=bounds;
  shader.vertexShader='attribute vec2 hfMetroR8Grid; varying vec2 vMetroR8Grid;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMetroR8Grid=hfMetroR8Grid;');
  shader.fragmentShader=METRO_R8_STREET_GLSL+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nMetroR8Surface metroR8Packed=metroR8Surface(); diffuseColor.rgb*=metroR8Packed.albedo;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=metroR8Packed.radiance;');
 };
 material.customProgramCacheKey=()=> 'HF6f-R8 warm city pavement';
 const mesh=new THREE.Mesh(g,material);mesh.name='HF6f-R8 metropolitan streets and blocks';mesh.userData['hf6fR8Cells']=cells.length;mesh.userData['hf6fR8ExactTerrainChecks']=exactChecks;mesh.userData['riverBridgePerformanceHF1']={probes:bridgeProbeRowsHF1,previousFullRows:bridgeFullRowsR11};if(riverDeckQuads395)mesh.userData['riverDeckQuads395']=riverDeckQuads395;layer.add(mesh);
 const bridgeMaterialR11=bridgeSidesR11.length?new THREE.MeshStandardMaterial({color:0x505962,roughness:.8,metalness:.15,side:THREE.DoubleSide}):null;
 const bridgeGeometryR11=bridgeMaterialR11?new THREE.BufferGeometry():null;
 let fasciaR11:THREE.Mesh|null=null,abutmentMeshR11:THREE.InstancedMesh|null=null,abutmentGeometryR11:THREE.BoxGeometry|null=null;
 if(bridgeGeometryR11&&bridgeMaterialR11){bridgeGeometryR11.setAttribute('position',new THREE.Float32BufferAttribute(bridgeSidesR11,3));bridgeGeometryR11.computeVertexNormals();fasciaR11=new THREE.Mesh(bridgeGeometryR11,bridgeMaterialR11);fasciaR11.name='39.5-R11 metropolitan river bridge fascia';layer.add(fasciaR11);
  if(abutmentsR11.length){abutmentGeometryR11=new THREE.BoxGeometry(1,1,1);abutmentMeshR11=new THREE.InstancedMesh(abutmentGeometryR11,bridgeMaterialR11,abutmentsR11.length);abutmentMeshR11.name='39.5-R11 metropolitan river bridge abutments';
   abutmentsR11.forEach(([x,y,z,w,h],i)=>abutmentMeshR11!.setMatrixAt(i,new THREE.Matrix4().compose(new THREE.Vector3(x!,y!,z!),new THREE.Quaternion(),new THREE.Vector3(w!,h!,w!))));abutmentMeshR11.instanceMatrix.needsUpdate=true;abutmentMeshR11.computeBoundingSphere();layer.add(abutmentMeshR11);}
 }
 const haze=attachMetroStreetHazeR8(layer,g,radius*layout.spacing,gain,bounds,streetHaze);
 return {mesh,hasStreetHaze:!!haze,update(nightAt:(up:THREE.Vector3)=>number){for(let i=0;i<4;i++)gain.value.setComponent(i,Math.max(0,Math.min(1,nightAt(normals[i]!))));mesh.userData['hf6fR8Night']=(gain.value.x+gain.value.y+gain.value.z+gain.value.w)/4;haze?.update();},dispose(){haze?.dispose();mesh.removeFromParent();g.dispose();material.dispose();fasciaR11?.removeFromParent();abutmentMeshR11?.removeFromParent();abutmentMeshR11?.dispose();bridgeGeometryR11?.dispose();abutmentGeometryR11?.dispose();bridgeMaterialR11?.dispose();}};
}
