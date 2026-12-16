import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {buildSystemScenePlanetNightLightsV1} from '../system/system-scene-planet-night-lights-visciv1';
import {primitiveAnchors39,primitiveLayout39,primitiveCombustion39,PRIM1_MAX_HUTS,PRIM1_MAX_FIRES,type PrimitiveAnchor39} from './surface-primitive-settlement-39-5';
import {attachPrimitiveSettlements39} from './surface-primitive-render-39-5';
import {surfaceLightDirection39} from './surface-settlement-catalog-39';
const anchor:PrimitiveAnchor39={id:'fixture',latitude:Math.PI/2,longitude:0,seed:1234,lineage:'HUMANOID',form:'HABITAT_HOMESTEAD',habitat:'',scale:'MEDIUM'};
const makeAtlas=()=>buildSystemScenePlanetNightLightsV1({landMask:new Uint8Array(128*64).fill(1),maskWidth:128,maskHeight:64,width:1024,height:512,seedUint32:912,tier:'PRIMITIVE'});
function fixture(){const parent=new THREE.Group(),site=new THREE.Group(),surface=new THREE.Mesh(new THREE.SphereGeometry(1,20,16),new THREE.MeshBasicMaterial());parent.add(site,surface);site.position.y=1;parent.updateMatrixWorld(true);return {parent,site,surface,dispose(){surface.geometry.dispose();surface.material.dispose();}};}
describe('GENESIS 39.5-PRIM.1 — canonical primitive villages',()=>{
 it('reuses each VISCIV core exactly once and ignores halos/seam, without rewriting the atlas',()=>{
  const atlas=makeAtlas(),before=atlas.rgba.slice(),anchors=primitiveAnchors39('PRIMITIVE','body',atlas,[]);
  expect(anchors.length).toBe(atlas.cityCount);expect(anchors.length).toBe(32);expect(atlas.rgba).toEqual(before);
  expect(primitiveAnchors39('PRIMITIVE','body',atlas,[])).toBe(anchors);
  expect(primitiveAnchors39('ADVANCED','body',atlas,[])).toEqual([]);
  expect(primitiveAnchors39('VERY_ADVANCED','body',atlas,[])).toEqual([]);
  expect(primitiveAnchors39(null,'body',atlas,[])).toEqual([]);
  for(const a of anchors){const x=Math.round((Math.PI-a.longitude)*(atlas.width-1)/(2*Math.PI)),y=Math.round((.5-a.latitude/Math.PI)*(atlas.height-1));expect(atlas.rgba[(y*atlas.width+x)*4]).toBeGreaterThan(200);expect(Math.hypot(...surfaceLightDirection39(a.latitude,a.longitude))).toBeCloseTo(1,12);}
 });
 it('keeps stable organic layouts with different scales and lineages',()=>{
  const small=primitiveLayout39({...anchor,scale:'SMALL'}),large=primitiveLayout39({...anchor,scale:'LARGE'}),insect=primitiveLayout39({...anchor,lineage:'INSECTOID'});
  expect(large.length).toBeGreaterThan(small.length);expect(primitiveLayout39(anchor)).toEqual(primitiveLayout39(anchor));
  expect(insect.every(h=>h.shape==='DOME')).toBe(true);expect(small.length).toBeGreaterThan(2);
  for(const h of large)expect([h.x,h.z,h.width,h.depth,h.height,h.yaw].every(Number.isFinite)).toBe(true);
 });
 it('does not claim combustion on a vacuum, oxygen-poor or unknown world',()=>{
  expect(primitiveCombustion39(101325,.21)).toBe(true);expect(primitiveCombustion39(0,.21)).toBe(false);expect(primitiveCombustion39(101325,.02)).toBe(false);expect(primitiveCombustion39(101325,null)).toBe(false);
 });
 it('constructs instanced huts and local fires only on dry supported terrain; restores legacy visibility',()=>{
  const f=fixture(),legacy=new THREE.Group();f.parent.add(legacy);
  const binding=attachPrimitiveSettlements39(f.site,f.surface,1,[anchor],[legacy],()=>({ground:0,water:null}),{cold:false,dry:false,combustion:true},.1);
  expect(binding.count).toBeGreaterThan(3);expect(binding.count).toBeLessThanOrEqual(PRIM1_MAX_HUTS);expect(binding.performance.fires).toBeGreaterThan(0);expect(binding.performance.fires).toBeLessThanOrEqual(PRIM1_MAX_FIRES);expect(legacy.visible).toBe(false);
  const layer=f.site.children.find(c=>c.name.startsWith('PRIM.1'))!;expect(layer).toBeDefined();
  const flame=layer.getObjectByName('PRIM.1 fire flames') as THREE.InstancedMesh;expect(flame.isInstancedMesh).toBe(true);
  expect(layer.children.filter(c=>c instanceof THREE.PointLight).length).toBeLessThanOrEqual(2);
  const cam=new THREE.PerspectiveCamera();cam.position.set(0,1.001,0);cam.updateMatrixWorld(true);
  binding.update([{x:0,y:1,z:0,weight01:1}],cam,1);const day=new THREE.Color();flame.getColorAt(0,day);
  binding.update([{x:0,y:-1,z:0,weight01:1}],cam,2);const night=new THREE.Color();flame.getColorAt(0,night);expect(night.r).toBeGreaterThan(day.r);
  binding.dispose();binding.dispose();expect(legacy.visible).toBe(true);expect(f.site.children).not.toContain(layer);f.dispose();
 });
 it('shows one depth-tested distant warm signature per occupied village only at night',()=>{
  const f=fixture(),binding=attachPrimitiveSettlements39(f.site,f.surface,1,[anchor],[],()=>({ground:0,water:null}),{cold:false,dry:false,combustion:true},.1);
  const glow=f.site.getObjectByName('PRIM.1-HF1 distant village fire glow') as THREE.Points<THREE.BufferGeometry,THREE.PointsMaterial>;
  const cam=new THREE.PerspectiveCamera();cam.position.set(0,1.01,0);cam.updateMatrixWorld(true);
  expect(glow.geometry.getAttribute('position').count).toBe(binding.performance.villages);expect(glow.material.depthTest).toBe(true);expect(glow.material.depthWrite).toBe(false);expect(glow.material.sizeAttenuation).toBe(false);
  binding.update([{x:0,y:-1,z:0,weight01:1}],cam,1);expect(glow.visible).toBe(true);expect(glow.geometry.getAttribute('color').getX(0)).toBeGreaterThan(.5);
  binding.update([{x:0,y:-1,z:0,weight01:1},{x:0,y:1,z:0,weight01:1}],cam,1);expect(glow.visible).toBe(false);
  binding.update([{x:0,y:1,z:0,weight01:1}],cam,1);expect(glow.visible).toBe(false);expect(glow.geometry.getAttribute('color').getX(0)).toBe(0);
  binding.dispose();expect(f.site.getObjectByName(glow.name)).toBeUndefined();f.dispose();
 });
 it('rejects flooded land and river banks, never builds huts or flames in water',()=>{
  const f=fixture(),wet=attachPrimitiveSettlements39(f.site,f.surface,1,[anchor],[],()=>({ground:0,water:.01,riverWater395:.01,riverBankClearance395:-1}),{cold:false,dry:false,combustion:true},.1);
  expect(wet.count).toBe(0);expect(wet.performance.fires).toBe(0);wet.dispose();f.dispose();
 });
 it('does not create villages outside the local patch or use flames on unknown atmospheres',()=>{
  const f=fixture();let calls=0;
  const remote=attachPrimitiveSettlements39(f.site,f.surface,1,[{...anchor,latitude:0}],[],()=>{calls++;return {ground:0,water:null};},{cold:false,dry:false,combustion:false},.1);
  expect(remote.count).toBe(0);expect(calls).toBe(0);remote.dispose();
  const local=attachPrimitiveSettlements39(f.site,f.surface,1,[anchor],[],()=>({ground:0,water:null}),{cold:true,dry:false,combustion:false},.1);
  expect(local.count).toBeGreaterThan(0);expect(f.site.getObjectByName('PRIM.1 fire flames')).toBeUndefined();expect(f.site.getObjectByName('PRIM.1 unresolved warm sources')).toBeDefined();local.dispose();f.dispose();
 });
});
