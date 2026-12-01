import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {hf11r1HostGeometry,hf11r1HostSkyProjection} from './colsurf-n2-hf11r1-host-projection';
import {hf11r1HideOrbitalContext} from './colsurf-n2-hf11r1-orbital-context';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import {colsurf6SampleTerrain} from './colsurf6-heightfield';
import {attachColsurfN1LocalNight,colsurfN1SkyDistance} from './colsurf-n1-local-night';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const env:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,
  pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'RECONSTRUCTION'};
const pos={x:3,y:0,z:0};
describe('GENESIS COLSURF.N2.HF11R1 · paridad lunar y proyección del anfitrión',()=>{
  it('radio angular físico, incluido paralaje del enclave; no depende del zoom',()=>{
    const near=hf11r1HostGeometry(pos,{x:-1,y:0,z:0},.2,1)!;
    const far=hf11r1HostGeometry(pos,{x:1,y:0,z:0},.2,1)!;
    expect(near.distancePlanetRadii).toBeCloseTo(2.8,12);
    expect(far.distancePlanetRadii).toBeCloseTo(3.2,12);
    expect(near.angularRadiusRadians).toBeCloseTo(Math.asin(1/2.8),12);
    expect(near.angularRadiusRadians).toBeGreaterThan(far.angularRadiusRadians);
    expect(near.direction.x).toBeCloseTo(-1,12);
    expect(hf11r1HostGeometry(pos,{x:0,y:0,z:0},.2,1)).toBeNull();
  });
  it('preserva ángulo de tangencia y recorta distancia, nunca el disco',()=>{
    for(const angle of [.003,.06,.2,.6,1.1]){
      const p=hf11r1HostSkyProjection(.001,10,angle,1,1,[1.03,1.1,3])!;
      expect(Math.asin(p.scale/p.distance)).toBeCloseTo(angle,12);
      const extent=Math.max(1,...[1.03,1.1,3].filter((_,i)=>p.included[i]));
      expect(p.distance+p.scale*extent).toBeLessThan(10);
      expect(p.distance-p.scale*extent).toBeGreaterThan(.001);
    }
    const close=hf11r1HostSkyProjection(.001,10,.6,1,1,[1.04,3])!;
    expect(close.included).toEqual([true,false]);
    const far=hf11r1HostSkyProjection(.001,10,.1,1,1,[1.04,3])!;
    expect(far.included).toEqual([true,true]);
  });
  it('oculta el halo cian, guías y cuerpos orbitales, con restauración exacta',()=>{
    const root=new THREE.Group(),body=new THREE.Group(),site=new THREE.Group();
    const halo=new THREE.Group(),guide=new THREE.Group(),host=new THREE.Group(),alreadyHidden=new THREE.Group();
    halo.name='GENESIS selected moon scientific context halo';alreadyHidden.visible=false;
    root.add(body,guide,host,alreadyHidden);body.add(site,halo);
    const states=new Map<THREE.Object3D,boolean>();
    hf11r1HideOrbitalContext(root,site,states);
    expect(body.visible).toBe(true);expect(site.visible).toBe(true);
    expect([halo,guide,host,alreadyHidden].every(o=>!o.visible)).toBe(true);
    hf11r1HideOrbitalContext(root,site,states);
    for(const [object,visible] of states)object.visible=visible;
    expect([halo,guide,host].every(o=>o.visible)).toBe(true);expect(alreadyHidden.visible).toBe(false);
  });
  it('conserva fases HF9, diámetro y capas del planeta al proyectar y liberar',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
    scene.add(site);scene.background=new THREE.Color('#000000');
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,env)!;
    const object=new THREE.Group(),ring=new THREE.Group(),atmosphere=new THREE.Group();object.add(ring,atmosphere);
    let released=false,updates=0;
    const host={id:'host-planet',directionWorld:new THREE.Vector3(0,1,0),angularRadiusRadians:.6,colorHex:'#778899',
      createVisual:()=>({object,nativeRadius:1,coreExtentRadius:1,optionalSkyLayers:[{object:ring,extentRadius:3},{object:atmosphere,extentRadius:1.04}],
        resources:[{dispose:()=>{released=true;}}],updateOptics:()=>{updates++;}})};
    binding.update(camera,[{x:0,y:-1,z:0,weight01:1}],[host]);
    expect(object.visible).toBe(true);expect(ring.visible).toBe(false);expect(atmosphere.visible).toBe(true);
    const d=object.position.distanceTo(camera.getWorldPosition(new THREE.Vector3()));
    expect(Math.asin(object.scale.x/d)).toBeCloseTo(.6,12);
    expect(d+object.scale.x*1.04).toBeLessThan(colsurfN1SkyDistance(camera));
    binding.update(camera,[{x:0,y:1,z:0,weight01:1}],[{...host,angularRadiusRadians:.1}]);
    expect(ring.visible).toBe(true);expect(updates).toBe(2);
    binding.update(camera,[{x:0,y:1,z:0,weight01:1}],[{...host,directionWorld:new THREE.Vector3(0,-1,0)}]);
    expect(object.visible).toBe(false);binding.dispose();expect(released).toBe(true);
  });
  it.each([18,42,110,400])('relieve lunar continuo y estable en dominio %s',radius=>{
    const config={seed:147,radius,lunar:true,surfaceStyle:'ROCKY',landform:'CRATER_RIM' as const};
    const samples:number[]=[];
    for(let i=0;i<24;i++)for(let j=1;j<=6;j++){
      const r=radius*j/7,a=i*Math.PI/12;
      samples.push(colsurf6SampleTerrain(r*Math.cos(a),r*Math.sin(a),config).height);
    }
    expect(samples.every(v=>Number.isFinite(v)&&v>=0)).toBe(true);
    expect(Math.max(...samples)).toBeGreaterThan(1);
    expect(new Set(samples.map(v=>v.toFixed(2))).size).toBeGreaterThan(15);
    expect(colsurf6SampleTerrain(0,0,config).height).toBe(0);
    expect(colsurf6SampleTerrain(radius,0,config).height).toBe(0);
  });
  it.each(['regular','irregular'])('mismo COLSURF.6G/6I sobre malla lunar %s',kind=>{
    const bodyRadius=kind==='irregular'?.08:1;
    const root=new THREE.Group(),site=new THREE.Group();
    const geometry=new THREE.SphereGeometry(1,48,32);
    if(kind==='irregular'){
      const p=geometry.getAttribute('position');
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.07*x*z+.05*Math.sin(4*x)*y;
        p.setXYZ(i,x*f,y*f,z*f);
      }
      p.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere();
    }
    const map=new THREE.DataTexture(new Uint8Array([117,119,124,255]),1,1);map.needsUpdate=true;
    const material=new THREE.MeshPhysicalMaterial({map});
    const surface=new THREE.Mesh(geometry,material);surface.scale.setScalar(bodyRadius);
    site.position.y=bodyRadius;root.add(surface,site);root.updateMatrixWorld(true);
    const footprint=bodyRadius*.0005;
    const ctx=attachColvis3NativeTerrainT7i(surface,site,147,true,footprint,bodyRadius,env)!;
    const ground=site.children.find(o=>o.name.includes('COLSURF.6G suelo local')) as THREE.Mesh;
    expect(ground).toBeInstanceOf(THREE.Mesh);
    expect((ground.material as THREE.MeshStandardMaterial).map).toBe(map);
    expect((ground.material as THREE.MeshStandardMaterial).depthWrite).toBe(true);
    expect(ground.geometry.index!.count/3).toBeGreaterThan(40000);
    expect(site.children.some(o=>o.userData['colsurf6iRockField']===true)).toBe(true);
    expect(ctx.sampleGroundAt(0,0)).not.toBeNull();
    expect(ctx.sampleGroundAt(footprint*60,footprint*40)).not.toBeNull();
    let disposed=false;(ground.material as THREE.Material).addEventListener('dispose',()=>{disposed=true;});
    ctx.dispose();expect(disposed).toBe(true);expect(surface.material).toBe(material);
    expect(site.children).toHaveLength(0);geometry.dispose();map.dispose();material.dispose();
  },15000);
});
