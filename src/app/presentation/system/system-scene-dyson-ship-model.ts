import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { DysonShipDesign } from './system-scene-dyson-ship-design';
import type { DysonStyle } from '../laboratory/dyson/dyson-laboratory-design';

const PALETTES = {
  HUMANOID: {metal:'#aec7d9',trim:'#dce9f3',aux:'#7090a6',glow:'#7cdeff'},
  REPTILIAN: {metal:'#b99e88',trim:'#e2c8ab',aux:'#8d765e',glow:'#ffb26a'},
  INSECTOID: {metal:'#9bbda2',trim:'#d3f0c8',aux:'#6f9078',glow:'#b9ff9d'},
} as const;
type Tint = keyof typeof PALETTES.HUMANOID;
export interface DysonShipPart {
  readonly name: string;
  readonly geometry: THREE.BufferGeometry;
  readonly material: THREE.MeshStandardMaterial | THREE.MeshBasicMaterial;
  readonly tint: Tint;
  readonly propulsion: boolean;
}

// DYSON.5 docks reserve .695 units from the module. Preserve the .675 nose
// envelope for the detailed DYSON.6 hull rather than letting it penetrate Dyson.
const MODEL_SCALE = .675 / 1.15;
// The rear nozzle is part of the solid model, while only its exhaust is animated.
const NOZZLE_EXIT = -.98;
export const DYSON_SHIP_EXHAUST_ANCHOR_Y = NOZZLE_EXIT * MODEL_SCALE;

/** A tapered, axisymmetric volume with a radiance gradient, not a luminous ball.
 * Profile ordered from the tail to the nozzle; exhaust travels along local -Y.
 * Black vertex colours add no light, making the tip fade into space. */
function exhaustGeometry(profile: readonly (readonly [number,number,number])[]): THREE.BufferGeometry {
  const geometry=new THREE.LatheGeometry(profile.map(([r,d])=>new THREE.Vector2(r,NOZZLE_EXIT-d)),24);
  const positions=geometry.getAttribute('position');
  const colors=new Float32Array(positions.count*3);
  for(let i=0;i<positions.count;i++){
    const d=Math.max(0,NOZZLE_EXIT-positions.getY(i));
    let brightness=profile[profile.length-1]![2];
    for(let j=0;j<profile.length-1;j++){
      const a=profile[j]!,b=profile[j+1]!;
      if(d>=b[1]&&d<=a[1]+1e-6){
        const t=Math.max(0,Math.min(1,(d-b[1])/(a[1]-b[1])));
        brightness=b[2]+(a[2]-b[2])*t;break;
      }
    }
    colors[i*3]=brightness;colors[i*3+1]=brightness;colors[i*3+2]=brightness;
  }
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
  return geometry;
}
function exhaustMaterial(color:number,opacity:number):THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({color,vertexColors:true,transparent:true,opacity,
    blending:THREE.AdditiveBlending,depthWrite:false,depthTest:true,toneMapped:false});
}

/** Local transform preserves the nozzle attachment point at every throttle.
 * The caller reuses this matrix and multiplies it by the ship instance matrix. */
export function dysonShipExhaustTransform(level:number,out:THREE.Matrix4):THREE.Matrix4 {
  const throttle=Math.max(0,Math.min(1,level));
  const length=.12*Math.sqrt(throttle)+.88*throttle;
  const width=Math.sqrt(throttle);
  return out.makeScale(width,length,width).setPosition(0,DYSON_SHIP_EXHAUST_ANCHOR_Y*(1-length),0);
}
function pair(geometry: THREE.BufferGeometry, x: number): THREE.BufferGeometry {
  const left = geometry.clone().translate(-x,0,0);
  const right = geometry.translate(x,0,0);
  const combined = mergeGeometries([left,right]);
  left.dispose();right.dispose();
  if (!combined) throw new Error('Unable to merge symmetric ship components.');
  return combined;
}

function combine(geometries:THREE.BufferGeometry[]):THREE.BufferGeometry {
  const result=mergeGeometries(geometries);
  geometries.forEach(g=>g.dispose());
  if(!result)throw new Error('Unable to merge ship structure.');
  return result;
}
/** Extruded engineering outline in the ship's XY plane, with depth along Z.
 * Mirrored panels are baked, so no additional draw call or per-frame offset. */
