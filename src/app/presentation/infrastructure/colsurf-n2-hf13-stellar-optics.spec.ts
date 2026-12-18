import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {hf13StellarOptics,hf13DiffractionRGBA,type HF13OpticalIdentity} from './colsurf-n2-hf13-stellar-optics';
import {attachColsurfN1LocalNight,colsurfN1StellarDiscPresentation,colsurfN1SkyDistance,type ColsurfN1Source,type ColsurfN1Moon} from './colsurf-n1-local-night';
import {colsurfN2HF5OpticalFloorPixels} from './colsurf-n2-hf5-star-targets';
import {hf12AdvanceClock} from './colsurf-n2-hf12-clock';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const env:Colsurf3Environment={moon:false,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,
  pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'HABITATION'};
const profile=(s:HF13OpticalIdentity,altitude=.8,atmosphere=1,eclipse=1)=>hf13StellarOptics(s,.1,10,.012,840,altitude,.005,atmosphere,eclipse);
const source=(id:string,color:string,weight01:number,direction:THREE.Vector3):ColsurfN1Source=>({sourceStarId:id,sourceStarColorHex:color,weight01,x:direction.x,y:direction.y,z:direction.z,angularRadiusRadians:.005,physicallyResolved:true});
const setup=(environment=env)=>{
  const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
  scene.add(site);scene.background=new THREE.Color('#000000');camera.lookAt(new THREE.Vector3(0,.6,-1));camera.updateMatrixWorld(true);
  const binding=attachColsurfN1LocalNight(scene,site,.01,123,environment,true)!;
  const sprite=(name:string)=>scene.getObjectByName(name) as THREE.Sprite;
  const core=(key='0:A')=>sprite('COLSURF.N1R1 disco estelar '+key);
  const inner=(key='0:A')=>sprite('COLSURF.N1R1 halo estelar '+key);
  const outer=(key='0:A')=>sprite('COLSURF.N2.HF13 halo exterior '+key);
  const glare=(key='0:A')=>sprite('COLSURF.N2.HF13 destellos '+key);
  return {scene,site,camera,binding,core,inner,outer,glare};
};

