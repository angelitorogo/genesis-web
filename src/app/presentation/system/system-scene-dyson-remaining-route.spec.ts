import { createDysonTrafficCorridorState, remainingDysonTrafficPath, sampleDysonTrafficPath,
  dysonTrafficDisplay, stableDysonTrafficPath, revalidateDysonHeldRoute, dysonTrafficPath, dysonSegmentClearance, dysonOriginDockCenter } from './system-scene-dyson-traffic';

const v=(x:number,y=0,z=0)=>({x,y,z});
const length=(path:readonly ReturnType<typeof v>[])=>path.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p.x-path[i]!.x,p.y-path[i]!.y,p.z-path[i]!.z),0);

describe('DYSON.6-HF7 — remaining flight and stable visibility',()=>{
  it('trims the exact bent path by arc length in both directions',()=>{
    const path=[v(0),v(3),v(3,4),v(3,4,5)];
    expect(remainingDysonTrafficPath(path,.5,1)).toEqual([v(3,3),v(3,4),v(3,4,5)]);
    expect(remainingDysonTrafficPath(path,.5,-1)).toEqual([v(3,3),v(3),v(0)]);
    for(const direction of [1,-1] as const)for(let i=1;i<100;i++){
      const f=i/100,remaining=remainingDysonTrafficPath(path,f,direction);
      expect(remaining[0]).toEqual(sampleDysonTrafficPath(path,f,direction).position);
      expect(remaining.at(-1)).toEqual(direction===1?path.at(-1):path[0]);
      expect(length(remaining)).toBeCloseTo(length(path)*(direction===1?1-f:f),9);
    }
    expect(remainingDysonTrafficPath(path,1,1)).toEqual([]);
    expect(remainingDysonTrafficPath(path,0,-1)).toEqual([]);
    expect(remainingDysonTrafficPath(path,0,1)).toEqual(path);
    expect(remainingDysonTrafficPath(path,1,-1)).toEqual([...path].reverse());
    expect(remainingDysonTrafficPath([],0,1)).toEqual([]);
    expect(remainingDysonTrafficPath(path,NaN,1)).toEqual([]);
  });
  it('keeps the original safe detours and does not add a direct shortcut through an obstacle',()=>{
    const origin=v(30),host=v(0),dock=v(0,4.1),obstacle={center:v(15),radius:2};
    const path=dysonTrafficPath(origin,1,host,dock,4.2,[obstacle],v(0,1));
    expect(path).not.toBeNull();
    for(const direction of [1,-1] as const)for(let i=1;i<50;i++){
      const route=remainingDysonTrafficPath(path!,i/50,direction);
      for(let j=1;j<route.length;j++)expect(dysonSegmentClearance(route[j-1]!,route[j]!,obstacle.center)).toBeGreaterThanOrEqual(obstacle.radius-1e-8);
    }
  });
  it('does not expire safe holds or hide a recovered valid corridor',()=>{
    for(let i=0;i<1000;i++){
      expect(dysonTrafficDisplay(false,true)).toBe('HOLD');
      expect(dysonTrafficDisplay(true,false)).toBe('LIVE');
    }
    expect(dysonTrafficDisplay(false,false)).toBe('HIDDEN');
  });
  it('keeps a safe moving corridor when the original staging entry is obstructed',()=>{
    const origin=v(30),host=v(0),dock=v(0,4.1),envelope=4.2;
    const state=createDysonTrafficCorridorState();
    const obstacles=[{center:host,radius:2},{center:v(4.704),radius:.5},{center:v(15,0,0),radius:2}];
    expect(dysonTrafficPath(origin,1,host,dock,envelope,obstacles,v(0,1))).toBeNull();
    for(let i=0;i<=180;i++){
      const a=i/180*.3,berth=v(4.1*Math.sin(a),4.1*Math.cos(a));
      const path=stableDysonTrafficPath(state,origin,1,host,berth,envelope,obstacles,v(0,1));
      expect(path).not.toBeNull();
      if(!path)continue;
      expect(path[0]).toEqual(dysonOriginDockCenter(origin,1,host));
      expect(path.at(-1)).toEqual(berth);
      for(let j=1;j<path.length;j++)for(const o of obstacles)
        expect(dysonSegmentClearance(path[j-1]!,path[j]!,o.center)).toBeGreaterThanOrEqual(o.radius-1e-8);
      for(const direction of [1,-1] as const){
        const remainder=remainingDysonTrafficPath(path,.45,direction);
        expect(remainder[0]).toEqual(sampleDysonTrafficPath(path,.45,direction).position);
        expect(remainder.at(-1)).toEqual(direction===1?berth:path[0]);
      }
    }
  });
  it('does not alternate visible and invisible when a staging obstacle crosses the corridor repeatedly',()=>{
    const state=createDysonTrafficCorridorState();
    let last:ReturnType<typeof v>|null=null;
    for(let i=0;i<600;i++){
      const x=i*.001,host=v(x),origin=v(30+x),berth=v(x,4.1);
      const obstacles=[{center:host,radius:2},{center:v(x+4.704,0,i%2===0?.1:.8),radius:.5}];
      const path=stableDysonTrafficPath(state,origin,1,host,berth,4.2,obstacles,v(0,1),.45);
      expect(path).not.toBeNull();
      if(!path)continue;
      const position=sampleDysonTrafficPath(path,.45,1).position;
      if(last)expect(Math.hypot(position.x-last.x,position.y-last.y,position.z-last.z)).toBeLessThan(.05);
      last=position;
      for(let j=1;j<path.length;j++)for(const o of obstacles)
        expect(dysonSegmentClearance(path[j-1]!,path[j]!,o.center)).toBeGreaterThanOrEqual(o.radius-1e-8);
    }
  });
  it('does not reuse a held line that crosses a newly arrived solid',()=>{
    const old=[v(20),v(10,4),v(0,5),v(0,4.2)];
    const held=revalidateDysonHeldRoute(old,v(20),v(0,4.3),[{center:v(0),radius:2}],v(0),4.2,1);
    expect(held[0]).toEqual(v(20));expect(held.at(-1)).toEqual(v(0,4.3));
    expect(revalidateDysonHeldRoute(old,v(20),v(0,4.3),[{center:v(10,4),radius:1}],v(0),4.2,1)).toEqual([]);
  });
});
