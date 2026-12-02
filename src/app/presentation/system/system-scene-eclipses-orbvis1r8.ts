/** ORBVIS.1R8: finite stellar disks, independent of lighting weights and camera.
 * Coordinates and radii must belong to ONE space (AU or solid scene units).
 * The single-occultor calculation uses angular disks; multiple disks use a
 * deterministic quadrature of their union, never a sum of overlaps. */
export type EclipsePointR8 = readonly [number, number, number];
export interface EclipseSphereR8 { readonly id: string; readonly center: EclipsePointR8; readonly radius: number; }
export const ECLIPSE_MAX_OCCULTORS_R8 = 8;
export const ECLIPSE_MAX_RINGS_R8 = 3;
export const ECLIPSE_MAX_BANDS_R8 = 9;
export interface EclipseRingR8 extends EclipseSphereR8 {
  readonly normal:EclipsePointR8;
  readonly bands:readonly {inner:number;outer:number;opacity:number}[];
}
const smoothR8=(lo:number,hi:number,v:number):number=>{const x=clamp((v-lo)/Math.max(1e-20,hi-lo));return x*x*(3-2*x);};
/** Semitransparent authored ring bands. Finite source radius softens the
 * radial contact; central-ray approximation, not volumetric scattering. */
export function eclipseRingTransmissionR8(point:EclipsePointR8,source:EclipseSphereR8,rings:readonly EclipseRingR8[]):number {
  const delta=sub(source.center,point),d=length(delta);if(!(d>source.radius))return 1;
  const axis=scale(delta,1/d);let transmitted=1;
  for(const ring of rings){
    const offset=sub(ring.center,point),denom=dot(axis,ring.normal);if(Math.abs(denom)<1e-7)continue;
    const t=dot(offset,ring.normal)/denom;if(t<=1e-7||t>=d)continue;
    const radial=length(sub(scale(axis,t),offset));
    const penumbra=Math.max(1e-8,Math.min(ring.radius,t*source.radius/d)/Math.max(.15,Math.abs(denom)));
    let opacity=0;
    for(const band of ring.bands)opacity+=band.opacity*smoothR8(band.inner-penumbra,band.inner+penumbra,radial)*(1-smoothR8(band.outer-penumbra,band.outer+penumbra,radial));
    transmitted*=1-clamp(opacity);
  }
  return transmitted;
}
const sub = (a: EclipsePointR8,b:EclipsePointR8): EclipsePointR8 => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot = (a:EclipsePointR8,b:EclipsePointR8):number => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a:EclipsePointR8,b:EclipsePointR8):EclipsePointR8 => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const length = (v:EclipsePointR8):number => Math.hypot(...v);
const scale = (v:EclipsePointR8,k:number):EclipsePointR8 => [v[0]*k,v[1]*k,v[2]*k];
const clamp = (x:number,lo=0,hi=1):number => Math.max(lo,Math.min(hi,x));
export function eclipseDiskOverlapR8(a:number,b:number,d:number):number {
  if (!(a>0 && b>0) || d>=a+b) return 0;
  if (d<=Math.abs(a-b)) return Math.min(1,(b/a)**2);
  // Scale by source radius for numerical stability at astronomical distances.
  const r=b/a, x=d/a;
  if(r>1000){const edge=clamp(x-r,-1,1);return clamp((Math.acos(edge)-edge*Math.sqrt(Math.max(0,1-edge*edge)))/Math.PI);}
  const area=Math.acos(clamp((x*x+1-r*r)/(2*x),-1,1))+
    r*r*Math.acos(clamp((x*x+r*r-1)/(2*x*r),-1,1))-
    .5*Math.sqrt(Math.max(0,(-x+1+r)*(x+1-r)*(x-1+r)*(x+1+r)));
  return clamp(area/Math.PI);
}
interface DiskR8 { x:number; y:number; r:number; overlap:number; id:string; }
export function eclipseTransmissionR8(point:EclipsePointR8,source:EclipseSphereR8,occluders:readonly EclipseSphereR8[]) {
  const sv=sub(source.center,point), sd=length(sv);
  if (!(sd>source.radius && source.radius>0)) return {transmission:1,kind:'NONE',occluders:[] as string[]};
  const axis=scale(sv,1/sd), a=Math.asin(clamp(source.radius/sd));
  const u0=cross(axis,Math.abs(axis[1])<.9?[0,1,0]:[1,0,0]);
  const u=scale(u0,1/length(u0)), v=cross(axis,u);
  const disks:DiskR8[]=[];
  for(const body of occluders) {
    if(body.id===source.id || !(body.radius>0)) continue;
    const bv=sub(body.center,point), bd=length(bv), depth=dot(bv,axis);
    if (!(depth>0 && depth<sd) || bd<=body.radius) continue;
    const b=Math.asin(clamp(body.radius/bd));
    const d=Math.atan2(length(cross(axis,bv)),depth);
    const overlap=eclipseDiskOverlapR8(a,b,d);
    if(overlap<=0) continue;
    const phi=Math.atan2(dot(bv,v),dot(bv,u));
    disks.push({x:d*Math.cos(phi)/a,y:d*Math.sin(phi)/a,r:b/a,overlap,id:body.id});
  }
  if(!disks.length) return {transmission:1,kind:'NONE',occluders:[] as string[]};
  const ids=disks.map(d=>d.id).sort();
  if(disks.some(d=>d.overlap>=1)) return {transmission:0,kind:'TOTAL',occluders:ids};
  if(disks.length===1) {
    const d=disks[0]!;
    const contained=Math.hypot(d.x,d.y)+d.r<=1;
    if(a<=.15 || contained){
      const blocked=contained && a>.15 ? (1-Math.cos(d.r*a))/(1-Math.cos(a)):d.overlap;
      return {transmission:1-clamp(blocked),kind:contained?'ANNULAR':'PARTIAL',occluders:ids};
    }
  }
  if(a>.15){
    // Large apparent source: integrate on the spherical cap rather than
    // extending the small-angle planar overlap approximation to a hemisphere.
    let covered=0;const n=256;
    for(let k=0;k<n;k++){
      const theta=Math.acos(1-(k+.5)/n*(1-Math.cos(a))),phi=(k+.5)*2.39996323;
      let hit=0;
      for(const d of disks){
        const sep=Math.hypot(d.x,d.y)*a, azimuth=Math.atan2(d.y,d.x);
        const angle=Math.acos(clamp(Math.cos(theta)*Math.cos(sep)+Math.sin(theta)*Math.sin(sep)*Math.cos(phi-azimuth),-1,1));
        hit=Math.max(hit,1-smoothR8(-a/16,a/16,angle-d.r*a));
      }
      covered+=hit/n;
    }
    return {transmission:1-clamp(covered),kind:disks.length===1?'PARTIAL':'MULTIPLE',occluders:ids};
  }
  // Union of horizontal intervals inside the stellar disk; midpoint quadrature.
  let area=0;
  const n=128;
  for(let i=0;i<n;i++) {
    const y=-1+(i+.5)*2/n, edge=Math.sqrt(Math.max(0,1-y*y));
    const spans=disks.flatMap(d=>{
      const dy=y-d.y; if(Math.abs(dy)>=d.r)return [];
      const dx=Math.sqrt(Math.max(0,d.r*d.r-dy*dy));
      const l=Math.max(-edge,d.x-dx),r=Math.min(edge,d.x+dx);
      return r>l?[[l,r] as [number,number]]:[];
    }).sort((a,b)=>a[0]-b[0]);
    let end=-edge;
    for(const [l,r] of spans){area+=Math.max(0,r-Math.max(l,end))*2/n;end=Math.max(end,r);}
  }
  const blocked=clamp(area/Math.PI,Math.max(...disks.map(d=>d.overlap)),Math.min(1,disks.reduce((s,d)=>s+d.overlap,0)));
  return {transmission:1-blocked,kind:blocked>=1?'TOTAL':'MULTIPLE',occluders:ids};
}

