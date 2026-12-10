import { slowOrbitalVisualSpeedVISCIV6l } from './system-scene-orbital-tempo-visciv6l';
import {
  createOrbitalPlanetShadowVISCIV6m,
  updateOrbitalPlanetShadowVISCIV6m,
  type OrbitalPlanetShadowVISCIV6m,
} from './system-scene-orbital-planet-shadow-visciv6m';
import * as THREE from 'three';
import { createOrbitalTrafficVisualVISCIV6k, updateOrbitalTrafficVISCIV6k,
  type OrbitalTrafficVisualVISCIV6k } from './system-scene-orbital-traffic-visciv6k';
import { type Vida7CivilizationTier } from '../../domain/life/vida7-intelligence-civilizations';
import {
  addOrbitalEngineeringDetailV5,
  addOrbitalRingEngineeringDetailV5,
  createOrbitalMetalMaterialV5,
  finishOrbitalMaterialsV5,
} from './system-scene-orbital-detail-visciv5';
import {
  createOrbitalArchitecturalLightsVISCIV6j,
  createOrbitalStructuralFaceLightsHF1f,
  updateOrbitalArchitecturalNightLightsVISCIV6j,
  type OrbitalLightLayerVISCIV6j,
} from './system-scene-orbital-illumination-visciv6j';

/** HF2: scale the renderable only, not the orbital plan or selection radius. */
export const ORBITAL_SECONDARY_VISUAL_SCALE = 0.15;

/** Attach opaque, self-lit strips to selected exposed hull faces. All dimensions
 * are in the original model's local frame; the whole model is scaled once. */
function addSecondaryHullLightsHF2(
  root: THREE.Group, resources: { dispose(): void }[], seed: number,
  anchors: readonly { x: number; y: number; z: number; w: number; h: number; d: number }[],
  kind: 'SATELLITE' | SystemSceneOrbitalInstallationKindV1,
): void {
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const count = anchors.length * 6;
  const lights = new THREE.InstancedMesh(geometry, material, count);
  lights.name = `HF2 secondary service lights ${kind}`;
  const transform = new THREE.Object3D();
  const palette = ['#d3efff', '#fff0d0', '#9cdbef', '#e9f4ff'];
  const color = new THREE.Color();
  let index = 0;
  for (const a of anchors) {
    // Two short strips on each broad face, clear of the central equipment.
    for (const side of [-1, 1]) for (const flank of [-1, 1]) {
      const thickness = Math.min(a.w, a.h, a.d) * 0.035;
      transform.position.set(a.x + flank * a.w * 0.28, a.y - a.h * 0.24,
        a.z + side * (a.d * 0.5 + thickness * 0.60));
      transform.scale.set(a.w * (kind === 'SATELLITE' ? 0.12 : 0.23),
        a.h * (kind === 'PLATFORM' ? 0.27 : 0.16), thickness);
      transform.updateMatrix();
      lights.setMatrixAt(index, transform.matrix);
      color.set(palette[Math.floor(rand(seed, 0x7f30 + index) * palette.length) % palette.length]!);
      lights.setColorAt(index++, color);
    }
    // Underside and upper service lamps stay readable from either side of the
    // orbital plane. Off-centre anchors avoid the satellite's central mast.
    for (const side of [-1, 1]) {
      const thickness = Math.min(a.w, a.h, a.d) * 0.035;
      transform.position.set(a.x + side * a.w * 0.30,
        a.y + side * (a.h * 0.5 + thickness * 0.60), a.z);
      transform.scale.set(a.w * 0.16, thickness, a.d * 0.24);
      transform.updateMatrix();
      lights.setMatrixAt(index, transform.matrix);
      color.set(palette[Math.floor(rand(seed, 0x7f30 + index) * palette.length) % palette.length]!);
      lights.setColorAt(index++, color);
    }
  }
  lights.instanceMatrix.needsUpdate = true;
  if (lights.instanceColor) lights.instanceColor.needsUpdate = true;
  // BasicMaterial bypasses the stellar hull modulation. HF1m still applies
  // the existing optical transfer to it via the shared mesh traversal.
  root.add(lights);
  resources.push(geometry, material, lights);
}

export type SystemSceneArtificialSatelliteTierV1 =
  | 'ADVANCED'
  | 'VERY_ADVANCED';

export interface SystemSceneArtificialSatellitePlanV1 {
  readonly orbitRadiusPlanetRadii: number;
  readonly inclinationRadians: number;
  readonly ascendingNodeRadians: number;
  readonly phaseRadians: number;
  readonly angularSpeedRadiansPerDay: number;
  readonly pointColorHex: string;
  readonly lineColorHex: string;
  readonly pointScaleScene: number;
  readonly lineOpacity01: number;
}

export type SystemSceneOrbitalInstallationKindV1 = 'INDUSTRIAL' | 'HABITAT' | 'PLATFORM';
export type SystemSceneOrbitalRingKindV1 = 'TRANSPORT' | 'HABITAT' | 'INDUSTRIAL';

export interface SystemSceneOrbitalInfrastructureProfileV1 {
  readonly profileId: 'INDUSTRIAL' | 'HABITAT' | 'MIXED' | 'SINGLE_RING' | 'DOUBLE_RING' | 'TRIPLE_RING';
  readonly stationKinds: readonly SystemSceneOrbitalInstallationKindV1[];
  readonly ringKinds: readonly SystemSceneOrbitalRingKindV1[];
}

export interface SystemSceneOrbitalRingPlanV1 {
  readonly orbitRadiusPlanetRadii: number;
  readonly inclinationRadians: number;
  readonly ascendingNodeRadians: number;
  readonly phaseRadians: number;
  readonly angularSpeedRadiansPerDay: number;
  readonly ringKind: SystemSceneOrbitalRingKindV1;
  readonly structureColorHex: string;
  readonly moduleColorHex: string;
  readonly moduleCount: number;
  /** VISCIV.6g: thickness and radial width are purely graphical, in planet radii. */
  readonly structuralThicknessFactor?: number;
  readonly bandWidthPlanetRadii?: number;
}

export interface SystemSceneOrbitalStationPlanV1 {
  readonly installationKind: SystemSceneOrbitalInstallationKindV1;
  readonly orbitRadiusPlanetRadii: number;
  readonly inclinationRadians: number;
  readonly ascendingNodeRadians: number;
  readonly phaseRadians: number;
  readonly angularSpeedRadiansPerDay: number;
  readonly hullColorHex: string;
  readonly lineColorHex: string;
  readonly stationScaleScene: number;
  readonly lineOpacity01: number;
}

export interface SystemSceneArtificialSatelliteVisualV1 {
  readonly group: THREE.Group;
  readonly materials: readonly SystemSceneArtificialSatelliteMaterialBindingV1[];
  readonly resources: readonly { dispose(): void }[];
}

export interface SystemSceneOrbitalRingVisualV1 extends SystemSceneArtificialSatelliteVisualV1 {
  readonly rotationPivot: THREE.Group;
  /** Opaque, unlit beacons, updated per orbital segment and stellar direction. */
  readonly nightBeaconsVISCIV6g?: THREE.InstancedMesh;
  readonly beaconRadialsVISCIV6g?: readonly THREE.Vector3[];
  readonly beaconColorVISCIV6g?: THREE.Color;
  /** VISCIV.6j: architectural lighting layers, following the exact same night-side update. */
  readonly architecturalLightsVISCIV6j?: readonly OrbitalLightLayerVISCIV6j[];
  readonly orbitalTrafficVISCIV6k?: OrbitalTrafficVisualVISCIV6k;
  /** VISCIV.6m: shadowed metal, never artificial illumination. */
  readonly planetShadowVISCIV6m?: OrbitalPlanetShadowVISCIV6m;
}

