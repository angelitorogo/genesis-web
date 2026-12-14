import {describe,it,expect} from 'vitest';
import {aerialAltitudeMetersHF4i,formatAerialAltitudeHF4i,aerialOpticalZoomHF4e,aerialDistance39,aerialElevation39,aerialZoom39,aerialPose39,aerialNear39,createAerialEnvelope39,AERIAL_ZOOM_MIN_39,AERIAL_ZOOM_MAX_39,AERIAL_ELEVATION_MIN_39,AERIAL_ELEVATION_MAX_39} from './surface-aerial-camera-39';
const plane=(y:number)=>({positions:[-2,y,-2,2,y,-2,2,y,2,-2,y,2],indices:[0,1,2,0,2,3]});
describe('GENESIS 39.3-HF1 — aerial distance and surface collision',()=>{
 it('HF4i measures local vertical height in physical metres, independent of render scale',()=>{
  expect(aerialAltitudeMetersHF4i(.002,.001,1,1)).toBeCloseTo(6371);
  expect(aerialAltitudeMetersHF4i(.02,.01,10,1)).toBeCloseTo(6371);
  expect(aerialAltitudeMetersHF4i(.002,.001,1,.25)).toBeCloseTo(1592.75);
  expect(aerialAltitudeMetersHF4i(.002,.0015,1,1)).toBeCloseTo(3185.5);
  expect(aerialAltitudeMetersHF4i(.002,null,1,1)).toBeNull();
  expect(aerialAltitudeMetersHF4i(.002,0,0,1)).toBeNull();
  expect(aerialAltitudeMetersHF4i(.002,0,1,NaN)).toBeNull();
  expect(formatAerialAltitudeHF4i(999)).toBe('999 m');
  expect(formatAerialAltitudeHF4i(1250)).toBe('1,25 km');
  expect(formatAerialAltitudeHF4i(null)).toBeNull();
 });
 it('starts at 120 footprints on natural surfaces and reaches the safe near endpoint without dead zoom steps',()=>{
  const radius=1,f=.00015;
  expect(aerialDistance39(f,radius,1)).toBeCloseTo(120*f,12);
  expect(aerialDistance39(f,radius,AERIAL_ZOOM_MIN_39)).toBeCloseTo(.25*f,12);
  expect(aerialDistance39(f,radius,AERIAL_ZOOM_MAX_39)).toBeCloseTo(480*f,12);
  for(const ratio of [.00001,.00015,.002,.025]){
   let z=1,last=aerialDistance39(ratio,1,z);
   while(z>AERIAL_ZOOM_MIN_39){z=aerialZoom39(z/1.18);const d=aerialDistance39(ratio,1,z);expect(d).toBeLessThan(last);last=d;}
   expect(last).toBeCloseTo(.25*ratio,12);
  }
 });
 it('HF4e couples optical magnification to every physical zoom step without changing the safe orbit',()=>{
  expect(aerialOpticalZoomHF4e(1)).toBe(1);
  expect(aerialOpticalZoomHF4e(AERIAL_ZOOM_MIN_39)).toBeCloseTo(3);
  expect(aerialOpticalZoomHF4e(AERIAL_ZOOM_MAX_39)).toBeCloseTo(.6);
  let z=AERIAL_ZOOM_MAX_39,last=aerialOpticalZoomHF4e(z);
  while(z>AERIAL_ZOOM_MIN_39){z=aerialZoom39(z/1.18);const optical=aerialOpticalZoomHF4e(z);expect(optical).toBeGreaterThan(last);last=optical;}
 });
 it('takes the highest point of all rendered triangles in the clearance square, not merely a ray at the eye',()=>{
  const peak={positions:[0,0,0,1,10,0,0,0,1],indices:[0,1,2]};
  const e=createAerialEnvelope39([plane(-2),peak],0);
  expect(e.upperAt(.2,.2,.1)).toBeCloseTo(3,12);
  expect(e.upperAt(.2,.2,0)).toBeCloseTo(2,12);
  expect(e.upperAt(-1,-1,.1)).toBeCloseTo(-2,12);
  expect(e.upperAt(99,99,0)).toBe(10); // no coverage: safe known bound
  expect(e.sampleAt?.(99,99)).toBeNull();
  expect(e.sampleAt?.(1,0)).toBeCloseTo(10,12); // real summit, not missing coverage
 });
 it('HF3 finds a ridge inside the pavement even when all road corners are dry and clear',()=>{
  const ridge={positions:[.2,0,.2,.4,2,.2,.2,0,.4],indices:[0,1,2]};
  const e=createAerialEnvelope39([plane(0),ridge],0);
  const a={x:0,y:.1,z:0},b={x:1,y:.1,z:0},c={x:0,y:.1,z:1};
  expect(e.roadClearance?.(a,b,c)).toBeCloseTo(1.9,12);
  expect(e.roadClearance?.({...a,y:2.1},{...b,y:2.1},{...c,y:2.1})).toBe(0);
 });
 it('ignores orphan water vertices and the masked original globe inside HF3',()=>{
  const native={...plane(20),nativeCut:{radius:4,centreY:-1}};
  const water={positions:[-2,2,-2,2,2,-2,2,2,2,-2,2,2,0,99,0],indices:[0,1,2,0,2,3]};
  const e=createAerialEnvelope39([native,plane(-1),water],0);
  expect(e.maximumY).toBe(2);expect(e.upperAt(0,0,.1)).toBe(2);
  const partial={positions:[-4,10,0,4,10,0,0,10,4],indices:[0,1,2],nativeCut:{radius:3,centreY:0}};
  const rim=createAerialEnvelope39([partial,plane(1)],0);
  expect(rim.upperAt(0,0,.1)).toBe(1);expect(rim.upperAt(3.2,0,.1)).toBe(10);
 });
 it('cannot cross terrain, water or near plane at any supported size, zoom or tilt',()=>{
  const e=createAerialEnvelope39([plane(0),{positions:[-.5,0,-.5,.5,.4,-.5,0,0,.5],indices:[0,1,2]}],1);
  for(const radius of [.001,.05,1,20])for(const fraction of [.00001,.00015,.002,.025])for(const zoom of [-1,.002,.01,.3,1,4,99])for(const elevation of [-99,.30,.82,1.48,99])for(const yaw of [0,.5,1.7,3.8,6.1]){
   const f=radius*fraction,target={x:0,y:.12*f,z:0};
   const upper=(x:number,z:number,p:number)=>radius*e.upperAt(x/radius,z/radius,p/radius);
   const pose=aerialPose39(target,f,radius,zoom,yaw,elevation,upper,radius);
   expect(pose.eye.y).toBeGreaterThanOrEqual(upper(pose.eye.x,pose.eye.z,pose.clearance)+pose.clearance-1e-12);
   expect(pose.eye.y).toBeGreaterThan(target.y);
   const near=aerialNear39(radius,pose.clearance,54,2.4),corner=near*Math.hypot(1,Math.tan(54*Math.PI/360),2.4*Math.tan(54*Math.PI/360));
   expect(near).toBeGreaterThan(0);expect(corner).toBeLessThanOrEqual(pose.clearance/4+1e-12);
  }
  expect(aerialElevation39(-99)).toBe(AERIAL_ELEVATION_MIN_39);expect(aerialElevation39(99)).toBe(AERIAL_ELEVATION_MAX_39);
 });
});