/** Conservative swept-sphere bound: every point of the receiver and source is
 * covered by the convex hull of their bounding spheres. Candidate ranking is
 * independent of the camera and of the light's brightness. */
export function eclipseCandidatesR8(receiver:EclipseSphereR8,source:EclipseSphereR8,objects:readonly EclipseSphereR8[],includeReceiver=false): EclipseSphereR8[] {
  const ray=sub(source.center,receiver.center), distance=length(ray);
  if(!(distance>0))return [];
  const axis=scale(ray,1/distance);
  const relevant:{body:EclipseSphereR8;score:number}[]=[];
  for(const body of objects){
    if(body.id===source.id || (!includeReceiver && body.id===receiver.id) || !(body.radius>0))continue;
    const delta=sub(body.center,receiver.center), depth=dot(delta,axis);
    if(depth+body.radius+receiver.radius<0 || depth-body.radius-source.radius>distance)continue;
    const t=clamp(depth/distance), width=receiver.radius*(1-t)+source.radius*t+body.radius*(1+Math.abs(source.radius-receiver.radius)/distance);
    const lateral=length(cross(delta,axis));
    if(lateral>width)continue;
    relevant.push({body,score:body.radius/Math.max(body.radius, length(delta)-receiver.radius,1e-12)});
  }
  return relevant.sort((a,b)=>b.score-a.score || a.body.id.localeCompare(b.body.id)).map(x=>x.body);
}

/** Per-fragment local scene positions. Exact angular overlap for a single
 * occultor; 64 softly filtered disk samples for overlapping occultors. */