describe('GENESIS COLSURF.N2-HF13 · óptica estelar localizada',()=>{
  it('difracción determinista con núcleo, ejes principales, secundarios y bordes transparentes',()=>{
    const size=256,a=hf13DiffractionRGBA(size),b=hf13DiffractionRGBA(size);
    expect(a).toEqual(b);
    const alpha=(x:number,y:number)=>a[(y*size+x)*4+3]!;
    expect(alpha(128,128)).toBeGreaterThan(220);
    expect(alpha(128,190)).toBeGreaterThan(alpha(150,185));
    expect(alpha(160,160)).toBeGreaterThan(alpha(164,150));
    expect(alpha(128,238)).toBeLessThan(alpha(128,190));
    for(let i=0;i<size;i++){expect(alpha(i,0)).toBe(0);expect(alpha(0,i)).toBe(0);}
  });
  it('conserva tamaño angular sólido y diferencia los brillos aparentes y familias STARVIS',()=>{
    const bright=profile({weight01:.9,sourceStarvisFamily:'O'}),dim=profile({weight01:.02,sourceStarvisFamily:'O'});
    const brown=profile({weight01:.9,sourceStarvisFamily:'BROWN_DWARF',sourceStarvisGlareScale:.74});
    const giant=profile({weight01:.9,sourceStarvisFamily:'RGB'});
    expect(bright.glareOpacity).toBeGreaterThan(dim.glareOpacity);expect(bright.glareDiameter).toBeGreaterThan(dim.glareDiameter);
    expect(brown.glareOpacity).toBeLessThan(bright.glareOpacity);expect(giant.outerDiameter).toBeGreaterThan(bright.outerDiameter);
    expect(bright.innerDiameter).toBeGreaterThan(.1);expect(bright.outerDiameter).toBeGreaterThan(bright.innerDiameter);
    const tiers=(['NEUTRON_STAR','PULSAR','MILLISECOND_PULSAR','MAGNETAR'] as const).map(sourceCompactKind=>profile({weight01:.5,sourceCompactKind}));
    expect(tiers[1]!.glareOpacity).toBeGreaterThan(tiers[0]!.glareOpacity);
    expect(tiers[2]!.glareOpacity).toBeGreaterThan(tiers[1]!.glareOpacity);
    expect(tiers[3]!.glareOpacity).toBeGreaterThanOrEqual(tiers[2]!.glareOpacity);
    const hole=profile({weight01:1,sourceCompactKind:'STELLAR_MASS_BLACK_HOLE'});
    expect([hole.innerOpacity,hole.outerOpacity,hole.glareOpacity]).toEqual([0,0,0]);
  });
  it('atenúa progresivamente con atmósfera, horizonte físico y eclipse, sin brillo residual oculto',()=>{
    const s={weight01:.7};let last=0;
    for(let i=0;i<=200;i++){
      const p=profile(s,-.005+i*.00005,.8,.6);
      expect(p.glareOpacity).toBeGreaterThanOrEqual(last-1e-12);last=p.glareOpacity;
    }
    expect(profile(s,-.005).glareOpacity).toBe(0);expect(profile(s,.8,1,0).innerOpacity).toBe(0);
    expect(profile(s,.8,.5,.5).outerOpacity).toBeCloseTo(profile(s).outerOpacity*.25,12);
  });
  it('crea efectos por estrella para colonias planetarias y lunares, sin agregar luces ni alterar el disco HF5',()=>{
    for(const environment of [env,{...env,moon:true},{...env,atmospherePresent:true,pressurePascal:101325}]){
      const t=setup(environment);try{
        const A=source('A','#ff8050',.7,new THREE.Vector3(0,.8,-.6)),B=source('B','#80aaff',.2,new THREE.Vector3(.2,.8,-.6)),C=source('C','#f5e1b5',.1,new THREE.Vector3(-.2,.8,-.6));
        const lightCount=t.scene.children.filter(o=>o instanceof THREE.Light).length;
        t.binding.update(t.camera,[A,B,C],[],840);
        expect(t.scene.children.filter(o=>o instanceof THREE.Light)).toHaveLength(lightCount);
        for(const [i,s] of [A,B,C].entries()){
          const key=`${i}:${s.sourceStarId}`,core=t.core(key),layers=[t.inner(key),t.outer(key),t.glare(key)];
          expect(core.scale.x).toBeCloseTo(colsurfN1StellarDiscPresentation(t.camera,colsurfN1SkyDistance(t.camera),.005,840,colsurfN2HF5OpticalFloorPixels(s.weight01)).renderedDiameter,12);
          for(const layer of layers){expect(layer.position.equals(core.position)).toBe(true);expect(layer.visible).toBe(true);expect(layer.material.depthWrite).toBe(false);expect(layer.material.depthTest).toBe(true);expect(layer.material.blending).toBe(THREE.AdditiveBlending);}
          for(const layer of [core,...layers]){
            expect(layer.material.clippingPlanes??[]).toHaveLength(0);
            expect(layer.material.blending).toBe(THREE.AdditiveBlending);
            expect(layer.material.depthWrite).toBe(false);
            expect(layer.material.depthTest).toBe(true);
          }
        }
        expect(t.glare().material.color.getHexString()).not.toBe(t.glare('1:B').material.color.getHexString());
        expect(t.glare().material.opacity).toBeGreaterThan(t.glare('1:B').material.opacity);
        expect(t.glare().material.map).toBe(t.glare('1:B').material.map);
        expect(t.scene.getObjectByName('COLSURF.N1 cielo estelar de reconstrucción')).toBeInstanceOf(THREE.Points);
      }finally{t.binding.dispose();}
    }
  });
  it('la composición conserva el relieve y los astros por delante de todos los halos',()=>{
    const t=setup();try{
      const direction=new THREE.Vector3(0,.6,-.8),star=source('A','#ffffff',1,direction);
      const moon:ColsurfN1Moon={id:'sister',directionWorld:direction,angularRadiusRadians:.05,distancePlanetRadii:20,colorHex:'#888888'};
      t.binding.update(t.camera,[star],[moon]);
      const passes:string[][]=[];
      const renderer={autoClear:true,localClippingEnabled:false,info:{autoReset:true,reset:()=>{}},clearDepth:()=>{},render:(scene:THREE.Scene)=>passes.push(scene.children.map(o=>o.name))} as unknown as THREE.WebGLRenderer;
      t.binding.renderHF11R4(renderer,t.camera);
      expect(passes[0]).toContain(t.glare().name);expect(passes[0]).toContain(t.core().name);
      expect(passes[1]).toContain('COLSURF.N1 luna orbital sister');
      expect(passes.at(-1)).not.toContain(t.glare().name);expect(t.glare().parent).toBe(t.scene);
    }finally{t.binding.dispose();}
  });
  it('sigue el mismo instante HF12, permanece estable en pausa y se oculta bajo el horizonte',()=>{
    const t=setup();try{
      const star=source('A','#ffffff',1,new THREE.Vector3(0,1,0));
      const sample=(seconds:number)=>{t.site.rotation.z=seconds*Math.PI/15;t.binding.update(t.camera,[star],[]);return [t.glare().material.opacity,t.glare().visible,t.glare().position.toArray()];};
      let seconds=hf12AdvanceClock(0,1,5,false).astronomicalSeconds;const before=sample(seconds);
      for(let i=0;i<6;i++)seconds=hf12AdvanceClock(seconds,1,i,true).astronomicalSeconds;
      expect(sample(seconds)).toEqual(before);
      sample(15);expect(t.glare().visible).toBe(false);expect(t.outer().visible).toBe(false);
      sample(0);expect(t.glare().visible).toBe(true);
    }finally{t.binding.dispose();}
  });
  it('aplica el eclipse existente a todas las capas y conserva el anclaje durante zoom y giro',()=>{
    const t=setup();try{
      const star=source('A','#ffcc88',1,new THREE.Vector3(0,.8,-.6));
      t.binding.update(t.camera,[star],[]);const initial=t.core().position.clone();
      const full=t.glare().material.opacity;
      t.binding.update(t.camera,[{...star,transmission01:.5}],[]);
      expect(t.glare().material.opacity).toBeCloseTo(full*.5,12);
      t.binding.update(t.camera,[{...star,transmission01:0}],[]);
      expect([t.core(),t.inner(),t.outer(),t.glare()].every(o=>!o.visible)).toBe(true);
      t.camera.zoom=2;t.camera.updateProjectionMatrix();t.camera.lookAt(new THREE.Vector3(.2,.8,-.6));
      t.camera.updateMatrixWorld(true);t.binding.update(t.camera,[star],[]);
      expect(t.core().position.distanceTo(initial)).toBeLessThan(1e-10);
      expect(t.glare().position.equals(t.core().position)).toBe(true);
    }finally{t.binding.dispose();}
  });
  it('STARVIS.SURF.1 conserva halo y destellos fuera del disco grande sin modificar su radio ni el eclipse',()=>{
    const t=setup();try{
      const star={...source('A','#ff8050',1,new THREE.Vector3(0,.8,-.6)),
        angularRadiusRadians:.09,sourceStarvisFamily:'M' as const};
      t.binding.update(t.camera,[star],[],836);
      const core=t.core(),inner=t.inner(),outer=t.outer(),glare=t.glare(),diameter=core.scale.x;
      expect(diameter).toBeCloseTo(colsurfN1StellarDiscPresentation(t.camera,colsurfN1SkyDistance(t.camera),.09,836,colsurfN2HF5OpticalFloorPixels(1)).renderedDiameter,12);
      expect(inner.scale.x/diameter).toBeGreaterThanOrEqual(2.4-1e-10);
      expect(outer.scale.x/diameter).toBeGreaterThanOrEqual(3.8-1e-10);
      expect(glare.scale.x/diameter).toBeGreaterThanOrEqual(4.8-1e-10);
      const alpha=(sprite:THREE.Sprite,radialCore:number,vertical=false)=>{
        const map=sprite.material.map as THREE.DataTexture;
        const {width,height}=map.image;
        const data=map.image.data as Uint8Array;
        const offset=radialCore*diameter/sprite.scale.x*.5;
        const x=Math.floor(width*(.5+(vertical?0:offset))),y=Math.floor(height*(.5+(vertical?offset:0)));
        return x>=0&&x<width&&y>=0&&y<height?data[(y*width+x)*4+3]!/255*sprite.material.opacity:0;
      };
      expect(alpha(core,1.15)).toBe(0);
      expect(alpha(inner,1.15)+alpha(outer,1.15)).toBeGreaterThan(.1);
      expect(alpha(glare,1.5,true)).toBeGreaterThan(.05);
      const scales=[inner.scale.x,outer.scale.x,glare.scale.x];
      t.camera.zoom=2;t.camera.updateProjectionMatrix();
      t.binding.update(t.camera,[star],[],836);
      expect(core.scale.x).toBeCloseTo(diameter,12);
      [inner,outer,glare].forEach((layer,i)=>expect(layer.scale.x).toBeCloseTo(scales[i]!,12));
      t.binding.update(t.camera,[{...star,transmission01:0}],[],836);
      expect([core,inner,outer,glare].every(o=>!o.visible)).toBe(true);
      t.binding.update(t.camera,[star],[],836);
      expect([core,inner,outer,glare].every(o=>o.visible)).toBe(true);
    }finally{t.binding.dispose();}
  });
  it('libera las capas y la textura de cada inspección sin afectar las demás',()=>{
    const a=setup(),b=setup(),star=source('A','#ffffff',1,new THREE.Vector3(0,1,0));
    a.binding.update(a.camera,[star],[]);b.binding.update(b.camera,[star],[]);
    const map=a.glare().material.map!,other=b.glare().material.map!;let disposed=0,otherDisposed=0;
    map.addEventListener('dispose',()=>disposed++);other.addEventListener('dispose',()=>otherDisposed++);
    expect(map).not.toBe(other);a.binding.dispose();a.binding.dispose();
    expect(disposed).toBe(1);expect(otherDisposed).toBe(0);expect(a.scene.children.some(o=>o.name.includes('HF13'))).toBe(false);
    b.binding.dispose();expect(otherDisposed).toBe(1);
  });
});
