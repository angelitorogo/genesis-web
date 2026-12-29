import * as THREE from 'three';
import type { Vida7CivilizableLineage } from '../../domain/life/vida7-intelligence-civilizations';
import { disposeDysonLabObject } from '../laboratory/dyson/dyson-laboratory-visual';

export interface SystemSceneColonialHubPlanVISCIV7 {
  readonly id: string;
  readonly natalPlanetId: string;
  readonly founderSpeciesId: string;
  readonly lineage: Vida7CivilizableLineage;
  readonly structure: 'SPHERE'|'RING';
  readonly orbitRadiusPlanetRadii: number;
  /** Same exterior orbit in the native sky ruler; presentation only. */
  readonly surfaceOrbitRadiusPlanetRadiiHF6?: number;
  readonly exteriorMoonRatioHF6?: number;
  readonly inclinationRadians: number;
  readonly ascendingNodeRadians: number;
  readonly phaseRadians: number;
  readonly angularSpeedRadiansPerDay: number;
  readonly stationScaleScene: number;
  readonly hullColorHex: string;
  readonly lineColorHex: string;
  readonly lineOpacity01: number;
}

export interface SystemSceneColonialHubDockVISCIV7 {
  readonly plan: SystemSceneColonialHubPlanVISCIV7;
  readonly anchor: THREE.Group;
  readonly points: readonly THREE.Vector3[];
  readonly envelopeRadius: number;
}

/** Read-only inspection data, not a new scientific discovery. */
export interface SystemSceneColonialHubInspectionVISCIV7 {
  readonly id:string;
  readonly title:string;
  readonly hostTitle:string;
  readonly plan:SystemSceneColonialHubPlanVISCIV7;
  readonly dockCount:number;
  readonly routeCount:number;
  readonly rotationY:number;
}

export interface SystemSceneColonialHubVisualVISCIV7 {
  readonly group: THREE.Group;
  readonly resources: readonly { dispose(): void }[];
  readonly dock: SystemSceneColonialHubDockVISCIV7;
}

