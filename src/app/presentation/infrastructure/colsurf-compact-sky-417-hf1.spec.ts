import {describe,it,expect} from 'vitest';
import {compactSkyOptics417HF1,compactSkyTarget417HF1} from './colsurf-compact-sky-417-hf1';
import {projectColsurfPlanetsHF14,type StellarSkyPoint402} from './colsurf-hf14-planet-sky';
import {compactPreviewStellarSourcesORBVIS3} from '../scientific-body-preview/compact-preview-stellar-light-orbvis3';
import {skyDynamicSources403} from '../../simulation/astronomy/sky-stellar-403';
import {CompactHostPlanetarySystemGenerator} from '../../simulation/planetary/compact-host-planetary-system-generator';
import {UniverseSeed} from '../../domain/universe/universe-seed';
import {UniverseGenerationKey} from '../../domain/generation/universe-generation-key';
import {GeneratorVersion} from '../../domain/generation/generator-version';
import {SystemLocator} from '../../domain/generation/procedural-locator';
import {DiscoveryState} from '../../domain/discovery/discovery-state';
import {ArchiveV2StellarSystemCardAssembler} from '../genesis-archive/archive-v2-stellar-system-card';
import {projectCompactHostScene} from '../system/system-compact-host-scene';
import type {SystemSceneBodySnapshot,SystemSceneSnapshot} from '../system/system-scene-snapshot';

