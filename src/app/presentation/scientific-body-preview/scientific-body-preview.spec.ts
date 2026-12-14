import {
  TestBed,
} from '@angular/core/testing';

import {
  vi,
} from 'vitest';

import {
  type ScientificBodyPreviewModel,
  ScientificBodyPreviewKind,
} from '../scientific/scientific-body-preview';

import {
  scientificBodyPreviewAnimationStepV1,
  scientificBodyPreviewMoonSelectionHaloV1,
  scientificBodyPreviewTransientWaterNoteV1,
  scientificCometPreviewCameraDistanceV1,
  ScientificBodyPreview,
} from './scientific-body-preview';

describe('Global phase-20 transient liquid visual clarification', () => {
  const withSurface = (
    persistent: boolean | null,
    coverage: number | null,
    solid = true,
  ): ScientificBodyPreviewModel => ({
    ...planetPreviewModel(),
    primary: {
      surface: {
        solidSurfaceAvailable: solid,
        hasPersistentSurfaceLiquidWater: persistent,
        surfaceLiquidWaterCoverageFraction01: coverage,
      },
    } as never,
  } as ScientificBodyPreviewModel);

  it('shows only for positive modeled liquid coverage explicitly marked non-persistent', () => {
    expect(scientificBodyPreviewTransientWaterNoteV1(withSurface(false, 0.126)))
      .toContain('Agua superficial transitoria');
    expect(scientificBodyPreviewTransientWaterNoteV1(withSurface(true, 0.126))).toBeNull();
    expect(scientificBodyPreviewTransientWaterNoteV1(withSurface(null, 0.126))).toBeNull();
    expect(scientificBodyPreviewTransientWaterNoteV1(withSurface(false, 0))).toBeNull();
    expect(scientificBodyPreviewTransientWaterNoteV1(withSurface(false, null))).toBeNull();
    expect(scientificBodyPreviewTransientWaterNoteV1(withSurface(false, 0.126, false))).toBeNull();
    expect(scientificBodyPreviewTransientWaterNoteV1(planetPreviewModel())).toBeNull();
    expect(scientificBodyPreviewTransientWaterNoteV1(moonPreviewModel())).toBeNull();
  });

  it('exposes the caveat in the scientific 3D header without covering the canvas', async () => {
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    try {
      await TestBed.configureTestingModule({ imports: [ScientificBodyPreview] }).compileComponents();
      const fixture = TestBed.createComponent(ScientificBodyPreview);
      fixture.componentRef.setInput('model', withSurface(false, 0.126));
      fixture.detectChanges();
      const root = fixture.nativeElement as HTMLElement;
      const note = root.querySelector('[data-testid="scientific-body-preview-transient-water-note"]');
      expect(note?.textContent).toContain('no implican océanos permanentes');
      expect(note?.closest('header')).not.toBeNull();
      expect(root.querySelector('[data-testid="scientific-body-preview-canvas"]')).not.toBeNull();
      fixture.componentRef.setInput('model', withSurface(true, 0.126));
      fixture.detectChanges();
      expect(root.querySelector('[data-testid="scientific-body-preview-transient-water-note"]')).toBeNull();
    } finally {
      getContext.mockRestore();
    }
  });
});