export interface SystemSceneArtificialSatelliteMaterialBindingV1 {
  readonly material: THREE.MeshBasicMaterial | THREE.MeshStandardMaterial;
  readonly baseColor: THREE.Color;
  readonly role: 'body' | 'panel' | 'accent' | 'truss' | 'window';
}


/** HF1h: low-count orbital assets must remain visible under camera motion across
 * the scientific scene, the fiche and the local surface renderer. We therefore
 * disable frustum culling on the shared VISCIV renderables and ensure each
 * geometry owns valid static bounds. */
export function stabilizeOrbitalRenderabilityHF1h(root: THREE.Object3D): void {
  root.traverse(object => {
    if (object instanceof THREE.Mesh
      || object instanceof THREE.Line
      || object instanceof THREE.Points
      || object instanceof THREE.Sprite) {
      object.frustumCulled = false;
    }
    if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Points) {
      const geometry = object.geometry;
      if (geometry instanceof THREE.BufferGeometry) {
        if (!geometry.boundingSphere) geometry.computeBoundingSphere();
        if (!geometry.boundingBox) geometry.computeBoundingBox();
      }
    }
  });
}

export function supportsSystemSceneArtificialSatellitesV1(
  tier: Vida7CivilizationTier | null | undefined,
): tier is SystemSceneArtificialSatelliteTierV1 {
  return tier === 'ADVANCED' || tier === 'VERY_ADVANCED';
}

export function buildSystemSceneArtificialSatellitePlansV1(
  seedUint32: number,
  tier: SystemSceneArtificialSatelliteTierV1,
  planetRadiusScene: number,
): readonly SystemSceneArtificialSatellitePlanV1[] {
  const baseCount = tier === 'ADVANCED' ? 3 : 9;
  const extra = Math.floor(rand(seedUint32, 0x1001) * (tier === 'ADVANCED' ? 3 : 6));
  const count = baseCount + extra;
  const plans: SystemSceneArtificialSatellitePlanV1[] = [];
  const minRadius = tier === 'ADVANCED' ? 1.45 : 1.34;
  const maxRadius = tier === 'ADVANCED' ? 2.12 : 2.52;
  for (let i = 0; i < count; i++) {
    const shell01 = count <= 1 ? 0.5 : i / Math.max(1, count - 1);
    const shellNoise = rand(seedUint32, 0x1100 + i * 17);
    const radiusPlanetRadii = minRadius + (maxRadius - minRadius) * (0.16 + 0.84 * shell01) + 0.04 * (shellNoise - 0.5);
    const inclination = (0.03 + 0.18 * rand(seedUint32, 0x1200 + i * 17)) * Math.PI;
    const node = rand(seedUint32, 0x1201 + i * 17) * Math.PI * 2;
    const phase = rand(seedUint32, 0x1202 + i * 17) * Math.PI * 2;
    const direction = rand(seedUint32, 0x1203 + i * 17) < 0.82 ? 1 : -1;
    const angularSpeed = slowOrbitalVisualSpeedVISCIV6l(
      direction * (0.7 + 1.1 * rand(seedUint32, 0x1204 + i * 17))
        / Math.max(1.1, radiusPlanetRadii * radiusPlanetRadii),
      'SATELLITE',
    );
    const warmNetwork = tier === 'ADVANCED' && rand(seedUint32, 0x1300 + i * 13) < 0.34;
    const colorHex = warmNetwork
      ? (rand(seedUint32, 0x1301 + i * 13) < 0.5 ? '#ffd59a' : '#ffedc0')
      : (tier === 'VERY_ADVANCED'
          ? (rand(seedUint32, 0x1302 + i * 13) < 0.58 ? '#eaf6ff' : '#b9d9ff')
          : (rand(seedUint32, 0x1303 + i * 13) < 0.55 ? '#edf7ff' : '#c6e0ff'));
    const sceneRadius = radiusPlanetRadii * planetRadiusScene;
    const pointScaleScene = Math.max(sceneRadius * 0.018, planetRadiusScene * (tier === 'VERY_ADVANCED' ? 0.044 : 0.039));
    const lineOpacity01 = tier === 'VERY_ADVANCED' ? 0.24 : 0.18;
    plans.push(Object.freeze({
      orbitRadiusPlanetRadii: radiusPlanetRadii,
      inclinationRadians: inclination,
      ascendingNodeRadians: node,
      phaseRadians: phase,
      angularSpeedRadiansPerDay: angularSpeed,
      pointColorHex: colorHex,
      lineColorHex: colorHex,
      pointScaleScene,
      lineOpacity01,
    }));
  }
  return Object.freeze(plans);
}

/** Selection is derived only from the planet's canonical surface seed. */
export function buildSystemSceneOrbitalInfrastructureProfileV1(
  seedUint32: number,
  tier: SystemSceneArtificialSatelliteTierV1,
): SystemSceneOrbitalInfrastructureProfileV1 {
  if (tier !== 'VERY_ADVANCED') {
    return Object.freeze({
      profileId: 'MIXED',
      stationKinds: Object.freeze([]),
      ringKinds: Object.freeze([]),
    });
  }

  const candidates: readonly SystemSceneOrbitalInfrastructureProfileV1[] = [
    { profileId: 'INDUSTRIAL', stationKinds: ['INDUSTRIAL', 'INDUSTRIAL'], ringKinds: ['INDUSTRIAL'] },
    { profileId: 'HABITAT', stationKinds: ['HABITAT', 'HABITAT', 'HABITAT'], ringKinds: ['HABITAT', 'HABITAT'] },
    { profileId: 'MIXED', stationKinds: ['INDUSTRIAL', 'HABITAT'], ringKinds: ['INDUSTRIAL', 'HABITAT'] },
    { profileId: 'SINGLE_RING', stationKinds: ['HABITAT'], ringKinds: ['TRANSPORT'] },
    { profileId: 'DOUBLE_RING', stationKinds: ['HABITAT', 'HABITAT'], ringKinds: ['HABITAT', 'TRANSPORT'] },
    { profileId: 'TRIPLE_RING', stationKinds: ['PLATFORM', 'INDUSTRIAL'], ringKinds: ['TRANSPORT', 'HABITAT', 'INDUSTRIAL'] },
  ];
  const index = Math.min(
    candidates.length - 1,
    Math.floor(rand(seedUint32, 0x401a) * candidates.length),
  );
  const selected = candidates[index]!;
  return Object.freeze({
    profileId: selected.profileId,
    stationKinds: Object.freeze([...selected.stationKinds]),
    ringKinds: Object.freeze([...selected.ringKinds]),
  });
}

export function buildSystemSceneOrbitalStationPlansV1(
  seedUint32: number,
  tier: SystemSceneArtificialSatelliteTierV1,
  planetRadiusScene: number,
): readonly SystemSceneOrbitalStationPlanV1[] {
  const profile = buildSystemSceneOrbitalInfrastructureProfileV1(seedUint32, tier);
  const plans: SystemSceneOrbitalStationPlanV1[] = [];
  for (let i = 0; i < profile.stationKinds.length; i += 1) {
    const installationKind = profile.stationKinds[i]!;
    const share = (i + 1) / (profile.stationKinds.length + 1);
    const radiusPlanetRadii = 2.08 + share * 1.12 + 0.08 * (rand(seedUint32, 0x3100 + i * 11) - 0.5);
    const inclination = (0.04 + 0.12 * rand(seedUint32, 0x3200 + i * 11)) * Math.PI;
    const node = rand(seedUint32, 0x3201 + i * 11) * Math.PI * 2;
    const phase = rand(seedUint32, 0x3202 + i * 11) * Math.PI * 2;
    const direction = rand(seedUint32, 0x3203 + i * 11) < 0.9 ? 1 : -1;
    const angularSpeed = slowOrbitalVisualSpeedVISCIV6l(
      direction * (0.24 + 0.42 * rand(seedUint32, 0x3204 + i * 11))
        / Math.max(1.4, radiusPlanetRadii * radiusPlanetRadii),
      'STATION',
    );
    const palette = rand(seedUint32, 0x3300) < 0.5
      ? ['#a3b5c1', '#87aac3'] as const
      : ['#b5aa9c', '#b3a58c'] as const;
    const stationScaleScene = Math.max(planetRadiusScene * 0.105, radiusPlanetRadii * planetRadiusScene * 0.027);
    plans.push(Object.freeze({
      installationKind,
      orbitRadiusPlanetRadii: radiusPlanetRadii,
      inclinationRadians: inclination,
      ascendingNodeRadians: node,
      phaseRadians: phase,
      angularSpeedRadiansPerDay: angularSpeed,
      hullColorHex: palette[0],
      lineColorHex: palette[1],
      stationScaleScene: installationKind === 'PLATFORM' ? stationScaleScene * 0.87 : stationScaleScene,
      lineOpacity01: 0.27,
    }));
  }
  return Object.freeze(plans);
}

