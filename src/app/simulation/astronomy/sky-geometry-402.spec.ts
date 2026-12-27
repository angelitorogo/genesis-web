import {describe,expect,it} from 'vitest';
import {skyFrame402,skyFrameFromDirection402,skyAngles402,skyToLocal402,skyFromLocal402,skyObserver402,skyRelative402,
 skyContact402,skyHorizonDepression402,skyShadow402,SKY_AU_KM_402,skyDot402,skyScale402,skySub402} from './sky-geometry-402';
import {SystemOrbitalMotionEngine} from '../orbital/system-orbital-motion-engine';
const v=(x:number,y:number,z:number)=>({x,y,z});
const zero=v(0,0,0),deg=(a:number)=>a*180/Math.PI;
describe('GENESIS 40.2 · autoridad geométrica local',()=>{
  it('uses the existing atlas longitude and the geographic N/E/S/W, not the camera',()=>{
    const f=skyFrame402(0,0)!;
    expect(skyDot402(f.up,v(-1,0,0))).toBeCloseTo(1,12);
    for(const [d,a] of [[v(0,1,0),0],[v(0,0,1),90],[v(0,-1,0),180],[v(0,0,-1),270]] as const){
      const p=skyAngles402(d,f)!;expect(deg(p.azimuthRadians!)).toBeCloseTo(a,10);expect(p.elevationRadians).toBeCloseTo(0,10);
    }
    expect(skyAngles402(f.up,f)?.azimuthRadians).toBeNull();
    expect(skyAngles402(skyScale402(f.up,-1),f)?.azimuthRadians).toBeNull();
    expect(skyAngles402(v(1,0,0),skyFrame402(90,40)!)?.azimuthRadians).toBeNull();
    expect(skyAngles402(zero,f)).toBeNull();
  });
  it('round-trips the local basis through longitude seams and high latitudes',()=>{
    for(const lat of [-89,-60,0,60,89])for(const lon of [-180,-100,0,100,180,540]){
      const f=skyFrame402(lat,lon)!,d=v(.3,.4,.5),r=skyFromLocal402(skyToLocal402(d,f)!,f)!;
      expect(Math.hypot(r.x-d.x,r.y-d.y,r.z-d.z)).toBeLessThan(1e-12);
      expect(skyDot402(f.up,f.north!)).toBeCloseTo(0,12);
      expect(skyFrameFromDirection402(f.up)?.latitudeDegrees).toBeCloseTo(lat,9);
    }
    expect(skyFrame402(91,0)).toBeNull();
    expect(skyFrame402(0,NaN)).toBeNull();
  });
  it('separates radius, geographic elevation, flight height and the unknown datum',()=>{
    const frame=skyFrame402(0,0)!;
    const known=skyObserver402(frame,6371000,150,350)!;
    expect(known.radialMeters).toBe(6371500);expect(known.altitudeMeters).toBe(500);
    const approximate=skyObserver402(frame,6371000,null,350)!;
    expect(approximate.altitudeMeters).toBeNull();expect(approximate.radialMeters).toBe(6371350);
    expect(skyObserver402(frame,6371000,0,-1)).toBeNull();
    expect(deg(skyHorizonDepression402(6371000,1000)!)).toBeCloseTo(-1.0151,3);
    expect(skyHorizonDepression402(6371000,null)).toBeNull();
  });
  it('computes parallax only once, including Earth/Moon and a close giant',()=>{
    const moon=skyRelative402(v(384400,0,0),v(0,6371,0),1737.4,zero)!;
    expect(moon.distance).toBeCloseTo(Math.hypot(384400,6371),8);
    expect(deg(moon.parallaxRadians!)).toBeCloseTo(.9495,3);
    expect(deg(2*moon.angularRadiusRadians!)).toBeCloseTo(.518,3);
    const sun=skyRelative402(v(SKY_AU_KM_402,0,0),zero,695700)!;
    expect(deg(2*sun.angularRadiusRadians!)).toBeCloseTo(.533,3);
    const giant=skyRelative402(zero,v(421700,1000,0),69911,v(421700,0,0))!;
    expect(deg(2*giant.angularRadiusRadians!)).toBeGreaterThan(18);
    expect(skyRelative402(zero,zero,1)).toBeNull();
    expect(skyRelative402(v(1,0,0),zero,2)).toBeNull();
    expect(skyRelative402(v(1,0,0),zero,null)?.angularRadiusRadians).toBeNull();
  });
  it('has continuous orbital samples, no hidden time advancement and no camera argument',()=>{
    const motion={id:'m',semiMajorAxisAu:9,eccentricity:.23,periodDays:7,rotationDegrees:21,inclinationDegrees:19,epochMeanAnomalyDegrees:47};
    const evaluate=(day:number,observer:{x:number;y:number;z:number})=>{
      const p=SystemOrbitalMotionEngine.positionAtSimulationDay(motion,day);
      return skyRelative402(v(p.xAu,p.yAu,p.zAu),observer,.1,zero)!;
    };
    const a=evaluate(1,v(1,0,0)),b=evaluate(1,v(1,1e-5,0));
    expect(Math.hypot(...Object.values(skySub402(a.direction,b.direction)))).toBeLessThan(.0001);
    evaluate(2,v(1,0,0));expect(evaluate(1,v(1,0,0))).toEqual(a);
  });
  it('classifies disc contacts and independently resolves one, two or three shadows',()=>{
    expect(skyContact402(-.2,.1,0)).toBe('BELOW');expect(skyContact402(-.1,.1,0)).toBe('TANGENT');
    expect(skyContact402(0,.1,0)).toBe('PARTIAL');expect(skyContact402(.2,.1,0)).toBe('ABOVE');
    const up=v(0,1,0),a=skyShadow402(v(1,1,0),up,.8)!,b=skyShadow402(v(-1,1,0),up,.2)!;
    expect(a.direction?.x).toBeCloseTo(-1,12);expect(b.direction?.x).toBeCloseTo(1,12);
    expect(a.lengthPerHeight).toBeCloseTo(1,12);expect(a.projectedContribution01).toBeGreaterThan(b.projectedContribution01);
    expect(skyShadow402(v(1,1,0),up,0)?.direction).toBeNull();
    expect(skyShadow402(v(0,-1,0),up,1)?.projectedContribution01).toBe(0);
    expect(skyShadow402(up,up,1)?.lengthPerHeight).toBe(0);
    expect(skyShadow402(v(1,1e-12,0),up,1)?.lengthPerHeight).toBeNull();
    const sloped=skyShadow402(v(0,1,1),v(0,1,.5),1)!;
    expect(skyDot402(sloped.direction!,v(0,1,.5))).toBeCloseTo(0,12);
  });
});