describe(
  'ScientificBodyPreview Phase 26 visual fiche extension',
  () => {

    it(
      'should expose one optional local-context control for a planet with materialized relevant moons',
      async () => {
        const getContext =
          vi.spyOn(
            HTMLCanvasElement.prototype,
            'getContext',
          )
            .mockReturnValue(
              null,
            );

        await TestBed
          .configureTestingModule({
            imports: [
              ScientificBodyPreview,
            ],
          })
          .compileComponents();

        const fixture =
          TestBed.createComponent(
            ScientificBodyPreview,
          );

        fixture.componentRef
          .setInput(
            'model',
            planetPreviewModel(),
          );

        fixture.detectChanges();

        const element =
          fixture.nativeElement as
            HTMLElement;

        const contextAction =
          element.querySelector(
            '[data-testid="scientific-body-preview-context-toggle"]',
          ) as HTMLButtonElement | null;

        expect(
          contextAction?.textContent,
        ).toContain(
          'MOSTRAR LUNAS',
        );

        contextAction?.click();
        fixture.detectChanges();

        expect(
          fixture.componentInstance.contextEnabled(),
        ).toBe(true);
        expect(
          contextAction?.textContent,
        ).toContain(
          'MOSTRAR SOLO PLANETA',
        );
        expect(
          element.textContent,
        ).toContain(
          'Órbitas keplerianas a escala relativa',
        );

        getContext.mockRestore();
      },
    );

    it(
      'should expose host planet and sibling-moon context from an individual moon fiche',
      async () => {
        const getContext =
          vi.spyOn(
            HTMLCanvasElement.prototype,
            'getContext',
          )
            .mockReturnValue(
              null,
            );

        await TestBed
          .configureTestingModule({
            imports: [
              ScientificBodyPreview,
            ],
          })
          .compileComponents();

        const fixture =
          TestBed.createComponent(
            ScientificBodyPreview,
          );

        fixture.componentRef
          .setInput(
            'model',
            moonPreviewModel(),
          );

        fixture.detectChanges();

        const action =
          (
            fixture.nativeElement as
              HTMLElement
          ).querySelector(
            '[data-testid="scientific-body-preview-context-toggle"]',
          ) as HTMLButtonElement | null;

        expect(
          action?.textContent,
        ).toContain(
          'MOSTRAR SISTEMA LOCAL',
        );

        action?.click();
        fixture.detectChanges();

        expect(
          fixture.componentInstance.contextEnabled(),
        ).toBe(true);
        expect(
          action?.textContent,
        ).toContain(
          'MOSTRAR SOLO LUNA',
        );

        getContext.mockRestore();
      },
    );

    it(
      'should keep asteroids isolated without a planetary-context action',
      async () => {
        const getContext =
          vi.spyOn(
            HTMLCanvasElement.prototype,
            'getContext',
          )
            .mockReturnValue(
              null,
            );

        await TestBed
          .configureTestingModule({
            imports: [
              ScientificBodyPreview,
            ],
          })
          .compileComponents();

        const fixture =
          TestBed.createComponent(
            ScientificBodyPreview,
          );

        fixture.componentRef
          .setInput(
            'model',
            asteroidPreviewModel(),
          );

        fixture.detectChanges();

        expect(
          (
            fixture.nativeElement as
              HTMLElement
          ).querySelector(
            '[data-testid="scientific-body-preview-context-toggle"]',
          ),
        ).toBeNull();

        getContext.mockRestore();
      },
    );

    it(
      'should reserve the cyan moon halo for the selected moon inside local-system context only',
      () => {
        expect(
          scientificBodyPreviewMoonSelectionHaloV1(
            null,
            2,
          ),
        ).toBe(false);
        expect(
          scientificBodyPreviewMoonSelectionHaloV1(
            2,
            1,
          ),
        ).toBe(false);
        expect(
          scientificBodyPreviewMoonSelectionHaloV1(
            2,
            2,
          ),
        ).toBe(true);
      },
    );

    it(
      'should keep comet framing nucleus-centred instead of fitting the full tail bounds',
      () => {
        const distance =
          scientificCometPreviewCameraDistanceV1({
            activityRegime: 'STRONG',
            hasComa: true,
            hasDustTail: true,
            hasIonTail: true,
            presentationComaRadiusScale: 4,
            presentationComaOpacity01: 0.4,
            presentationDustTailOpacity01: 0.5,
            presentationIonTailOpacity01: 0.5,
            presentationComaRadiusScene: 1.2,
            presentationDustTailLengthScene: 18,
            presentationDustTailWidthScene: 0.8,
            presentationIonTailLengthScene: 24,
            presentationIonTailWidthScene: 0.3,
          });

        expect(distance).toBeLessThanOrEqual(
          4.95,
        );
        expect(distance).toBeGreaterThanOrEqual(
          3.05,
        );
      },
    );

    it(
      'should keep trans-Neptunian objects isolated without a planetary-context action',
      async () => {
        const getContext =
          vi.spyOn(
            HTMLCanvasElement.prototype,
            'getContext',
          )
            .mockReturnValue(
              null,
            );

        await TestBed
          .configureTestingModule({
            imports: [
              ScientificBodyPreview,
            ],
          })
          .compileComponents();

        const fixture =
          TestBed.createComponent(
            ScientificBodyPreview,
          );

        fixture.componentRef
          .setInput(
            'model',
            transNeptunianPreviewModel(),
          );

        fixture.detectChanges();

        expect(
          (
            fixture.nativeElement as
              HTMLElement
          ).querySelector(
            '[data-testid="scientific-body-preview-context-toggle"]',
          ),
        ).toBeNull();

        getContext.mockRestore();
      },
    );

    it(
      'should keep local orbits and body spins advancing while the pointer is dragging the scientific view',
      () => {
        const step =
          scientificBodyPreviewAnimationStepV1({
            autoAnimate:
              true,
            pointerActive:
              true,
            elapsedRealSeconds:
              2,
            hasLocalOrbits:
              true,
            hasBodySpin:
              true,
            orbitalDaysPerRealSecond:
              3,
            spinDaysPerRealSecond:
              0.5,
          });

        expect(
          step.orbitalDayDelta,
        ).toBe(6);
        expect(
          step.spinDayDelta,
        ).toBe(1);
        expect(
          step.rootYawDeltaRadians,
        ).toBe(0);
      },
    );

    it(
      'should keep readable body-spin time independent from the faster local orbital inspection clock',
      () => {
        const step =
          scientificBodyPreviewAnimationStepV1({
            autoAnimate:
              true,
            pointerActive:
              false,
            elapsedRealSeconds:
              1,
            hasLocalOrbits:
              true,
            hasBodySpin:
              true,
            orbitalDaysPerRealSecond:
              12,
            spinDaysPerRealSecond:
              0.25,
          });

        expect(
          step.orbitalDayDelta,
        ).toBe(12);
        expect(
          step.spinDayDelta,
        ).toBe(0.25);
      },
    );
  },
);

