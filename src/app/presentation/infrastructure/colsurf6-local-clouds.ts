/** GENESIS COLSURF.6J-HF3 — proximidad estricta de nubosidad observada desde la colonia.
 *
 * La máscara que aparece en la ficha orbital es la única autoridad geográfica
 * cuando hay atlas. No confundir la nubosidad global con la del enclave.
 * Bancos de horizonte anclados al planeta: el encuadre inicial no gobierna
 * su colocación; siguen presentes en vistas panorámicas y al rotar.
 */
import * as THREE from 'three';
import type { Colsurf3Environment } from './colsurf3-colonial-geology';

export type Colsurf6CloudProximityHF1 =
  'CLEAR'|'NEAR_CLOUDS'|'CLOUD_ADJACENT'|'UNDER_CLOUDS';

export interface Colsurf6LocalClouds {
  updateFrame(camera:THREE.Camera):void;
  dispose():void;
}

export interface Colsurf6CloudLocalityContext {
  readonly localCloudCoverageFraction01:number;
  readonly nearbyCloudCoverageFraction01:number;
  readonly regionalCloudCoverageFraction01:number;
  readonly nearestCloudAngularDistanceRadians:number|null;
  readonly localCloudClassCOLSURF6JHF1:Colsurf6CloudProximityHF1;
  readonly cloudBearingRadiansCOLSURF6JHF1:number|null;
}

interface TextureRaster {
  readonly data:ArrayLike<number>;
  readonly width:number;
  readonly height:number;
  readonly flipY:boolean;
}

interface LocalBasis {
  readonly center:THREE.Vector3;
  readonly axisX:THREE.Vector3;
  readonly axisZ:THREE.Vector3;
}

const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const isFiniteNumber=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const hash=(a:number,b:number,c:number)=>{
  let h=(Math.imul(a^0x9e3779b9,0x85ebca6b)^Math.imul(b^0xc2b2ae35,0x27d4eb2f)^c)>>>0;
  h^=h>>>16;h=Math.imul(h,0x7feb352d)>>>0;h^=h>>>15;
  h=Math.imul(h,0x846ca68b)>>>0;h^=h>>>16;
  return (h>>>0)/4294967295;
};

export function colsurf6CloudCoverFromModel(...sources:readonly unknown[]):number|null {
  const keys=['localCloudCoverageFraction01','cloudCoverFraction01',
    'cloudCoverageFraction01','atmosphericCloudCoverageFraction01',
    'presentationCloudCoverageFraction01','cloudCoverage01','cloudFraction01'];
  for(const source of sources){
    if(!source||typeof source!=='object')continue;
    const record=source as Record<string,unknown>;
    for(const key of keys){
      const v=record[key];
      if(isFiniteNumber(v))return clamp(v);
    }
  }
  return null;
}

/** Mapa orbital de nubes cargado por SystemScene, no mapa del suelo ni atmósfera. */
function cloudRaster(overlay:THREE.Object3D):TextureRaster|null {
  if(!(overlay instanceof THREE.Mesh))return null;
  const material=overlay.material;
  if(!(material instanceof THREE.MeshStandardMaterial)||!material.transparent||!material.map)return null;
  const texture=material.map;
  const img=texture.image as {width?:number;height?:number;data?:ArrayLike<number>}|undefined;
  if(!img||!img.data||!isFiniteNumber(img.width)||!isFiniteNumber(img.height)||
     img.width<2||img.height<2||img.data.length<img.width*img.height*4)return null;
  return {data:img.data,width:Math.floor(img.width),height:Math.floor(img.height),flipY:texture.flipY};
}

/** Three.SphereGeometry: x=-cos(phi)sin(theta), z=sin(phi)sin(theta). */
function cloudUv(dir:THREE.Vector3):readonly [number,number]{
  const phi=(Math.atan2(dir.z,-dir.x)+Math.PI*2)%(Math.PI*2);
  const theta=Math.acos(clamp(dir.y,-1,1));
  return [phi/(Math.PI*2),1-theta/Math.PI];
}

