import { advanceDysonFlightCursor, createDysonFlightCursor, dysonFlightSeconds, dysonOriginDockCenter,
  dysonSegmentClearance, dysonTrafficCycleSeconds } from './system-scene-dyson-traffic';

const v=(x:number,y=0,z=0)=>({x,y,z});
const distance=(a:ReturnType<typeof v>,b:ReturnType<typeof v>)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const flight=dysonFlightSeconds(30,2);

describe('DYSON.6-HF9 — continuous flight cursor, not a resampled route',()=>{
  it('keeps the complete cycle, two dwells and live endpoints with moving origin, dock and obstacle',()=>{
    const cursor=createDysonFlightCursor();
    let last:ReturnType<typeof v>|null=null, dockFrames=0,originFrames=0;
    const count=Math.ceil((dysonTrafficCycleSeconds(flight)+1)*60);
    for(let i=0;i<count;i++){
      const a=i*.003,host=v(Math.sin(a*.2)*2),origin=v(30+Math.cos(a*.5)*2,Math.sin(a*.5)*3);
      const dock=v(host.x+4.1*Math.cos(a),4.1*Math.sin(a));
      const obstacles=[{center:host,radius:2},{center:v(15,Math.sin(i*.009)*3),radius:2}];
      const seconds=i/60;
      const frame=advanceDysonFlightCursor(cursor,seconds,flight,0,origin,1,host,dock,4.2,obstacles,v(0,1),true);
      expect(frame.waiting).toBe(false);
      if(last)expect(distance(frame.position,last)).toBeLessThan(.06);
      last=frame.position;
      if(frame.phase.docked){dockFrames++;expect(frame.position).toEqual(dock);expect(frame.remaining).toEqual([]);}
      else if(frame.phase.atOrigin){originFrames++;expect(frame.position).toEqual(dysonOriginDockCenter(origin,1,host));expect(frame.remaining).toEqual([]);}
      else{
        expect(frame.remaining.length).toBeGreaterThanOrEqual(2);
        expect(frame.remaining[0]).toEqual(frame.position);
        expect(frame.remaining.at(-1)).toEqual(frame.phase.direction===1?dock:dysonOriginDockCenter(origin,1,host));
        for(let j=1;j<frame.remaining.length;j++)for(const obstacle of obstacles)
          expect(dysonSegmentClearance(frame.remaining[j-1]!,frame.remaining[j]!,obstacle.center)).toBeGreaterThanOrEqual(obstacle.radius-1e-8);
      }
      if(i%20===0){
        const duplicate=advanceDysonFlightCursor(cursor,seconds,flight,0,origin,1,host,dock,4.2,obstacles,v(0,1),true);
        expect(duplicate.position).toEqual(frame.position);
        expect(duplicate.remaining).toEqual(frame.remaining);
        expect(duplicate.seconds).toBe(frame.seconds);
      }
      expect(cursor.towardOrigin.length).toBeLessThanOrEqual(64);
    }
    expect(dockFrames).toBe(120);expect(originFrames).toBe(120);
  });
  it('holds a real blocked flight instead of hiding or teleporting, then resumes from that same point',()=>{
    const cursor=createDysonFlightCursor(),origin=v(30),host=v(0),dock=v(4.1),pole=v(0,1);
    const normal=[{center:host,radius:2}];
    const begin=flight*.4;
    const before=advanceDysonFlightCursor(cursor,begin,flight,0,origin,1,host,dock,4.2,normal,pole,true);
    // The destination is physically inside this obstacle; no safe route exists.
    const blocked=[...normal,{center:dock,radius:.4}];
    for(let i=1;i<=180;i++){
      const held=advanceDysonFlightCursor(cursor,begin+i/60,flight,0,origin,1,host,dock,4.2,blocked,pole,true);
      expect(held.waiting).toBe(true);expect(held.position).toEqual(before.position);
      expect(held.remaining).toEqual([]);expect(held.seconds).toBe(before.seconds);
    }
    const resumed=advanceDysonFlightCursor(cursor,begin+181/60,flight,0,origin,1,host,dock,4.2,normal,pole,true);
    expect(resumed.waiting).toBe(false);
    expect(distance(resumed.position,before.position)).toBeLessThan(.06);
    expect(resumed.remaining[0]).toEqual(resumed.position);expect(resumed.remaining.at(-1)).toEqual(dock);
  });
  it('can reverse the clock and pause with a continuous cursor and a route to the current flight destination',()=>{
    const cursor=createDysonFlightCursor(),origin=v(30),host=v(0),dock=v(4.1),pole=v(0,1);
    const obstacles=[{center:host,radius:2}];
    const start=flight*1.6;let previous:ReturnType<typeof v>|null=null, sawDock=false,sawOutbound=false;
    for(let i=0;i<Math.floor(flight*.8*60);i++){
      const seconds=start-i/60;
      const frame=advanceDysonFlightCursor(cursor,seconds,flight,0,origin,1,host,dock,4.2,obstacles,pole,true);
      if(previous)expect(distance(frame.position,previous)).toBeLessThan(.06);
      previous=frame.position;sawDock ||= frame.phase.docked;sawOutbound ||= !frame.phase.docked&&frame.phase.direction===1;
      if(frame.remaining.length){expect(frame.remaining[0]).toEqual(frame.position);expect(frame.remaining.at(-1)).toEqual(frame.phase.direction===1?dock:dysonOriginDockCenter(origin,1,host));}
      expect(frame.waiting).toBe(false);
    }
    expect(sawDock).toBe(true);expect(sawOutbound).toBe(true);
    const paused=advanceDysonFlightCursor(cursor,cursor.rawSeconds!,flight,0,origin,1,host,dock,4.2,obstacles,pole,true);
    expect(paused.position).toEqual(previous);
  });
});