export function buildSystemSceneOrbitalRingPlansV1(
  seedUint32: number,
  tier: SystemSceneArtificialSatelliteTierV1,
): readonly SystemSceneOrbitalRingPlanV1[] {
  const profile = buildSystemSceneOrbitalInfrastructureProfileV1(seedUint32, tier);
  const colors = rand(seedUint32, 0x4400) < 0.5
    ? ['#abbfdb', '#d4efff'] as const
    : ['#c5baa5', '#ffdeb4'] as const;
  const planeInclination = (0.08 + 0.06 * rand(seedUint32, 0x4402)) * Math.PI;
  const planeNode = rand(seedUint32, 0x4403) * Math.PI * 2;
  const ringCount = profile.ringKinds.length;
  const baseRadius = 1.74 + 0.06 * rand(seedUint32, 0x4401);
  const radialSpacing = 0.62 + 0.10 * rand(seedUint32, 0x4406) + (ringCount >= 3 ? 0.04 : 0);
  // VISCIV.6h — an individual visual plane per ring, using the SAME canonical seed.
  // The first ring (and all single-ring profiles) keeps its VISCIV.6g plane exactly.
  // Multiple rings alternate modest inclinations/nodes, producing a deliberate
  // crossed silhouette. Disjoint radial shells remain the geometric clearance
  // constraint: even tilted planes cannot make rings with different shell radii
  // intersect. No change to stations, moons, astronomy or persisted CT-0 data.
  const degreeToRadian = Math.PI / 180;
  return Object.freeze(profile.ringKinds.map((ringKind, index) => {
    const planeSign = index === 1 ? 1 : -1;
    const inclinationOffset = index === 0 ? 0
      : planeSign * (7.0 + 3.0 * rand(seedUint32, 0x6600 + index * 13)) * degreeToRadian;
    const nodeOffset = index === 0 ? 0
      : planeSign * (7.0 + 4.0 * rand(seedUint32, 0x6601 + index * 13)) * degreeToRadian;
    return Object.freeze({
      orbitRadiusPlanetRadii: baseRadius + index * radialSpacing + 0.05 * (rand(seedUint32, 0x4407 + index) - 0.5),
      inclinationRadians: planeInclination + inclinationOffset,
      ascendingNodeRadians: index === 0 ? planeNode : (planeNode + nodeOffset + 2 * Math.PI) % (2 * Math.PI),
      phaseRadians: rand(seedUint32, 0x4404 + index) * Math.PI * 2,
      angularSpeedRadiansPerDay: 0.013 + 0.022 * rand(seedUint32, 0x4405 + index),
      ringKind,
      structureColorHex: ringKind === 'INDUSTRIAL' ? '#8d9fab' : colors[0],
      moduleColorHex: ringKind === 'INDUSTRIAL' ? '#d2aa76' : colors[1],
      moduleCount: ringKind === 'HABITAT' ? (ringCount >= 3 ? 20 : 18)
        : ringKind === 'INDUSTRIAL' ? (ringCount >= 3 ? 22 : 18)
        : (ringCount >= 3 ? 14 : 12),
      structuralThicknessFactor: (ringKind === 'INDUSTRIAL' ? 1.50 : ringKind === 'HABITAT' ? 1.22 : 0.85)
        * (0.9 + 0.2 * rand(seedUint32, 0x5501 + index * 7)),
      bandWidthPlanetRadii: (ringKind === 'INDUSTRIAL' ? 0.23 : ringKind === 'HABITAT' ? 0.18 : 0.10)
        * (0.9 + 0.2 * rand(seedUint32, 0x5511 + index * 7)),
    });
  }));
}

export function createSystemSceneArtificialSatelliteVisualV1(
  plan: SystemSceneArtificialSatellitePlanV1,
  seedUint32: number,
): SystemSceneArtificialSatelliteVisualV1 {
  const group = new THREE.Group();
  const materials: SystemSceneArtificialSatelliteMaterialBindingV1[] = [];
  const resources: Array<{ dispose(): void }> = [];

  const panelColor = new THREE.Color(0x47698a);
  const bodyColor = new THREE.Color(0xa2b2c2);
  const accentColor = new THREE.Color(plan.pointColorHex);
  const baseScale = plan.pointScaleScene;
  const busWidth = baseScale * lerp(0.92, 1.14, rand(seedUint32, 0x2001));
  const busHeight = baseScale * lerp(0.42, 0.56, rand(seedUint32, 0x2002));
  const busDepth = baseScale * lerp(0.34, 0.46, rand(seedUint32, 0x2003));
  const panelHalfSpan = baseScale * lerp(1.05, 1.48, rand(seedUint32, 0x2004));
  const panelWidth = baseScale * lerp(0.78, 1.18, rand(seedUint32, 0x2005));
  const panelHeight = baseScale * lerp(0.22, 0.30, rand(seedUint32, 0x2006));
  const mastHeight = baseScale * lerp(0.48, 0.72, rand(seedUint32, 0x2007));
  const mastThickness = baseScale * 0.08;

  const bodyGeometry = new THREE.BoxGeometry(busWidth, busHeight, busDepth);
  const bodyMaterial = createOpaqueMaterial(bodyColor);
  const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
  group.add(bodyMesh);
  resources.push(bodyGeometry, bodyMaterial);
  materials.push(Object.freeze({ material: bodyMaterial, baseColor: bodyColor.clone(), role: 'body' }));

  const panelGeometry = new THREE.BoxGeometry(panelWidth, panelHeight, baseScale * 0.06);
  const panelMaterial = createOpaqueMaterial(panelColor);
  const leftPanel = new THREE.Mesh(panelGeometry, panelMaterial);
  leftPanel.position.set(-panelHalfSpan, 0, 0);
  const rightPanel = new THREE.Mesh(panelGeometry, panelMaterial);
  rightPanel.position.set(panelHalfSpan, 0, 0);
  group.add(leftPanel, rightPanel);
  resources.push(panelGeometry, panelMaterial);
  materials.push(Object.freeze({ material: panelMaterial, baseColor: panelColor.clone(), role: 'panel' }));

  const mastGeometry = new THREE.BoxGeometry(mastThickness, mastHeight, mastThickness);
  const mastMaterial = createOpaqueMaterial(accentColor);
  const mast = new THREE.Mesh(mastGeometry, mastMaterial);
  mast.position.set(0, busHeight * 0.5 + mastHeight * 0.36, 0);
  group.add(mast);
  resources.push(mastGeometry, mastMaterial);
  materials.push(Object.freeze({ material: mastMaterial, baseColor: accentColor.clone(), role: 'accent' }));

  const wingRoll = (rand(seedUint32, 0x2010) - 0.5) * 0.22;
  leftPanel.rotation.z = wingRoll;
  rightPanel.rotation.z = wingRoll;
  group.rotation.z = rand(seedUint32, 0x2011) * Math.PI * 2;
  group.rotation.y = (rand(seedUint32, 0x2012) - 0.5) * 0.35;

  addOrbitalEngineeringDetailV5(group, materials, resources, 'SATELLITE', baseScale, seedUint32);
  finishOrbitalMaterialsV5(materials, resources, seedUint32);
  addSecondaryHullLightsHF2(group, resources, seedUint32, [
    { x: 0, y: 0, z: 0, w: busWidth, h: busHeight, d: busDepth },
  ], 'SATELLITE');
  group.scale.setScalar(ORBITAL_SECONDARY_VISUAL_SCALE);
  stabilizeOrbitalRenderabilityHF1h(group);

  return Object.freeze({
    group,
    materials: Object.freeze(materials),
    resources: Object.freeze(resources),
  });
}

