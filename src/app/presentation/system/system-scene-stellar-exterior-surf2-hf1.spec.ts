import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {stellarRayHitsPhotosphereSURF2HF1,stellarExteriorShaderSourcesSURF2HF1,stellarInscribedMaskScale418HF1} from './system-scene-stellar-exterior-mask-surf2-hf1';
import {systemSceneBodyLodSegmentsV1} from './system-scene-lod';
import {bindStellarExteriorOpticsSURF2HF1} from './system-scene-stellar-exterior-optics-surf2-hf1';

describe('GENESIS STARVIS.SURF.2-HF1/HF3 — silueta fotosférica y óptica exterior',()=>{
  it('reproduce el plano óptico delante del limbo fuera de eje y lo excluye',()=>{
    const center={x:1.6,y:0,z:-3},radius=.5;
    let overlaps=0,exterior=0,mismatches=0;
    for(let i=0;i<200;i++)for(let j=0;j<200;j++){
      const p={x:.8+i*.008,y:-.8+j*.008,z:-3};
      const norm=Math.hypot(p.x,p.y,p.z),dot=(p.x*center.x+p.z*center.z)/norm;
      const disc=dot*dot-(center.x**2+center.z**2-radius**2);
      const hit=disc>0&&dot>0;
      if(stellarRayHitsPhotosphereSURF2HF1(p,center,radius)!==hit)mismatches++;
      if(hit&&norm<dot-Math.sqrt(disc))overlaps++;
      if(!hit)exterior++;
    }
    expect(mismatches).toBe(0);expect(overlaps).toBeGreaterThan(0);expect(exterior).toBeGreaterThan(0);
  },15000);
  it('distingue proyecciones ortográficas, cuerpos detrás y disco oculto',()=>{
    expect(stellarRayHitsPhotosphereSURF2HF1({x:1,y:0,z:-3},{x:1,y:0,z:-3},.4,true)).toBe(true);
    expect(stellarRayHitsPhotosphereSURF2HF1({x:1.5,y:0,z:-3},{x:1,y:0,z:-3},.4,true)).toBe(false);
    expect(stellarRayHitsPhotosphereSURF2HF1({x:0,y:0,z:-3},{x:0,y:0,z:3},.4)).toBe(false);
    expect(stellarRayHitsPhotosphereSURF2HF1({x:0,y:0,z:-3},{x:0,y:0,z:-3},0)).toBe(false);
  });
  it('inyecta la máscara en el shader real SpriteMaterial sin cambiar sus contratos',()=>{
    const material=new THREE.SpriteMaterial({transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending});
    const sprite=new THREE.Sprite(material),geometry=new THREE.SphereGeometry(.5,32,24),coreMaterial=new THREE.MeshBasicMaterial();
    const core=new THREE.Mesh(geometry,coreMaterial),scene=new THREE.Scene(),parent=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.1,100);
    parent.position.set(1,2,-10);parent.scale.setScalar(2);core.scale.setScalar(.8);parent.add(core,sprite);scene.add(parent);scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
    try{
      bindStellarExteriorOpticsSURF2HF1(sprite,core,.5);
      const shader:{uniforms:Record<string,THREE.IUniform>;vertexShader:string;fragmentShader:string}={uniforms:{...THREE.ShaderLib['sprite'].uniforms},vertexShader:THREE.ShaderLib['sprite'].vertexShader,fragmentShader:THREE.ShaderLib['sprite'].fragmentShader};
      const renderer={} as THREE.WebGLRenderer;
      material.onBeforeCompile(shader as unknown as Parameters<THREE.SpriteMaterial['onBeforeCompile']>[0],renderer);
      sprite.onBeforeRender(renderer,scene,camera,sprite.geometry,material,null as unknown as Parameters<THREE.Sprite['onBeforeRender']>[5]);
      expect(shader.vertexShader).toContain('vStarOpticalViewSURF2HF1 = mvPosition.xyz;');
      expect(shader.fragmentShader).toContain('if (starInsideOwnPhotosphereSURF2HF1()) discard;');
      expect((shader.uniforms['uStarSphereViewSURF2HF1']!.value as THREE.Vector4).toArray()).toEqual([1,2,-10,.8]);
      expect(material.depthTest).toBe(true);expect(material.depthWrite).toBe(false);expect(material.blending).toBe(THREE.AdditiveBlending);
      core.visible=false;sprite.onBeforeRender(renderer,scene,camera,sprite.geometry,material,null as unknown as Parameters<THREE.Sprite['onBeforeRender']>[5]);
      expect((shader.uniforms['uStarSphereViewSURF2HF1']!.value as THREE.Vector4).w).toBe(0);
      core.visible=true;core.scale.setScalar(.4);scene.updateMatrixWorld(true);
      sprite.onBeforeRender(renderer,scene,camera,sprite.geometry,material,null as unknown as Parameters<THREE.Sprite['onBeforeRender']>[5]);
      expect((shader.uniforms['uStarSphereViewSURF2HF1']!.value as THREE.Vector4).w).toBeCloseTo(.4,12);
      expect(coreMaterial.transparent).toBe(false);expect(coreMaterial.depthWrite).toBe(true);
    }finally{geometry.dispose();coreMaterial.dispose();material.dispose();}
  });
  it('41.8-HF2: la máscara suavizada queda inscrita en las tres mallas LOD reales',()=>{
    const normal=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
    const edge=new THREE.Vector3();
    for(const level of ['LOW','MEDIUM','HIGH'] as const){
      const {widthSegments:w,heightSegments:h}=systemSceneBodyLodSegmentsV1('star',level);
      const geometry=new THREE.SphereGeometry(1,w,h);
      try{
        const scale=stellarInscribedMaskScale418HF1(w,h),positions=geometry.getAttribute('position'),index=geometry.index!;
        let minimum=1;
        for(let i=0;i<index.count;i+=3){
          a.fromBufferAttribute(positions,index.getX(i));b.fromBufferAttribute(positions,index.getX(i+1));c.fromBufferAttribute(positions,index.getX(i+2));
          normal.subVectors(b,a).cross(edge.subVectors(c,a)).normalize();
          minimum=Math.min(minimum,Math.abs(normal.dot(a)));
        }
        expect(scale).toBeLessThan(1);expect(scale).toBeLessThanOrEqual(minimum);
        expect(minimum-scale).toBeLessThan(.001);
        const center={x:0,y:0,z:-3},gap={x:(scale+1)/2,y:0,z:-3};
        expect(stellarRayHitsPhotosphereSURF2HF1(gap,center,1,true)).toBe(true);
        expect(stellarRayHitsPhotosphereSURF2HF1(gap,center,scale,true)).toBe(false);
        expect(stellarRayHitsPhotosphereSURF2HF1({x:0,y:0,z:-3},center,scale,true)).toBe(true);
      }finally{geometry.dispose();}
    }
  });
  it('41.8-HF3: el recorte suavizado permite reforzar el solape en estrellas ordinarias',()=>{
    const geometry=new THREE.SphereGeometry(1,20,14),high=new THREE.SphereGeometry(1,48,32);
    const core=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial());
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(60,1,.1,100);
    const make=()=>new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,opacity:.43}));
    const white=make(),ordinary=make();core.position.z=-10;scene.add(core,white,ordinary);camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);
    const renderer={} as THREE.WebGLRenderer;
    const compile=(sprite:THREE.Sprite)=>{
      const shader={uniforms:{...THREE.ShaderLib['sprite'].uniforms} as Record<string,THREE.IUniform>,vertexShader:THREE.ShaderLib['sprite'].vertexShader,fragmentShader:THREE.ShaderLib['sprite'].fragmentShader};
      sprite.material.onBeforeCompile(shader as unknown as Parameters<THREE.SpriteMaterial['onBeforeCompile']>[0],renderer);
      return shader;
    };
    const render=(sprite:THREE.Sprite)=>sprite.onBeforeRender(renderer,scene,camera,sprite.geometry,sprite.material,null as unknown as Parameters<THREE.Sprite['onBeforeRender']>[5]);
    try{
      bindStellarExteriorOpticsSURF2HF1(white,core,1,true,1);bindStellarExteriorOpticsSURF2HF1(ordinary,core,1,true,1.9);
      const ws=compile(white),os=compile(ordinary);
      expect(ws.fragmentShader).toContain('uStarRasterInsetSURF2HF1');expect(os.fragmentShader).toContain('uStarRasterInsetSURF2HF1');
      expect(white.material.customProgramCacheKey()).toBe(ordinary.material.customProgramCacheKey());
      expect((ws.uniforms['uStarRasterInsetSURF2HF1']!.value as number)).toBe(1);
      expect((os.uniforms['uStarRasterInsetSURF2HF1']!.value as number)).toBe(1.9);
      const radius=(shader:ReturnType<typeof compile>)=>(shader.uniforms['uStarSphereViewSURF2HF1']!.value as THREE.Vector4).w;
      render(white);render(ordinary);
      expect(radius(ws)).toBeCloseTo(stellarInscribedMaskScale418HF1(20,14),12);expect(radius(os)).toBeCloseTo(stellarInscribedMaskScale418HF1(20,14),12);
      core.geometry=high;render(white);render(ordinary);
      expect(radius(ws)).toBeCloseTo(stellarInscribedMaskScale418HF1(48,32),12);expect(radius(os)).toBeCloseTo(stellarInscribedMaskScale418HF1(48,32),12);
      core.visible=false;render(white);expect(radius(ws)).toBe(0);
      expect(white.material.opacity).toBe(.43);expect(white.material.depthTest).toBe(true);
      expect(white.material.depthWrite).toBe(false);expect(white.material.blending).toBe(THREE.AdditiveBlending);
    }finally{geometry.dispose();high.dispose();core.material.dispose();white.material.dispose();ordinary.material.dispose();}
  });
  it('no permite que una inyección incompatible se acepte silenciosamente',()=>{
    expect(()=>stellarExteriorShaderSourcesSURF2HF1('void main(){}','void main(){}')).toThrow();
  });
});