// HF10 regression: the apparent orbital motion can exceed the nominal
// inspection cruise speed, especially in the expanded binary presentation.
describe('DYSON.6-HF10 — arrival at moving berths',()=>{
  it('completes both legs even when the binary revolves several times during a flight',()=>{
    const leg=dysonFlightSeconds(200,2);
    for(const period of [10,20,40,80,160]){
      const cursor=createDysonFlightCursor();
      let previous:ReturnType<typeof v>|null=null;
      let oldDock:ReturnType<typeof v>|null=null,oldStart:ReturnType<typeof v>|null=null;
      let dockFrames=0,originFrames=0;
      const frames=Math.ceil((2*leg+20)*60);
      for(let i=0;i<frames;i++){
        const t=i/60,a=t*2*Math.PI/period;
        const host=v(100*Math.cos(a),100*Math.sin(a)),origin=v(-host.x,-host.y);
        const dock=v(host.x+4.1*Math.cos(a*2),host.y+4.1*Math.sin(a*2));
        const start=dysonOriginDockCenter(origin,1,host);
        const frame=advanceDysonFlightCursor(cursor,t,leg,0,origin,1,host,dock,4.2,[{center:host,radius:2}],v(0,0,1),true);
        expect(frame.waiting).toBe(false);
        expect(distance(frame.position,host)).toBeGreaterThanOrEqual(2-1e-8);
        if(previous&&oldDock&&oldStart){
          const orbitalStep=Math.max(distance(oldDock,dock),distance(oldStart,start));
          expect(distance(previous,frame.position)).toBeLessThan(orbitalStep*1.6+.15);
        }
        if(frame.phase.docked){dockFrames++;expect(frame.position).toEqual(dock);expect(frame.remaining).toEqual([]);}
        else if(frame.phase.atOrigin){originFrames++;expect(frame.position).toEqual(start);expect(frame.remaining).toEqual([]);}
        else{
          expect(frame.remaining.length).toBeGreaterThanOrEqual(2);
          expect(frame.remaining[0]).toEqual(frame.position);
          expect(frame.remaining.at(-1)).toEqual(frame.phase.direction===1?dock:start);
        }
        previous=frame.position;oldDock=dock;oldStart=start;
      }
      expect(dockFrames).toBe(120);expect(originFrames).toBe(120);
    }
  });
});