function planetPreviewModel():
  ScientificBodyPreviewModel {

  return {
    kind:
      ScientificBodyPreviewKind.PLANET,
    accessibleLabel:
      'Jotheria b. Representación tridimensional.',
    primary:
      {} as never,
    moons: [
      {} as never,
    ],
    epochSimulationDay:
      0,
    spinPlaybackDaysPerRealSecond:
      0.5,
  };
}

function moonPreviewModel():
  ScientificBodyPreviewModel {

  return {
    kind:
      ScientificBodyPreviewKind.MOON,
    accessibleLabel:
      'Jotheria b I. Representación tridimensional.',
    primary:
      {} as never,
    hostPlanet:
      {} as never,
    moons: [
      {} as never,
      {} as never,
    ],
    epochSimulationDay:
      0,
    spinPlaybackDaysPerRealSecond:
      0.5,
  };
}

function asteroidPreviewModel():
  ScientificBodyPreviewModel {

  return {
    kind:
      ScientificBodyPreviewKind.ASTEROID,
    accessibleLabel:
      'AST-IN-001. Representación tridimensional.',
    title:
      'AST-IN-001',
    primary:
      {} as never,
  };
}

function transNeptunianPreviewModel():
  ScientificBodyPreviewModel {

  return {
    kind:
      ScientificBodyPreviewKind.TRANS_NEPTUNIAN_OBJECT,
    accessibleLabel:
      'TNO-003. Representación tridimensional.',
    title:
      'TNO-003',
    primary:
      {
        title:
          'Objeto transneptuniano TNO-003',
        colorHex:
          '#75A9D2',
        sourceRadiusScene:
          0.014,
      },
  };
}

describe('GENESIS HF4i · altitud de cámara aérea',()=>{
  it('only displays a valid altitude in aerial surface/colony inspection',async()=>{
    const getContext=vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(null);
    try{
      await TestBed.configureTestingModule({imports:[ScientificBodyPreview]}).compileComponents();
      const fixture=TestBed.createComponent(ScientificBodyPreview);
      fixture.componentRef.setInput('model',planetPreviewModel());
      fixture.detectChanges();
      const component=fixture.componentInstance;
      const root=fixture.nativeElement as HTMLElement;
      const hud=()=>root.querySelector('[data-testid="surface-aerial-altitude-hf4i"]');
      expect(hud()).toBeNull();
      component.colonyInspectionIndexCOLVIS2.set(-2);component.surfaceExplorationActive39.set(true);
      component.aerialAltitudeLabelHF4i.set('1,25 km');fixture.detectChanges();
      expect(hud()?.textContent).toContain('1,25 km');
      component.colonyCameraModeN2.set('FREE');fixture.detectChanges();expect(hud()).toBeNull();
      component.colonyCameraModeN2.set('ORBIT');fixture.detectChanges();expect(hud()).not.toBeNull();
      component.aerialAltitudeLabelHF4i.set(null);fixture.detectChanges();expect(hud()).toBeNull();
      component.aerialAltitudeLabelHF4i.set('350 m');component.colonyInspectionIndexCOLVIS2.set(null);
      fixture.detectChanges();expect(hud()).toBeNull();fixture.destroy();
    }finally{getContext.mockRestore();}
  });
});

