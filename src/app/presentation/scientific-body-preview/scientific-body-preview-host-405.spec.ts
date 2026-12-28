import {describe,it,expect} from 'vitest';
import {ScientificBodyPreview} from './scientific-body-preview';
import {skySigned405} from '../../simulation/astronomy/sky-host-405';
import {SystemOrbitalMotionEngine,type SystemOrbitalMotionDefinition} from '../../simulation/orbital/system-orbital-motion-engine';
import {hf11r3SynchronousSpin} from '../infrastructure/colsurf-n2-hf11r3-astronomy';
import type {SystemSceneBodySpinSnapshot} from '../system/system-scene-body-render-state';
import type {SkyTimeMode401} from '../../simulation/astronomy/sky-model-401';
const motion:SystemOrbitalMotionDefinition={id:'moon',semiMajorAxisAu:10,eccentricity:.3,periodDays:8,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0};
const v=(day:number)=>{const p=SystemOrbitalMotionEngine.positionAtSimulationDay(motion,day);return {x:p.xAu,y:p.yAu,z:p.zAu};};
describe('GENESIS 40.5 · consumidor de orientación del visor',()=>{
  it('reutiliza el bloqueo visual y cambia al giro medio en tiempo físico',()=>{
    const spin:SystemSceneBodySpinSnapshot={source:'MOON_21_4',epochPhaseDegrees:0,rotationPeriodHours:192,axialTiltDegrees:null,isRetrograde:null,isSynchronized:true};
    let mode:SkyTimeMode401='INSPECTION',day=0;
    const moon={spin,orbit:{orbitalPeriodDays:8,inclinationDegrees:0,rotationDegrees:0}};
    const c:ScientificBodyPreview=Object.assign(Object.create(ScientificBodyPreview.prototype),{
      colonyInspectionIndexCOLVIS2:()=>-2,colonyInspectedMoonHF11R1:moon,skyTimeMode401:()=>mode,colonySpinAnchors405:new Map(),
      lunarModelsHF11R3:()=>[moon],lunarDayHF11R3:()=>day,displaySpinInspection405:()=>hf11r3SynchronousSpin(.7,v(0),v(day),0)});
    const sample=()=>c['displaySpinRadians']('moon',moon.spin);
    const initial=sample();mode='PHYSICAL';expect(sample()).toBeCloseTo(initial,12);
    day=2;const physical=sample();expect(skySigned405(physical-initial)).toBeCloseTo(-Math.PI/2,12);
    expect(Math.abs(skySigned405(physical-hf11r3SynchronousSpin(.7,v(0),v(2),0)))).toBeGreaterThan(.3);
    day=0;expect(sample()).toBeCloseTo(initial,12);
    day=2;mode='INSPECTION';expect(skySigned405(sample()-physical)).toBeCloseTo(0,12);
    day=3;expect(skySigned405(sample()-physical)).toBeCloseTo(skySigned405(hf11r3SynchronousSpin(0,v(2),v(3),0)),12);
  });
});