export const ECLIPSE_GLSL_R8 = `
uniform vec3 uGenesisR8CenterView;
uniform vec4 uGenesisR8Sources[3];
uniform vec4 uGenesisR8Occultors[${3*ECLIPSE_MAX_OCCULTORS_R8}];
uniform vec3 uGenesisR8Counts;
uniform float uGenesisR8RingCount;
uniform vec4 uGenesisR8RingCenters[${ECLIPSE_MAX_RINGS_R8}];
uniform vec4 uGenesisR8RingNormals[${ECLIPSE_MAX_RINGS_R8}];
uniform vec3 uGenesisR8RingBands[${ECLIPSE_MAX_RINGS_R8*ECLIPSE_MAX_BANDS_R8}];
float genesisR8RingTransmission(vec3 p,vec3 axis,float sd,float sourceRadius) {
  float transmitted=1.0;
  for(int i=0;i<${ECLIPSE_MAX_RINGS_R8};i++){
    if(float(i)>=uGenesisR8RingCount)break;
    vec4 ring=uGenesisR8RingCenters[i]; vec4 normal=uGenesisR8RingNormals[i];
    vec3 offset=ring.xyz-p;float denominator=dot(normal.xyz,axis);
    if(abs(denominator)<1e-7)continue;
    float t=dot(offset,normal.xyz)/denominator;
    if(t<=1e-7 || t>=sd)continue;
    float radial=length(t*axis-offset);
    float penumbra=max(1e-8,min(ring.w,t*sourceRadius/sd)/max(0.15,abs(denominator)));
    if(radial>ring.w+penumbra)continue;
    float opacity=0.0;
    for(int j=0;j<${ECLIPSE_MAX_BANDS_R8};j++){
      if(float(j)>=normal.w)break;
      vec3 band=uGenesisR8RingBands[i*${ECLIPSE_MAX_BANDS_R8}+j];
      opacity+=band.z*smoothstep(band.x-penumbra,band.x+penumbra,radial)*(1.0-smoothstep(band.y-penumbra,band.y+penumbra,radial));
    }
    transmitted*=1.0-clamp(opacity,0.0,1.0);
  }
  return transmitted;
}
float genesisR8Overlap(float a,float b,float d) {
  if (d>=a+b || b<=0.0) return 0.0;
  if (d<=abs(a-b)) return min(1.0,(b/a)*(b/a));
  float r=b/a, x=d/a;
  if(r>1000.0){float edge=clamp(x-r,-1.0,1.0);return clamp((acos(edge)-edge*sqrt(max(0.0,1.0-edge*edge)))/3.14159265359,0.0,1.0);}
  return clamp((acos(clamp((x*x+1.0-r*r)/(2.0*x),-1.0,1.0))+
    r*r*acos(clamp((x*x+r*r-1.0)/(2.0*x*r),-1.0,1.0))-
    0.5*sqrt(max(0.0,(-x+1.0+r)*(x+1.0-r)*(x-1.0+r)*(x+1.0+r))))/3.14159265359,0.0,1.0);
}
float genesisR8Transmission(vec3 pointView,int slot) {
  int count=int(uGenesisR8Counts[slot]);
  if(count==0 && uGenesisR8RingCount==0.0) return 1.0;
  vec3 p=pointView-uGenesisR8CenterView;
  vec4 source=uGenesisR8Sources[slot];
  vec3 s=source.xyz-p; float sd=length(s);
  if(sd<=source.w || source.w<=0.0) return 1.0;
  vec3 axis=s/sd;
  float ringTransmission=genesisR8RingTransmission(p,axis,sd,source.w);
  float a=max(1e-12,asin(clamp(source.w/sd,0.0,1.0)));
  vec3 u=normalize(cross(axis,abs(axis.y)<0.9?vec3(0,1,0):vec3(1,0,0)));
  vec3 v=cross(axis,u);
  vec3 discs[${ECLIPSE_MAX_OCCULTORS_R8}];
  int activeCount=0; float strongest=0.0, sum=0.0;
  for(int j=0;j<${ECLIPSE_MAX_OCCULTORS_R8};j++) {
    if(j>=count) break;
    vec4 body=uGenesisR8Occultors[slot*${ECLIPSE_MAX_OCCULTORS_R8}+j];
    vec3 b=body.xyz-p; float bd=length(b), depth=dot(b,axis);
    if(depth<=0.0 || depth>=sd || bd<=body.w || body.w<=0.0) continue;
    float r=asin(clamp(body.w/bd,0.0,1.0));
    float d=atan(length(cross(axis,b)),depth);
    float blocked=genesisR8Overlap(a,r,d);
    if(blocked<=0.0) continue;
    if(blocked>=1.0) return 0.0;
    vec2 transverse=vec2(dot(b,u),dot(b,v));
    vec2 center=length(transverse)>1e-12?normalize(transverse)*d/a:vec2(0.0);
    discs[activeCount]=vec3(center,r/a);
    activeCount++; strongest=max(strongest,blocked); sum+=blocked;
  }
  if(activeCount==0) return ringTransmission;
  if(a>0.15){
    if(activeCount==1 && length(discs[0].xy)+discs[0].z<=1.0)
      return ringTransmission*(1.0-clamp((1.0-cos(discs[0].z*a))/(1.0-cos(a)),0.0,1.0));
    float capCoverage=0.0;
    for(int k=0;k<64;k++){
      float f=float(k)+0.5,theta=acos(clamp(1.0-f/64.0*(1.0-cos(a)),-1.0,1.0));
      vec2 orientation=vec2(cos(f*2.39996323),sin(f*2.39996323));
      float hit=0.0;
      for(int j=0;j<${ECLIPSE_MAX_OCCULTORS_R8};j++){
        if(j>=activeCount)break;
        vec3 disc=discs[j];float d=length(disc.xy)*a;
        vec2 azimuth=length(disc.xy)>1e-12?normalize(disc.xy):vec2(1,0);
        float angle=acos(clamp(cos(theta)*cos(d)+sin(theta)*sin(d)*dot(orientation,azimuth),-1.0,1.0));
        hit=max(hit,1.0-smoothstep(-a/8.0,a/8.0,angle-disc.z*a));
      }
      capCoverage+=hit/64.0;
    }
    return ringTransmission*(1.0-clamp(capCoverage,0.0,1.0));
  }
  if(activeCount==1) return ringTransmission*(1.0-strongest);
  float coverage=0.0;
  for(int k=0;k<64;k++) {
    float f=float(k)+0.5, theta=f*2.39996323;
    vec2 samplePoint=sqrt(f/64.0)*vec2(cos(theta),sin(theta));
    float covered=0.0;
    for(int j=0;j<${ECLIPSE_MAX_OCCULTORS_R8};j++) {
      if(j>=activeCount) break;
      vec3 disc=discs[j];
      covered=max(covered,1.0-smoothstep(-0.09,0.09,length(samplePoint-disc.xy)-disc.z));
    }
    coverage+=covered/64.0;
  }
  return ringTransmission*(1.0-clamp(coverage,strongest,min(1.0,sum)));
}
vec3 genesisR8Transmissions(vec3 pointView) {
  return vec3(genesisR8Transmission(pointView,0),genesisR8Transmission(pointView,1),genesisR8Transmission(pointView,2));
}
`;