/** Bilineal; respeta flipY del DataTexture de la ficha y costura de longitud. */
function alphaAt(r:TextureRaster,dir:THREE.Vector3):number{
  const [u,v]=cloudUv(dir);
  const fx=u*r.width-.5;
  const fy=(r.flipY?1-v:v)*r.height-.5;
  const x0=Math.floor(fx),y0=Math.floor(fy);
  const tx=fx-x0,ty=fy-y0;
  const px=(x:number,y:number)=>{
    const xx=((x%r.width)+r.width)%r.width;
    const yy=Math.max(0,Math.min(r.height-1,y));
    return Number(r.data[(yy*r.width+xx)*4+3]??0)/255;
  };
  return clamp(lerp(lerp(px(x0,y0),px(x0+1,y0),tx),
    lerp(px(x0,y0+1),px(x0+1,y0+1),tx),ty));
}

function cloudBasis(site:THREE.Object3D,overlay:THREE.Object3D):LocalBasis|null{
  // Cuando se consulta, el spin y el tilt orbital ya deben estar actualizados.
  site.updateWorldMatrix(true,false);
  overlay.updateWorldMatrix(true,false);
  const worldCenter=site.getWorldPosition(new THREE.Vector3());
  const center=overlay.worldToLocal(worldCenter.clone());
  if(center.lengthSq()<1e-15)return null;
  center.normalize();
  const origin=overlay.worldToLocal(worldCenter.clone());
  const tangent=(x:number,z:number)=>{
    const p=overlay.worldToLocal(site.localToWorld(new THREE.Vector3(x,0,z)));
    const delta=p.sub(origin);
    return delta.addScaledVector(center,-delta.dot(center));
  };
  const axisX=tangent(1,0);
  if(axisX.lengthSq()<1e-14)return null;
  axisX.normalize();
  const axisZ=tangent(0,1).addScaledVector(axisX,-tangent(0,1).dot(axisX));
  if(axisZ.lengthSq()<1e-14)return null;
  axisZ.normalize();
  return {center,axisX,axisZ};
}

function sampleAt(r:TextureRaster,basis:LocalBasis,rad:number,bearing:number):number {
  const direction=basis.center.clone().multiplyScalar(Math.cos(rad))
    .addScaledVector(basis.axisX,Math.sin(rad)*Math.cos(bearing))
    .addScaledVector(basis.axisZ,Math.sin(rad)*Math.sin(bearing));
  return alphaAt(r,direction);
}

function cloudRegion(site:THREE.Object3D,overlay:THREE.Object3D):Colsurf6CloudLocalityContext|null {
  const raster=cloudRaster(overlay);
  if(!raster)return null;
  const basis=cloudBasis(site,overlay);
  if(!basis)return null;

  const center=sampleAt(raster,basis,0,0);
  // COLSURF.6J-HF3: HF1/HF2 examinaban hasta 0,61 rad (~35 grados)
  // como "cercano". Una nube que se ve al otro lado del disco en la ficha
  // podía activar bancos artificiales incluso sin cobertura junto al enclave.
  // Se conserva el muestreo regional pero el límite de representación queda
  // en 0,30 rad (~17 grados) y exige opacidad nubosa significativa.
  const maximumNearbyRadians=.30;
  const reliableCloudAlpha=.36;
  const radii=[.025,.055,.085,.12,.16,.21,.26,.30,.38] as const;
  let coreSum=center,coreCount=1;
  let regionSum=center,regionCount=1;
  let nearPeak=center;
  let nearest=center>=reliableCloudAlpha?0:Infinity;
  let bearing:number|null=center>=reliableCloudAlpha?0:null;
  let nearby=0;
  let nearbyHits=center>=reliableCloudAlpha?1:0;
  for(const radius of radii){
    const steps=radius<=.085?24:radius<=.21?40:64;
    for(let j=0;j<steps;j++){
      const theta=(j/steps)*Math.PI*2;
      const a=sampleAt(raster,basis,radius,theta);
      regionSum+=a;regionCount++;
      if(radius<=.085){coreSum+=a;coreCount++;}
      // El anillo de control a 0,38 rad solo sirve para diagnóstico. Nunca
      // activa una nube: no toda nube dibujada en la ficha es nube local.
      if(radius>maximumNearbyRadians)continue;
      nearPeak=Math.max(nearPeak,a);
      nearby=Math.max(nearby,a);
      if(a>=reliableCloudAlpha){
        nearbyHits++;
        if(radius<nearest){nearest=radius;bearing=theta;}
      }
    }
  }
  const coreMean=coreSum/coreCount;
  const regionalMean=regionSum/regionCount;
  const coherentNearby=nearbyHits>=2;
  const className:Colsurf6CloudProximityHF1=
    center>=.42||(center>=.25&&coreMean>=.32) ?'UNDER_CLOUDS':
    coherentNearby&&nearest<=.16&&nearPeak>=reliableCloudAlpha ?'CLOUD_ADJACENT':
    coherentNearby&&nearest<=maximumNearbyRadians&&nearPeak>=reliableCloudAlpha ?'NEAR_CLOUDS':'CLEAR';
  // La cobertura global y una nube remota nunca deben saltarse CLEAR.
  const detected=className!=='CLEAR';
  const strength=clamp(Math.max(center,coreMean,nearby*.78));
  return Object.freeze({
    localCloudCoverageFraction01:detected?strength:0,
    nearbyCloudCoverageFraction01:detected?nearby:0,
    regionalCloudCoverageFraction01:regionalMean,
    nearestCloudAngularDistanceRadians:Number.isFinite(nearest)?nearest:null,
    localCloudClassCOLSURF6JHF1:className,
    cloudBearingRadiansCOLSURF6JHF1:detected?bearing:null,
  });
}