const kinds=['NEUTRON_STAR','PULSAR','MILLISECOND_PULSAR','MAGNETAR','STELLAR_MASS_BLACK_HOLE'] as const;
const origin={x:0,y:0,z:0};
const orientation={x:{x:1,y:0,z:0},y:{x:0,y:1,z:0},z:{x:0,y:0,z:1}};
const key=new UniverseGenerationKey(UniverseSeed.parse('7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5'),GeneratorVersion.V3);
function actual(sectorKey:bigint){
  const locator=new SystemLocator(0n,sectorKey,0n);
  const system=CompactHostPlanetarySystemGenerator.generateOrNull(key,locator)!;
  const card=ArchiveV2StellarSystemCardAssembler.build(key,locator,DiscoveryState.CONFIRMED);
  const scene=projectCompactHostScene({universeSeed:key.universeSeed.serialize(),generatorVersionCode:3,
    galaxyIndex:0n,sectorKey,galacticObjectIndex:0n,proceduralIdentity:'41.7-HF1-fixture',discoveryStateLabel:'Confirmado'},card,DiscoveryState.CONFIRMED,system);
  return {scene,system,card};
}
function sample(scene:SystemSceneSnapshot,planet:SystemSceneBodySnapshot,day:number,refs:NonNullable<ReturnType<typeof compactPreviewStellarSourcesORBVIS3>>,offset=origin){
  let stars:readonly StellarSkyPoint402[]=[];
  projectColsurfPlanetsHF14(scene,planet.id,day,refs,offset,s=>{stars=s;},{referenceDay:scene.simulation.epochSimulationDay,physical407:true,orientation407:orientation,starsOnly407:true});
  return stars;
}
describe('41.7-HF1 · cielo de anfitriones compactos CT-0',()=>{
  it.each(kinds)('separa la localización y la emisión de %s',(kind:typeof kinds[number])=>{
    const source={sourceStarId:'compact-host-A',sourceCompactKind:kind,physicallyResolved:true,weight01:1};
    expect(compactSkyTarget417HF1(source)).toBe(true);
    expect(compactSkyOptics417HF1(source)?.drawPoint).toBe(kind!=='STELLAR_MASS_BLACK_HOLE');
    expect(compactSkyOptics417HF1(source)?.angularRadius).toBe(1e-7);
    expect(compactSkyTarget417HF1({...source,weight01:0})).toBe(true);
    expect(compactSkyOptics417HF1({...source,weight01:0})?.drawPoint).toBe(false);
    expect(compactSkyTarget417HF1({...source,physicallyResolved:false})).toBe(false);
    expect(compactSkyTarget417HF1({...source,sourceStarId:undefined})).toBe(false);
    expect(compactSkyOptics417HF1({...source,sourceCompactKind:undefined})).toBeNull();
  });
  it('solo dibuja una referencia cálida de acreción si existe luminosidad positiva',()=>{
    const source={sourceStarId:'compact-host-A',sourceCompactKind:'STELLAR_MASS_BLACK_HOLE' as const,physicallyResolved:true,weight01:1};
    for(const luminositySolar of [null,0,NaN]) expect(compactSkyOptics417HF1({...source,geometry403:{luminositySolar}})?.drawPoint).toBe(false);
    expect(compactSkyOptics417HF1({...source,geometry403:{luminositySolar:.2}})?.drawPoint).toBe(true);
    expect(source.weight01).toBe(1);
  });
  it.each([[-64424509434n,'Liola','NEUTRON_STAR'],[47244640265n,'Aaenaion','PULSAR']] as const)('proyecta %s con identidad real y efemérides reversibles', (sector:bigint,name:string,kind:typeof kinds[number])=>{
    const {scene,card}=actual(sector),planet=scene.planets[0]!,day=scene.simulation.epochSimulationDay;
    expect(card.title).toBe(name);expect(scene.stars[0]!.compactHostKind).toBe(kind);
    const refs=compactPreviewStellarSourcesORBVIS3(scene,planet,new Set(scene.stars.map(s=>s.id)))!;
    expect(refs).toHaveLength(1);expect(refs[0]!.sourceStarId).toBe(scene.stars[0]!.id);
    expect(refs[0]!.physicallyResolved).toBe(true);expect(refs[0]!.weight01).toBeGreaterThan(0);
    expect(refs[0]!.isOrbitalHost).toBe(true);expect(refs[0]!.sourceLuminositySolar).toBeNull();
    const first=sample(scene,planet,day,refs);expect(first).toHaveLength(1);
    expect(first[0]!.label).toBe(scene.stars[0]!.title);expect(first[0]!.compactKind).toBe(kind);
    expect(first[0]!.distanceAu).toBeCloseTo(refs[0]!.distanceAuHF14!,10);
    expect(first[0]!.angularRadius).toBeNull();expect(first[0]!.luminositySolar).toBeNull();
    expect(first[0]!.direction.x).toBeCloseTo(refs[0]!.x,10);
    const later=sample(scene,planet,day+scene.motions[0]!.periodDays/4,refs);
    expect(later[0]!.direction).not.toEqual(first[0]!.direction);
    expect(sample(scene,planet,day,refs)).toEqual(first);
    const local=sample(scene,planet,day,refs,{x:1e-5,y:2e-5,z:0});
    expect(local[0]!.distanceAu).not.toBe(first[0]!.distanceAu);
    const dynamic=skyDynamicSources403(refs,later,1,true);
    expect(dynamic[0]!.sourceStarId).toBe(refs[0]!.sourceStarId);
    expect(dynamic[0]!.weight01).toBe(refs[0]!.weight01);
    expect(dynamic[0]!.x).toBeCloseTo(later[0]!.direction.x,12);
    expect(compactSkyOptics417HF1(dynamic[0]!)?.drawPoint).toBe(true);
  });
  it('conserva la geometría de un agujero negro sin luz y no acepta una referencia ordinaria oscura',()=>{
    const {scene}=actual(-64424509434n),planet=scene.planets[0]!,day=scene.simulation.epochSimulationDay;
    const dark={...scene,stars:[{...scene.stars[0]!,compactHostKind:'STELLAR_MASS_BLACK_HOLE' as const,
      compactHostAccretionLuminositySolar:0,compactHostHasOrbitingPlanets:false,compactHostPresentationFlux:0,compactHostInspectionLightFlux:0}]};
    const refs=compactPreviewStellarSourcesORBVIS3(dark,planet,new Set([dark.stars[0]!.id]))!;
    expect(refs[0]!.weight01).toBe(0);expect(refs[0]!.physicallyResolved).toBe(true);
    const stars=sample(dark,planet,day,refs);expect(stars).toHaveLength(1);
    expect(stars[0]!.fluxEarth).toBe(0);expect(stars[0]!.angularRadius).toBeNull();
    expect(compactSkyOptics417HF1(skyDynamicSources403(refs,stars,1,true)[0]!)?.drawPoint).toBe(false);
    expect(sample(dark,planet,day,[{...refs[0]!,physicallyResolved:false}])).toHaveLength(0);
    expect(sample({...dark,stars:[{...dark.stars[0]!,compactHostKind:undefined}]},planet,day,refs)).toHaveLength(0);
  });
});