function plate(points:readonly (readonly [number,number])[],depth:number,mirror:boolean):THREE.BufferGeometry {
  const polygon=points.map(([x,y])=>new THREE.Vector2(x,y));
  if(mirror&&points[0]![0]===0&&points[points.length-1]![0]===0){
    polygon.push(...points.slice(1,-1).reverse().map(([x,y])=>new THREE.Vector2(-x,y)));
    mirror=false;
  }
  const shape=new THREE.Shape(polygon);shape.closePath();
  const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,steps:1}).translate(0,0,-depth/2);
  if(!mirror)return geometry;
  // Mirroring via a second positively wound polygon avoids reversed normals.
  const other=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(-x,y)).reverse());other.closePath();
  return combine([geometry,new THREE.ExtrudeGeometry(other,{depth,bevelEnabled:false,steps:1}).translate(0,0,-depth/2)]);
}

/** Single source of geometry and materials for the fleet and individual fiche.
 * All offsets are baked in model units; they must never depend on camera zoom. */
export function createDysonShipParts(includePropulsion: boolean, design:DysonShipDesign): DysonShipPart[] {
  const parts: DysonShipPart[] = [];
  const add = (name:string,geometry:THREE.BufferGeometry,material:DysonShipPart['material'],tint:Tint,propulsion=false):void => {
    geometry.scale(MODEL_SCALE,MODEL_SCALE,MODEL_SCALE);
    parts.push({name,geometry,material,tint,propulsion});
  };
  const {lineage,variant:v,refined}=design;
  const detailCount=refined?5:3;
  const metal=(color:number,metalness=.48,roughness=.44)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive:0x111823,emissiveIntensity:.46});
  const box=(x:number,y:number,z:number,px=0,py=0,pz=0)=>new THREE.BoxGeometry(x,y,z).translate(px,py,pz);
  const ellipsoid=(x:number,y:number,z:number,py:number,pz=0)=>new THREE.SphereGeometry(1,refined?20:14,10).scale(x,y,z).translate(0,py,pz);
  const ribs=(count:number,x:number,y:number,z:number,span:number)=>combine(Array.from({length:count},(_,i)=>
    box(x,.034,z,0,y+i*span/Math.max(1,count-1))));
  if(lineage==='HUMANOID'){
    const width=.22+v*.035;
    add('hull',new THREE.CylinderGeometry(.13,width,1.58,refined?12:8),metal(0xe2edf8),'metal');
    add('spine',box(.22,.94,.18,0,.04,.16),metal(0xa7bac7),'trim');
    add('bridge',new THREE.ConeGeometry(.15+v*.015,.46,refined?10:6).translate(0,.92,0),metal(0xc8d7e3,.38,.36),'trim');
    add('cargo',pair(box(.29+v*.035,.57+v*.06,.29,0,-.08),.39+v*.03),metal(0x8999a6),'metal');
    add('wings',plate([[0,-.32],[.55+v*.11,-.32],[.68+v*.10,-.16],[.52+v*.11,.08],[0,.08]],.10,true),metal(0x8598a7),'aux');
    add('radiators',pair(box(.18,.65+v*.07,.055,0,-.13),.70+v*.10),metal(0x51697d),'aux');
    add('keel',box(.13,.54,.24,0,-.53),metal(0x6f7f8e),'aux');
    add('surface-detail',pair(ribs(detailCount,.24,.0,.035,.42).translate(0,-.26,.17),.39+v*.03),metal(0xc6d4df,.55,.42),'trim');
    add('service-rails',pair(box(.038,.64,.04,0,-.08,.22),.22),metal(0x536d80),'aux');
  }else if(lineage==='REPTILIAN'){
    const shoulder=.49+v*.07;
    // Broad armored wedge, raised dorsal ridge, nested slanted armor plates.
    add('hull',plate([[0,-.79],[.26,-.79],[shoulder,-.34],[shoulder*.70,.28],[.15,.78],[0,.78]],.38,true),metal(0xd8c6ad),'metal');
    add('spine',plate([[0,-.69],[.13,-.52],[.20,.12],[.08,.71],[0,.78]],.18,true).translate(0,0,.23),metal(0xbcb2a5),'trim');
    add('bridge',new THREE.ConeGeometry(.19,.46,4).rotateY(Math.PI/4).translate(0,.92,0),metal(0xb6b0a7,.45,.37),'trim');
    add('cargo',pair(box(.25+v*.03,.47,.29,0,-.27,-.11),.38+v*.035),metal(0x8c8173),'metal');
    add('wings',plate([[.24,-.56],[.74+v*.08,-.70],[.89+v*.04,-.35],[.66+v*.06,.18],[.25,.39]],.17,true),metal(0x9b9489),'aux');
    add('radiators',plate([[.27,-.66],[.63+v*.08,-.68],[.74+v*.05,-.35],[.42,.03]],.07,true).translate(0,0,-.24),metal(0x545e68),'aux');
    add('keel',plate([[0,-.80],[.19,-.65],[.13,.14],[0,.28]],.13,true).translate(0,0,-.23),metal(0x777e81),'aux');
    add('surface-detail',pair(ribs(detailCount,.26,0,.06,.47).translate(0,-.35,.24),.32+v*.04),metal(0xe2d6c1),'trim');
    add('service-rails',pair(box(.055,.48,.07,0,-.40,.27),.18),metal(0x667380),'aux');
  }else{
    // Articulated collector/cargo craft: abdomen, thorax, sensor head and
    // swept structural arms. The silhouettes differ even without colour.
    const spread=.65+v*.10;
    add('hull',combine([ellipsoid(.29+v*.04,.44,.28,-.35),ellipsoid(.23,.30,.23,.27),ellipsoid(.13,.23,.14,.67)]),metal(0xc6dac5),'metal');
    add('spine',combine([ellipsoid(.20,.24,.10,-.42,.26),ellipsoid(.15,.16,.10,.26,.23)]),metal(0xb3c6b8),'trim');
    add('bridge',new THREE.ConeGeometry(.115,.46,refined?12:8).translate(0,.92,0),metal(0xd4e7d2,.35,.36),'trim');
    add('cargo',pair(ellipsoid(.15+v*.02,.27,.15,-.34),.39+v*.03),metal(0x9eae9d),'metal');
    add('wings',plate([[.12,.42],[.39,.51],[spread,.23],[spread+.12,-.12],[spread-.05,-.08],[.34,.22],[.13,.11]],.095,true),metal(0x91a897),'aux');
    add('radiators',plate([[.22,-.30],[.49,-.19],[spread+.09,-.52],[spread-.04,-.72],[.41,-.43],[.20,-.57]],.075,true),metal(0x637b73),'aux');
    add('keel',ellipsoid(.14,.28,.13,-.57,-.16),metal(0x72877b),'aux');
    add('surface-detail',pair(ribs(detailCount,.15,0,.04,.35).translate(0,-.52,.15),.39+v*.03),metal(0xc2dcc2),'trim');
    add('service-rails',plate([[.08,.60],[.30,.72],[.39,.51],[.29,.49],[.15,.49]],.045,true).translate(0,0,.08),metal(0x6f8d7b),'aux');
  }
  // Annular metal nozzle, visible with engines switched off (also in the fiche).
  add('nozzle',new THREE.LatheGeometry([
    new THREE.Vector2(.105,-.86),new THREE.Vector2(.105,NOZZLE_EXIT),
    new THREE.Vector2(.185,NOZZLE_EXIT),new THREE.Vector2(.195,-.91),
    new THREE.Vector2(.17,-.75),new THREE.Vector2(.105,-.75),new THREE.Vector2(.105,-.86),
  ].reverse(),24),new THREE.MeshStandardMaterial({color:0x798795,metalness:.68,roughness:.43,side:THREE.DoubleSide}),'aux');
  if(includePropulsion){
    // Hot core, tapered plasma sheath and a faint outer diffusion layer.
    // No additional scene lights; three shared instanced batches for the fleet.
    add('engine',exhaustGeometry([[0,.52,0],[.018,.43,.09],[.038,.25,.46],[.065,.07,1],[.078,0,.92]]),
      exhaustMaterial(0xffffff,.90),'glow',true);
    add('engine-plume',exhaustGeometry([[0,1.36,0],[.020,1.16,.025],[.052,.83,.16],[.09,.48,.46],[.109,.18,.80],[.09,0,.72]]),
      exhaustMaterial(0xd6eaff,.54),'glow',true);
    add('engine-halo',exhaustGeometry([[0,1.48,0],[.045,1.15,.018],[.10,.73,.11],[.155,.30,.27],[.12,0,.28]]),
      exhaustMaterial(0xc3e2ff,.22),'glow',true);
  }
  return parts;
}
export function dysonShipPartTint(part: DysonShipPart, lineage: DysonStyle): THREE.Color {
  // InstancedMesh stores RGB in a Float32BufferAttribute. Quantize once at
  // the source so the inspection material multiplies the exact same values
  // as the instance colour read back by Three.js, not higher-precision RGB.
  const color=new THREE.Color(PALETTES[lineage][part.tint]);
  color.r=Math.fround(color.r);color.g=Math.fround(color.g);color.b=Math.fround(color.b);
  return color;
}
/** An inspection model has exactly the same solid parts and instance colours,
 * without allocating the propulsion geometry or material at all. */
export function createDysonShipInspectionModel(design:DysonShipDesign): THREE.Group {
  const root = new THREE.Group();
  for(const part of createDysonShipParts(false,design)) {
    part.material.color.multiply(dysonShipPartTint(part,design.lineage));
    const mesh = new THREE.Mesh(part.geometry,part.material);
    mesh.name=part.name;
    root.add(mesh);
  }
  return root;
}
