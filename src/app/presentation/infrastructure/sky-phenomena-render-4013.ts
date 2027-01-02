import * as THREE from 'three';
import {galaxyFrame4013,galaxyDisplayGain4013,type GalaxySky4013,type Options4013,DEFAULT_PHENOMENA4013} from '../../simulation/astronomy/sky-phenomena-4013';
/** One additive, non-light-emitting sky shell per view; no render targets. */
export function createPhenomenaShell4013(){
  const u={pole:{value:new THREE.Vector3(0,1,0)},centre:{value:new THREE.Vector3(1,0,0)},up:{value:new THREE.Vector3(0,1,0)},magneticPole:{value:new THREE.Vector3(0,1,0)},magneticEast:{value:new THREE.Vector3(1,0,0)},auroraSpectrum:{value:new THREE.Vector3()},auroraHeights:{value:new THREE.Vector2()},auroraShape:{value:new THREE.Vector4()},auroraWaves:{value:new THREE.Vector4()},auroraObserver:{value:1},auroraEnergy:{value:0},sun:{value:new THREE.Vector3(0,1,0)},band:{value:0},width:{value:.2},radial:{value:0},disc:{value:1},asymmetry:{value:0},aurora:{value:0},halo:{value:0},primaryHaloColor419:{value:new THREE.Vector3(1,1,1)},extraHalos419:{value:[new THREE.Vector4(0,0,0,0),new THREE.Vector4(0,0,0,0)]},extraHaloColors419:{value:[new THREE.Vector3(1,1,1),new THREE.Vector3(1,1,1)]},airglow:{value:0},phase:{value:0},localSky:{value:0}};
  const geometry=new THREE.SphereGeometry(1,32,16);
  const material=new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,transparent:true,depthTest:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,
    vertexShader:`varying vec3 ray; void main(){ray=normalize((modelMatrix*vec4(position,1.0)).xyz-cameraPosition);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying vec3 ray; uniform vec3 pole,centre,up,magneticPole,magneticEast,auroraSpectrum,sun; uniform float band,width,radial,disc,asymmetry,aurora,halo,airglow,phase,localSky,auroraObserver,auroraEnergy;
    uniform vec3 primaryHaloColor419; uniform vec4 extraHalos419[2]; uniform vec3 extraHaloColors419[2];
    uniform vec2 auroraHeights; uniform vec4 auroraShape,auroraWaves;
    // HF4: continuous line-of-sight integration of the same HF3 emitting shell.
    // No new physical sources, heights, magnetic parameters or spectral channels.
    float auroraGaussianHF3(float x){return exp(-x*x);}
    float noiseG(vec2 p);
    // Integral of a compact, C1 ribbon profile. Averaging over a ray interval
    // retains thin folds even when a sample crosses the entire curtain.
    float ribbonPrimitiveHF4(float x){float q=clamp(x,-1.0,1.0);float q2=q*q;return q*(1.0-q2*(0.666666667-0.2*q2));}
    float ribbonMomentHF4(float x){float q=clamp(x,-1.0,1.0);float q2=q*q;return q2*(0.5-q2*(0.5-q2/6.0));}
    // Mass and first moment in normalized ray-interval coordinates. Evaluate
    // the spectrum at the actual weighted crossing, not at a fixed layer.
    vec2 ribbonAverageHF4(float a,float b,float w){
      float x=a/w,y=b/w,span=y-x;
      if(min(x,y)>=1.0||max(x,y)<=-1.0)return vec2(0.0);
      if(abs(span)<0.02){float m=clamp(0.5*(x+y),-1.0,1.0);float q=1.0-m*m;return vec2(q*q,0.5*q*q);}
      float integral=ribbonPrimitiveHF4(y)-ribbonPrimitiveHF4(x);
      float mass=clamp(integral/span,0.0,1.0);
      float moment=(ribbonMomentHF4(y)-ribbonMomentHF4(x)-x*integral)/(span*span);
      return vec2(mass,clamp(moment,0.0,mass));
    }
    vec4 auroraFieldHF4(vec3 p,vec3 n,vec3 e,vec3 side,float z,out vec2 longitude){
      float c=clamp(dot(p,n),-1.0,1.0),colat=acos(abs(c));
      vec2 xy=vec2(dot(p,e),dot(p,side));
      float az=dot(xy,xy)>0.0000001?atan(xy.y,xy.x):0.0;
      float a=az+auroraWaves.z;
      // Circular noise domain: seamless across magnetic longitude, no screen-space noise.
      vec2 circle=vec2(cos(a),sin(a));longitude=circle;
      vec2 drift=vec2(cos(phase),sin(phase));
      float broad=noiseG(circle*4.3+drift*0.24+vec2(13.7,2.1));
      float detail=noiseG(circle*(auroraWaves.y*0.32)+drift*0.42+vec2(5.3,17.1));
      float fine=noiseG(circle*(auroraWaves.y*2.15)+drift*0.31+vec2(31.3,7.7));
      float warp=1.35*sin(2.0*a)+0.65*sin(5.0*a-phase)+1.4*(broad-0.5);
      float wave=sin(a*auroraWaves.x+warp+0.65*sin(phase))
        +0.43*sin(a*(auroraWaves.x+3.0)-phase+0.8*sin(3.0*a));
      float oval=auroraShape.x+auroraShape.w*wave+0.013*sin(a*2.0+phase)+0.008*(z-0.5);
      float delta=colat-oval;
      float w=max(0.003,auroraShape.y);
      float secondary=delta-w*(0.86+0.48*broad+0.18*sin(a*3.0-phase));
      // Field-aligned filaments: their pattern is coherent vertically, not tied to layer index.
      float filament=0.10+0.90*smoothstep(0.23,0.83,0.50*detail+0.50*fine);
      float envelope=0.24+0.76*smoothstep(0.12,0.86,0.68*broad+0.32*noiseG(circle*2.2+drift*0.18+vec2(4.0,8.0)));
      return vec4(delta,secondary,filament,envelope);
    }
    vec3 auroraSegmentHF4(vec3 o,vec3 d,vec3 n,vec3 e,vec3 side,float t0,float t1,float low,float span){
      if(t1<=t0)return vec3(0.0);
      float dt=(t1-t0)/24.0;
      // Preserve the bounded slant-path exposure of HF3 without discrete altitude layers.
      float weight=min(13.2,(t1-t0)*96.0)/24.0;
      float w=max(0.003,auroraShape.y);
      float ribbonWidth=w*mix(0.065,0.12,smoothstep(0.15,0.80,auroraShape.z));
      // Conservative angular rejection: the entire ray segment must miss the
      // largest possible folded/branched oval before it may be skipped.
      vec3 mid=normalize(o+(0.5*(t0+t1))*d);
      float reach=acos(clamp(min(dot(mid,normalize(o+t0*d)),dot(mid,normalize(o+t1*d))),-1.0,1.0));
      float limit=1.43*abs(auroraShape.w)+0.018+1.82*w;
      if(abs(acos(clamp(abs(dot(mid,n)),0.0,1.0))-auroraShape.x)>limit+reach+0.001)return vec3(0.0);
      vec3 p0=o+t0*d;
      float z0=clamp((length(p0)-low)/span,0.0,1.0);
      vec2 prevLongitude;
      vec4 prev=auroraFieldHF4(normalize(p0),n,e,side,z0,prevLongitude);
      vec3 sum=vec3(0.0);
      for(int i=0;i<24;i++){
        vec3 p1=o+(t0+(float(i)+1.0)*dt)*d;
        float z1=clamp((length(p1)-low)/span,0.0,1.0);
        vec2 nextLongitude;
        vec4 next=auroraFieldHF4(normalize(p1),n,e,side,z1,nextLongitude);
        vec2 ribbon=ribbonAverageHF4(prev.x,next.x,ribbonWidth);
        vec2 veil=ribbonAverageHF4(prev.x,next.x,w*0.33);
        vec2 edge=ribbonAverageHF4(prev.x+w*0.035,next.x+w*0.035,w*0.035);
        vec2 branch=ribbonAverageHF4(prev.y,next.y,w*0.10)*smoothstep(0.28,0.8,auroraShape.z);
        // Average unresolved filaments over the angular footprint of the interval.
        // This suppresses moire at grazing angles without blurring nearby folds.
        float footprint=length(nextLongitude-prevLongitude)*auroraWaves.y*2.15;
        float filament=mix(0.43,0.5*(prev.z+next.z),1.0-smoothstep(0.40,2.2,footprint));
        float envelope=0.5*(prev.w+next.w);
        // Connected diffuse sheet, finer luminous folds and a smooth lower edge / upper fade.
        vec2 sheet=0.16*veil*(0.5+0.5*filament)+1.85*ribbon*(0.26+0.74*filament)+2.8*edge*filament+1.4*branch*(0.20+0.80*filament)*envelope;
        prev=next;prevLongitude=nextLongitude;
        float previousZ=z0;z0=z1;
        if(sheet.x<=0.000001)continue;
        float z=mix(previousZ,z1,clamp(sheet.y/sheet.x,0.0,1.0));
        float vertical=smoothstep(0.0,0.10,z)*(1.0-smoothstep(0.83,1.0,z));
        float green=auroraGaussianHF3((z-(0.30-0.10*auroraEnergy))/0.25);
        float red=auroraGaussianHF3((z-0.78)/0.28)*(0.50+0.50*(1.0-auroraEnergy));
        float violet=auroraGaussianHF3((z-0.24)/0.34);
        float pink=auroraGaussianHF3((z-0.09)/0.19)*(0.35+0.65*auroraEnergy);
        // Same independent spectral weights and colours as HF3R1.
        vec3 light=auroraSpectrum.x*(green*vec3(0.045,1.0,0.34)+red*vec3(1.0,0.055,0.14)*0.82)
          +auroraSpectrum.y*(violet*vec3(0.30,0.19,1.0)*0.75+pink*vec3(1.0,0.16,0.67)*0.83)
          +auroraSpectrum.z*(red*vec3(1.0,0.12,0.27)+violet*vec3(0.44,0.18,0.92)*0.34);
        sum+=light*sheet.x*envelope*vertical*weight;
      }
      return sum;
    }
    vec3 auroraCurtainsHF4(vec3 d){
      vec3 o=normalize(up)*max(1.0,auroraObserver);
      float od=dot(o,d),oo=dot(o,o),impact=max(0.0,oo-od*od);
      if(od<0.0 && impact<1.0)return vec3(0.0);
      float low=1.0+auroraHeights.x,high=1.0+auroraHeights.y,span=high-low;
      if(span<=0.000001||low<1.0||high*high<=impact)return vec3(0.0);
      float outer=sqrt(max(0.0,high*high-impact)),start=max(0.0,-od-outer),finish=-od+outer;
      if(finish<=start)return vec3(0.0);
      vec3 n=normalize(magneticPole),e=normalize(magneticEast),side=cross(n,e);
      vec3 sum=vec3(0.0);
      // Clip out the non-emitting inner cavity. Outside the atmosphere, a ray
      // can intersect both shell segments; surface observers only use the exit.
      if(impact<low*low){
        float inner=sqrt(max(0.0,low*low-impact));
        float firstEnd=min(finish,-od-inner),secondStart=max(start,-od+inner);
        if(firstEnd>start)sum+=auroraSegmentHF4(o,d,n,e,side,start,firstEnd,low,span);
        if(finish>secondStart)sum+=auroraSegmentHF4(o,d,n,e,side,secondStart,finish,low,span);
      }else sum=auroraSegmentHF4(o,d,n,e,side,start,finish,low,span);
      // Optical exposure only; the galactic/halo/airglow terms remain untouched.
      return vec3(1.0)-exp(-max(sum,vec3(0.0))*aurora*1.15);
    }
    // Continuous noise in galactic coordinates, not screen coordinates: no seams or camera drift.
    float hashG(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float noiseG(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hashG(i),hashG(i+vec2(1.,0.)),f.x),mix(hashG(i+vec2(0.,1.)),hashG(i+vec2(1.,1.)),f.x),f.y);}
    vec3 halo419(vec3 d,vec3 sun,float halo){if(halo<=0.00001)return vec3(0.0);float a=acos(clamp(dot(d,sun),-1.0,1.0));float ring=exp(-pow(abs(a-0.384)/0.012,2.0));vec3 tangent=cross(up,sun);float l=length(tangent);if(l>0.001){tangent/=l;vec3 p1=normalize(sun*cos(0.384)+tangent*sin(0.384));vec3 p2=normalize(sun*cos(0.384)-tangent*sin(0.384));float p=max(dot(d,p1),dot(d,p2));ring+=0.8*exp(-(1.0-clamp(p,-1.0,1.0))/0.0007);}
    return halo*ring*mix(vec3(0.68,0.79,1.0),vec3(1.0,0.62,0.32),1.0-smoothstep(0.37,0.39,a))*0.21;}
    void main(){vec3 d=normalize(ray);float h=dot(d,up);float horizon=mix(1.0,smoothstep(-0.02,0.07,h),localSky);float b=dot(d,pole);float core=max(0.0,dot(d,centre));
    vec3 c=vec3(0.0);
    if(band>0.00001){
      vec3 side=normalize(cross(pole,centre));vec3 g=vec3(dot(d,centre),dot(d,side),b);
      float n0=noiseG(g.xy*5.0+g.z*vec2(7.0,3.0));
      float n1=noiseG(g.yz*19.0+g.x*vec2(9.0,13.0));
      float n2=noiseG(g.zx*61.0+g.y*vec2(17.0,31.0));
      float clouds=0.36+0.48*n0+0.30*n1+0.16*n2;
      float w=max(width,0.05);float disk=exp(-pow(abs(b)/w,2.0));
      float warped=b+(n0-0.5)*w*0.26;
      float dust=exp(-pow(abs(warped)/(w*0.22+0.012),2.0))*smoothstep(0.27,0.78,n1*0.7+n2*0.3);
      float lane=1.0-0.68*dust;
      float bulge=pow(core,9.0)*radial*exp(-pow(abs(b)/(w*1.65),2.0));
      float sph=0.16+0.38*mix(0.45,pow(core,3.0),radial);
      float density=mix(sph,(disk*(0.62+0.25*core*radial)+0.24*bulge)*lane,disc);
      vec3 tint=mix(vec3(0.63,0.70,0.84),vec3(0.92,0.82,0.68),clamp(core*radial*0.55+n0*0.20,0.0,1.0));
      c=tint*band*density*clouds*(1.0+asymmetry*(n0-0.5)*0.24)*horizon;
    }
    if(aurora>0.00001){c+=auroraCurtainsHF4(d);}
    c+=halo419(d,sun,halo)*primaryHaloColor419*horizon;
    for(int i=0;i<2;i++){if(extraHalos419[i].w>0.00001)c+=halo419(d,extraHalos419[i].xyz,extraHalos419[i].w)*extraHaloColors419[i]*horizon;}
    c+=vec3(0.15,0.45,0.24)*airglow*exp(-pow(abs(h-0.12)/0.14,2.0))*0.11*horizon;
    gl_FragColor=vec4(max(c,vec3(0)),1.0);}`});
  const mesh=new THREE.Mesh(geometry,material);mesh.name='40.13 Reconstrucción estadística y óptica';mesh.frustumCulled=false;mesh.renderOrder=-100;mesh.visible=false;
  let frame:ReturnType<typeof galaxyFrame4013>|null=null;
  return {mesh,uniforms:u,configure(g:GalaxySky4013|null){frame=g?galaxyFrame4013(g):null;},
    update(camera:THREE.Camera,distance:number,contrast:number,orientation:THREE.Quaternion|null,options:Options4013=DEFAULT_PHENOMENA4013){
      mesh.position.copy(camera.getWorldPosition(new THREE.Vector3()));mesh.scale.setScalar(distance*.95);
      u.band.value=frame&&options.galaxy?galaxyDisplayGain4013(frame.strength,contrast):0;
      if(frame){u.pole.value.set(...frame.pole);u.centre.value.set(...frame.centre);if(orientation){u.pole.value.applyQuaternion(orientation);u.centre.value.applyQuaternion(orientation);}u.width.value=frame.width;u.radial.value=frame.radial;u.disc.value=frame.disc?1:0;u.asymmetry.value=frame.asymmetry;}
      mesh.visible=u.band.value+u.aurora.value+u.halo.value+u.extraHalos419.value.reduce((sum,h)=>sum+h.w,0)+u.airglow.value>1e-5;
    },dispose(){mesh.removeFromParent();geometry.dispose();material.dispose();}};
}
