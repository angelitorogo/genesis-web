import {compactHostVisualSampleIndex} from '../system/compact-host-visual-identity';
import {describe,it,expect} from 'vitest';
import {compactSkyDisk417HF3,COMPACT_DISK_CANONICAL_WIDTH_417HF4,COMPACT_DISK_FLOOR_PX_417HF3} from './colsurf-black-hole-sky-417-hf3';
import {compactSkyOptics417HF1} from './colsurf-compact-sky-417-hf1';
import {compactPreviewStellarSourcesORBVIS3} from '../scientific-body-preview/compact-preview-stellar-light-orbvis3';
import {skyDynamicSources403,type SkySource403} from '../../simulation/astronomy/sky-stellar-403';
import type {ScientificPlanetStarLightSourceV1} from '../scientific/scientific-body-preview';
import {projectColsurfPlanetsHF14,type StellarSkyPoint402} from './colsurf-hf14-planet-sky';
import {CompactHostPlanetarySystemGenerator} from '../../simulation/planetary/compact-host-planetary-system-generator';
import {UniverseSeed} from '../../domain/universe/universe-seed';
import {UniverseGenerationKey} from '../../domain/generation/universe-generation-key';
import {GeneratorVersion} from '../../domain/generation/generator-version';
import {SystemLocator} from '../../domain/generation/procedural-locator';
import {DiscoveryState} from '../../domain/discovery/discovery-state';
import {ArchiveV2StellarSystemCardAssembler} from '../genesis-archive/archive-v2-stellar-system-card';
import {projectCompactHostScene} from '../system/system-compact-host-scene';

const source={sourceStarId:'compact-host-A',sourceCompactKind:'STELLAR_MASS_BLACK_HOLE' as const,
  physicallyResolved:true,weight01:0,sourceAccretionDiskVisual417HF3:true};
describe('41.7-HF3 · disco de acreción visual en el cielo local',()=>{
  it('conserva el disco ilustrativo incluso sin luminosidad y sin añadir una fuente de luz',()=>{
    const before=JSON.stringify(source);
    expect(compactSkyDisk417HF3(source)).toBe(true);
    expect(compactSkyOptics417HF1(source)?.drawPoint).toBe(false);
    for(const luminositySolar of [null,0,1]){
      expect(compactSkyDisk417HF3({...source,geometry403:{luminositySolar}})).toBe(true);
    }
    expect(JSON.stringify(source)).toBe(before);
    expect(COMPACT_DISK_FLOOR_PX_417HF3).toBeGreaterThan(16);
  });
  it('no inventa disco en remanentes aislados, sin geometría ni en otras familias',()=>{
    expect(compactSkyDisk417HF3({...source,sourceAccretionDiskVisual417HF3:false})).toBe(false);
    expect(compactSkyDisk417HF3({...source,sourceAccretionDiskVisual417HF3:undefined})).toBe(false);
    expect(compactSkyDisk417HF3({...source,physicallyResolved:false})).toBe(false);
    expect(compactSkyDisk417HF3({...source,sourceStarId:undefined})).toBe(false);
    expect(compactSkyDisk417HF3({...source,weight01:NaN})).toBe(false);
    expect(compactSkyDisk417HF3({...source,weight01:-1})).toBe(false);
    for(const kind of ['NEUTRON_STAR','PULSAR','MILLISECOND_PULSAR','MAGNETAR',undefined] as const){
      expect(compactSkyDisk417HF3({...source,sourceCompactKind:kind})).toBe(false);
    }
  });
  it('utiliza la anchura del grafo canónico y conserva una huella óptica de inspección',()=>{
    expect(COMPACT_DISK_CANONICAL_WIDTH_417HF4).toBe(7.10);
    expect(COMPACT_DISK_FLOOR_PX_417HF3).toBe(48);
  });
  it('hereda el disco de un agujero negro generado, conserva la energía y las efemérides reversibles',()=>{
    const key=new UniverseGenerationKey(UniverseSeed.parse('1234-5678-90AB-CDEF-0123-4567-89AB-CDEF'),GeneratorVersion.V3);
    const locator=new SystemLocator(1n,-21474836479n,0n),state=DiscoveryState.CONFIRMED;
    const system=CompactHostPlanetarySystemGenerator.generateOrNull(key,locator)!;
    const card=ArchiveV2StellarSystemCardAssembler.build(key,locator,state);
    const scene=projectCompactHostScene({universeSeed:key.universeSeed.serialize(),generatorVersionCode:3,
      galaxyIndex:1n,sectorKey:-21474836479n,galacticObjectIndex:0n,proceduralIdentity:'G1 / S-21474836479 / O0',discoveryStateLabel:'Confirmado'},card,state,system);
    expect(scene.stars[0]!.compactHostKind).toBe('STELLAR_MASS_BLACK_HOLE');
    expect(scene.stars[0]!.compactHostHasOrbitingPlanets).toBe(true);
    const planet=scene.planets[0]!,refs=compactPreviewStellarSourcesORBVIS3(scene,planet,new Set([scene.stars[0]!.id]))!;
    expect(compactSkyDisk417HF3(refs[0]!)).toBe(true);
    const sampleIndex=compactHostVisualSampleIndex(scene.proceduralIdentity);
    expect(refs[0]!.sourceCompactVisualIdentity417HF4).toBe(scene.proceduralIdentity);
    expect(card.components[0]?.compactVisual?.illustrativeBlackHoleSampleIndex417HF4).toBe(sampleIndex);
    expect(card.render.components[0]?.compactVisual?.illustrativeBlackHoleSampleIndex417HF4).toBe(sampleIndex);
    expect(card.components[0]?.compactVisual?.hasAccretionDisk).toBe(false);
    const catalogued=ArchiveV2StellarSystemCardAssembler.build(key,locator,DiscoveryState.CATALOGUED);
    expect(catalogued.components[0]?.compactVisual?.illustrativeBlackHoleSampleIndex417HF4).toBeUndefined();
    const day=scene.simulation.epochSimulationDay;
    const sample=(when:number)=>{
      let stars:readonly StellarSkyPoint402[]=[];
      projectColsurfPlanetsHF14(scene,planet.id,when,refs,{x:0,y:0,z:0},s=>{stars=s;},{referenceDay:day,physical407:true,
        orientation407:{x:{x:1,y:0,z:0},y:{x:0,y:1,z:0},z:{x:0,y:0,z:1}},starsOnly407:true});
      return stars;
    };
    const first=sample(day),later=sample(day+scene.motions[0]!.periodDays/4);
    expect(first).toHaveLength(1);expect(later).toHaveLength(1);
    expect(later[0]!.direction).not.toEqual(first[0]!.direction);expect(sample(day)).toEqual(first);
    const local=skyDynamicSources403<ScientificPlanetStarLightSourceV1 & SkySource403>(refs,later,1,true)[0]!;
    expect(compactSkyDisk417HF3(local)).toBe(true);
    expect(local.weight01).toBe(refs[0]!.weight01);
    expect(local.geometry403?.luminositySolar).toBe(later[0]!.luminositySolar);
    expect(local.geometry403?.fluxEarth).toBe(later[0]!.fluxEarth);
    expect(local.sourceStarId).toBe(refs[0]!.sourceStarId);
    expect(local.sourceCompactVisualIdentity417HF4).toBe(scene.proceduralIdentity);
    const dark={...scene,stars:[{...scene.stars[0]!,compactHostHasOrbitingPlanets:false}]};
    expect(compactSkyDisk417HF3(compactPreviewStellarSourcesORBVIS3(dark,planet)![0]!)).toBe(false);
  });
});
