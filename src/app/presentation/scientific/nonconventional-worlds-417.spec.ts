import { GeneratorVersion } from '../../domain/generation/generator-version';
import { SystemLocator } from '../../domain/generation/procedural-locator';
import { UniverseGenerationKey } from '../../domain/generation/universe-generation-key';
import { UniverseSeed } from '../../domain/universe/universe-seed';
import { DiscoveryState } from '../../domain/discovery/discovery-state';
import { KnownDiscovery } from '../../domain/discovery/known-discovery';
import { CompactHostPlanetarySystemGenerator } from '../../simulation/planetary/compact-host-planetary-system-generator';
import { ArchiveV2StellarSystemCardAssembler } from '../genesis-archive/archive-v2-stellar-system-card';
import { buildGalaxyMinorBodyCatalogSnapshot } from '../runtime/galaxy-minor-body-catalog-builder-archfast3';
import { describe, it, expect } from "vitest";
import { capturedComposition417, captureMechanism417, capturedDesignation417, compactActivity417,
  compactFluxNote417, compactParticles417, compactMinorDesignation417, radiationBasis417, interstellarFact417, legacyCompactCaptureProjection417 } from './nonconventional-worlds-417';
import { MinorBodyKind } from '../../domain/planetary/minor-body-kind';
import { InterstellarObjectTrajectory } from '../../domain/planetary/interstellar-object-trajectory';
import { CapturedExtrasolarObjectOrbit } from '../../domain/planetary/captured-extrasolar-object-orbit';
import type { RelevantInterstellarObject } from '../../domain/planetary/relevant-interstellar-object';
import type { CompactHostPlanetEnvironment, CompactHostRadiationScenario } from '../../domain/planetary/compact-host-planetary-environment';
import { CompactHostEnvironmentEngine } from '../../simulation/planetary/compact-host-environment-engine';
import { ExtremeType } from '../../domain/galactic-object/extreme-object-type';
import type { CompactPlanetaryHost } from '../../domain/stellar/compact-planetary-host';

const env = {modeledThermalFluxWm2: 12, modeledEnergeticFluxWm2: 4, modeledAccretionBolometricFluxWm2: null,
  modeledIncludedFluxWm2: 16, particleEnvironment: 'PULSAR_WIND_UNQUANTIFIED'} as CompactHostPlanetEnvironment;
const scenario = {thermalBasis: 'FIDUCIAL_NEUTRON_SURFACE', energeticBasis: 'DIPOLE_REFERENCE_ASSUMPTION', fiducialTemperatureK: 800000,
  accretionBolometricLuminositySolar: null, magneticActivityEmissionUnresolved: false} as CompactHostRadiationScenario;