describe('GENESIS COLSURF.N2-HF12 · controles coloniales',()=>{
  it('los seis niveles actúan sobre la inspección y no reanudan la pausa',async()=>{
    const getContext=vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(null);
    try{
      await TestBed.configureTestingModule({imports:[ScientificBodyPreview]}).compileComponents();
      const fixture=TestBed.createComponent(ScientificBodyPreview);
      fixture.componentRef.setInput('model',planetPreviewModel());
      const component=fixture.componentInstance;
      expect(component.colonySpeedHF12().factor).toBe(1);
      component.changeColonySpeedHF12(1);
      expect(component.colonySpeedHF12().factor).toBe(1);
      // Synthetic confirmed-colony panel; no WebGL context is needed for UI.
      vi.spyOn(component,'colonyInspectionDetailsT7c').mockReturnValue({tier:'ADVANCED',tierLabel:'Avanzada',
        purpose:'RESEARCH',purposeLabel:'Investigación',destination:'PLANET',destinationLabel:'Planeta',
        lineageLabel:'Humanoide',technologyLabel:'Hábitat superficial sellado',bandLabel:'Puesto avanzado',
        populationLabel:'12–150 habitantes',originRegistered:true,markerHex:0xff9d00,lampHex:0xffe0b0,lampBudget:8});
      component.colonyInspectionIndexCOLVIS2.set(0);
      fixture.detectChanges();
      const root=fixture.nativeElement as HTMLElement;
      const slower=root.querySelector<HTMLButtonElement>('[data-testid="colsurf-n2-hf12-slower"]')!;
      const faster=root.querySelector<HTMLButtonElement>('[data-testid="colsurf-n2-hf12-faster"]')!;
      const speed=root.querySelector('[data-testid="colsurf-n2-hf12-speed"]')!;
      expect(slower.disabled).toBe(true);expect(speed.textContent).toContain('×1');
      root.querySelector<HTMLButtonElement>('[data-testid="colsurf-n2-animation-pause"]')!.click();fixture.detectChanges();
      expect(component.colonyAnimationPausedN2()).toBe(true);
      for(const value of [12,60,240,720,2880]){faster.click();fixture.detectChanges();expect(component.colonySpeedHF12().factor).toBe(value);expect(component.colonyAnimationPausedN2()).toBe(true);}
      const reverse=root.querySelector<HTMLButtonElement>('[data-testid="colsurf-n2-hf15-reverse"]')!;
      const forward=root.querySelector<HTMLButtonElement>('[data-testid="colsurf-n2-hf15-forward"]')!;
      reverse.click();fixture.detectChanges();
      expect(component.colonyTimeDirectionHF15()).toBe(-1);expect(reverse.getAttribute('aria-pressed')).toBe('true');
      expect(speed.textContent).toContain('−×2880');expect(component.colonyAnimationPausedN2()).toBe(true);
      expect(faster.disabled).toBe(true);expect(slower.disabled).toBe(false);expect(speed.textContent).toContain('×2880');
      for(const value of [720,240,60,12,1]){slower.click();fixture.detectChanges();expect(component.colonySpeedHF12().factor).toBe(value);}
      expect(slower.disabled).toBe(true);
      root.querySelector<HTMLButtonElement>('[data-testid="colsurf-n2-animation-pause"]')!.click();fixture.detectChanges();
      expect(component.colonyAnimationPausedN2()).toBe(false);expect(component.colonySpeedHF12().factor).toBe(1);
      expect(component.colonyTimeDirectionHF15()).toBe(-1);
      forward.click();fixture.detectChanges();expect(component.colonyTimeDirectionHF15()).toBe(1);
      expect(forward.getAttribute('aria-pressed')).toBe('true');
      fixture.destroy();
    }finally{getContext.mockRestore();}
  });
});


