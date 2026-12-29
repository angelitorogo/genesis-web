import {surfacePressureLabelHF4} from '../scientific-body-preview/surface-readable-hf4';
import {AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, EventEmitter, Input, NgZone, OnDestroy, Output, ViewChild, inject, signal} from '@angular/core';
import * as THREE from 'three';
import {attachColvis3NativeTerrainT7i,type Colvis3NativeTerrainT7i} from '../infrastructure/colvis3-native-terrain-t7i';
import {attachColsurfN1LocalNight,colsurfN1CalibrateStellarSources,type ColsurfN1Moon,type ColsurfN1NightBinding,type ColsurfN1Source} from '../infrastructure/colsurf-n1-local-night';
import type {PlanetSkyPoint} from '../infrastructure/colsurf-hf14-planet-sky';
import {colsurfN2CreateStellarHorizonGate,type ColsurfN2StellarHorizonGate} from '../infrastructure/colsurf-n2-stellar-horizon-occlusion';
import {colsurf4SkyProfile,colsurf4AmbientChroma39} from '../infrastructure/colsurf4-colonial-atmosphere';
import {colsurf6ApplyGeography,colsurf6GeographyAtDirection,type Colsurf6Geography} from '../infrastructure/colsurf6-geography';
import {colsurfN2ClampPitch,colsurfN2WrapYaw,colsurfN2LocalForward,colsurfN2LookAngles} from '../infrastructure/colsurf-n2-free-camera';
import {HF12_SPEEDS,hf12SpeedIndex} from '../infrastructure/colsurf-n2-hf12-clock';
import {surfaceDirection39} from './surface-coordinates-39';
import {SURFACE_FOOTPRINT_39,SURFACE_FOV_39,surfacePointerDelta39} from './surface-camera-39';
import {aerialPose39,aerialZoom39,aerialElevation39,aerialNear39,aerialHeightRatio409HF1,aerialCameraZoom409HF1,AERIAL_ELEVATION_DEFAULT_39,type AerialPose39} from '../infrastructure/surface-aerial-camera-39';
import {aerialEnvelopeFromMeshes39,aerialWorldClearance39} from '../infrastructure/surface-aerial-envelope-three-39';
import type {SurfaceSceneRequest39} from './surface-scene-model-39';

/** Own canvas, camera, materials and terrain. Never reparent the fiche mesh or
 * add synthetic sites to its infrastructure inventory. The atlas is borrowed
 * read-only; the parent closes this viewer before replacing that atlas. */