describe('41.7 CT-0 — scientific disclosure without new populations', () => {
  it('distinguishes an open visitor from a bound captured orbit without inventing a period', () => {
    const vInf = 20, auYr = vInf / 4.740470463533349, absA = 4*Math.PI*Math.PI / auYr**2;
    const t = new InterstellarObjectTrajectory(1, vInf, 1, 1+1/absA, -absA, 42, 0, 0);
    const obj = { localDesignation:'ISO-001', diameterKilometers: 0.8, trajectory:t } as RelevantInterstellarObject;
    const fact = interstellarFact417('Riakis','B',obj);
    expect(fact.label).toContain('Riakis B ISO-001');
    expect(fact.value).toContain('hiperbólica no ligada');
    expect(fact.value).toContain('20 km/s');
    expect(fact.value).toContain('Sin periodo ni posición CT-0 resuelta');
    expect(t.isBound).toBe(false);
    expect(t.periapsisVelocityKmPerSecond).toBeGreaterThan(vInf);
    const bound = new CapturedExtrasolarObjectOrbit(1,4,0.5,42,0,0,0,2,6,8);
    expect(bound.isBound).toBe(true);
    expect(bound.specificOrbitalEnergyAu2PerYear2).toBeLessThan(0);
  });
  it('preserves local designation while qualifying the public host', () => {
    expect(capturedDesignation417('Riakis','A','XCAP-001')).toBe('Riakis A XCAP-001');
    expect(capturedDesignation417('Riakis','B','XCAP-001')).toBe('Riakis B XCAP-001');
    expect(compactMinorDesignation417('Compacto',MinorBodyKind.CAPTURED_EXTRASOLAR_OBJECT,1)).toBe('Compacto · Candidato capturado 1');
  });
  it('uses Spanish labels for all capture and composition regimes', () => {
    expect(capturedComposition417('ROCK_DOMINATED')).toBe('Dominado por roca');
    expect(capturedComposition417('MIXED')).toBe('Mixto');
    expect(capturedComposition417('VOLATILE_RICH')).toBe('Rico en volátiles');
    expect(captureMechanism417('PLANETARY_SCATTERING')).toBe('Dispersión planetaria');
    expect(captureMechanism417('BINARY_EXCHANGE')).toBe('Intercambio binario');
    expect(captureMechanism417('COMBINED_MULTIBODY')).toBe('Interacción multicuerpo');
    expect(compactActivity417('QUIESCENT')).toBe('Quiescente');
    expect(compactActivity417('PULSED')).toBe('Pulsado');
    expect(compactActivity417('MAGNETICALLY_ACTIVE')).toBe('Magnéticamente activo');
    expect(compactActivity417('ACCRETING')).toBe('En acreción');
    expect(compactActivity417('UNRESOLVED')).toBe('No resuelto');
  });
  it('distinguishes unknown from modeled zero and excludes inspection light from physics', () => {
    const note = compactFluxNote417(env);
    expect(note).toContain('térmico 12 W/m²');
    expect(note).toContain('energético 4 W/m²');
    expect(note).toContain('acreción bolométrica No determinado');
    expect(note).toContain('16 W/m²');
    expect(note).toContain('no interviene en el clima');
    expect(compactFluxNote417({...env,modeledAccretionBolometricFluxWm2:0})).toContain('acreción bolométrica 0 W/m²');
    expect(compactParticles417(env)).toBe('Viento del púlsar no cuantificado');
    expect(compactParticles417({...env,particleEnvironment:'MAGNETAR_PARTICLES_UNQUANTIFIED'})).toContain('magnetar');
    expect(compactParticles417({...env,particleEnvironment:'UNRESOLVED'})).toContain('no determinado');
  });
  it('describes the provenance of each radiation channel, not a photosphere', () => {
    expect(radiationBasis417(scenario)).toContain('superficie de referencia');
    expect(radiationBasis417(scenario)).toContain('estimación dipolar');
    expect(radiationBasis417({...scenario,magneticActivityEmissionUnresolved:true})).toContain('Actividad magnética no cuantificada');
    expect(radiationBasis417({...scenario,thermalBasis:'HOST_STATE',energeticBasis:'HOST_STATE'})).toContain('estado del anfitrión');
    expect(radiationBasis417({...scenario,accretionBolometricLuminositySolar:0.1})).toContain('0,1 L☉');
  });
  it('retains the actual engine channel contract for all five compact host classes', () => {
    for (const type of [ExtremeType.NEUTRON_STAR, ExtremeType.PULSAR, ExtremeType.MILLISECOND_PULSAR, ExtremeType.MAGNETAR, ExtremeType.STELLAR_MASS_BLACK_HOLE]) {
      const host = {type, scientificState:{thermalLuminositySolar:null,highEnergyLuminositySolar:null,accretionLuminositySolar:null,
        surfaceMagneticFieldTesla:1e8,rotationPeriodSeconds:0.5}} as CompactPlanetaryHost;
      const r = CompactHostEnvironmentEngine.resolveHostRadiation(host);
      if(type===ExtremeType.STELLAR_MASS_BLACK_HOLE) {
        expect(r.thermalLuminositySolar).toBeNull();
        expect(r.energeticLuminositySolar).toBeNull();
        expect(r.accretionBolometricLuminositySolar).toBeNull();
        expect(r.bolometricCompleteness).toBe('NO_HOST_EMISSION_MODEL');
      } else {
        expect(r.thermalBasis).toBe('FIDUCIAL_NEUTRON_SURFACE');
        expect(r.thermalLuminositySolar).toBeGreaterThan(0);
      }
      if(type===ExtremeType.PULSAR || type===ExtremeType.MILLISECOND_PULSAR) expect(r.energeticBasis).toBe('DIPOLE_REFERENCE_ASSUMPTION');
      if(type===ExtremeType.MAGNETAR) expect(r.magneticActivityEmissionUnresolved).toBe(true);
      expect(radiationBasis417(r)).toContain('no equivale a luminosidad visible');
    }
  });
});

 it('corrects cached compact candidate rows only, preserving ordinary capture records', () => {
   const old = {kind:'CAPTURED', designation:'Liola CAPTURED 1', systemDesignation:'Liola', incomingVelocityKmPerSecond:null, secondarySubtype:null};
   expect(legacyCompactCaptureProjection417(old)).toEqual({designation:'Liola · Candidato capturado 1', subtype:'COMPACT_CAPTURE_CANDIDATE'});
   expect(legacyCompactCaptureProjection417({...old,designation:'Liola A XCAP-001',incomingVelocityKmPerSecond:20,secondarySubtype:'BINARY_EXCHANGE'})).toBeUndefined();
   expect(legacyCompactCaptureProjection417({...old,designation:'Liola CAPTURED 1abc'})).toBeUndefined();
   expect(legacyCompactCaptureProjection417({...old,kind:'COMET'})).toBeUndefined();
 });

 describe('41.7 — real V3 compact cases from Elixisis', () => {
   const key = new UniverseGenerationKey(UniverseSeed.parse('7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5'),GeneratorVersion.V3);
   for (const [sector, name, host] of [[-64424509434n,'Liola',ExtremeType.NEUTRON_STAR],[47244640265n,'Aaenaion',ExtremeType.PULSAR]] as const) {
     it(`preserves the compact population and exposes the correct archive label for ${name}`, () => {
       const locator = new SystemLocator(0n,sector,0n);
       const system = CompactHostPlanetarySystemGenerator.generateOrNull(key,locator)!;
       expect(system.host.type).toBe(host);
       const before = ArchiveV2StellarSystemCardAssembler.build(key,locator,DiscoveryState.CONFIRMED);
       expect(before.title).toBe(name);
       expect(before.systemFacts.find(f => f.label==='Emisión de referencia')?.value).toContain('Presupuesto incompleto');
       const catalog = buildGalaxyMinorBodyCatalogSnapshot(key,0n,[new KnownDiscovery(key,locator,DiscoveryState.CONFIRMED)]);
       const bodies = system.secondaries.minorBodies.filter(b => b.kind === MinorBodyKind.CAPTURED_EXTRASOLAR_OBJECT);
       expect(bodies.length).toBeGreaterThan(0);
       expect(catalog.capturedObjects.length).toBe(bodies.length);
       for(const row of catalog.capturedObjects) {
         const original = bodies.find(b => b.proceduralId === row.proceduralId)!;
         expect(row.designation).toBe(compactMinorDesignation417(name,original.kind,original.ordinal));
         expect(row.subtype).toBe('COMPACT_CAPTURE_CANDIDATE');
         expect(row.secondarySubtype).toBeNull();
         expect(row.semiMajorAxisAu).toBe(original.semiMajorAxisAu);
         expect(row.eccentricity).toBe(original.eccentricity);
         expect(row.orbitalPeriodYears).toBe(original.orbitalPeriodDays/365.25);
       }
       expect(CompactHostPlanetarySystemGenerator.generateOrNull(key,locator)).toEqual(system);
       expect(buildGalaxyMinorBodyCatalogSnapshot(key,0n,[new KnownDiscovery(key,locator,DiscoveryState.CATALOGUED)]).capturedObjects).toHaveLength(0);
     });
   }
 });
