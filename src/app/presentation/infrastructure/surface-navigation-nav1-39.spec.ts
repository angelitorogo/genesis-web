import {describe,it,expect} from 'vitest';
import {navLimit39,navSpeed39,navPixels39,navDelta39,navBound39,navSafeEye39,navKeyAxes39,navTouchDelta39} from './surface-navigation-nav1-39';

describe('GENESIS 39.5-NAV.1 · bounded local navigation',()=>{
 it('adapts speed and mouse sensitivity to the actual local altitude and body scale',()=>{
  for(const f of [.0000001,.00015,.004]){
   const extent=f*300;
   expect(navSpeed39(f*.25,f,extent,false)).toBeLessThan(navSpeed39(f*80,f,extent,false));
   expect(navSpeed39(f,f,extent,true)).toBeCloseTo(3*navSpeed39(f,f,extent,false),12);
   expect(navSpeed39(f*10000,f,extent,true)).toBeLessThanOrEqual(extent*.7);
   expect(navPixels39(f, f,800,45)).toBeLessThan(navPixels39(f*80,f,800,45));
   expect(navLimit39(extent,f)).toBeLessThan(extent);
  }
  expect(navSpeed39(NaN,1,1,false)).toBe(0);
  expect(navPixels39(1,1,0,45)).toBe(0);
 });
 it('moves relative to heading, independently of camera pitch and host body',()=>{
  expect(navDelta39(0,false,2,3)).toEqual({x:2,z:-3});
  expect(navDelta39(0,true,2,3)).toEqual({x:-2,z:3});
  const q=navDelta39(Math.PI/2,true,0,4);
  expect(q.x).toBeCloseTo(4);expect(q.z).toBeCloseTo(0);
 });
 it('stays inside the loaded region and allows motion along its edge',()=>{
  const first=navBound39({x:9.9,z:0},{x:50,z:0},10)!;
  expect(first.x).toBeCloseTo(10);expect(first.z).toBe(0);
  const second=navBound39(first,{x:0,z:2},10)!;
  expect(second.z).toBeGreaterThan(0);expect(Math.hypot(second.x,second.z)).toBeCloseTo(10);
  expect(navBound39({x:11,z:0},{x:1,z:0},10)).toBeNull();
  expect(navBound39({x:11,z:0},{x:-.1,z:0},10)!.x).toBeCloseTo(10.9);
  expect(navBound39({x:0,z:0},{x:NaN,z:0},10)).toBeNull();
 });
 it('rejects unsampled support and retains clearance above rendered terrain or water',()=>{
  expect(navSafeEye39(1,2,.1,()=>null,()=>10)).toBeNull();
  expect(navSafeEye39(1,2,.1,()=>NaN,()=>10)).toBeNull();
  expect(navSafeEye39(1,2,.1,()=>8,()=>9)).toBeCloseTo(9.185);
  expect(navSafeEye39(1,2,.1,()=>8,()=>7)).toBeCloseTo(8.185);
 });
 it('normalizes diagonal travel and combines keyboard aliases without double speed',()=>{
  expect(navKeyAxes39(new Set(['w','ArrowUp']))).toEqual({right:0,forward:1});
  expect(navKeyAxes39(new Set(['w','s','a','d']))).toEqual({right:0,forward:0});
  const q=navKeyAxes39(new Set(['w','d']));expect(Math.hypot(q.right,q.forward)).toBeCloseTo(1);
 });
 it('separates two-finger pan from zoom, rejecting degenerate gestures',()=>{
  const points=[{x:0,y:0},{x:100,y:0}];
  expect(navTouchDelta39(points,[{x:12,y:15},{x:112,y:15}])).toEqual({dx:12,dy:15,pinch:1});
  const pinch=navTouchDelta39(points,[{x:-10,y:0},{x:110,y:0}])!;
  expect(pinch.dx).toBe(0);expect(pinch.dy).toBe(0);expect(pinch.pinch).toBeCloseTo(1.2);
  expect(navTouchDelta39(points,points.slice(0,1))).toBeNull();
  expect(navTouchDelta39([{x:0,y:0},{x:0,y:0}],points)?.pinch).toBe(1);
 });
});