@Component({selector:'app-surface-scene',standalone:true,templateUrl:'./surface-scene.html',styleUrl:'./surface-scene.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class SurfaceScene implements AfterViewInit,OnDestroy {
  @Input({required:true}) request!:SurfaceSceneRequest39;
  @Output() readonly closed=new EventEmitter<void>();
  @ViewChild('dialog',{static:true}) private dialog!:ElementRef<HTMLDialogElement>;
  @ViewChild('canvas',{static:true}) private canvas!:ElementRef<HTMLCanvasElement>;
  private readonly zone=inject(NgZone);
  readonly state=signal<'loading'|'ready'|'error'>('loading');
  readonly error=signal('');
  readonly view=signal<'AERIAL'|'FREE'>('AERIAL');
  readonly geography=signal<Colsurf6Geography|null>(null);
  readonly paused=signal(false);
  readonly speedIndex=signal(0);
  readonly direction=signal<1|-1>(1);
  readonly stars=signal<readonly {index:number;label:string}[]>([]);
  readonly skyNotice=signal('');
  readonly starMenuOpen=signal(false);
  readonly moonMenuOpen=signal(false);
  readonly planetMenuOpen=signal(false);
  readonly speeds=HF12_SPEEDS;
  readonly surfacePressureLabelHF4=surfacePressureLabelHF4;
  private scene:THREE.Scene|null=null;
  private renderer:THREE.WebGLRenderer|null=null;
  private camera:THREE.PerspectiveCamera|null=null;
  private root:THREE.Group|null=null;
  private site:THREE.Group|null=null;
  private surface:THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>|null=null;
  private baseMaterial:THREE.MeshStandardMaterial|null=null;
  private terrain:Colvis3NativeTerrainT7i|null=null;
  private sky:ColsurfN1NightBinding|null=null;
  private gate:ColsurfN2StellarHorizonGate|null=null;
  private sources:readonly ColsurfN1Source[]=[];
  private resizeObserver:ResizeObserver|null=null;
  private raf=0;
  private dead=false;
  private lastTime:number|null=null;
  private elapsed=0;
  private readonly initialRotation=new THREE.Quaternion();
  private readonly up=new THREE.Vector3(0,1,0);
  private ground=0;
  private aerialCache:{key:string;pose:AerialPose39;heightRatio409HF1:number|null}|null=null;
  private readonly footprint=SURFACE_FOOTPRINT_39;
  private yaw=0;
  private pitch=0;
  private zoom=1;
  private drag:number|null=null;
  private x=0;
  private y=0;

  get clockAvailable():boolean {
    const w=this.request.world;
    return !w.synchronized&&w.spinHours!==null&&Number.isFinite(w.spinHours)&&w.spinHours>0&&this.stars().length>0;
  }
  moons():readonly ColsurfN1Moon[]{return this.request.moons??[];}
  planets():readonly PlanetSkyPoint[]{return this.request.planets??[];}
  speed(){return this.speeds[this.speedIndex()]!;}
  moonVisible(target:ColsurfN1Moon):boolean{return this.targetAboveHorizon(target.directionWorld);}
  planetVisible(target:PlanetSkyPoint):boolean{return !target.occulted&&this.targetAboveHorizon(target.direction);}
  ngAfterViewInit():void {
    this.dialog.nativeElement.showModal();
    // Defer CPU-heavy terrain generation until the loading state can paint.
    this.zone.runOutsideAngular(()=>{this.raf=requestAnimationFrame(()=>{
      if(this.dead)return;
      try {this.initialize();this.zone.run(()=>this.state.set('ready'));this.raf=requestAnimationFrame(this.frame);}
      catch(error){this.release();this.zone.run(()=>{this.error.set(error instanceof Error?error.message:'No se pudo reconstruir la superficie.');this.state.set('error');});}
    });});
  }
  private initialize():void {
    const {mesh,world,region}=this.request;
    const material=mesh.material;
    if(!(material instanceof THREE.MeshStandardMaterial)||!material.map)throw new Error('El atlas de superficie no está disponible.');
    const scene=this.scene=new THREE.Scene();
    const root=this.root=new THREE.Group();scene.add(root);
    // Normalize the native geometry, retaining its real UVs and irregularities.
    const geometry=mesh.geometry.clone();
    geometry.computeBoundingSphere();const radius=geometry.boundingSphere?.radius??0;
    if(!Number.isFinite(radius)||radius<=0){geometry.dispose();throw new Error('Geometría superficial no disponible.');}
    geometry.scale(1/radius,1/radius,1/radius);
    const base=this.baseMaterial=new THREE.MeshStandardMaterial({map:material.map,color:material.color,roughness:.96,metalness:0});
    const surface=this.surface=new THREE.Mesh(geometry,base);
    surface.scale.set(world.equatorialScale,world.polarScale,world.equatorialScale);
    root.add(surface);root.updateMatrixWorld(true);
    const dir=new THREE.Vector3(...surfaceDirection39(region));
    const geographic=colsurf6GeographyAtDirection(base.map,dir);
    this.zone.run(()=>this.geography.set(geographic));
    const environment=colsurf6ApplyGeography(world.environment,geographic);
    const radial=dir.clone().multiply(surface.scale).normalize();
    const ray=new THREE.Raycaster(radial.clone().multiplyScalar(3),radial.clone().negate(),0,6);
    let hit=ray.intersectObject(surface,false)[0];
    if(!hit&&Math.abs(region.latitude)===90){
      const probe=radial.clone().add(new THREE.Vector3(1e-8,0,0)).normalize();
      ray.set(probe.clone().multiplyScalar(3),probe.clone().negate());hit=ray.intersectObject(surface,false)[0];
    }
    if(!hit)throw new Error('No existe una intersección válida en la región seleccionada.');
    const site=this.site=new THREE.Group();site.position.copy(hit.point);
    const lon=region.longitude*Math.PI/180;
    const east=new THREE.Vector3(Math.sin(lon),0,Math.cos(lon));
    east.addScaledVector(radial,-east.dot(radial)).normalize();
    const south=new THREE.Vector3().crossVectors(east,radial).normalize();
    site.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(east,radial,south));
    root.add(site);root.updateMatrixWorld(true);
    this.terrain=attachColvis3NativeTerrainT7i(surface,site,region.seed,environment.moon,this.footprint,1,environment,undefined,true);
    if(!this.terrain)throw new Error('No se pudo apoyar el terreno local sobre la superficie nativa.');
    const ground=this.terrain.sampleGroundAt(0,0);
    if(ground===null||!Number.isFinite(ground))throw new Error('La región carece de una cota local válida.');
    this.ground=ground;
    const profile=colsurf4SkyProfile(environment);
    scene.background=new THREE.Color(profile.skyHex);
    scene.fog=profile.hasAtmosphere?new THREE.Fog(profile.horizonHex,this.footprint*profile.hazeNearFootprints,this.footprint*profile.hazeFarFootprints):null;
    mesh.getWorldQuaternion(this.initialRotation).normalize();root.quaternion.copy(this.initialRotation);root.updateMatrixWorld(true);
    this.sources=colsurfN1CalibrateStellarSources(this.request.sources.filter(s=>s.physicallyResolved!==false&&s.weight01>0&&Number.isFinite(s.weight01)&&Number.isFinite(Math.hypot(s.x,s.y,s.z))&&Math.hypot(s.x,s.y,s.z)>0),world.insolation);
    const ambient=new THREE.HemisphereLight(0xbcd9f3,0x111318,this.sources.length ? .28 : .65);scene.add(ambient);
    if(environment.moon&&profile.hasAtmosphere)ambient.color.setRGB(...colsurf4AmbientChroma39(profile,[ambient.color.r,ambient.color.g,ambient.color.b]));
    const lights:THREE.Light[]=[ambient];
    for(const source of this.sources){const light=new THREE.DirectionalLight(source.sourceStarColorHex??'#ffffff',2.35*source.weight01);light.position.set(source.x*5,source.y*5,source.z*5);scene.add(light);lights.push(light);}
    this.gate=colsurfN2CreateStellarHorizonGate(lights,this.sources);
    // true disables the colonial fallback beacons: there is no settlement here.
    this.sky=attachColsurfN1LocalNight(scene,site,this.footprint,region.worldVariant,environment,true,surface,this.terrain.horizonHF16());
    this.zone.run(()=>{this.stars.set(this.sources.map((s,index)=>({index,label:s.sourceStarId??`Estrella ${index+1}`})));
      if(!this.sources.length)this.skyNotice.set('Campo estelar no resuelto: iluminación instrumental, sin sol inventado.');
      else if(world.synchronized)this.skyNotice.set('Rotación sincronizada: cielo de referencia fijo en esta primera fase.');});
    this.camera=new THREE.PerspectiveCamera(SURFACE_FOV_39,1,this.footprint*.02,3);
    const renderer=this.renderer=new THREE.WebGLRenderer({canvas:this.canvas.nativeElement,antialias:true,alpha:false});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;
    this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(this.canvas.nativeElement);this.resize();
  }
  private resize():void {
    const canvas=this.canvas.nativeElement,renderer=this.renderer,camera=this.camera;
    if(!renderer||!camera)return;
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  private readonly frame=(now:number):void=>{
    const {scene,renderer,camera,root,site,terrain,sky}=this;
    if(this.dead||!scene||!renderer||!camera||!root||!site||!terrain)return;
    try {
      const dt=this.lastTime===null?0:(now-this.lastTime)/1000;this.lastTime=now;
      if(this.clockAvailable&&!this.paused()&&dt>=0&&dt<=2)this.elapsed+=dt*this.speeds[this.speedIndex()]!.factor*this.direction();
      const period=this.request.world.spinHours;
      const spin=this.clockAvailable&&period?this.elapsed/(period*3600)*Math.PI*2*(this.request.world.retrograde?-1:1):0;
      root.quaternion.copy(this.initialRotation).multiply(new THREE.Quaternion().setFromAxisAngle(this.up,spin));root.updateMatrixWorld(true);
      const target=new THREE.Vector3(0,this.ground,0);
      const forward=colsurfN2LocalForward(this.yaw,this.pitch);
      let eye:THREE.Vector3;
      if(this.view()==='FREE'){
        eye=new THREE.Vector3(0,this.ground+this.footprint*1.85,0);
        camera.zoom=this.zoom;
        camera.near=this.footprint*.02;
      }else{
        const key=[this.yaw,this.pitch,this.zoom].join(':');
        if(this.aerialCache?.key!==key){
          const envelope=terrain.aerialEnvelope39?.()??aerialEnvelopeFromMeshes39(site,[this.surface],undefined,1);
          const pose=aerialPose39(target,this.footprint,1,this.zoom,this.yaw,AERIAL_ELEVATION_DEFAULT_39+this.pitch,envelope.upperAt,envelope.maximumY);
          const groundBelow=envelope.sampleAt?.(pose.eye.x,pose.eye.z)??null;
          this.aerialCache={key,pose,heightRatio409HF1:aerialHeightRatio409HF1(pose.eye.y,groundBelow,1)};
        }
        const pose=this.aerialCache.pose;
        eye=new THREE.Vector3(pose.eye.x,pose.eye.y,pose.eye.z);
        camera.zoom=aerialCameraZoom409HF1(camera.fov,camera.aspect,this.aerialCache.heightRatio409HF1,1);
        camera.near=aerialNear39(Math.max(this.footprint*.02,pose.distance*.001),aerialWorldClearance39(site,pose.clearance),camera.getEffectiveFOV(),camera.aspect);
      }
      camera.position.copy(site.localToWorld(eye.clone()));
      camera.up.copy(this.up).applyQuaternion(site.getWorldQuaternion(new THREE.Quaternion()));
      camera.lookAt(site.localToWorld(this.view()==='FREE'?eye.clone().add(forward):target));
      camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
      terrain.setZoom(this.zoom);terrain.updateFrame(camera,renderer.domElement.height);
      const horizon=terrain.horizonHF16(eye);
      if(this.sources.length||this.moons().length||this.planets().length){sky?.update(camera,this.sources,this.moons(),this.canvas.nativeElement.clientHeight,this.request.dysonSky,this.planets(),horizon);
        this.gate?.update(camera.up,sky?.localSourcesHF11R4());}
      terrain.updateAqua(this.elapsed/2880,scene.background instanceof THREE.Color?scene.background:null,sky?.localSourcesHF11R4()??[]);
      if(sky&&(this.sources.length||this.moons().length||this.planets().length))sky.renderHF11R4(renderer,camera);else renderer.render(scene,camera);
      this.raf=requestAnimationFrame(this.frame);
    } catch {this.release();this.zone.run(()=>{this.error.set('No se pudo mantener el render de la región.');this.state.set('error');});}
  };
  chooseView(view:'AERIAL'|'FREE'):void{this.view.set(view);this.yaw=0;this.pitch=0;this.zoom=1;}
  changeSpeed(delta:number):void{this.speedIndex.update((i:number)=>hf12SpeedIndex(i+delta));}
  centreStar(index:number):void{
    const star=this.sources[index];if(!star)return;
    this.centreWorldDirection(new THREE.Vector3(star.x,star.y,star.z),star.sourceStarId??`Estrella ${index+1}`);
  }
  toggleStarMenu():void{this.starMenuOpen.update(open=>!open);}
  toggleMoonMenu():void{this.moonMenuOpen.update(open=>!open);}
  togglePlanetMenu():void{this.planetMenuOpen.update(open=>!open);}
  centreMoon(id:string):void{
    const target=this.moons().find(item=>item.id===id);
    if(!target)return;
    this.centreWorldDirection(target.directionWorld,target.label??'Objeto local');
  }
  centrePlanet(id:string):void{
    const target=this.planets().find(item=>item.id===id);
    if(!target)return;
    this.centreWorldDirection(new THREE.Vector3(target.direction.x,target.direction.y,target.direction.z),target.label);
  }
  private targetAboveHorizon(direction:THREE.Vector3|{x:number;y:number;z:number}):boolean{
    const site=this.site;if(!site)return false;
    const local=new THREE.Vector3(direction.x,direction.y,direction.z).normalize()
      .applyQuaternion(site.getWorldQuaternion(new THREE.Quaternion()).invert());
    return local.y>0;
  }
  private centreWorldDirection(direction:THREE.Vector3|{x:number;y:number;z:number},label:string):void{
    const site=this.site;if(!site)return;
    const local=new THREE.Vector3(direction.x,direction.y,direction.z).normalize()
      .applyQuaternion(site.getWorldQuaternion(new THREE.Quaternion()).invert());
    if(local.y<=0){this.skyNotice.set(`${label} está bajo el horizonte geométrico.`);return;}
    this.chooseView('FREE');
    const aim=colsurfN2LookAngles(local);
    this.yaw=aim.yaw;this.pitch=aim.pitch;this.skyNotice.set('');
  }
  pointerDown(e:PointerEvent):void{if(e.button!==0)return;this.drag=e.pointerId;this.x=e.clientX;this.y=e.clientY;this.canvas.nativeElement.setPointerCapture(e.pointerId);}
  pointerMove(e:PointerEvent):void{
    if(this.drag!==e.pointerId)return;
    const mode=this.view(),delta=surfacePointerDelta39(mode,e.clientX-this.x,e.clientY-this.y);
    this.yaw=colsurfN2WrapYaw(this.yaw+delta.yaw);
    this.pitch=mode==='FREE'?colsurfN2ClampPitch(this.pitch+delta.pitch):aerialElevation39(AERIAL_ELEVATION_DEFAULT_39+this.pitch+delta.pitch)-AERIAL_ELEVATION_DEFAULT_39;
    this.x=e.clientX;this.y=e.clientY;
  }
  pointerUp(e:PointerEvent):void{if(this.drag===e.pointerId)this.drag=null;}
  wheel(e:WheelEvent):void{e.preventDefault();this.zoom=this.view()==='FREE'?THREE.MathUtils.clamp(this.zoom*(e.deltaY<0?1.18:1/1.18),.6,5):aerialZoom39(this.zoom*(e.deltaY<0?1/1.18:1.18));}
  key(e:KeyboardEvent):void{
    switch(e.key){case 'ArrowLeft':this.yaw=colsurfN2WrapYaw(this.yaw-.1);break;case 'ArrowRight':this.yaw=colsurfN2WrapYaw(this.yaw+.1);break;
      case 'ArrowUp':this.pitch+=this.view()==='FREE'?.08:-.08;break;case 'ArrowDown':this.pitch+=this.view()==='FREE'?-.08:.08;break;case '+':case '=':this.zoom=this.view()==='FREE'?Math.min(5,this.zoom*1.2):aerialZoom39(this.zoom/1.18);break;case '-':this.zoom=this.view()==='FREE'?Math.max(.6,this.zoom/1.2):aerialZoom39(this.zoom*1.18);break;case 'Home':this.chooseView(this.view());break;default:return;}
    this.pitch=this.view()==='FREE'?colsurfN2ClampPitch(this.pitch):aerialElevation39(AERIAL_ELEVATION_DEFAULT_39+this.pitch)-AERIAL_ELEVATION_DEFAULT_39;e.preventDefault();
  }
  close():void{this.closed.emit();}
  cancel(e:Event):void{e.preventDefault();this.close();}
  private release():void{
    this.aerialCache=null;
    cancelAnimationFrame(this.raf);this.resizeObserver?.disconnect();this.resizeObserver=null;
    this.sky?.dispose();this.sky=null;this.terrain?.dispose();this.terrain=null;
    this.surface?.geometry.dispose();this.surface=null;this.baseMaterial?.dispose();this.baseMaterial=null;
    this.renderer?.dispose();this.renderer=null;this.scene=null;this.camera=null;this.root=null;this.site=null;
  }
  ngOnDestroy():void{this.dead=true;this.release();if(this.dialog.nativeElement.open)this.dialog.nativeElement.close();}
}