export function createSystemSceneColonialHubVisualVISCIV7(
  plan: SystemSceneColonialHubPlanVISCIV7,
  seedUint32: number,
): SystemSceneColonialHubVisualVISCIV7 {
  const root = new THREE.Group();
  root.name = 'VISCIV.7 · terminal orbital de pasajeros';
  const unit = Math.max(Number.EPSILON, plan.stationScaleScene);
  const architectural = new THREE.Group();
  root.add(architectural);
  const materials = {
    hull: new THREE.MeshStandardMaterial({color:plan.hullColorHex,metalness:.38,roughness:.43,emissive:0x18202a,emissiveIntensity:.55}),
    truss: new THREE.MeshStandardMaterial({color:0x627889,metalness:.48,roughness:.50,emissive:0x1b2530,emissiveIntensity:.5}),
    panel: new THREE.MeshStandardMaterial({color:0x29465e,metalness:.38,roughness:.50}),
    glass: new THREE.MeshStandardMaterial({color:0xc5e4fa,metalness:.12,roughness:.28,emissive:plan.lineColorHex,emissiveIntensity:.65}),
    port: new THREE.MeshStandardMaterial({color:0x97a8b5,metalness:.42,roughness:.42,emissive:0x293d4d,emissiveIntensity:.55}),
  };
  const add=(name:string,geometry:THREE.BufferGeometry,material:THREE.Material,x=0,y=0,z=0):THREE.Mesh=>{
    const mesh=new THREE.Mesh(geometry,material);mesh.name=name;mesh.position.set(x,y,z);architectural.add(mesh);return mesh;
  };
  const box=(name:string,x:number,y:number,z:number,mat:THREE.Material,px=0,py=0,pz=0)=>add(name,new THREE.BoxGeometry(x,y,z),mat,px,py,pz);
  const ring=(name:string,r:number,t:number,y:number,mat:THREE.Material,segments=96)=>{
    const mesh=add(name,new THREE.TorusGeometry(r,t,10,segments),mat,0,y,0);mesh.rotation.x=Math.PI/2;return mesh;
  };
  // Station has no nose, flight hull or thruster. The spine is an elevator/terminal core.
  const reptile=plan.lineage==='REPTILIAN',insect=plan.lineage==='INSECTOID';
  const bays=insect?8:6;
  add('Núcleo de terminal',new THREE.CylinderGeometry(.19,.19,1.38,reptile?6:20),materials.hull);
  for(const y of [-.54,0,.54]){
    add('Distribuidor de pasajeros',new THREE.CylinderGeometry(.30,.30,.13,reptile?6:24),materials.port,0,y,0);
    ring('Galería panorámica del núcleo',.303,.018,y,materials.glass,48);
  }
  // Paired habitable rings and a separate equatorial docking deck.
  for(const y of [-.37,.37]){
    ring('Anillo habitable',.70,reptile?.112:.085,y,materials.hull,reptile?12:96);
    ring('Galería de ventanas',.783,.018,y,materials.glass,reptile?12:96);
    ring('Carril estructural',.62,.028,y,materials.truss,reptile?12:96);
  }
  ring('Anillo de distribución portuaria',.82,.065,0,materials.truss);
  const points:THREE.Vector3[]=[];
  const radial=new THREE.Vector3();
  for(let i=0;i<bays;i++){
    const a=2*Math.PI*i/bays;radial.set(Math.cos(a),0,Math.sin(a));
    const oriented=(name:string,geo:THREE.BufferGeometry,mat:THREE.Material,r:number,y:number)=>{
      const mesh=add(name,geo,mat,radial.x*r,y,radial.z*r);mesh.rotation.y=-a;return mesh;
    };
    for(const y of [-.37,.37]){
      oriented('Pasarela radial',new THREE.BoxGeometry(.52,.065,.08),materials.truss,.43,y);
      if(insect){
        oriented('Hábitat celular',new THREE.SphereGeometry(1,16,10).scale(.14,.125,.18),materials.hull,.72,y);
      }else{
        oriented('Módulo residencial',new THREE.BoxGeometry(.19,.18,.23),materials.hull,.70,y);
      }
      oriented('Ventanas residenciales',new THREE.BoxGeometry(.025,.038,.16),materials.glass,insect?.84:.805,y);
    }
    oriented('Ascensor exterior',new THREE.BoxGeometry(.07,.82,.08),materials.truss,.70,0);
    oriented('Galería de embarque',new THREE.BoxGeometry(.86,.12,.14),materials.hull,.65,0);
    // Flat outward-facing berth at radius 1.18, perpendicular to radial approach.
    oriented('Muelle de acoplamiento',new THREE.BoxGeometry(.12,.22,.27),materials.port,1.12,0);
    oriented('Baliza de muelle',new THREE.BoxGeometry(.016,.038,.19),materials.glass,1.17,.085);
    points.push(new THREE.Vector3(radial.x*1.18*unit,0,radial.z*1.18*unit));
  }
  for(const y of [-.74,.74]){
    box('Radiador transversal',.76,.045,.30,materials.panel,0,y,0);
    for(let i=0;i<8;i++)box('Nervadura de radiador',.024,.055,.31,materials.truss,-.34+i*.097,y,0);
  }
  architectural.scale.setScalar(unit);
  // Docks are in root-local coordinates; use bounds before any orbital rotation.
  const bounds=new THREE.Box3().setFromObject(root);
  const envelopeRadius=Math.max(...points.map(point=>point.length()),bounds.getBoundingSphere(new THREE.Sphere()).radius);
  root.rotation.y=seeded(seedUint32,0x1103)*Math.PI*2;
  return Object.freeze({group:root,resources:Object.freeze([{dispose:()=>disposeDysonLabObject(root)}]),
    dock:Object.freeze({plan,anchor:root,points:Object.freeze(points),envelopeRadius})});
}

function seeded(seed: number, salt: number): number {
  let x = (seed ^ Math.imul((salt + 1) >>> 0, 0x9e3779b1)) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x7feb352d) >>> 0;
  x ^= x >>> 15;
  x = Math.imul(x, 0x846ca68b) >>> 0;
  x ^= x >>> 16;
  return x / 4294967295;
}
