import {describe,it,expect} from 'vitest';
import {aquaHorizonHF1R4,type AquaHorizonMeshHF1R4} from './colsurf-aqua1-hf1r4-horizon';
import {hf16CreateHorizonBuilder,hf16DiscVisibility,type HF16Vector} from './colsurf-n2-hf16-topographic-horizon';

const TAU=2*Math.PI;
const disc=(h:number,a:number,r=.006,id='A',distance=100)=>({id,distance,angularRadius:r,
  direction:{x:Math.cos(h)*Math.sin(a),y:Math.sin(h),z:Math.cos(h)*Math.cos(a)}});
function fixture():AquaHorizonMeshHF1R4[] {
  const p=[0,-.002,0],water=[0,0,0],indices:number[]=[];
  const n=96,rings=24;
  for(let r=1;r<=rings;r++)for(let j=0;j<n;j++){
    const a=TAU*j/n,rad=.126*(r/rings)**1.4,x=rad*Math.sin(a),z=rad*Math.cos(a);
    const sea=-.1*(x*x+z*z);
    p.push(x,sea-.002+.006*Math.exp(-((x-.017)**2+(z-.025)**2)/.00012),z);water.push(x,sea,z);
  }
  for(let j=0;j<n;j++)indices.push(0,1+j,1+(j+1)%n);
  for(let r=0;r<rings-1;r++)for(let j=0;j<n;j++){
    const a=1+r*n+j,b=1+r*n+(j+1)%n,c=a+n,d=b+n;indices.push(a,b,c,b,d,c);
  }
  return [p,water].map(values=>({positions:Float64Array.from(values),indices:Uint32Array.from(indices)}));
}
function reference(meshes:readonly AquaHorizonMeshHF1R4[],eye:HF16Vector){
  const builder=hf16CreateHorizonBuilder(eye);
  for(const mesh of meshes){
    const at=(i:number)=>({x:mesh.positions[i*3]!,y:mesh.positions[i*3+1]!,z:mesh.positions[i*3+2]!});
    const size=mesh.indices?.length??mesh.positions.length/3;
    for(let i=0;i+2<size;i+=3){
      const a=at(mesh.indices?.[i]??i),b=at(mesh.indices?.[i+1]??i+1),c=at(mesh.indices?.[i+2]??i+2);
      builder.edge(a,b);builder.edge(b,c);builder.edge(c,a);
    }
  }
  return builder.finish()!;
}
const eye={x:.002,y:.007,z:.003};
describe('COLSURF.AQUA.1-HF1R4 · índice óptico del observador',()=>{
  it('mantiene la silueta HF16, ocultación parcial, eclipses y continuidad al mover el ojo',()=>{
    const meshes=fixture(),index=aquaHorizonHF1R4(meshes,eye)!;
    expect(index.stats.queries).toBe(0);
    for(const position of [eye,{x:.025,y:.002,z:.021},{x:-.013,y:.006,z:.017}]){
      index.setEye(position);const dense=reference(meshes,position);
      for(let j=0;j<4096;j+=31){const a=j*TAU/4096+.00051;expect(index.profile.elevationAt(a)).toBeCloseTo(dense.elevationAt(a),10);}
      for(const az of [-.0003,.25,.6,1.7,3.8,TAU-.0002]){
        const h=dense.elevationAt(az);
        for(const offset of [-.012,-.003,0,.003,.012])for(const optical of [0,.45,1]){
          const s=disc(h+offset,az),a=hf16DiscVisibility(s,[],index.profile,optical),b=hf16DiscVisibility(s,[],dense,optical);
          expect(a.available).toBeCloseTo(b.available,10);expect(a.conditional).toBeCloseTo(b.conditional,10);
        }
        const s=disc(h,az,.01),occluders=[disc(h+.006,az,.009,'B',10)];
        const a=hf16DiscVisibility(s,occluders,index.profile,.6),b=hf16DiscVisibility(s,occluders,dense,.6);
        expect(a.available).toBeCloseTo(b.available,10);expect(a.conditional).toBeCloseTo(b.conditional,10);
      }
    }
  },15000);
  it('consulta sólo los sectores estelares y reutiliza el índice y caché en mirada fija',()=>{
    const index=aquaHorizonHF1R4(fixture(),eye)!;
    const azimuths=[.25,2,4.2];
    const sequence=azimuths.map(a=>disc(index.profile.elevationAt(a),a));
    const first=sequence.map(s=>hf16DiscVisibility(s,[],index.profile,1));
    const previous={...index.stats};
    expect(previous.queries).toBeLessThan(100);
    for(let i=0;i<20;i++){
      index.setEye({...eye,x:eye.x+1e-15*Math.sin(i)});
      expect(sequence.slice().reverse().map(s=>hf16DiscVisibility(s,[],index.profile,1)).reverse()).toEqual(first);
    }
    expect(index.stats).toEqual(previous);
    index.setEye({x:eye.x+.003,y:eye.y+.001,z:eye.z});
    const next=sequence.map(s=>hf16DiscVisibility(s,[],index.profile,1));
    expect(next.every(x=>Number.isFinite(x.available))).toBe(true);
    expect(index.stats.eyeChanges).toBe(previous.eyeChanges+1);
    expect(index.stats.edges).toBe(previous.edges);
    expect(index.stats.queries-previous.queries).toBeLessThan(100);
  });
  it('admite discos polares y sectores sin geometría sin reconstruir el horizonte',()=>{
    const index=aquaHorizonHF1R4(fixture(),eye)!;
    const dense=reference(fixture(),eye);
    for(const s of [disc(.2,.8,.25),disc(1.48,1.1,.12)]){
      const a=hf16DiscVisibility(s,[],index.profile,1),b=hf16DiscVisibility(s,[],dense,1);
      expect(a.available).toBeCloseTo(b.available,10);expect(a.conditional).toBeCloseTo(b.conditional,10);
    }
    expect(index.stats.queries).toBeLessThan(400);
    const isolated=aquaHorizonHF1R4([{positions:new Float64Array([1,0,1,2,0,1,1,0,2]),indices:null}],{x:0,y:1,z:0})!;
    expect(isolated.profile.elevationAt(Math.PI)).toBe(-Math.PI/2);
  });
});