export function createSystemSceneOrbitalStationVisualV1(
  plan: SystemSceneOrbitalStationPlanV1,
  seedUint32: number,
): SystemSceneArtificialSatelliteVisualV1 {
  if (plan.installationKind === 'HABITAT' || plan.installationKind === 'PLATFORM') {
    return createSpecializedOrbitalStationVisualV1(plan, seedUint32);
  }
  const group = new THREE.Group();
  const materials: SystemSceneArtificialSatelliteMaterialBindingV1[] = [];
  const resources: Array<{ dispose(): void }> = [];

  const baseScale = plan.stationScaleScene;
  const hullColor = new THREE.Color(plan.hullColorHex);
  const trussColor = new THREE.Color('#788c9e');
  const panelColor = new THREE.Color('#496c9d');
  const windowColor = new THREE.Color('#9fc4da');
  const accentColor = new THREE.Color('#a48e77');

  const spineLength = baseScale * lerp(2.6, 3.3, rand(seedUint32, 0x4001));
  const spineHeight = baseScale * lerp(0.34, 0.48, rand(seedUint32, 0x4002));
  const spineDepth = baseScale * lerp(0.26, 0.38, rand(seedUint32, 0x4003));
  const spineGeometry = new THREE.BoxGeometry(spineLength, spineHeight, spineDepth);
  const spineMaterial = createOpaqueMaterial(hullColor);
  const spine = new THREE.Mesh(spineGeometry, spineMaterial);
  group.add(spine);
  resources.push(spineGeometry, spineMaterial);
  materials.push(Object.freeze({ material: spineMaterial, baseColor: hullColor.clone(), role: 'body' }));

  const hubWidth = baseScale * lerp(0.72, 0.94, rand(seedUint32, 0x4004));
  const hubHeight = baseScale * lerp(0.56, 0.74, rand(seedUint32, 0x4005));
  const hubDepth = baseScale * lerp(0.44, 0.60, rand(seedUint32, 0x4006));
  const hubGeometry = new THREE.BoxGeometry(hubWidth, hubHeight, hubDepth);
  const hubMaterial = createOpaqueMaterial(hullColor.clone().multiplyScalar(0.96));
  const hub = new THREE.Mesh(hubGeometry, hubMaterial);
  hub.position.set(0, 0, 0);
  group.add(hub);
  resources.push(hubGeometry, hubMaterial);
  materials.push(Object.freeze({ material: hubMaterial, baseColor: hubMaterial.color.clone(), role: 'body' }));

  const armLength = baseScale * lerp(1.15, 1.48, rand(seedUint32, 0x4007));
  const armThickness = baseScale * 0.10;
  const armGeometry = new THREE.BoxGeometry(armThickness, armLength, armThickness);
  const armMaterial = createOpaqueMaterial(trussColor);
  const armLeft = new THREE.Mesh(armGeometry, armMaterial);
  armLeft.position.set(-spineLength * 0.18, 0, 0);
  const armRight = new THREE.Mesh(armGeometry, armMaterial);
  armRight.position.set(spineLength * 0.18, 0, 0);
  group.add(armLeft, armRight);
  resources.push(armGeometry, armMaterial);
  materials.push(Object.freeze({ material: armMaterial, baseColor: trussColor.clone(), role: 'truss' }));

  const dockWidth = baseScale * lerp(0.72, 0.92, rand(seedUint32, 0x4008));
  const dockHeight = baseScale * lerp(0.22, 0.30, rand(seedUint32, 0x4009));
  const dockDepth = baseScale * lerp(0.22, 0.30, rand(seedUint32, 0x4010));
  const dockGeometry = new THREE.BoxGeometry(dockWidth, dockHeight, dockDepth);
  const dockMaterial = createOpaqueMaterial(accentColor);
  const dockTop = new THREE.Mesh(dockGeometry, dockMaterial);
  dockTop.position.set(-spineLength * 0.18, armLength * 0.54, 0);
  const dockBottom = new THREE.Mesh(dockGeometry, dockMaterial);
  dockBottom.position.set(spineLength * 0.18, -armLength * 0.54, 0);
  group.add(dockTop, dockBottom);
  resources.push(dockGeometry, dockMaterial);
  materials.push(Object.freeze({ material: dockMaterial, baseColor: accentColor.clone(), role: 'accent' }));

  const panelGeometry = new THREE.BoxGeometry(baseScale * 0.92, baseScale * 0.18, baseScale * 0.06);
  const panelMaterial = createOpaqueMaterial(panelColor);
  const leftPanel = new THREE.Mesh(panelGeometry, panelMaterial);
  leftPanel.position.set(-spineLength * 0.52, 0, 0);
  const rightPanel = new THREE.Mesh(panelGeometry, panelMaterial);
  rightPanel.position.set(spineLength * 0.52, 0, 0);
  group.add(leftPanel, rightPanel);
  resources.push(panelGeometry, panelMaterial);
  materials.push(Object.freeze({ material: panelMaterial, baseColor: panelColor.clone(), role: 'panel' }));

  const windowGeometry = new THREE.BoxGeometry(baseScale * 0.48, baseScale * 0.10, baseScale * 0.03);
  const windowMaterial = createOpaqueMaterial(windowColor);
  const windows = new THREE.Mesh(windowGeometry, windowMaterial);
  windows.position.set(0, spineHeight * 0.08, hubDepth * 0.55);
  group.add(windows);
  resources.push(windowGeometry, windowMaterial);
  materials.push(Object.freeze({ material: windowMaterial, baseColor: windowColor.clone(), role: 'window' }));

  group.rotation.z = rand(seedUint32, 0x4011) * Math.PI * 2;
  group.rotation.y = (rand(seedUint32, 0x4012) - 0.5) * 0.2;

  addOrbitalEngineeringDetailV5(group, materials, resources, 'INDUSTRIAL', baseScale, seedUint32);
  finishOrbitalMaterialsV5(materials, resources, seedUint32);
  addSecondaryHullLightsHF2(group, resources, seedUint32, [
    { x: 0, y: 0, z: 0, w: hubWidth, h: hubHeight, d: hubDepth },
    { x: dockTop.position.x, y: dockTop.position.y, z: 0, w: dockWidth, h: dockHeight, d: dockDepth },
    { x: dockBottom.position.x, y: dockBottom.position.y, z: 0, w: dockWidth, h: dockHeight, d: dockDepth },
  ], 'INDUSTRIAL');
  group.scale.setScalar(ORBITAL_SECONDARY_VISUAL_SCALE);
  stabilizeOrbitalRenderabilityHF1h(group);

  return Object.freeze({
    group,
    materials: Object.freeze(materials),
    resources: Object.freeze(resources),
  });
}

