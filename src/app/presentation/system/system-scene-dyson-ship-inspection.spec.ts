import { DYSON_CRUISE_SPEED_FACTOR, DYSON_DOCK_SECONDS, DYSON_MANEUVER_DISTANCE_FACTOR, dysonFlightSeconds, dysonTrafficPhase, dysonManeuverProgress } from './system-scene-dyson-traffic';
import { pickDysonShipMarker, type DysonShipMarker } from './system-scene-dyson-ship-markers';

const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
// Perspective projection with near=1, far=101, fov=90 degrees, aspect=1.
const projection=[1,0,0,0,0,1,0,0,0,0,-1.02,-1,0,0,-2.02,0];
const marker=(x:number,y:number,z:number,visible=true,docked=false):DysonShipMarker=>({x,y,z,visible,docked});

describe('DYSON.4 — cruise and selection contracts',()=>{
  it('preserves cruise at 40 percent, adding maneuvering time and both stops',()=>{
    expect(DYSON_CRUISE_SPEED_FACTOR).toBe(.4);
    expect(DYSON_DOCK_SECONDS).toBe(2);
    for(const distance of [0,1,10,100,1000,1e6]){
      const old=Math.min(42,Math.max(7,6+2.4*Math.sqrt(distance/2)));
      const flight=dysonFlightSeconds(distance,2);
      expect(flight*DYSON_MANEUVER_DISTANCE_FACTOR).toBeCloseTo(old*2.5,10);
      expect(dysonTrafficPhase(flight*.25,flight).fraction).toBeCloseTo(dysonManeuverProgress(.25),10);
      expect(dysonTrafficPhase(flight,flight).docked).toBe(true);
      expect(dysonTrafficPhase(flight+1.999,flight).docked).toBe(true);
      expect(dysonTrafficPhase(flight+2,flight).docked).toBe(false);
      expect(dysonTrafficPhase(flight+2,flight).direction).toBe(-1);
      expect(dysonTrafficPhase(-2-flight*.25,flight).fraction).toBeCloseTo(1-dysonManeuverProgress(.75),10);
      expect(dysonTrafficPhase(-1,flight).atOrigin).toBe(true);
    }
  });
  it('picks the nearest visible circle or diamond, including selected outline and overlapping ships',()=>{
    const fleet=[marker(0,0,-20),marker(0,0,-10,true,true),marker(2,0,-10),marker(0,0,-5,false),marker(0,0,10)];
    const pick=(x:number,y:number,selected=-1)=>pickDysonShipMarker(fleet,identity,identity,projection,400,400,x,y,selected);
    expect(pick(200,200)).toBe(1);
    expect(pick(210,200)).toBe(1);
    expect(pick(200,210)).toBe(1);
    expect(pick(240,200)).toBe(2);
    expect(pick(255,200)).toBeNull();
    expect(pick(255,200,2)).toBe(2);
    expect(pick(180,200)).toBeNull();
    expect(pickDysonShipMarker([marker(0,0,-10,false)],identity,identity,projection,400,400,200,200)).toBeNull();
    expect(pickDysonShipMarker([marker(0,0,-10)],identity,identity,projection,0,400,200,200)).toBeNull();
  });
});