export function colsurf6LocalCloudContextFromOverlays(
  site:THREE.Object3D,
  overlays:readonly THREE.Object3D[]|null|undefined,
):Partial<Colsurf3Environment> {
  if(!overlays?.length)return {};
  let chosen:Colsurf6CloudLocalityContext|null=null;
  const rank=(v:Colsurf6CloudProximityHF1)=>v==='UNDER_CLOUDS'?3:v==='CLOUD_ADJACENT'?2:v==='NEAR_CLOUDS'?1:0;
  for(const overlay of overlays){
    const result=cloudRegion(site,overlay);
    if(!result)continue;
    if(!chosen||rank(result.localCloudClassCOLSURF6JHF1)>rank(chosen.localCloudClassCOLSURF6JHF1) ||
       (rank(result.localCloudClassCOLSURF6JHF1)===rank(chosen.localCloudClassCOLSURF6JHF1)&&
        result.localCloudCoverageFraction01>chosen.localCloudCoverageFraction01))chosen=result;
  }
  return chosen??{};
}

/** COLSURF.6J-HF4: texturas de nubes con ruido multiescala, sin alterar la lógica HF3. */
const smoothstep=(a:number,b:number,x:number)=>{
  const t=clamp((x-a)/(b-a));
  return t*t*(3-2*t);
};

function valueNoise(x:number,y:number,seed:number,frequency:number):number{
  const fx=x*frequency,fy=y*frequency;
  const ix=Math.floor(fx),iy=Math.floor(fy);
  const tx=fx-ix,ty=fy-iy;
  const sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty);
  const v00=hash(seed,ix,iy);
  const v10=hash(seed,ix+1,iy);
  const v01=hash(seed,ix,iy+1);
  const v11=hash(seed,ix+1,iy+1);
  return lerp(lerp(v00,v10,sx),lerp(v01,v11,sx),sy);
}

function fbm(x:number,y:number,seed:number):number{
  let value=0;
  let amplitude=.62;
  let norm=0;
  let frequency=1.6;
  for(let octave=0;octave<5;octave++){
    value+=valueNoise(x,y,seed+octave*23,frequency)*amplitude;
    norm+=amplitude;
    amplitude*=.52;
    frequency*=1.95;
  }
  return norm>0?value/norm:0;
}