/** Planet-centred orbital ring, distinct from the thin satellite orbit guides. */
export function createSystemSceneOrbitalRingVisualV1(
  plan: SystemSceneOrbitalRingPlanV1,
  planetRadiusScene: number,
): SystemSceneOrbitalRingVisualV1 {
  const root = new THREE.Group();
  root.name = `Artificial ${plan.ringKind.toLowerCase()} ring`;
  root.rotation.z = plan.ascendingNodeRadians;
  root.rotation.x = plan.inclinationRadians;
  const rotor = new THREE.Group();
  rotor.name = 'Artificial ring rotor';
  root.add(rotor);
  const materials: SystemSceneArtificialSatelliteMaterialBindingV1[] = [];
  const resources: { dispose(): void }[] = [];
  const radius = planetRadiusScene * plan.orbitRadiusPlanetRadii;
  const segments = 96;
  const arcLength = (2 * Math.PI * radius) / segments;
  const beamThickness = Math.max(planetRadiusScene * 0.012, radius * 0.007)
    * (plan.structuralThicknessFactor ?? 1);
  const trussColor = new THREE.Color(plan.structureColorHex);
  const beamMaterial = createOpaqueMaterial(trussColor);
  const beamGeometry = new THREE.BoxGeometry(beamThickness, beamThickness, arcLength * 0.94);
  const beams = new THREE.InstancedMesh(beamGeometry, beamMaterial, segments);
  beams.name = 'Segmented structural ring';
  const temp = new THREE.Object3D();
  for (let i = 0; i < segments; i += 1) {
    const angle = (i / segments) * Math.PI * 2;
    temp.position.set(radius * Math.cos(angle), 0, radius * Math.sin(angle));
    temp.rotation.set(0, -angle, 0);
    temp.updateMatrix();
    beams.setMatrixAt(i, temp.matrix);
  }
  beams.instanceMatrix.needsUpdate = true;
  rotor.add(beams);
  resources.push(beamGeometry, beamMaterial);
  materials.push(Object.freeze({ material: beamMaterial, baseColor: trussColor.clone(), role: 'truss' }));

  const modulesColor = new THREE.Color(plan.moduleColorHex);
  const moduleMaterial = createOpaqueMaterial(modulesColor);
  const moduleWidth = planetRadiusScene * (plan.ringKind === 'HABITAT' ? 0.10
    : plan.ringKind === 'INDUSTRIAL' ? 0.093 : 0.055);
  const moduleHeight = planetRadiusScene * (plan.ringKind === 'HABITAT' ? 0.066
    : plan.ringKind === 'INDUSTRIAL' ? 0.076 : 0.031);
  const moduleGeometry = new THREE.BoxGeometry(moduleWidth, moduleHeight, moduleWidth * 1.5);
  const modules = new THREE.InstancedMesh(moduleGeometry, moduleMaterial, plan.moduleCount);
  modules.name = plan.ringKind === 'HABITAT' ? 'Ring residential modules'
    : plan.ringKind === 'INDUSTRIAL' ? 'Ring industrial gantries' : 'Ring transfer platforms';
  for (let i = 0; i < plan.moduleCount; i += 1) {
    const angle = (i / plan.moduleCount) * Math.PI * 2;
    temp.position.set(radius * Math.cos(angle), 0, radius * Math.sin(angle));
    temp.rotation.set(0, -angle, 0);
    temp.updateMatrix();
    modules.setMatrixAt(i, temp.matrix);
  }
  modules.instanceMatrix.needsUpdate = true;
  rotor.add(modules);
  resources.push(moduleGeometry, moduleMaterial);
  materials.push(Object.freeze({ material: moduleMaterial, baseColor: modulesColor.clone(), role:
    plan.ringKind === 'HABITAT' ? 'window' : plan.ringKind === 'INDUSTRIAL' ? 'body' : 'accent' }));

  const ringSeed = Math.round(plan.orbitRadiusPlanetRadii * 65536) ^ Math.round(plan.ascendingNodeRadians * 8192);
  addOrbitalRingEngineeringDetailV5(rotor, materials, resources, radius, beamThickness, ringSeed);
  finishOrbitalMaterialsV5(materials, resources, ringSeed);

  // VISCIV.6g: separate rails and bracing make each ring's width legible.
  // All additions are instanced: bounded GPU draw calls, no per-segment meshes.
  const widthScene = (plan.bandWidthPlanetRadii ?? 0.13) * planetRadiusScene;
  const architecturalGroup = new THREE.Group();
  architecturalGroup.name = 'VISCIV6g orbital ring architectural band';
  const railMaterial = createOpaqueMaterial(
    new THREE.Color(plan.ringKind === 'INDUSTRIAL' ? '#718496'
      : plan.ringKind === 'HABITAT' ? '#adbdc8' : '#8ca9c5'),
  );
  const railCount = plan.ringKind === 'TRANSPORT' ? 1 : 2;
  for (let rail = 0; rail < railCount; rail++) {
    const railRadius = radius + (railCount === 1 ? widthScene * 0.46
      : (rail === 0 ? -0.5 : 0.5) * widthScene);
    const geometry = new THREE.BoxGeometry(beamThickness * 0.82, beamThickness * 0.68,
      (2 * Math.PI * railRadius / segments) * 0.94);
    const batch = new THREE.InstancedMesh(geometry, railMaterial, segments);
    batch.name = 'VISCIV6g orbital ring rail';
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      temp.position.set(railRadius * Math.cos(angle), 0, railRadius * Math.sin(angle));
      temp.rotation.set(0, -angle, 0);
      temp.updateMatrix();
      batch.setMatrixAt(i, temp.matrix);
    }
    batch.instanceMatrix.needsUpdate = true;
    architecturalGroup.add(batch);
    resources.push(geometry);
  }
  resources.push(railMaterial);
  materials.push(Object.freeze({ material: railMaterial, baseColor: railMaterial.color.clone(), role: 'truss' }));

  if (railCount === 2) {
    const braceCount = plan.ringKind === 'INDUSTRIAL' ? 48 : 32;
    const braceGeometry = new THREE.BoxGeometry(widthScene, beamThickness * 0.65, beamThickness * 1.25);
    const braceMaterial = createOpaqueMaterial(new THREE.Color('#62788b'));
    const braces = new THREE.InstancedMesh(braceGeometry, braceMaterial, braceCount);
    braces.name = 'VISCIV6g radial industrial or habitat crossbraces';
    for (let i = 0; i < braceCount; i++) {
      const angle = (i / braceCount) * Math.PI * 2;
      temp.position.set(radius * Math.cos(angle), 0, radius * Math.sin(angle));
      temp.rotation.set(0, -angle, 0);
      temp.updateMatrix();
      braces.setMatrixAt(i, temp.matrix);
    }
    braces.instanceMatrix.needsUpdate = true;
    architecturalGroup.add(braces);
    resources.push(braceGeometry, braceMaterial);
    materials.push(Object.freeze({ material: braceMaterial, baseColor: braceMaterial.color.clone(), role: 'truss' }));
  }
  rotor.add(architecturalGroup);

  const monumentalGroup = addMonumentalOrbitalArchitectureVISCIV6i(
    plan, planetRadiusScene, radius, widthScene, beamThickness, materials, resources,
  );
  rotor.add(monumentalGroup);

  const architecturalLights = createOrbitalArchitecturalLightsVISCIV6j(plan, planetRadiusScene);
  rotor.add(architecturalLights.group);
  resources.push(...architecturalLights.resources);
  const faceLightsHF1f = createOrbitalStructuralFaceLightsHF1f(rotor);
  rotor.add(faceLightsHF1f.group);
  resources.push(...faceLightsHF1f.resources);

  // VISCIV.6k: actual moving traffic follows this ring's local orbital plane.
  const orbitalTraffic = createOrbitalTrafficVisualVISCIV6k(plan, planetRadiusScene);
  rotor.add(orbitalTraffic.group);
  resources.push(...orbitalTraffic.resources);

  // Tiny opaque beacons; BasicMaterial stays visible on the dark hemisphere,
  // while per-instance colors are updated from real scene stellar directions.
  const beaconCount = plan.ringKind === 'HABITAT' ? 56
    : plan.ringKind === 'INDUSTRIAL' ? 40 : 32;
  const beaconColor = new THREE.Color(plan.ringKind === 'INDUSTRIAL' ? '#ffcf8c'
    : plan.ringKind === 'HABITAT' ? '#b5e6ff' : '#9dbdff');
  const beaconGeometry = new THREE.BoxGeometry(
    planetRadiusScene * (plan.ringKind === 'HABITAT' ? 0.024 : 0.018),
    planetRadiusScene * 0.012, planetRadiusScene * 0.025,
  );
  const beaconMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const beacons = new THREE.InstancedMesh(beaconGeometry, beaconMaterial, beaconCount);
  beacons.name = 'VISCIV6g nocturnal orbital beacons';
  const beaconRadials: THREE.Vector3[] = [];
  for (let i = 0; i < beaconCount; i++) {
    const angle = (i / beaconCount) * Math.PI * 2;
    const radial = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
    beaconRadials.push(radial);
    temp.position.copy(radial).multiplyScalar(radius);
    temp.position.y = beamThickness * 0.92;
    temp.rotation.set(0, -angle, 0);
    temp.updateMatrix();
    beacons.setMatrixAt(i, temp.matrix);
    beacons.setColorAt(i, beaconColor.clone().multiplyScalar(0.015));
  }
  beacons.instanceMatrix.needsUpdate = true;
  if (beacons.instanceColor) beacons.instanceColor.needsUpdate = true;
  const beaconGroup = new THREE.Group();
  beaconGroup.name = 'VISCIV6g night-beacon instances';
  beaconGroup.add(beacons);
  rotor.add(beaconGroup);
  resources.push(beaconGeometry, beaconMaterial);

  // VISCIV.6m: bind static metal instances once; exclude moving traffic and
  // self-lit architectural layers. Shared by the system scene and planet fiche.
  const planetShadow = createOrbitalPlanetShadowVISCIV6m(
    root, rotor, planetRadiusScene, orbitalTraffic.group,
  );
  resources.push(...planetShadow.batches.map(batch => batch.mesh));
  stabilizeOrbitalRenderabilityHF1h(root);

  return Object.freeze({ group: root, rotationPivot: rotor, materials: Object.freeze(materials),
    resources: Object.freeze(resources), nightBeaconsVISCIV6g: beacons,
    beaconRadialsVISCIV6g: Object.freeze(beaconRadials), beaconColorVISCIV6g: beaconColor,
    architecturalLightsVISCIV6j: Object.freeze([...architecturalLights.layers, ...faceLightsHF1f.layers]),
    orbitalTrafficVISCIV6k: orbitalTraffic,
    planetShadowVISCIV6m: planetShadow });
}