describe('GENESIS COLSURF.AQUA.1-HF1R5 · modos coloniales',()=>{
  it('muestra dos botones fijos y exclusivos en colonias planetarias y lunares',async()=>{
    const getContext=vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(null);
    try{
      await TestBed.configureTestingModule({imports:[ScientificBodyPreview]}).compileComponents();
      for(const model of [planetPreviewModel(),moonPreviewModel()]){
        const fixture=TestBed.createComponent(ScientificBodyPreview);
        try{
          fixture.componentRef.setInput('model',model);
          const component=fixture.componentInstance;
          vi.spyOn(component,'colonyInspectionDetailsT7c').mockReturnValue({tier:'ADVANCED',tierLabel:'Avanzada',
            purpose:'RESEARCH',purposeLabel:'Investigación',destination:model.kind==='MOON'?'MOON':'PLANET',
            destinationLabel:model.kind==='MOON'?'Luna':'Planeta',lineageLabel:'Humanoide',
            technologyLabel:'Hábitat superficial sellado',bandLabel:'Puesto avanzado',
            populationLabel:'12–150 habitantes',originRegistered:true,markerHex:0xff9d00,lampHex:0xffe0b0,lampBudget:8});
          component.colonyInspectionIndexCOLVIS2.set(0);
          // El renderizador no está disponible en este test de interfaz.
          const free=vi.spyOn(component,'toggleColonyFreeCameraN2').mockImplementation(()=>{
            component.colonyCameraModeN2.set('FREE');
          });
          fixture.detectChanges();
          const root=fixture.nativeElement as HTMLElement;
          const group=root.querySelector('.scientific-preview__colony-views')!;
          const buttons=group.querySelectorAll<HTMLButtonElement>('button');
          expect(Array.from(buttons,button=>button.textContent?.trim())).toEqual(['VISTA DE COLONIA','MIRADA LIBRE 360°']);
          const orbit=buttons[0]!,look=buttons[1]!;
          expect(orbit.getAttribute('aria-pressed')).toBe('true');
          expect(look.getAttribute('aria-pressed')).toBe('false');
          look.click();fixture.detectChanges();
          expect(orbit.getAttribute('aria-pressed')).toBe('false');
          expect(look.getAttribute('aria-pressed')).toBe('true');
          expect(look.textContent?.trim()).toBe('MIRADA LIBRE 360°');
          look.click();fixture.detectChanges();expect(free).toHaveBeenCalledTimes(1);
          orbit.click();fixture.detectChanges();
          expect(component.colonyCameraModeN2()).toBe('ORBIT');
          expect(component.colonyInspectionViewCOLSURF3()).toBe('COLONY');
          expect(orbit.getAttribute('aria-pressed')).toBe('true');
          expect(look.getAttribute('aria-pressed')).toBe('false');
          expect(root.querySelector('[data-testid="t7c-colony-close"]')).not.toBeNull();
          expect(root.querySelector('.scientific-preview__header')?.textContent).toContain('RESTABLECER VISTA');
        }finally{fixture.destroy();}
      }
    }finally{getContext.mockRestore();}
  });
});


describe('HF4h-R4 · botón de inspección nocturna en ficha',()=>{
  it('toggles planet and moon views, suspends in surface inspection and resets when the model changes',async()=>{
    const getContext=vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(null);
    try{
      await TestBed.configureTestingModule({imports:[ScientificBodyPreview]}).compileComponents();
      const fixture=TestBed.createComponent(ScientificBodyPreview);
      const component=fixture.componentInstance;
      fixture.componentRef.setInput('model',planetPreviewModel());
      fixture.detectChanges();
      const root=fixture.nativeElement as HTMLElement;
      const button=()=>root.querySelector<HTMLButtonElement>('[data-testid="scientific-body-preview-night-toggle"]');
      expect(button()?.getAttribute('aria-pressed')).toBe('false');
      const rotation=component.autoRotate();
      button()!.click();fixture.detectChanges();
      expect(button()?.getAttribute('aria-pressed')).toBe('true');
      expect(button()?.textContent).toContain('DESACTIVAR MODO NOCTURNO');
      expect(component.autoRotate()).toBe(rotation);
      expect(component.ficheNightActiveHF4hR4()).toBe(true);
      component.surfaceExplorationActive39.set(true);
      expect(component.ficheNightActiveHF4hR4()).toBe(false);
      component.toggleFicheNightHF4hR4();
      expect(component.ficheNightModeHF4hR4()).toBe(true);
      component.surfaceExplorationActive39.set(false);
      expect(component.ficheNightActiveHF4hR4()).toBe(true);
      button()!.click();fixture.detectChanges();
      expect(component.ficheNightActiveHF4hR4()).toBe(false);
      button()!.click();fixture.detectChanges();
      fixture.componentRef.setInput('model',moonPreviewModel());fixture.detectChanges();
      expect(button()?.getAttribute('aria-pressed')).toBe('false');
      button()!.click();fixture.detectChanges();
      expect(component.ficheNightActiveHF4hR4()).toBe(true);
      fixture.componentRef.setInput('model',asteroidPreviewModel());fixture.detectChanges();
      expect(button()).toBeNull();
      expect(component.ficheNightModeHF4hR4()).toBe(false);
    }finally{getContext.mockRestore();}
  });
});