function cloudTexture(seed:number,variant:number):THREE.DataTexture{
  const size=256;
  const data=new Uint8Array(size*size*4);
  const variantSeed=(seed^((variant+1)*0x45d9f3b))>>>0;
  const lobeCount=4+Math.floor(hash(variantSeed,5,17)*3);
  const lobes=Array.from({length:lobeCount},(_,index)=>{
    const angle=hash(variantSeed,index,37)*Math.PI*2;
    const radius=.14+.18*hash(variantSeed,index,53);
    return {
      x:.5+Math.cos(angle)*radius,
      y:.5+Math.sin(angle)*radius*(.58+.22*hash(variantSeed,index,71)),
      rx:.18+.17*hash(variantSeed,index,97),
      ry:.12+.12*hash(variantSeed,index,131),
      weight:.70+.30*hash(variantSeed,index,173),
    };
  });
  const stretchX=.88+.32*hash(variantSeed,7,31);
  const stretchY=.62+.28*hash(variantSeed,11,59);
  const skew=.13*(hash(variantSeed,13,73)-.5);
  const offsetX=hash(variantSeed,23,131)*4.7;
  const offsetY=hash(variantSeed,29,151)*6.1;
  const softness=.32+.12*hash(variantSeed,19,101);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const ux=x/(size-1),uy=y/(size-1);
    const nx=(ux*2-1)*stretchX + (uy-.5)*skew;
    const ny=(uy*2-1)*stretchY;
    const r=Math.sqrt(nx*nx+ny*ny);
    let lobeField=0;
    for(const lobe of lobes){
      const dx=(ux-lobe.x)/lobe.rx,dy=(uy-lobe.y)/lobe.ry;
      const d=Math.sqrt(dx*dx+dy*dy);
      lobeField=Math.max(lobeField,smoothstep(1.16,.06,d)*lobe.weight);
    }
    const macro=fbm(ux*2.1+offsetX,uy*1.8+offsetY,variantSeed);
    const detail=fbm(ux*5.3+offsetX*1.6,uy*4.4+offsetY*1.4,variantSeed+97);
    const wisps=valueNoise(ux*1.3+offsetX*2.2,uy*1.2+offsetY*1.8,variantSeed+157,14.0);
    const erosion=valueNoise(ux+offsetX*3.1,uy+offsetY*2.7,variantSeed+211,18.0);
    const envelope=Math.pow(clamp(1-r*.98,0,1),1.65);
    const body=clamp(lobeField*.68 + macro*.26 + detail*.18 + wisps*.10 - erosion*.08,0,1);
    const edgeNoise=(macro*.55+detail*.35+wisps*.10);
    const feather=smoothstep(.12,.94,envelope)*smoothstep(.18,.94,body+.10*edgeNoise);
    const alphaBase=clamp(feather*(.78+.22*body),0,1);
    const edgeFade=1-smoothstep(1-softness,1,r);
    // Even the most elongated lobe must fade to zero before the rectangular
    // sprite boundary. A transparent guard band also survives linear filtering.
    const edgeDistance=Math.min(ux,1-ux,uy,1-uy);
    const borderFade=smoothstep(.018,.19+.035*edgeNoise,edgeDistance);
    const alpha01=Math.pow(alphaBase*edgeFade,1.12)*borderFade;
    const luma=Math.round(235 + 18*clamp(body*.58+detail*.20,0,1));
    const a=Math.round(255*clamp(alpha01,0,1));
    const i=(y*size+x)*4;
    data[i]=luma;data[i+1]=luma;data[i+2]=luma;data[i+3]=a;
  }
  const tex=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.needsUpdate=true;
  tex.wrapS=THREE.ClampToEdgeWrapping;
  tex.wrapT=THREE.ClampToEdgeWrapping;
  tex.magFilter=THREE.LinearFilter;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;
  return tex;
}

interface CloudPlan {
  readonly category:Colsurf6CloudProximityHF1;
  readonly count:number;
  readonly strength:number;
}