/** VISCIV.6k shared animation clock for both system scene and body fiche. */
export function updateOrbitalRingTrafficVISCIV6k(
  visual: SystemSceneOrbitalRingVisualV1,
  simulationDay: number,
): void {
  if (visual.orbitalTrafficVISCIV6k) {
    updateOrbitalTrafficVISCIV6k(visual.orbitalTrafficVISCIV6k, simulationDay);
  }
}

/**
 * VISCIV.6g: light only the orbital segments facing away from the stars.
 * This updates instance colors, not planetary biology, research or orbital positions.
 * Geometry and materials are shared; no new GPU objects are allocated per frame.
 */
export function updateOrbitalRingNightLightsVISCIV6g(
  visual: SystemSceneOrbitalRingVisualV1,
  stellarSources: readonly Readonly<{ direction: THREE.Vector3; weight: number }>[],
): void {
  // Physical occlusion of opaque orbital structures is independent of the
  // city's artificial lights and uses the same simulated stellar directions.
  if (visual.planetShadowVISCIV6m) {
    updateOrbitalPlanetShadowVISCIV6m(
      visual.planetShadowVISCIV6m, visual.group, visual.rotationPivot, stellarSources,
    );
  }
  const beacons = visual.nightBeaconsVISCIV6g;
  const radials = visual.beaconRadialsVISCIV6g;
  const baseColor = visual.beaconColorVISCIV6g;
  if (!beacons || !radials || !baseColor) return;
  visual.rotationPivot.updateWorldMatrix(true, false);
  const quaternion = new THREE.Quaternion();
  visual.rotationPivot.getWorldQuaternion(quaternion);
  const worldRadial = new THREE.Vector3();
  const color = new THREE.Color();
  for (let i = 0; i < radials.length; i++) {
    worldRadial.copy(radials[i]!).applyQuaternion(quaternion);
    let nightWeight = 0;
    let totalWeight = 0;
    for (const source of stellarSources) {
      if (!(source.weight > 0) || source.direction.lengthSq() < 1e-9) continue;
      const dot = worldRadial.dot(source.direction) / Math.sqrt(source.direction.lengthSq());
      const night = THREE.MathUtils.clamp((0.12 - dot) / 0.50, 0, 1);
      nightWeight += source.weight * night;
      totalWeight += source.weight;
    }
    const illumination = totalWeight > 0 ? nightWeight / totalWeight : 0;
    // A slight dusk glow is intentional, but daytime structures remain metallic.
    const intensity = 0.012 + 0.38 * illumination;
    beacons.setColorAt(i, color.copy(baseColor).multiplyScalar(intensity));
  }
  if (beacons.instanceColor) beacons.instanceColor.needsUpdate = true;
  if (visual.architecturalLightsVISCIV6j) {
    updateOrbitalArchitecturalNightLightsVISCIV6j(
      visual.architecturalLightsVISCIV6j, quaternion, stellarSources,
    );
  }
}

function addMonumentalOrbitalArchitectureVISCIV6i(
  plan: SystemSceneOrbitalRingPlanV1,
  planetRadiusScene: number,
  radius: number,
  widthScene: number,
  beamThickness: number,
  materials: SystemSceneArtificialSatelliteMaterialBindingV1[],
  resources: { dispose(): void }[],
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'VISCIV6i monumental orbital superstructure';
  addMonumentalDeckLevelsVISCIV6i(root, plan, planetRadiusScene, radius, widthScene, beamThickness, materials, resources);
  addMonumentalNodesVISCIV6i(root, plan, planetRadiusScene, radius, widthScene, beamThickness, materials, resources);
  switch (plan.ringKind) {
    case 'HABITAT':
      addHabitatDistrictsVISCIV6i(root, planetRadiusScene, radius, widthScene, beamThickness, materials, resources);
      break;
    case 'INDUSTRIAL':
      addIndustrialShipyardsVISCIV6i(root, planetRadiusScene, radius, widthScene, beamThickness, materials, resources);
      break;
    case 'TRANSPORT':
      addTransportCorridorsVISCIV6i(root, planetRadiusScene, radius, widthScene, beamThickness, materials, resources);
      break;
  }
  return root;
}

