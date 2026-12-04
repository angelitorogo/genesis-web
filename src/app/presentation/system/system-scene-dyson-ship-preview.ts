import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, inject, Input, OnChanges, OnDestroy, PLATFORM_ID, ViewChild } from '@angular/core';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { disposeDysonLabObject } from '../laboratory/dyson/dyson-laboratory-visual';
import type { DysonStyle } from '../laboratory/dyson/dyson-laboratory-design';
import { resolveDysonShipDesign, type DysonShipDesignInput } from './system-scene-dyson-ship-design';
import { createDysonShipInspectionModel } from './system-scene-dyson-ship-model';

@Component({
  selector:'app-dyson-ship-preview', standalone:true,
  changeDetection:ChangeDetectionStrategy.OnPush,
  template:'<div #viewport class="ship-viewport" role="img" aria-label="Modelo tridimensional de la nave, sin emisión propulsora"></div>',
  styles:[`:host{display:block;min-width:0}.ship-viewport{height:clamp(13rem,24vh,19rem);width:100%;overflow:hidden;border-radius:.65rem;background:#060c14;display:grid;place-items:center;color:#a7bacb;text-align:center}`],
})
export class SystemSceneDysonShipPreview implements AfterViewInit,OnChanges,OnDestroy {
  @Input({required:true}) lineage:DysonStyle='HUMANOID';
  @Input({required:true}) shipId='';
  @Input({required:true}) tier:DysonShipDesignInput['tier']='ADVANCED';
  @Input({required:true}) structure:DysonShipDesignInput['structure']='SPHERE';
  @ViewChild('viewport',{static:true}) private viewport!:ElementRef<HTMLDivElement>;
  private readonly browser=isPlatformBrowser(inject(PLATFORM_ID));
  private renderer?:THREE.WebGLRenderer;
  private scene?:THREE.Scene;
  private camera?:THREE.PerspectiveCamera;
  private controls?:OrbitControls;
  private model?:THREE.Group;
  private resize?:ResizeObserver;
  ngAfterViewInit():void {
    if(!this.browser)return;
    try {
      this.scene=new THREE.Scene();this.scene.background=new THREE.Color('#060c14');
      this.camera=new THREE.PerspectiveCamera(36,1,.01,100);
      this.renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'low-power'});
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
      this.renderer.toneMapping=THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure=1.15;
      const canvas=this.renderer.domElement;
      canvas.style.display='block';canvas.style.width='100%';canvas.style.height='100%';canvas.style.touchAction='none';
      this.viewport.nativeElement.appendChild(canvas);
      this.scene.add(new THREE.HemisphereLight('#d9eeff','#53616c',1.8));
      const key=new THREE.DirectionalLight('#ffffff',3.3);key.position.set(3,5,4);this.scene.add(key);
      const fill=new THREE.DirectionalLight('#b7d4ee',1.3);fill.position.set(-4,-2,-3);this.scene.add(fill);
      this.controls=new OrbitControls(this.camera,canvas);
      this.controls.enablePan=false;this.controls.enableDamping=false;
      this.rebuild();
      this.controls.addEventListener('change',this.render);
      if(typeof ResizeObserver!=='undefined'){
        this.resize=new ResizeObserver(this.fit);this.resize.observe(this.viewport.nativeElement);
      }
      this.fit();
    } catch {
      this.release();this.viewport.nativeElement.textContent='Vista 3D no disponible en este dispositivo.';
    }
  }
  ngOnChanges():void {if(this.scene&&this.renderer)this.rebuild();}
  private rebuild():void {
    if(!this.scene)return;
    if(this.model)disposeDysonLabObject(this.model);
    this.model=createDysonShipInspectionModel(resolveDysonShipDesign({id:this.shipId,lineage:this.lineage,tier:this.tier,structure:this.structure}));
    this.scene.add(this.model);this.fit();
  }
  private fit=():void=>{
    if(!this.renderer||!this.camera||!this.controls||!this.model)return;
    const host=this.viewport.nativeElement,w=host.clientWidth,h=host.clientHeight;
    if(w<1||h<1)return;
    this.renderer.setSize(w,h,false);this.camera.aspect=w/h;
    const sphere=new THREE.Box3().setFromObject(this.model).getBoundingSphere(new THREE.Sphere());
    const vertical=THREE.MathUtils.degToRad(this.camera.fov/2);
    const limiting=Math.min(vertical,Math.atan(Math.tan(vertical)*this.camera.aspect));
    const distance=sphere.radius/Math.sin(limiting)*1.12;
    this.controls.target.copy(sphere.center);
    this.camera.position.copy(sphere.center).addScaledVector(new THREE.Vector3(2,1.3,3).normalize(),distance);
    this.controls.minDistance=sphere.radius*1.35;this.controls.maxDistance=distance*3;
    this.camera.updateProjectionMatrix();this.controls.update();this.render();
  };
  private render=():void=>{if(this.renderer&&this.scene&&this.camera)this.renderer.render(this.scene,this.camera);};
  private release():void {
    this.resize?.disconnect();this.resize=undefined;
    this.controls?.removeEventListener('change',this.render);this.controls?.dispose();this.controls=undefined;
    if(this.model)disposeDysonLabObject(this.model);this.model=undefined;
    if(this.renderer){this.renderer.dispose();this.renderer.forceContextLoss();this.renderer.domElement.remove();this.renderer=undefined;}
    this.scene=undefined;this.camera=undefined;
  }
  ngOnDestroy():void{this.release();}
}