/** Pura y testeable: no inventar nubosidad si el atlas indica CLEAR. */
export function colsurf6CloudPlanHF1(environment?:Colsurf3Environment):CloudPlan|null {
  if(!environment)return null;
  if(environment.atmospherePresent===false)return null;
  const air=environment.pressurePascal??0;
  if(environment.pressurePascal!==null&&environment.pressurePascal!==undefined&&air<500)return null;
  const category=environment.localCloudClassCOLSURF6JHF1;
  // Una capa nubosa constatada en el atlas es prueba de nubosidad óptica,
  // incluso si la presión modelada es inferior a 7 kPa. Sin atlas cercano,
  // conservar el umbral anterior: nunca inventar nubes por presión.
  const observedNearby=category!==undefined&&category!=='CLEAR';
  if(air<7000&&environment.atmospherePresent!==true&&!observedNearby)return null;
  if(category==='CLEAR')return null;
  if(category){
    const intensity=clamp(Math.max(environment.localCloudCoverageFraction01??0,
      (environment.nearbyCloudCoverageFraction01??0)*.72));
    if(intensity<.12)return null;
    const count=category==='UNDER_CLOUDS'?16:
      category==='CLOUD_ADJACENT'?12:8;
    return Object.freeze({category,count,strength:Math.max(.36,intensity)});
  }
  // HF3: sin clasificación del atlas local no hay evidencia de nube
  // cercana. La cobertura global (incluso 100 %) NO autoriza añadir bancos
  // en cualquier colonia: fue la segunda fuente de falsos positivos de HF2.
  return null;
}

/** HF2: bancos planetarios fijos. Nunca dependen del FOV/zoom del primer frame. */
export interface Colsurf6HorizonCloudHF2 {
  readonly angleRadians:number;
  readonly radiusFootprints:number;
  readonly altitudeFootprints:number;
  readonly widthFootprints:number;
  readonly heightFootprints:number;
  readonly opacity:number;
}

/** Distribución determinista anclada a la colonia, incluso si cambia el encuadre. */
export function colsurf6HorizonCloudLayoutHF2(
  seed:number,
  plan:CloudPlan,
  bearing:number|null,
):readonly Colsurf6HorizonCloudHF2[] {
  const count=plan.count;
  const spread=plan.category==='UNDER_CLOUDS'?Math.PI:
    plan.category==='CLOUD_ADJACENT'?2.55:1.85;
  const center=isFiniteNumber(bearing)?bearing:Math.PI*1.5;
  const output:Colsurf6HorizonCloudHF2[]=[];
  for(let i=0;i<count;i++){
    // Cobertura envolvente cuando estamos bajo las nubes; para nubes
    // adyacentes, conservar la dirección geográfica y no poblar todo el cielo.
    const t=(i+.5)/count*2-1;
    const angle=center+t*spread+(.5-hash(seed,i,19))*.30;
    const radius=290+110*hash(seed,i,47);
    const altitude=26+13*hash(seed,i,57)+
      (plan.category==='UNDER_CLOUDS'?6:0);
    const width=115+135*hash(seed,i,61);
    const height=43+32*hash(seed,i,71);
    const opacity=clamp(.46+.25*plan.strength+.16*hash(seed,i,129),.40,.88);
    output.push(Object.freeze({
      angleRadians:angle,radiusFootprints:radius,altitudeFootprints:altitude,
      widthFootprints:width,heightFootprints:height,opacity,
    }));
  }
  return Object.freeze(output);
}

/** Diagnóstico accesible desde el grupo colonial para distinguir CLEAR de no-render. */
export interface Colsurf6CloudDiagnosticHF2 {
  readonly reason:string;
  readonly classification:string;
  readonly coverage:number|null;
  readonly count:number;
  readonly visibleCentres:number;
}