function addMonumentalDeckLevelsVISCIV6i(
  parent: THREE.Group,
  plan: SystemSceneOrbitalRingPlanV1,
  planetRadiusScene: number,
  radius: number,
  widthScene: number,
  beamThickness: number,
  materials: SystemSceneArtificialSatelliteMaterialBindingV1[],
  resources: { dispose(): void }[],
): void {
  const group = new THREE.Group();
  group.name = 'VISCIV6i deck levels';
  const deckColor = new THREE.Color(plan.ringKind === 'INDUSTRIAL' ? '#75899a'
    : plan.ringKind === 'HABITAT' ? '#b3c2ce' : '#89a9c5');
  // VISCIV.6i.a: actual architectural relief, not merely relaxed tests.
  // All dimensions are in planet radii and remain inside the 6h radial shells.
  // The former ranges were too flat to fulfil the monumental silhouette contract.
  const deckLevels = plan.ringKind === 'INDUSTRIAL'
    ? [-0.14, -0.05, 0.05, 0.14]
    : plan.ringKind === 'HABITAT'
      ? [-0.115, -0.035, 0.035, 0.115]
      : [-0.085, 0, 0.085];
  const lateralOffsets = plan.ringKind === 'TRANSPORT'
    ? [0]
    : [-widthScene * 0.36, widthScene * 0.36];
  for (const yFactor of deckLevels) {
    for (const radialOffset of lateralOffsets) {
      addOrbitalBoxBandVISCIV6i({
        parent: group,
        name: 'VISCIV6i monumental deck band',
        count: 96,
        radius: radius + radialOffset,
        y: yFactor * planetRadiusScene,
        width: Math.max(widthScene * (plan.ringKind === 'INDUSTRIAL' ? 0.82 : 0.70), beamThickness * 1.9),
        height: beamThickness * (plan.ringKind === 'INDUSTRIAL' ? 1.25 : 0.92),
        depth: ((2 * Math.PI * Math.max(0.01, radius + radialOffset)) / 96) * 0.91,
        color: deckColor,
        role: 'body',
        resources,
        materials,
        geometryFactory: (w, h, d) => new THREE.BoxGeometry(w, h, d),
      });
    }
  }

  // Connect the separated decks with load-bearing vertical towers.
  // Instances share just one geometry/material per radial lane, preventing
  // the new height from looking like disconnected floating concentric strips.
  const deckSpan = (deckLevels[deckLevels.length - 1]! - deckLevels[0]!) * planetRadiusScene;
  const supportsColor = new THREE.Color(plan.ringKind === 'INDUSTRIAL' ? '#697f91'
    : plan.ringKind === 'HABITAT' ? '#8fa6b9' : '#7b9db9');
  for (const radialOffset of lateralOffsets) {
    addOrbitalBoxBandVISCIV6i({
      parent: group,
      name: 'VISCIV6ia interdeck structural pylons',
      count: plan.ringKind === 'INDUSTRIAL' ? 48 : plan.ringKind === 'HABITAT' ? 40 : 32,
      radius: radius + radialOffset,
      y: (deckLevels[0]! + deckLevels[deckLevels.length - 1]!) * 0.5 * planetRadiusScene,
      width: Math.max(beamThickness * 1.45, widthScene * 0.13),
      height: deckSpan + beamThickness * 0.45,
      depth: Math.max(beamThickness * 1.25, planetRadiusScene * 0.026),
      color: supportsColor,
      role: 'truss',
      resources,
      materials,
      geometryFactory: (w, h, d) => new THREE.BoxGeometry(w, h, d),
    });
  }
  parent.add(group);
}

function addMonumentalNodesVISCIV6i(
  parent: THREE.Group,
  plan: SystemSceneOrbitalRingPlanV1,
  planetRadiusScene: number,
  radius: number,
  widthScene: number,
  beamThickness: number,
  materials: SystemSceneArtificialSatelliteMaterialBindingV1[],
  resources: { dispose(): void }[],
): void {
  const group = new THREE.Group();
  group.name = 'VISCIV6i great orbital nodes';
  const nodeCount = plan.ringKind === 'TRANSPORT' ? 6 : plan.ringKind === 'HABITAT' ? 8 : 10;
  const hubColor = new THREE.Color(plan.ringKind === 'INDUSTRIAL' ? '#8f9faa' : '#aebdca');
  const hubWidth = widthScene * (plan.ringKind === 'INDUSTRIAL' ? 1.4 : 1.15);
  addOrbitalBoxBandVISCIV6i({
    parent: group,
    name: 'VISCIV6i monumental node hubs',
    count: nodeCount,
    radius,
    y: beamThickness * (plan.ringKind === 'TRANSPORT' ? 0.85 : 1.15),
    width: hubWidth,
    height: beamThickness * (plan.ringKind === 'INDUSTRIAL' ? 3.1 : 2.4),
    depth: planetRadiusScene * (plan.ringKind === 'TRANSPORT' ? 0.14 : 0.20),
    color: hubColor,
    role: 'body',
    resources,
    materials,
    geometryFactory: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  });
  addOrbitalBoxBandVISCIV6i({
    parent: group,
    name: 'VISCIV6i monumental node spires',
    count: nodeCount,
    radius,
    y: beamThickness * (plan.ringKind === 'TRANSPORT' ? 2.1 : 2.7),
    width: planetRadiusScene * 0.04,
    height: beamThickness * (plan.ringKind === 'INDUSTRIAL' ? 4.3 : 3.6),
    depth: planetRadiusScene * 0.04,
    color: new THREE.Color('#6f8496'),
    role: 'truss',
    resources,
    materials,
    geometryFactory: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  });
  parent.add(group);
}

function addHabitatDistrictsVISCIV6i(
  parent: THREE.Group,
  planetRadiusScene: number,
  radius: number,
  widthScene: number,
  beamThickness: number,
  materials: SystemSceneArtificialSatelliteMaterialBindingV1[],
  resources: { dispose(): void }[],
): void {
  const group = new THREE.Group();
  group.name = 'VISCIV6i habitat districts';
  const districtCount = 28;
  addOrbitalBoxBandVISCIV6i({
    parent: group,
    name: 'VISCIV6i habitat arcologies',
    count: districtCount,
    radius: radius,
    y: beamThickness * 2.05,
    width: widthScene * 0.36,
    height: beamThickness * 3.4,
    depth: planetRadiusScene * 0.12,
    color: new THREE.Color('#c7d7e4'),
    role: 'body',
    resources,
    materials,
    geometryFactory: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  });
  addOrbitalBoxBandVISCIV6i({
    parent: group,
    name: 'VISCIV6i habitat domes',
    count: 20,
    radius: radius - widthScene * 0.18,
    y: beamThickness * 2.25,
    width: planetRadiusScene * 0.09,
    height: planetRadiusScene * 0.05,
    depth: planetRadiusScene * 0.09,
    color: new THREE.Color('#98c7e8'),
    role: 'window',
    resources,
    materials,
    geometryFactory: (w, h, d) => new THREE.SphereGeometry(w * 0.5, 10, 8),
  });
  addOrbitalBoxBandVISCIV6i({
    parent: group,
    name: 'VISCIV6i habitat skybridges',
    count: districtCount,
    radius: radius + widthScene * 0.18,
    y: beamThickness * 1.45,
    width: widthScene * 0.22,
    height: beamThickness * 0.72,
    depth: planetRadiusScene * 0.18,
    color: new THREE.Color('#8aa1b5'),
    role: 'panel',
    resources,
    materials,
    geometryFactory: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  });
  parent.add(group);
}

function addIndustrialShipyardsVISCIV6i(
  parent: THREE.Group,
  planetRadiusScene: number,
  radius: number,
  widthScene: number,
  beamThickness: number,
  materials: SystemSceneArtificialSatelliteMaterialBindingV1[],
  resources: { dispose(): void }[],
): void {
  const group = new THREE.Group();
  group.name = 'VISCIV6i industrial shipyards';
  const dockCount = 16;
  addOrbitalBoxBandVISCIV6i({
    parent: group,
    name: 'VISCIV6i industrial drydocks',
    count: dockCount,
    radius: radius + widthScene * 0.56,
    y: beamThickness * 1.35,
    width: widthScene * 0.95,
    height: beamThickness * 1.25,
    depth: planetRadiusScene * 0.28,
    color: new THREE.Color('#899ba9'),
    role: 'body',
    resources,
    materials,
    geometryFactory: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  });
  addOrbitalBoxBandVISCIV6i({
    parent: group,
    name: 'VISCIV6i industrial gantries',
    count: dockCount,
    radius: radius + widthScene * 0.72,
    y: beamThickness * 2.25,
    width: planetRadiusScene * 0.05,
    height: beamThickness * 4.2,
    depth: planetRadiusScene * 0.05,
    color: new THREE.Color('#6e8293'),
    role: 'truss',
    resources,
    materials,
    geometryFactory: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  });
  addOrbitalBoxBandVISCIV6i({
    parent: group,
    name: 'VISCIV6i industrial side docks',
    count: 24,
    radius: radius - widthScene * 0.48,
    y: beamThickness * 0.75,
    width: widthScene * 0.44,
    height: beamThickness * 0.82,
    depth: planetRadiusScene * 0.22,
    color: new THREE.Color('#c8a270'),
    role: 'accent',
    resources,
    materials,
    geometryFactory: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  });
  parent.add(group);
}

