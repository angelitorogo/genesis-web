import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, PLATFORM_ID, ViewChild, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { type DysonLabState, type DysonLabStructure } from './dyson-laboratory-model';
import { disposeDysonLabObject } from './dyson-laboratory-visual';
import { createDysonDesign, dysonDesignMetrics, DYSON_SPHERES, DYSON_RINGS, DYSON_STYLES, type DysonVariant, type DysonStyle, type DysonRotation } from './dyson-laboratory-design';
import { createDysonDesignVisual } from './dyson-laboratory-design-visual';

import { DYSON_STAR_CATEGORIES, DYSON_MAIN_SEQUENCE, dysonStarSample, type DysonStarCategory, type DysonMainSequence, type DysonGiantStage } from './dyson-laboratory-stars';
import { createDysonLabCanonicalStar, createDysonLabCanonicalPlanet, createDysonLabCanonicalMoon, type DysonLabBodyVisual } from './dyson-laboratory-bodies';
import { updatePreviewStellarLightBindingVISSURF6 } from '../../scientific-body-preview/scientific-body-preview-stellar-binding-vissurf6';

@Component({selector:'app-dyson-laboratory',standalone:true,imports:[RouterLink],templateUrl:'./dyson-laboratory.html',styleUrl:'./dyson-laboratory.scss'})
export class DysonLaboratoryPage implements AfterViewInit,OnDestroy {
  @ViewChild('viewport',{static:true}) private viewport!:ElementRef<HTMLDivElement>;
  private readonly browser=isPlatformBrowser(inject(PLATFORM_ID));
  state:DysonLabState='OPERATIONAL';progress=45;seed=8;
  colony=false;moons=true;rotating=true;structure:DysonLabStructure='SPHERE';
  readonly stellarCategories=DYSON_STAR_CATEGORIES;
  readonly spectralClasses=DYSON_MAIN_SEQUENCE;
  stellarType:DysonStarCategory='MAIN_SEQUENCE';spectralType:DysonMainSequence='G';giantStage:DysonGiantStage='RGB';
  readonly styles=DYSON_STYLES;
  variant:DysonVariant='CLASSIC';style:DysonStyle='HUMANOID';ringCount=1;inclination=0;density=100;rotation:DysonRotation='ALTERNATING';
  get variants(){return this.structure==='SPHERE'?DYSON_SPHERES:DYSON_RINGS;}
  get structureName():string{return this.structure==='SPHERE'?'Esfera':this.ringCount===1?'Anillo':'Sistema de anillos';}
  get variantName():string{return this.variants.find(v=>v.id===this.variant)?.label??'';}
  private design(){return createDysonDesign({seed:this.seed,state:this.state,progress:this.progress,structure:this.structure,variant:this.variant,style:this.style,ringCount:this.ringCount,inclination:this.inclination,density:this.density,rotation:this.rotation});}
  layers=this.design();metrics=dysonDesignMetrics(this.layers);
  get outerRadius():number{return this.layers[this.layers.length-1]?.radius??4.2;}
  private scene?:THREE.Scene;private camera?:THREE.PerspectiveCamera;private renderer?:THREE.WebGLRenderer;
  private controls?:OrbitControls;private frame=0;private model?:THREE.Group;private rotors:{root:THREE.Group;speed:number}[]=[];private starVisuals:DysonLabBodyVisual[]=[];
  private bodyCache=new Map<string,DysonLabBodyVisual>();
  private planetBindings:{visual:DysonLabBodyVisual;star:THREE.Group}[]=[];
  private moonOrbits:THREE.Group[]=[];
  private readonly lightDirection=new THREE.Vector3();
  private readonly worldCenter=new THREE.Vector3();private colonyOrbit?:THREE.Group;private clock=0;private last=0;
  ngAfterViewInit():void {
    if(!this.browser)return;
    try{
      this.scene=new THREE.Scene();this.scene.background=new THREE.Color('#03060d');
      this.camera=new THREE.PerspectiveCamera(42,1,.05,350);
      this.renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
      this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.15;
      this.viewport.nativeElement.appendChild(this.renderer.domElement);
      this.renderer.domElement.style.display='block';this.renderer.domElement.style.width='100%';this.renderer.domElement.style.height='100%';
      this.controls=new OrbitControls(this.camera,this.renderer.domElement);this.controls.enableDamping=true;this.controls.minDistance=5.8;this.controls.maxDistance=140;
      this.scene.add(new THREE.AmbientLight('#afc9df',.9));
      const key=new THREE.DirectionalLight('#c9e8ff',2.4);key.position.set(6,7,9);this.scene.add(key);
      const rim=new THREE.DirectionalLight('#ffbb78',1.0);rim.position.set(-7,-3,-5);this.scene.add(rim);
      const p:number[]=[],c:number[]=[];let s=5381;const r=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
      for(let i=0;i<1700;i++){const y=r()*2-1,t=r()*Math.PI*2,d=Math.sqrt(1-y*y),b=.22+r()*.65;p.push(120*d*Math.cos(t),120*y,120*d*Math.sin(t));c.push(b*.84,b*.91,b);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
      this.scene.add(new THREE.Points(g,new THREE.PointsMaterial({vertexColors:true,size:.11,sizeAttenuation:true,toneMapped:false})));
      this.rebuild();this.resetCamera();this.frame=requestAnimationFrame(this.animate);
    }catch{this.viewport.nativeElement.textContent='WebGL no disponible. El modelo y sus estadísticas siguen siendo consultables.';this.release();}
  }
  setState(value:DysonLabState):void {this.state=value;this.rebuild();}
  setProgress(value:string):void {const n=Number(value);if(Number.isFinite(n)){this.progress=Math.max(1,Math.min(99,Math.round(n)));this.rebuild();}}
  setSeed(value:string):void {const n=Number(value);if(Number.isFinite(n)){const next=Math.max(0,Math.min(99999,Math.floor(n)));if(next===this.seed)return;this.seed=next;this.clearBodyCache();this.rebuild();}}
  nextSeed():void {this.setSeed(String((this.seed+7919)%100000));}
  toggleColony():void {this.colony=!this.colony;this.rebuild();}
  toggleMoons():void {this.moons=!this.moons;this.rebuild();}
  setStructure(value:DysonLabStructure):void {if(this.structure===value)return;this.structure=value;this.variant='CLASSIC';this.rebuild();this.resetCamera();}
  setVariant(value:string):void {const variant=this.variants.find(v=>v.id===value);if(variant){this.variant=variant.id;this.rebuild();}}
  setStyle(value:string):void {const style=this.styles.find(v=>v.id===value);if(style){this.style=style.id;this.rebuild();}}
  setRingCount(value:string):void {const n=Number(value);if(Number.isFinite(n)){this.ringCount=Math.max(1,Math.min(8,Math.round(n)));this.rebuild();this.resetCamera();}}
  setInclination(value:string):void {const n=Number(value);if(Number.isFinite(n)){this.inclination=Math.max(0,Math.min(85,n));this.rebuild();}}
  setDensity(value:string):void {const n=Number(value);if(Number.isFinite(n)){this.density=Math.max(50,Math.min(100,n));this.rebuild();}}
  setRotation(value:string):void {if(value==='SAME'||value==='ALTERNATING'||value==='MIXED'){this.rotation=value;this.rebuild();}}
  setStellarType(value:string):void {const choice=this.stellarCategories.find(s=>s.id===value);if(choice){this.stellarType=choice.id;this.rebuild();}}
  setSpectralType(value:string):void {const choice=this.spectralClasses.find(s=>s.id===value);if(choice){this.spectralType=choice.id;this.rebuild();}}
  setGiantStage(value:string):void {if(value==='RGB'||value==='AGB'){this.giantStage=value;this.rebuild();}}
  private addStar(parent:THREE.Group):void {const visual=createDysonLabCanonicalStar(`${this.seed}-B`,dysonStarSample(this.stellarType,this.spectralType,this.giantStage),1);this.starVisuals.push(visual);parent.add(visual.root);}
  private clearBodyCache():void {for(const body of this.bodyCache.values())body.dispose();this.bodyCache.clear();}
  private clearModel():void {
    for(const star of this.starVisuals)star.dispose();this.starVisuals=[];
    for(const body of this.bodyCache.values())body.root.removeFromParent();
    this.planetBindings=[];this.moonOrbits=[];this.rotors=[];
    if(this.model){disposeDysonLabObject(this.model);this.model=undefined;}
  }
  private cachedBody(key:string,create:()=>DysonLabBodyVisual):DysonLabBodyVisual {let visual=this.bodyCache.get(key);if(!visual){visual=create();this.bodyCache.set(key,visual);}return visual;}
  resetCamera():void {if(!this.camera||!this.controls)return;const aspect=this.viewport.nativeElement.clientWidth/Math.max(1,this.viewport.nativeElement.clientHeight);const d=(17*Math.max(1,this.outerRadius/4.2))/Math.min(1,Math.max(.4,aspect));this.camera.position.set(d*.28,d*.30,d);this.controls.target.set(0,0,0);this.controls.update();}
  private orbit(parent:THREE.Group,r:number,color:string):void {const points=Array.from({length:129},(_,i)=>new THREE.Vector3(r*Math.cos(i*Math.PI/64),0,r*Math.sin(i*Math.PI/64)));parent.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color,transparent:true,opacity:.45})));}
  private planet(parent:THREE.Group,radius:number,x:number,z:number,colony:boolean,star:THREE.Group):void {
    const key='B-COLONY';
    const world=new THREE.Group();world.position.set(x,0,z);parent.add(world);
    const planet=this.cachedBody(key,()=>createDysonLabCanonicalPlanet(this.seed,key,radius,colony));
    world.add(planet.root);this.planetBindings.push({visual:planet,star});
    if(this.moons){
      const orbitRadius=radius*2.35;this.orbit(world,orbitRadius,'#536b80');
      const moonOrbit=new THREE.Group();world.add(moonOrbit);this.moonOrbits.push(moonOrbit);
      const moon=this.cachedBody(`${key}-MOON`,()=>createDysonLabCanonicalMoon(this.seed,`${key}-MOON`,radius*.25));
      moon.root.position.set(orbitRadius,0,0);moonOrbit.add(moon.root);
    }
  }
  private rebuild():void {
    this.layers=this.design();this.metrics=dysonDesignMetrics(this.layers);if(!this.scene)return;
    this.clearModel();
    this.model=new THREE.Group();this.colonyOrbit=undefined;this.scene.add(this.model);
    const subsystem=new THREE.Group();this.model.add(subsystem);this.addStar(subsystem);
    for(const layer of this.layers){
      if(!layer.layout.installed.length)continue;
      const plane=new THREE.Group();plane.rotation.y=layer.node;subsystem.add(plane);
      const tilt=new THREE.Group();tilt.rotation.z=layer.tilt;plane.add(tilt);
      const rotor=new THREE.Group();rotor.rotation.y=this.clock*layer.speed;tilt.add(rotor);
      rotor.add(createDysonDesignVisual(layer));this.rotors.push({root:rotor,speed:layer.speed});
    }
    if(this.colony&&this.state!=='NONE'){
      const r=this.outerRadius+1.9;this.orbit(subsystem,r,'#47667b');this.colonyOrbit=new THREE.Group();subsystem.add(this.colonyOrbit);
      this.planet(this.colonyOrbit,.43,r*3.8/6.1,r*Math.sqrt(1-(3.8/6.1)**2),true,subsystem);
    }
  }
  private animate=(now:number):void=>{if(!this.renderer||!this.scene||!this.camera||!this.controls)return;
    const dt=this.last?Math.min(.05,(now-this.last)/1000):0;this.last=now;
    if(this.rotating){this.clock+=dt;for(const rotor of this.rotors)rotor.root.rotation.y+=dt*rotor.speed;if(this.colonyOrbit)this.colonyOrbit.rotation.y+=dt*.085;for(const orbit of this.moonOrbits)orbit.rotation.y+=dt*.19;for(const p of this.planetBindings)p.visual.root.rotation.y+=dt*.065;}
    for(const visual of this.starVisuals)visual.update(this.clock);
    const w=Math.max(1,this.viewport.nativeElement.clientWidth),h=Math.max(1,this.viewport.nativeElement.clientHeight);
    if(this.renderer.domElement.width!==Math.floor(w*this.renderer.getPixelRatio())||this.renderer.domElement.height!==Math.floor(h*this.renderer.getPixelRatio())){this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();}
    this.controls.update();this.camera.updateMatrixWorld();this.scene.updateMatrixWorld(true);
    for(const p of this.planetBindings){
      const binding=p.visual.lightBinding;if(!binding)continue;
      p.star.getWorldPosition(this.lightDirection);p.visual.root.getWorldPosition(this.worldCenter);
      this.lightDirection.sub(this.worldCenter).normalize();
      const {x,y,z}=this.lightDirection;
      updatePreviewStellarLightBindingVISSURF6(binding,[{x,y,z,weight01:1,isOrbitalHost:true}],this.camera.matrixWorldInverse);
    }
    this.renderer.render(this.scene,this.camera);this.frame=requestAnimationFrame(this.animate);
  };
  private release():void {if(this.browser&&this.frame)cancelAnimationFrame(this.frame);this.controls?.dispose();this.clearModel();this.clearBodyCache();if(this.scene)disposeDysonLabObject(this.scene);this.renderer?.dispose();this.renderer?.domElement.remove();this.scene=undefined;this.renderer=undefined;}
  ngOnDestroy():void {this.release();}
}
