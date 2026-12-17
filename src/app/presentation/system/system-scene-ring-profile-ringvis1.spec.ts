import {acquireRingProfileRINGVIS1,buildRingProfileRINGVIS1,ringTransmissionRINGVIS1,ringProfileCacheEntriesRINGVIS1,RINGVIS1_WIDTH,RINGVIS1_MAX_TAU} from './system-scene-ring-profile-ringvis1';
const base={seed:9481,ordinal:2,opacity:.57,ice:.7,dust:.3,inner:1.45,outer:1.86};
const mean=(a:Uint8Array,channel:number)=>{let sum=0;for(let i=channel;i<a.length;i+=4)sum+=a[i]!;return sum/(a.length/4);};
describe('GENESIS RINGVIS.1 — perfil radial y transmisión',()=>{
 it('conserva identidad y límites de banda, con microestructura no periódica',()=>{
  const a=buildRingProfileRINGVIS1(base),b=buildRingProfileRINGVIS1(base);
  expect(a).toEqual(b);expect(a.length).toBe(RINGVIS1_WIDTH*4);
  expect(a[3]).toBe(0);expect(a[a.length-1]).toBe(0);
  const tau=a.filter((_,i)=>i%4===3);
  expect(new Set(tau).size).toBeGreaterThan(35);
  expect(buildRingProfileRINGVIS1({...base,seed:9482})).not.toEqual(a);
 });
 it('distingue hielo brillante y polvo mineral disperso',()=>{
  const ice=buildRingProfileRINGVIS1({...base,ice:1,dust:0}),dust=buildRingProfileRINGVIS1({...base,ice:0,dust:1});
  expect(mean(ice,0)).toBeGreaterThan(mean(dust,0));expect(mean(ice,3)).toBeGreaterThan(mean(dust,3));
 });
 it('la transmisión depende de densidad y ángulo, no de la cara observada',()=>{
  for(let i=0;i<100;i++){const tau=i*RINGVIS1_MAX_TAU/100;
   expect(ringTransmissionRINGVIS1(tau,.25)).toBeLessThanOrEqual(ringTransmissionRINGVIS1(tau,1));
   expect(ringTransmissionRINGVIS1(tau,-.25)).toBe(ringTransmissionRINGVIS1(tau,.25));
   expect(Number.isFinite(ringTransmissionRINGVIS1(tau,0))).toBe(true);
  }
  expect(ringTransmissionRINGVIS1(0,0)).toBe(1);
 });
 it('reutiliza perfiles y no invalida un consumidor al expulsarlos',()=>{
  const a=acquireRingProfileRINGVIS1(base),copy=a.slice();
  expect(acquireRingProfileRINGVIS1(base)).toBe(a);
  for(let i=0;i<72;i++)acquireRingProfileRINGVIS1({...base,seed:i});
  expect(ringProfileCacheEntriesRINGVIS1()).toBeLessThanOrEqual(64);
  expect(a).toEqual(copy);expect(acquireRingProfileRINGVIS1(base)).toEqual(copy);
 });
});