function addTransportCorridorsVISCIV6i(
  parent: THREE.Group,
  planetRadiusScene: number,
  radius: number,
  widthScene: number,
  beamThickness: number,
  materials: SystemSceneArtificialSatelliteMaterialBindingV1[],
  resources: { dispose(): void }[],
): void {
  const group = new THREE.Group();
  group.name = 'VISCIV6i transport corridors';
  addOrbitalBoxBandVISCIV6i({
    parent: group,
    name: 'VISCIV6i transport corridor deck',
    count: 64,
    radius,
    y: beamThickness * 1.1,
    width: widthScene * 0.72,
    height: beamThickness * 0.72,
    depth: planetRadiusScene * 0.18,
    color: new THREE.Color('#9fb6cc'),
    role: 'panel',
    resources,
    materials,
    geometryFactory: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  });
  addOrbitalBoxBandVISCIV6i({
    parent: group,
    name: 'VISCIV6i transport terminals',
    count: 12,
    radius,
    y: beamThickness * 1.95,
    width: widthScene * 0.92,
    height: beamThickness * 1.7,
    depth: planetRadiusScene * 0.20,
    color: new THREE.Color('#c2d5eb'),
    role: 'window',
    resources,
    materials,
    geometryFactory: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  });
  parent.add(group);
}

function addOrbitalBoxBandVISCIV6i(input: Readonly<{
  parent: THREE.Group;
  name: string;
  count: number;
  radius: number;
  y: number;
  width: number;
  height: number;
  depth: number;
  color: THREE.Color;
  role: SystemSceneArtificialSatelliteMaterialBindingV1['role'];
  resources: { dispose(): void }[];
  materials: SystemSceneArtificialSatelliteMaterialBindingV1[];
  geometryFactory: (width: number, height: number, depth: number) => THREE.BufferGeometry;
}>): void {
  const geometry = input.geometryFactory(input.width, input.height, input.depth);
  const material = createOpaqueMaterial(input.color);
  const mesh = new THREE.InstancedMesh(geometry, material, input.count);
  mesh.name = input.name;
  const temp = new THREE.Object3D();
  for (let i = 0; i < input.count; i += 1) {
    const angle = (i / input.count) * Math.PI * 2;
    temp.position.set(input.radius * Math.cos(angle), input.y, input.radius * Math.sin(angle));
    temp.rotation.set(0, -angle, 0);
    temp.updateMatrix();
    mesh.setMatrixAt(i, temp.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  input.parent.add(mesh);
  input.resources.push(geometry, material);
  input.materials.push(Object.freeze({ material, baseColor: input.color.clone(), role: input.role }));
}

function createSpecializedOrbitalStationVisualV1(
  plan: SystemSceneOrbitalStationPlanV1,
  seedUint32: number,
): SystemSceneArtificialSatelliteVisualV1 {
  const root = new THREE.Group();
  root.name = plan.installationKind === 'PLATFORM' ? 'Industrial mega-platform' : 'Orbital residential station';
  const materials: SystemSceneArtificialSatelliteMaterialBindingV1[] = [];
  const resources: { dispose(): void }[] = [];
  const size = plan.stationScaleScene;
  const isPlatform = plan.installationKind === 'PLATFORM';
  const hull = new THREE.Color(plan.hullColorHex);
  const truss = new THREE.Color('#667e93');
  const panel = new THREE.Color(isPlatform ? '#354b60' : '#456b8b');
  const windows = new THREE.Color(isPlatform ? '#a99173' : '#9bc9e5');
  const assetSeed = seedUint32;
  const lightAnchors: { x: number; y: number; z: number; w: number; h: number; d: number }[] = [];

  const addBox = (
    width: number, height: number, depth: number,
    pos: readonly [number, number, number],
    color: THREE.Color,
    role: SystemSceneArtificialSatelliteMaterialBindingV1['role'],
  ): void => {
    const geometry = new THREE.BoxGeometry(width, height, depth);
    const material = createOpaqueMaterial(color);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(pos[0], pos[1], pos[2]);
    root.add(mesh);
    if (role === 'body') lightAnchors.push({ x: pos[0], y: pos[1], z: pos[2], w: width, h: height, d: depth });
    resources.push(geometry, material);
    materials.push(Object.freeze({ material, baseColor: color.clone(), role }));
  };

  if (isPlatform) {
    const length = size * (3.5 + 0.45 * rand(assetSeed, 0x5011));
    addBox(length, size * 0.22, size * 1.65, [0, 0, 0], hull, 'body');
    addBox(length * 0.72, size * 0.08, size * 1.38, [0, size * 0.16, 0], truss, 'truss');
    for (let i = 0; i < 4; i += 1) {
      const x = (i - 1.5) * (length / 4.8);
      addBox(size * 0.38, size * 0.38, size * 0.50, [x, size * 0.36, 0], hull, 'body');
      addBox(size * 0.28, size * 0.085, size * 0.54, [x, size * 0.58, 0], windows, 'accent');
    }
    addBox(length * 0.26, size * 0.09, size * 1.4, [0, -size * 0.2, 0], panel, 'panel');
    addBox(size * 0.11, size * 0.95, size * 0.11, [0, size * 0.62, -size * 0.46], truss, 'truss');
  } else {
    const spine = size * (2.3 + 0.3 * rand(assetSeed, 0x5022));
    addBox(spine, size * 0.25, size * 0.30, [0, 0, 0], truss, 'truss');
    addBox(size * 0.65, size * 0.53, size * 0.62, [0, 0, 0], hull, 'body');
    for (let i = -1; i <= 1; i += 2) {
      addBox(size * 0.80, size * 0.51, size * 0.70, [i * spine * 0.42, 0, 0], hull, 'body');
      addBox(size * 0.67, size * 0.12, size * 0.075, [i * spine * 0.42, size * 0.07, size * 0.395], windows, 'window');
      addBox(size * 0.60, size * 0.085, size * 0.80, [i * spine * 0.42, -size * 0.32, 0], panel, 'panel');
    }
    addBox(size * 0.14, size * 0.78, size * 0.14, [0, size * 0.55, 0], truss, 'truss');
    addBox(size * 0.4, size * 0.16, size * 0.25, [0, size * 0.98, 0], windows, 'window');
  }
  root.rotation.z = rand(assetSeed, 0x5030) * Math.PI * 2;
  root.rotation.y = (rand(assetSeed, 0x5031) - 0.5) * 0.18;
  addOrbitalEngineeringDetailV5(root, materials, resources, isPlatform ? 'PLATFORM' : 'HABITAT', size, assetSeed);
  finishOrbitalMaterialsV5(materials, resources, assetSeed);
  addSecondaryHullLightsHF2(root, resources, assetSeed, lightAnchors, plan.installationKind);
  root.scale.setScalar(ORBITAL_SECONDARY_VISUAL_SCALE);
  stabilizeOrbitalRenderabilityHF1h(root);
  return Object.freeze({ group: root, materials: Object.freeze(materials), resources: Object.freeze(resources) });
}

function createOpaqueMaterial(
  color: THREE.Color,
): THREE.MeshStandardMaterial {
  return createOrbitalMetalMaterialV5(color);
}

function rand(seed: number, salt: number): number {
  return mix(seed ^ Math.imul((salt + 1) >>> 0, 0x85ebca6b)) / 4294967295;
}

function mix(value: number): number {
  let x = value >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x7feb352d) >>> 0;
  x ^= x >>> 15;
  x = Math.imul(x, 0x846ca68b) >>> 0;
  x ^= x >>> 16;
  return x >>> 0;
}

function lerp(min: number, max: number, amount01: number): number {
  return min + (max - min) * amount01;
}