interface EclipseNodeR8 { readonly center:EclipsePointR8; readonly radius:number; readonly bodies?:readonly EclipseSphereR8[]; readonly left?:EclipseNodeR8; readonly right?:EclipseNodeR8; }
/** Rebuilt once from the disclosed dynamic bodies. Conservative bounding
 * spheres discard whole subtrees before any angular calculations. */
export class EclipseIndexR8 {
  private readonly root:EclipseNodeR8|undefined;
  constructor(objects:readonly EclipseSphereR8[]){this.root=this.build([...objects]);}
  private build(bodies:EclipseSphereR8[]):EclipseNodeR8|undefined {
    if(!bodies.length)return undefined;
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
    for(const b of bodies)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k]!,b.center[k]!-b.radius);hi[k]=Math.max(hi[k]!,b.center[k]!+b.radius);}
    const center:EclipsePointR8=[(lo[0]!+hi[0]!)/2,(lo[1]!+hi[1]!)/2,(lo[2]!+hi[2]!)/2];
    const extent=hi.map((x,k)=>x-lo[k]!);
    const radius=Math.hypot(...extent)/2;
    if(bodies.length<=8)return {center,radius,bodies};
    const axis=extent.indexOf(Math.max(...extent));
    bodies.sort((a,b)=>a.center[axis]!-b.center[axis]!||a.id.localeCompare(b.id));
    const mid=bodies.length>>1;
    return {center,radius,left:this.build(bodies.slice(0,mid)),right:this.build(bodies.slice(mid))};
  }
  query(receiver:EclipseSphereR8,source:EclipseSphereR8):EclipseSphereR8[] {
    const delta=sub(source.center,receiver.center),d=length(delta),result:EclipseSphereR8[]=[];
    if(!(d>0))return result;
    const axis=scale(delta,1/d),width=Math.max(receiver.radius,source.radius);
    const visit=(node:EclipseNodeR8|undefined):void=>{
      if(!node)return;
      const p=sub(node.center,receiver.center),t=clamp(dot(p,axis),0,d);
      if(length(sub(p,scale(axis,t)))>width+node.radius)return;
      if(node.bodies)result.push(...node.bodies);else{visit(node.left);visit(node.right);}
    };
    visit(this.root);return result;
  }
}
