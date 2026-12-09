import {describe,expect,it} from 'vitest';
import {createSurfaceMineralSampler39,geologyHeightScene39,sampleSurfaceGeology39,surfaceAtlasStride39,
 surfaceGeologyProfile39,surfaceGeologySettlementBlend39,surfaceGeologyVisualGain39,type SurfaceGeologyInputs39} from './surface-global-geology-39';
const earth:SurfaceGeologyInputs39={identity:'world-test',variant:145632,radiusEarth:1,gravityMps2:9.80665,
 activity01:.6,volcanism01:.3,ice01:.1,liquid01:.35,temperatureK:290,pressurePa:101325,style:'rocky',moon:false};
function direction(lat:number,lon:number):[number,number,number]{
 const a=lat*Math.PI/180,b=lon*Math.PI/180;return [-Math.cos(a)*Math.cos(b),Math.sin(a),Math.cos(a)*Math.sin(b)];
}
const profile=surfaceGeologyProfile39(earth)!;
describe('GENESIS 39.2 — geología en el marco único del mundo',()=>{
 it('misma coordenada y mundo: relieve idéntico independientemente de escala y región',()=>{
  const p=surfaceGeologyProfile39({...earth})!;
  expect(p).toEqual(profile);
  expect(surfaceGeologyProfile39({...earth,identity:'other'})?.seed).not.toBe(p.seed);
  expect(surfaceGeologyProfile39({...earth,variant:1})?.seed).not.toBe(p.seed);
  for(const lat of [-90,-70,-12,0,45,90])for(const lon of [-180,-44,0,89,180]){
   const d=direction(lat,lon),a=sampleSurfaceGeology39(profile,...d)!;
   expect(sampleSurfaceGeology39(p,...d)).toEqual(a);
   expect(sampleSurfaceGeology39(p,d[0]*2,d[1]*2,d[2]*2)?.elevationMeters).toBeCloseTo(a.elevationMeters,8);
   expect(a.elevationMeters).toBeGreaterThanOrEqual(0);
  }
  expect(sampleSurfaceGeology39(p,0,0,0)).toBeNull();
  expect(surfaceGeologyProfile39({...earth,radiusEarth:0})).toBeNull();
 });
 it('no crea discontinuidades en meridiano ni polos',()=>{
  for(const lat of [-80,-40,0,40,80]){
   const a=sampleSurfaceGeology39(profile,...direction(lat,-180))!;
   const b=sampleSurfaceGeology39(profile,...direction(lat,180))!;
   expect(a.elevationMeters).toBeCloseTo(b.elevationMeters,7);
  }
  for(const lat of [-90,90]){
   const a=sampleSurfaceGeology39(profile,...direction(lat,0))!;
   expect(sampleSurfaceGeology39(profile,...direction(lat,123))!.elevationMeters).toBeCloseTo(a.elevationMeters,7);
  }
 });
 it('gravedad, geología y erosión modulan el relieve, cráteres y volcanismo',()=>{
  const weak=surfaceGeologyProfile39({...earth,gravityMps2:2})!,strong=surfaceGeologyProfile39({...earth,gravityMps2:24})!;
  expect(weak.reliefMeters).toBeGreaterThan(strong.reliefMeters);
  const lunar=surfaceGeologyProfile39({...earth,moon:true,pressurePa:0,liquid01:0,ice01:0,activity01:.05})!;
  expect(lunar.craterChance01).toBeGreaterThan(profile.craterChance01);
  const inactive=surfaceGeologyProfile39({...earth,volcanism01:0})!;
  const active=surfaceGeologyProfile39({...earth,volcanism01:1})!;
  let cones=0,craters=0;
  for(let i=0;i<6000;i++){
   const y=1-2*(i+.5)/6000,a=i*2.399963229728653,r=Math.sqrt(1-y*y),x=r*Math.cos(a),z=r*Math.sin(a);
   expect(sampleSurfaceGeology39(inactive,x,y,z)?.volcanic).toBe(0);
   if(sampleSurfaceGeology39(active,x,y,z)!.volcanic>0)cones++;
   if(sampleSurfaceGeology39(lunar,x,y,z)!.crater<0)craters++;
  }
  expect(cones).toBeGreaterThan(0);expect(craters).toBeGreaterThan(0);
  expect(geologyHeightScene39(1000,profile,2)).toBeCloseTo(2/6371,12);
 });
 it('HF1 recupera las diferencias de elevación a escala local sin depender de la parcela',()=>{
  const p=surfaceGeologyProfile39({...earth,identity:'sample'})!;
  const gain=surfaceGeologyVisualGain39(p);
  expect(p.version).toBe('39.2/v2');
  expect(gain).toBe(3.5);
  const localChanges:number[]=[];
  const separation=5/p.radiusKm;
  for(let i=0;i<512;i++){
   const y=1-2*(i+.5)/512,a=i*2.399963229728653,r=Math.sqrt(1-y*y);
   const x=r*Math.cos(a),z=r*Math.sin(a),c=Math.cos(separation),s=Math.sin(separation);
   const first=sampleSurfaceGeology39(p,x,y,z)!;
   const next=sampleSurfaceGeology39(p,x*c-Math.sin(a)*s,y*c,z*c+Math.cos(a)*s)!;
   localChanges.push(Math.abs(first.elevationMeters-next.elevationMeters)*gain);
  }
  localChanges.sort((a,b)=>a-b);
  // Regression: v1 median was approximately 68 m at this separation.
  // Require useful local contrast AND retain quiet regions.
  expect(localChanges[256]).toBeGreaterThan(300);
  expect(localChanges[51]).toBeLessThan(200);
  expect(localChanges[460]).toBeGreaterThan(1000);
  expect(localChanges[506]).toBeLessThan(5000);
  for(const radiusEarth of [.00001,.001,.02,.27,1,3]){
   const small=surfaceGeologyProfile39({...earth,radiusEarth,gravityMps2:.01})!;
   const scale=surfaceGeologyVisualGain39(small);
   expect(scale).toBeGreaterThan(0);expect(scale).toBeLessThanOrEqual(3.5);
   expect(geologyHeightScene39(small.reliefMeters*1.65,small,1)*scale).toBeLessThanOrEqual(.025+1e-12);
  }
 });
 it('lee correctamente las filas del atlas orbital y los formatos compactos',()=>{
  const width=5,height=3,compact=new Uint8Array([3,3,3,3,2,4,6,1,3,3,3,3]);
  const full=new Uint8Array([3,3,3,3,3,2,4,6,1,2,3,3,3,3,3]);
  expect(surfaceAtlasStride39(width,height,full.length)).toBe(width);
  expect(surfaceAtlasStride39(width,height,compact.length)).toBe(width-1);
  expect(surfaceAtlasStride39(width,height,14)).toBeNull();
  const a=createSurfaceMineralSampler39({width,height,surfaceClassMask:compact})!;
  const b=createSurfaceMineralSampler39({width,height,surfaceClassMask:full})!;
  expect(b(...direction(0,0))?.ice).toBeCloseTo(1);
  expect(b(...direction(0,90))?.desert).toBeCloseTo(1);
  expect(b(...direction(0,180))?.volcanic).toBeCloseTo(1);
  expect(b(...direction(0,-90))?.liquid).toBeCloseTo(1);
  for(let lat=-90;lat<=90;lat+=10)for(let lon=-180;lon<=180;lon+=15)
   expect(a(...direction(lat,lon))).toEqual(b(...direction(lat,lon)));
 });
 it('la modificación de un asentamiento confirmado pertenece a sus coordenadas',()=>{
  const sites=[{x:0,y:1,z:0,footprintAngle:.00015}];
  expect(surfaceGeologySettlementBlend39(0,1,0,sites)).toBe(0);
  expect(surfaceGeologySettlementBlend39(.006,1,0,sites)).toBeGreaterThan(0);
  expect(surfaceGeologySettlementBlend39(.006,1,0,sites)).toBeLessThan(1);
  expect(surfaceGeologySettlementBlend39(.02,1,0,sites)).toBe(1);
  expect(surfaceGeologySettlementBlend39(0,1,0,[])).toBe(1);
 });
});