export function attachColsurf6LocalClouds(
  site:THREE.Object3D,seed:number,footprint:number,environment?:Colsurf3Environment,
):Colsurf6LocalClouds|null {
  const plan=colsurf6CloudPlanHF1(environment);
  const reason=!environment?'NO_ENVIRONMENT':environment.atmospherePresent===false?'NO_ATMOSPHERE':
    environment.localCloudClassCOLSURF6JHF1==='CLEAR'?'CLOUDS_FAR_OR_CLEAR':
    !plan?'NO_VALID_LOCAL_CLOUD_PLAN':'VISIBLE_BANKS';
  const makeDiag=(r:string,n:number,visible:number):Colsurf6CloudDiagnosticHF2=>
    Object.freeze({reason:r,classification:environment?.localCloudClassCOLSURF6JHF1??'UNKNOWN',
      coverage:environment?.localCloudCoverageFraction01??null,count:n,visibleCentres:visible});
  if(!plan||!isFiniteNumber(footprint)||footprint<=0){
    site.userData['colsurf6CloudDiagnosticsHF2']=makeDiag(!plan?reason:'INVALID_FOOTPRINT',0,0);
    console.info('[GENESIS COLSURF.6J-HF2] Nubosidad colonial',site.userData['colsurf6CloudDiagnosticsHF2']);
    return null;
  }
  const textures=Array.from({length:3},(_,variant)=>cloudTexture(seed,variant));
  const group=new THREE.Group();
  group.name='COLSURF.6J-HF2 bancos nubosos regionales del horizonte';
  group.userData['colsurf6CloudStateHF2']=plan.category;
  const layout=colsurf6HorizonCloudLayoutHF2(seed,plan,
    environment?.cloudBearingRadiansCOLSURF6JHF1??null);
  const sprites:THREE.Sprite[]=[];
  const cloudTint=new THREE.Color('#e5e7e7');
  if(environment?.atmosphereTintHex){
    const atmospheric=new THREE.Color(environment.atmosphereTintHex);
    cloudTint.lerp(atmospheric,.12);
  }
  for(let i=0;i<layout.length;i++){
    const cloud=layout[i]!;
    const material=new THREE.SpriteMaterial({
      map:textures[i%textures.length]!,transparent:true,depthTest:true,depthWrite:false,fog:false,
      opacity:cloud.opacity,color:cloudTint,
    });
    const sprite=new THREE.Sprite(material);
    sprite.name=`COLSURF.6J-HF2 nube ${i+1}`;
    material.rotation=(hash(seed,i,809)-.5)*.45;
    sprite.position.set(
      Math.cos(cloud.angleRadians)*cloud.radiusFootprints*footprint,
      cloud.altitudeFootprints*footprint,
      Math.sin(cloud.angleRadians)*cloud.radiusFootprints*footprint,
    );
    sprite.scale.set(cloud.widthFootprints*footprint,
      cloud.heightFootprints*footprint,1);
    // No se crean parches de suelo ni shells globales: sprites sólo de cielo.
    sprite.visible=true;
    group.add(sprite);
    sprites.push(sprite);
  }
  site.add(group);
  site.userData['colsurf6CloudDiagnosticsHF2']=makeDiag('VISIBLE_BANKS',sprites.length,0);

  let disposed=false,firstDiagnostic=true;
  return Object.freeze({
    updateFrame:(camera:THREE.Camera)=>{
      if(disposed||!(camera instanceof THREE.PerspectiveCamera))return;
      // La cámara sólo sirve para diagnóstico. NUNCA mueve las nubes.
      camera.updateWorldMatrix(true,false);
      site.updateWorldMatrix(true,true);
      let visible=0;
      const projected=new THREE.Vector3();
      for(const sprite of sprites){
        sprite.getWorldPosition(projected).project(camera);
        if(Math.abs(projected.x)<1.2&&Math.abs(projected.y)<1.25&&
          projected.z>=-1&&projected.z<=1)visible++;
      }
      site.userData['colsurf6CloudDiagnosticsHF2']=makeDiag('VISIBLE_BANKS',sprites.length,visible);
      if(firstDiagnostic){
        firstDiagnostic=false;
        console.info('[GENESIS COLSURF.6J-HF2] Nubosidad colonial',site.userData['colsurf6CloudDiagnosticsHF2']);
      }
    },
    dispose:()=>{
      if(disposed)return;
      disposed=true;
      site.remove(group);
      for(const sprite of sprites)(sprite.material as THREE.SpriteMaterial).dispose();
      for(const texture of textures)texture.dispose();
      delete site.userData['colsurf6CloudDiagnosticsHF2'];
    },
  });
}
