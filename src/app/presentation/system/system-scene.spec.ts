import { buildDysonShipPhysicalMetrics } from './system-scene-dyson-ship-physics';
import {
  TestBed,
} from '@angular/core/testing';

import {
  provideRouter,
} from '@angular/router';

import {
  vi,
} from 'vitest';

import {
  DiscoveryState,
} from '../../domain/discovery/discovery-state';

import {
  MinorBodyKind,
} from '../../domain/planetary/minor-body-kind';

import {
  ArchiveStellarSystemKnowledgeLevel,
} from '../genesis-archive/archive-stellar-system-card';

import {
  SYSTEM_SCENE_RUNTIME_FACTORY,
  SystemScene,
  SystemSceneWebGl2UnavailableError,
  systemSceneCameraFovDegrees,
  systemSceneDevicePixelRatio,
  systemScenePickingRadiusScene,
  type SystemSceneLayerVisibility,
  type SystemSceneRuntime,
  type SystemSceneSelectionChangeHandler,
} from './system-scene';

import {
  type SystemSceneSnapshot,
} from './system-scene-snapshot';

describe(
  'SystemScene through point 25.11',
  () => {

    let resize:
      SystemSceneRuntime['resize'];

    let render:
      SystemSceneRuntime['render'];

    let dispose:
      SystemSceneRuntime['dispose'];

    let resetView:
      NonNullable<SystemSceneRuntime['resetView']>;

    let followBody:
      NonNullable<SystemSceneRuntime['followBody']>;

    let focusLaboratorySystem:
      NonNullable<SystemSceneRuntime['focusLaboratorySystem']>;

    let stopFollowing:
      NonNullable<SystemSceneRuntime['stopFollowing']>;

    let setLayerVisibility:
      NonNullable<SystemSceneRuntime['setLayerVisibility']>;

    let setPageVisible:
      NonNullable<SystemSceneRuntime['setPageVisible']>;

    let runtime: SystemSceneRuntime;

    let runtimeFactory:
      ReturnType<typeof vi.fn>;

    let capturedSelectionHandler:
      SystemSceneSelectionChangeHandler | null;

    beforeEach(
      async () => {

        capturedSelectionHandler =
          null;

        resize =
          vi.fn(
            (
              _width:
                number,

              _height:
                number,

              _devicePixelRatio:
                number,
            ): void => {},
          );

        render =
          vi.fn(
            (
              _snapshot:
                SystemSceneSnapshot,
            ) =>
              Object.freeze({
                renderer:
                  'WEBGL2' as const,
                shaderPipeline:
                  'GLSL_WEBGL2_V1' as const,
                webGpuEvaluation:
                  'API_UNAVAILABLE' as const,
                physicalBodyCount:
                  3,
                sceneObjectCount:
                  11,
              }),
          );

        dispose =
          vi.fn(
            (): void => {},
          );

        resetView =
          vi.fn(
            (): void => {},
          );

        followBody =
          vi.fn(
            (
              _bodyId:
                string,
            ): boolean => true,
          );

        focusLaboratorySystem = vi.fn(
          (_starId: string, _radiusScene: number): boolean => true,
        );

        stopFollowing =
          vi.fn(
            (): void => {},
          );

        setLayerVisibility =
          vi.fn(
            (
              _visibility:
                SystemSceneLayerVisibility,
            ): void => {},
          );

        setPageVisible =
          vi.fn(
            (
              _visible:
                boolean,
            ): void => {},
          );

        runtime =
          {
            resize,
            render,
            resetView,
            followBody,
            focusLaboratorySystem,
            stopFollowing,
            setLayerVisibility,
            setPageVisible,
            dispose,
          };

        runtimeFactory =
          vi.fn(
            (
              _canvas:
                HTMLCanvasElement,

              onSelectionChange?:
                SystemSceneSelectionChangeHandler,
            ): SystemSceneRuntime => {
              capturedSelectionHandler =
                onSelectionChange ??
                null;

              return runtime;
            },
          );

        await TestBed
          .configureTestingModule({
            imports: [
              SystemScene,
            ],

            providers: [
              provideRouter(
                [],
              ),
              {
                provide:
                  SYSTEM_SCENE_RUNTIME_FACTORY,

                useValue:
                  runtimeFactory,
              },
            ],
          })
          .compileComponents();
      },
    );

    it(
      'should initialize the injected Three.js runtime, render the exact snapshot and expose READY state',
      () => {

        const fixture =
          TestBed.createComponent(
            SystemScene,
          );

        const snapshot =
          sceneSnapshot();

        fixture
          .componentRef
          .setInput(
            'snapshot',
            snapshot,
          );

        fixture.detectChanges();

        expect(
          runtimeFactory,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          setPageVisible,
        ).toHaveBeenCalledWith(
          true,
        );

        expect(
          render,
        ).toHaveBeenCalledWith(
          snapshot,
        );

        expect(
          fixture
            .componentInstance
            .renderState(),
        ).toBe(
          'ready',
        );

        expect(
          fixture
            .nativeElement
            .querySelector(
              '[data-testid="system-scene-ready"]',
            ),
        ).toBeTruthy();

        expect(
          fixture
            .componentInstance
            .renderInfo()
            ?.physicalBodyCount,
        ).toBe(
          3,
        );

        expect(
          fixture
            .componentInstance
            .renderInfo()
            ?.shaderPipeline,
        ).toBe(
          'GLSL_WEBGL2_V1',
        );

        expect(
          fixture
            .componentInstance
            .renderInfo()
            ?.webGpuEvaluation,
        ).toBe(
          'API_UNAVAILABLE',
        );

        expect(
          fixture
            .nativeElement
            .querySelector(
              '[data-testid="system-scene-controls"]',
            )
            ?.textContent,
        ).toContain(
          'ORBITAR',
        );


        expect(
          fixture
            .nativeElement
            .querySelector(
              '[data-testid="system-scene-ready"]',
            )
            ?.textContent,
        ).toContain(
          'ESCENA LISTA',
        );

        expect(
          fixture
            .nativeElement
            .querySelector(
              '[data-testid="system-scene-ready"]',
            )
            ?.textContent,
        ).toContain(
          'ATM · TERM · NOCTURNO',
        );

        expect(
          fixture
            .nativeElement
            .querySelector(
              '[data-testid="system-scene-ready"]',
            )
            ?.textContent,
        ).toContain(
          'NDD · INST · CACHÉ',
        );
      },
    );

    it('samples the selected body camera distance even when the camera stops and cleans up on close', () => {
      const fixture = TestBed.createComponent(SystemScene);
      fixture.componentRef.setInput('snapshot', sceneSnapshot());
      fixture.detectChanges();
      vi.useFakeTimers();
      try {
        let centerDistanceScene = 1234.125;
        const reader = vi.fn((bodyId: string) => ({ bodyId, centerDistanceScene,
          pivotDistanceScene: 0.25, minimumPivotDistanceScene: 0.25, freeWheelAvailable: false }));
        runtime.readCameraDistanceORBVIS1R4 = reader;
        const select = capturedSelectionHandler as SystemSceneSelectionChangeHandler;
        select({ bodyId: 'star-a', kind: 'star', title: 'Jotheria A', label: 'A' });
        fixture.detectChanges();
        const element = fixture.nativeElement as HTMLElement;
        const read = () => fixture.componentInstance.cameraDistanceORBVIS1R4();
        expect(read()?.centerDistanceScene).toBe(1234.125);
        expect(element.querySelector('[data-testid="system-scene-camera-distance"]')).toBeNull();
        centerDistanceScene = 0.125;
        vi.advanceTimersByTime(200);
        fixture.detectChanges();
        expect(read()?.centerDistanceScene).toBe(0.125);
        expect(read()?.freeWheelAvailable).toBe(false);
        expect(element.querySelector('[data-testid="system-scene-camera-distance"]')).toBeNull();
        fixture.componentInstance.closeSelectedBodyCard();
        const count = reader.mock.calls.length;
        vi.advanceTimersByTime(600);
        expect(reader).toHaveBeenCalledTimes(count);
        fixture.componentInstance.openSelectedBodyCard();
        expect(reader).toHaveBeenCalledTimes(count + 1);
        select({ bodyId: 'planet-1', kind: 'planet', title: 'Jotheria b', label: 'b' });
        expect(reader).toHaveBeenLastCalledWith('planet-1');
        select(null);
        expect(fixture.componentInstance.cameraDistanceORBVIS1R4()).toBeNull();
        const cleared = reader.mock.calls.length;
        vi.advanceTimersByTime(400);
        expect(reader).toHaveBeenCalledTimes(cleared);
        select({ bodyId: 'star-a', kind: 'star', title: 'Jotheria A', label: 'A' });
      } finally {
        fixture.destroy();
        vi.useRealTimers();
      }
    });

    it('ORBVIS.1R9-HF2: preserves stellar following on close or empty-space deselection without resetting the camera', () => {
      const fixture = TestBed.createComponent(SystemScene);
      fixture.componentRef.setInput('snapshot', sceneSnapshot());
      fixture.componentRef.setInput('gameplaySceneControls', true);
      fixture.componentRef.setInput('laboratoryCloseZoom', true);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      const select = capturedSelectionHandler as SystemSceneSelectionChangeHandler;
      const body = { bodyId: 'star-a', kind: 'star' as const, title: 'Jotheria A', label: 'A' };
      runtime.deselectBody = vi.fn(() => select(null));
      runtime.readCameraDistanceORBVIS1R4 = (bodyId: string) => ({ bodyId,
        centerDistanceScene: 12, pivotDistanceScene: 12, minimumPivotDistanceScene: 0.006,
        freeWheelAvailable: !component.trackingSelection() });
      try {
        select(body);
        component.followSelectedBody();
        expect(component.trackingSelection()?.bodyId).toBe(body.bodyId);
        fixture.detectChanges();
        (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
          '[data-testid="system-scene-body-card-close"]')?.click();
        expect(runtime.deselectBody).toHaveBeenCalledTimes(1);
        expect(stopFollowing).not.toHaveBeenCalled();
        expect(component.selection()).toBeNull();
        expect(component.trackingSelection()?.bodyId).toBe(body.bodyId);
        expect(component.bodyCardOpen()).toBe(false);
        expect(component.manualFreeWheelORBVIS1R6()).toBe(false);
        expect(component.cameraDistanceORBVIS1R4()).toBeNull();
        select(body);
        expect(component.cameraDistanceORBVIS1R4()?.freeWheelAvailable).toBe(false);
        component.followSelectedBody();
        select(null); // existing canvas picking callback on empty space
        expect(stopFollowing).not.toHaveBeenCalled();
        expect(component.trackingSelection()?.bodyId).toBe(body.bodyId);
        select(null);
        expect(stopFollowing).not.toHaveBeenCalled();
        expect(resetView).not.toHaveBeenCalled();
        select(body);
        component.followSelectedBody();
      } finally {
        fixture.destroy();
      }
      expect(stopFollowing).not.toHaveBeenCalled();
    });

    it('ORBVIS.2: controls are opt-in, closing the clock preserves time and navigation uses the known scene', () => {
      const fixture=TestBed.createComponent(SystemScene);
      const snapshot=sceneSnapshot();
      const rate=vi.fn(),labels=vi.fn(),context=vi.fn();
      runtime.setClockRateORBVIS2=rate;runtime.setLabelsORBVIS2=labels;runtime.setOrbvis2Context=context;
      runtime.navigateToObjectORBVIS2=vi.fn((id:string)=>{
        const body=snapshot.stars.find(s=>s.id===id)!;
        (capturedSelectionHandler as SystemSceneSelectionChangeHandler)({bodyId:id,kind:'star',title:body.title,label:body.label});
        return true;
      });
      fixture.componentRef.setInput('snapshot',snapshot);
      fixture.componentRef.setInput('gameplaySceneControls',true);
      fixture.detectChanges();
      const root=fixture.nativeElement as HTMLElement;
      const click=(id:string)=>{root.querySelector<HTMLButtonElement>(`[data-testid="${id}"]`)!.click();fixture.detectChanges();};
      const component=fixture.componentInstance;
      try {
        expect(context).toHaveBeenLastCalledWith(true);
        expect(rate).toHaveBeenLastCalledWith(1);
        expect(root.querySelector('[data-testid="system-scene-clock-panel"]')).toBeNull();
        expect(root.querySelector('[data-testid="system-scene-labels-toggle"]')?.textContent).toContain('OFF');
        click('system-scene-clock-toggle');
        expect(root.querySelector('[data-testid="system-scene-clock-panel"]')).not.toBeNull();
        const clockSpeed=()=>root.querySelector('[data-testid="system-scene-clock-speed-407"]')?.textContent?.trim();
        expect(clockSpeed()).toBe('×1');
        expect(root.querySelector('[data-testid="system-scene-dyson-count"]')).toBeNull();
        expect(root.querySelector('.system-scene__hud')?.textContent?.trim()).toBe('ESCENA CIENTÍFICA 3D');
        const exploration=root.querySelector<HTMLButtonElement>('[data-testid="system-scene-clock-inspection-407"]')!;
        expect(exploration.textContent).toContain('Ritmo de exploración');
        click('system-scene-clock-physical-407');expect(component.clockMode407()).toBe('PHYSICAL');
        click('system-scene-clock-inspection-407');expect(component.clockMode407()).toBe('INSPECTION');
        expect(exploration.getAttribute('aria-pressed')).toBe('true');
        click('system-scene-clock-close');expect(root.querySelector('[data-testid="system-scene-clock-panel"]')).toBeNull();
        click('system-scene-clock-toggle');
        component.changeClockSpeedORBVIS2(-1);component.changeClockDirectionORBVIS2(-1);
        expect(rate).toHaveBeenLastCalledWith(-.5);
        fixture.detectChanges();expect(clockSpeed()).toBe('−×0,5');
        click('system-scene-clock-pause-407');expect(rate).toHaveBeenLastCalledWith(0);
        expect(clockSpeed()).toBe('−×0,5');
        expect(root.querySelector('[data-testid="system-scene-clock-pause-407"]')?.textContent).toContain('REANUDAR');
        expect(root.querySelector('[data-testid="system-scene-clock-pause-407"]')?.getAttribute('aria-pressed')).toBe('true');
        const calls=rate.mock.calls.length;click('system-scene-clock-toggle');click('system-scene-clock-toggle');
        expect(rate.mock.calls.length).toBe(calls);expect(component.clockPausedORBVIS2()).toBe(true);
        component.toggleClockPauseORBVIS2();expect(rate).toHaveBeenLastCalledWith(-.5);
        click('system-scene-clock-rate-reset-407');expect(clockSpeed()).toBe('×1');
        expect(component.clockDirectionORBVIS2()).toBe(1);expect(rate).toHaveBeenLastCalledWith(1);
        click('system-scene-labels-toggle');expect(labels).toHaveBeenLastCalledWith(true);
        click('system-scene-labels-toggle');expect(labels).toHaveBeenLastCalledWith(false);
        click('system-scene-planet-navigator-toggle');
        component.navigatorSearchORBVIS2.set(snapshot.stars[0]!.id);fixture.detectChanges();
        click('system-scene-object-destination');
        expect(runtime.navigateToObjectORBVIS2).toHaveBeenCalledWith(snapshot.stars[0]!.id);
        expect(component.trackingSelection()?.bodyId).toBe(snapshot.stars[0]!.id);
        expect(root.querySelector('[data-testid="system-scene-planet-navigator"]')).toBeNull();
      } finally {fixture.destroy();}
    });

    it('DYSON.3: marker switch is independent of labels and only in gameplay controls', () => {
      const fixture=TestBed.createComponent(SystemScene);
      const markers=vi.fn(),labels=vi.fn();
      runtime.setDysonShipMarkersVisible=markers;runtime.setLabelsORBVIS2=labels;
      runtime.shipCountHF11=()=>1;
      fixture.componentRef.setInput('snapshot',sceneSnapshot());fixture.detectChanges();
      const root=fixture.nativeElement as HTMLElement;
      const button=()=>root.querySelector<HTMLButtonElement>('[data-testid="system-scene-dyson-ship-markers-toggle"]');
      try {
        expect(button()).toBeNull();
        fixture.componentRef.setInput('gameplaySceneControls',true);fixture.detectChanges();
        expect(button()?.getAttribute('aria-pressed')).toBe('false');
        expect(root.querySelector('.system-scene__top-stack--wide')).not.toBeNull();
        const calls=labels.mock.calls.length;
        const art=root.querySelector<HTMLButtonElement>('[data-testid="system-scene-layer-artificial-satellites"]')!;
        expect(fixture.componentInstance.moonsVisible()).toBe(true);
        expect(button()?.disabled).toBe(true);
        art.click();fixture.detectChanges();
        expect(button()?.disabled).toBe(false);
        button()!.click();fixture.detectChanges();
        expect(button()?.getAttribute('aria-pressed')).toBe('true');expect(markers).toHaveBeenLastCalledWith(true);
        expect(labels.mock.calls.length).toBe(calls);
        button()!.click();fixture.detectChanges();expect(markers).toHaveBeenLastCalledWith(false);
        button()!.click();fixture.detectChanges();
        art.click();fixture.detectChanges();
        expect(button()?.disabled).toBe(true);
        expect(button()?.getAttribute('aria-pressed')).toBe('false');
        expect(markers).toHaveBeenLastCalledWith(false);
        expect(setLayerVisibility).toHaveBeenLastCalledWith(expect.objectContaining({artificialSatellites:false,moons:true}));
        art.click();fixture.detectChanges();
        expect(button()?.getAttribute('aria-pressed')).toBe('false');
        expect(setLayerVisibility).toHaveBeenLastCalledWith(expect.objectContaining({artificialSatellites:true,moons:true}));
        fixture.componentRef.setInput('gameplaySceneControls',false);fixture.detectChanges();
        expect(button()).toBeNull();expect(root.querySelector('.system-scene__top-stack--wide')).toBeNull();
      } finally {fixture.destroy();}
    });

    it('DYSON.4: opens an individual ship fiche, follows it and preserves tracking when returning', () => {
      const fixture=TestBed.createComponent(SystemScene);
      fixture.componentRef.setInput('snapshot',sceneSnapshot());
      fixture.componentRef.setInput('gameplaySceneControls',true);
      fixture.detectChanges();
      const component=fixture.componentInstance;
      const root=fixture.nativeElement as HTMLElement;
      const select=capturedSelectionHandler as SystemSceneSelectionChangeHandler;
      const shipId='dyson-ship:fixture';
      runtime.readDysonShip=id=>id===shipId?{id,title:'Transporte Dyson 001',originTitle:'Jotheria b',hostTitle:'Jotheria A',originKind:'NATIVE',lineage:'HUMANOID',tier:'ADVANCED',structure:'RING',construction:40,flightSeconds:30,physical:buildDysonShipPhysicalMetrics({id:shipId,tier:'ADVANCED',lineage:'HUMANOID',structure:'RING',originKind:'NATIVE',distanceAu:12}),phase:'OUTBOUND',visible:true}:null;
      runtime.deselectBody=()=>select(null);
      runtime.followBody=vi.fn(()=>true);
      runtime.setDysonRemainingRoute=vi.fn();
      runtime.shipCountHF11=()=>1;
      component.toggleArtificialSatellites();
      try{
        select({bodyId:shipId,kind:'ship',title:'Transporte Dyson 001',label:'Transporte logístico'});
        fixture.detectChanges();
        expect(root.querySelector('[data-testid="system-scene-ship-card"]')?.textContent).toContain('Jotheria b');
        const routeButton=()=>root.querySelector<HTMLButtonElement>('[data-testid="system-scene-ship-route"]')!;
        expect(routeButton().textContent).toContain('VER RUTA');
        routeButton().click();fixture.detectChanges();
        expect(runtime.setDysonRemainingRoute).toHaveBeenLastCalledWith(shipId);
        expect(routeButton().textContent).toContain('OCULTAR RUTA');
        routeButton().click();fixture.detectChanges();
        expect(runtime.setDysonRemainingRoute).toHaveBeenLastCalledWith(null);
        routeButton().click();fixture.detectChanges();
        root.querySelector<HTMLButtonElement>('[data-testid="system-scene-follow-ship"]')!.click();fixture.detectChanges();
        expect(runtime.followBody).toHaveBeenCalledWith(shipId);
        expect(component.trackingSelection()?.bodyId).toBe(shipId);
        expect(component.manualFreeWheelORBVIS1R6()).toBe(false);
        root.querySelector<HTMLButtonElement>('[data-testid="system-scene-open-ship-fiche"]')!.click();fixture.detectChanges();
        expect(root.querySelector('[data-testid="system-scene-ship-fiche"]')?.textContent).toContain('30.0 s');
        expect(root.querySelector('app-dyson-ship-preview')).not.toBeNull();
        component.closeDysonShipFiche();fixture.detectChanges();
        expect(root.querySelector('[data-testid="system-scene-ship-fiche"]')).toBeNull();
        expect(component.trackingSelection()?.bodyId).toBe(shipId);
        component.closeSelectedBodyCard();fixture.detectChanges();
        expect(component.selectedDysonShip()).toBeNull();
        expect(component.dysonRemainingRouteVisible()).toBe(false);
        expect(component.trackingSelection()?.bodyId).toBe(shipId);
        select({bodyId:'star-a',kind:'star',title:'Jotheria A',label:'A'});fixture.detectChanges();
        expect(root.querySelector('[data-testid="system-scene-body-card"]')).not.toBeNull();
        expect(root.querySelector('[data-testid="system-scene-ship-card"]')).toBeNull();
      }finally{fixture.destroy();}
    });

    it('HF7: clicking an orbital terminal opens its own inspection fiche',()=>{
      const fixture=TestBed.createComponent(SystemScene);
      fixture.componentRef.setInput('snapshot',sceneSnapshot());
      fixture.componentRef.setInput('gameplaySceneControls',true);fixture.detectChanges();
      const select=capturedSelectionHandler as SystemSceneSelectionChangeHandler;
      runtime.readColonialHubVISCIV7=id=>id==='terminal'?{id,title:'Jotheria b · Megaestación',hostTitle:'Jotheria b',dockCount:8,routeCount:3,rotationY:0,
        plan:{id:'terminal',natalPlanetId:'home',founderSpeciesId:'species',lineage:'INSECTOID',structure:'RING',orbitRadiusPlanetRadii:40,
          inclinationRadians:.1,ascendingNodeRadians:0,phaseRadians:0,angularSpeedRadiansPerDay:.02,stationScaleScene:.024,hullColorHex:'#b7c8d6',lineColorHex:'#a3ddff',lineOpacity01:.4}}:null;
      runtime.deselectBody=()=>select(null);
      runtime.holdTrackingFramingORBVIS1R9HF2=vi.fn();
      runtime.setManualFreeWheelORBVIS1R6=vi.fn();
      runtime.artificialDestinationsORBVIS2=()=>[{id:'terminal',kind:'artificial',title:'Jotheria b · Megaestación',label:'Terminal',category:'Megaestaciones orbitales',host:'Jotheria b',colorHex:'#a3ddff'}];
      runtime.navigateToObjectORBVIS2=vi.fn(id=>{select({bodyId:id,kind:'artificial',title:'Jotheria b · Megaestación',label:'Terminal'});return true;});
      try{
        select({bodyId:'terminal',kind:'artificial',title:'Jotheria b · Megaestación',label:'Terminal'});fixture.detectChanges();
        const root=fixture.nativeElement as HTMLElement;
        const fiche=root.querySelector('[data-testid="system-scene-colonial-hub-fiche"]');
        expect(fiche?.textContent).toContain('Jotheria b');expect(fiche?.textContent).toContain('Insectoide');
        expect(fiche?.textContent).toContain('Muelles de acoplamiento');expect(fiche?.textContent).toContain('Rutas comerciales');
        expect(fiche?.querySelector('app-dyson-ship-preview')).not.toBeNull();
        fiche!.querySelector<HTMLButtonElement>('header button')!.click();fixture.detectChanges();
        expect(root.querySelector('[data-testid="system-scene-colonial-hub-fiche"]')).toBeNull();
        // A navigation to the modal must finish its approach on return.
        const component=fixture.componentInstance;
        component.navigatorEntriesORBVIS2.set(runtime.artificialDestinationsORBVIS2!());
        component.navigateToObjectORBVIS2('terminal');fixture.detectChanges();
        expect(component.trackingSelection()?.bodyId).toBe('terminal');
        expect(component.manualFreeWheelORBVIS1R6()).toBe(false);
        vi.mocked(runtime.holdTrackingFramingORBVIS1R9HF2!).mockClear();
        root.querySelector<HTMLButtonElement>('[data-testid="system-scene-colonial-hub-fiche"] header button')!.click();fixture.detectChanges();
        expect(runtime.holdTrackingFramingORBVIS1R9HF2).not.toHaveBeenCalled();
        // The direct follow button has the same modal-close lifecycle.
        select({bodyId:'terminal',kind:'artificial',title:'Jotheria b · Megaestación',label:'Terminal'});fixture.detectChanges();
        const modal=root.querySelector('[data-testid="system-scene-colonial-hub-fiche"]')!;
        Array.from(modal.querySelectorAll<HTMLButtonElement>('button')).find(b=>b.textContent?.includes('CENTRAR Y VOLVER'))!.click();fixture.detectChanges();
        expect(followBody).toHaveBeenCalledWith('terminal');
        expect(runtime.holdTrackingFramingORBVIS1R9HF2).not.toHaveBeenCalled();
        expect(component.trackingSelection()?.bodyId).toBe('terminal');
      }finally{fixture.destroy();}
    });

    it('ORBVIS.1R6: manual wheel and panel toggles, planet destination and deselection keeps wheel OFF', () => {
      const fixture = TestBed.createComponent(SystemScene);
      const base = sceneSnapshot();
      const snapshot = Object.freeze({ ...base, planets: Object.freeze(base.planets.map(planet =>
        Object.freeze({ ...planet, orbitalHomeStarIds: Object.freeze([base.stars[0]!.id]) }))) });
      const manual = vi.fn();
      runtime.setManualFreeWheelORBVIS1R6 = manual;
      runtime.navigateToPlanetORBVIS1R6 = vi.fn((id: string) => {
        const body = snapshot.planets.find(planet => planet.id === id)!;
        (capturedSelectionHandler as SystemSceneSelectionChangeHandler)({bodyId:id, kind:'planet',label:body.label,title:body.title});
        return true;
      });
      fixture.componentRef.setInput('snapshot', snapshot);
      fixture.componentRef.setInput('gameplaySceneControls', true);
      fixture.componentRef.setInput('laboratoryCloseZoom', true);
      fixture.detectChanges();
      const root = fixture.nativeElement as HTMLElement;
      const click = (id: string) => { root.querySelector<HTMLButtonElement>(`[data-testid="${id}"]`)!.click(); fixture.detectChanges(); };
      try {
        expect(render).toHaveBeenCalledWith(snapshot, true, true, true);
        expect(manual).toHaveBeenLastCalledWith(true);
        click('system-scene-free-wheel-toggle');
        expect(manual).toHaveBeenLastCalledWith(false);
        expect(root.querySelector('[data-testid="system-scene-lab-stellar-distances"]')).toBeNull();
        expect(root.querySelector('[data-testid="system-scene-stellar-distances-toggle"]')?.textContent).toContain('OFF');
        click('system-scene-stellar-distances-toggle');
        expect(root.querySelector('[data-testid="system-scene-lab-stellar-distances"]')).not.toBeNull();
        click('system-scene-stellar-distances-toggle');
        expect(root.querySelector('[data-testid="system-scene-lab-stellar-distances"]')).toBeNull();
        if (fixture.componentInstance.planetsVisible()) click('system-scene-layer-planets');
        expect(root.querySelector('[data-testid="system-scene-planet-navigator-toggle"]')?.textContent).toContain('IR A OBJETO');
        click('system-scene-planet-navigator-toggle');
        expect(root.querySelectorAll('[data-testid="system-scene-planet-destination"]')).toHaveLength(snapshot.planets.length);
        click('system-scene-planet-destination');
        expect(runtime.navigateToPlanetORBVIS1R6).toHaveBeenCalledWith(snapshot.planets[0]!.id);
        expect(fixture.componentInstance.planetsVisible()).toBe(true);
        expect(fixture.componentInstance.trackingSelection()?.bodyId).toBe(snapshot.planets[0]!.id);
        expect(root.querySelector('[data-testid="system-scene-planet-navigator"]')).toBeNull();
        expect(fixture.componentInstance.manualFreeWheelORBVIS1R6()).toBe(false);
        fixture.componentInstance.closeSelectedBodyCard();
        expect(fixture.componentInstance.manualFreeWheelORBVIS1R6()).toBe(false);
        click('system-scene-free-wheel-toggle');
        expect(manual.mock.calls.map(call => call[0])).toEqual([true, false, true]);
      } finally { fixture.destroy(); }
    });

    it('only forwards the close-zoom setting when the host opts in', () => {
      const fixture = TestBed.createComponent(SystemScene);
      const snapshot = sceneSnapshot();
      fixture.componentRef.setInput('snapshot', snapshot);
      fixture.componentRef.setInput('laboratoryCloseZoom', true);
      fixture.detectChanges();
      expect(render).toHaveBeenCalledWith(snapshot, true);
    });

    it('keeps laboratory optics unchanged even when close zoom is enabled', () => {
      const fixture = TestBed.createComponent(SystemScene);
      const snapshot = sceneSnapshot();
      fixture.componentRef.setInput('snapshot', snapshot);
      fixture.componentRef.setInput('laboratoryCloseZoom', true);
      fixture.componentRef.setInput('laboratoryOrbitControls', true);
      fixture.detectChanges();
      expect(render).toHaveBeenCalledWith(snapshot, true, false, false);
      fixture.componentRef.setInput('gameplaySceneControls', true);
      fixture.detectChanges();
      expect(render).toHaveBeenLastCalledWith(snapshot, true, true, true);
    });

    it('enables production orbit visibility, opt-in real AU telemetry and star-only camera tracking', () => {
      const fixture = TestBed.createComponent(SystemScene);
      const snapshot = sceneSnapshot();
      fixture.componentRef.setInput('snapshot', snapshot);
      fixture.componentRef.setInput('gameplaySceneControls', true);
      fixture.componentRef.setInput('laboratoryCloseZoom', true);
      fixture.detectChanges();
      const element = fixture.nativeElement as HTMLElement;
      expect(render).toHaveBeenCalledWith(snapshot, true, true, true);
      const orbits = element.querySelector<HTMLButtonElement>(
        '[data-testid="system-scene-lab-orbit-lines"]',
      )!;
      expect(orbits).toBeTruthy();
      orbits.click();
      fixture.detectChanges();
      expect(orbits.getAttribute('aria-pressed')).toBe('false');
      expect(setLayerVisibility).toHaveBeenLastCalledWith(
        expect.objectContaining({ orbits: false }),
      );

      const distances = element.querySelector<HTMLButtonElement>('[data-testid="system-scene-stellar-distances-toggle"]')!;
      expect(distances).toBeTruthy();
      expect(distances.getAttribute('aria-pressed')).toBe('false');
      expect(element.querySelector('[data-testid="system-scene-lab-stellar-distances"]')).toBeNull();
      distances.click();
      fixture.detectChanges();
      expect(distances.getAttribute('aria-pressed')).toBe('true');
      const measurements = element.querySelectorAll('[data-testid="system-scene-lab-star-distance"]');
      expect(measurements).toHaveLength(1);
      expect(measurements[0]!.textContent).toMatch(/\d+\.\d{2} UA/);
      distances.click();
      fixture.detectChanges();
      expect(distances.getAttribute('aria-pressed')).toBe('false');
      expect(element.querySelector('[data-testid="system-scene-lab-stellar-distances"]')).toBeNull();
      const controls = element.querySelectorAll<HTMLButtonElement>(
        '[data-testid="system-scene-lab-center-system"]',
      );
      expect(controls).toHaveLength(2);
      expect(controls[0]!.textContent).toContain('CENTRAR ESTRELLA A');
      controls[0]!.click();
      fixture.detectChanges();
      expect(focusLaboratorySystem).toHaveBeenCalledWith('star-a', expect.any(Number));
      expect(fixture.componentInstance.focusedLaboratoryStar()).toBe('star-a');
      element.querySelector<HTMLButtonElement>('[data-testid="system-scene-reset-view"]')!.click();
      expect(fixture.componentInstance.focusedLaboratoryStar()).toBeNull();
    });

    it('does not leak stellar distances or stellar focus before orbital cataloguing', () => {
      const fixture = TestBed.createComponent(SystemScene);
      fixture.componentRef.setInput('snapshot', Object.freeze({
        ...sceneSnapshot(),
        knowledgeLevel: ArchiveStellarSystemKnowledgeLevel.IDENTIFIED,
      }));
      fixture.componentRef.setInput('gameplaySceneControls', true);
      fixture.detectChanges();
      const element = fixture.nativeElement as HTMLElement;
      expect(element.querySelector('[data-testid="system-scene-lab-stellar-distances"]')).toBeNull();
      expect(element.querySelector('[data-testid="system-scene-lab-center-system"]')).toBeNull();
      expect(element.querySelector('[data-testid="system-scene-lab-orbit-lines"]')).toBeTruthy();
    });

    it(
      'should reject mutable scene input before it reaches even an injected renderer runtime',
      () => {

        const fixture =
          TestBed.createComponent(
            SystemScene,
          );

        const mutableSnapshot = {
          ...sceneSnapshot(),
        } as SystemSceneSnapshot;

        fixture
          .componentRef
          .setInput(
            'snapshot',
            mutableSnapshot,
          );

        fixture.detectChanges();

        expect(
          render,
        ).not.toHaveBeenCalled();

        expect(
          fixture
            .componentInstance
            .renderState(),
        ).toBe(
          'error',
        );
      },
    );

    it(
      'should expose shared body selection state and reset-view controls to every SystemScene host',
      () => {

        const fixture =
          TestBed.createComponent(
            SystemScene,
          );

        fixture
          .componentRef
          .setInput(
            'snapshot',
            sceneSnapshot(),
          );

        const emittedSelections: unknown[] = [];

        fixture
          .componentInstance
          .bodySelectionChange
          .subscribe(
            selection => {
              emittedSelections.push(
                selection,
              );
            },
          );

        fixture.detectChanges();

        expect(
          capturedSelectionHandler,
        ).not.toBeNull();

        (
          capturedSelectionHandler as
            SystemSceneSelectionChangeHandler
        )(
          Object.freeze({
            bodyId:
              'planet-1',
            kind:
              'planet',
            label:
              'b',
            title:
              'Jotheria b',
          }),
        );

        fixture.detectChanges();

        expect(
          fixture
            .componentInstance
            .selection()
            ?.bodyId,
        ).toBe(
          'planet-1',
        );

        expect(
          fixture
            .nativeElement
            .querySelector(
              '[data-testid="system-scene-selection"]',
            )
            ?.textContent,
        ).toContain(
          'Jotheria b',
        );

        expect(
          fixture
            .componentInstance
            .bodyCardOpen(),
        ).toBe(
          true,
        );

        expect(
          fixture
            .nativeElement
            .querySelector(
              '[data-testid="system-scene-body-card"]',
            )
            ?.textContent,
        ).toContain(
          'FICHA DE CUERPO',
        );

        expect(
          fixture
            .nativeElement
            .querySelector(
              '[data-testid="system-scene-body-card-risk"]',
            )
            ?.textContent,
        ).toContain(
          'APROXIMACIÓN',
        );

        (
          fixture
            .nativeElement as
              HTMLElement
        )
          .querySelector<HTMLButtonElement>(
            '[data-testid="system-scene-follow-selection"]',
          )
          ?.click();

        fixture.detectChanges();

        expect(
          followBody,
        ).toHaveBeenCalledWith(
          'planet-1',
        );

        expect(
          fixture
            .componentInstance
            .trackingSelection()
            ?.bodyId,
        ).toBe(
          'planet-1',
        );

        expect(
          fixture
            .nativeElement
            .querySelector(
              '[data-testid="system-scene-tracking-status"]',
            )
            ?.textContent,
        ).toContain(
          'Jotheria b',
        );

        expect(
          (
            fixture
              .nativeElement as
                HTMLElement
          )
            .querySelector<HTMLButtonElement>(
              '[data-testid="system-scene-follow-selection"]',
            )
            ?.disabled,
        ).toBe(
          true,
        );

        expect(
          emittedSelections,
        ).toHaveLength(
          1,
        );

        (
          fixture
            .nativeElement as
              HTMLElement
        )
          .querySelector<HTMLButtonElement>(
            '[data-testid="system-scene-reset-view"]',
          )
          ?.click();

        expect(
          resetView,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          fixture
            .componentInstance
            .trackingSelection(),
        ).toBeNull();
      },
    );

    it(
      'should expose the phase-26.2 QA fiche link only for selected stars when the host explicitly enables it',
      () => {
        const fixture =
          TestBed.createComponent(
            SystemScene,
          );

        fixture.componentRef.setInput(
          'snapshot',
          sceneSnapshot(),
        );
        fixture.detectChanges();

        const selectionHandler =
          capturedSelectionHandler as
            SystemSceneSelectionChangeHandler;

        selectionHandler(
          Object.freeze({
            bodyId:
              'star-a',
            kind:
              'star',
            label:
              'A',
            title:
              'Jotheria A',
          }),
        );

        fixture.detectChanges();

        expect(
          (
            fixture.nativeElement as
              HTMLElement
          ).querySelector(
            '[data-testid="system-scene-stellar-fiche-qa-link"]',
          ),
        ).toBeNull();

        fixture.componentRef.setInput(
          'stellarFicheQaRoute',
          '/laboratory/stellar-systems/fiche-qa',
        );

        fixture.detectChanges();

        const stellarLink =
          (
            fixture.nativeElement as
              HTMLElement
          ).querySelector<HTMLAnchorElement>(
            '[data-testid="system-scene-stellar-fiche-qa-link"]',
          );

        expect(
          stellarLink,
        ).toBeTruthy();
        expect(
          stellarLink?.textContent,
        ).toContain(
          'ABRIR FICHA CIENTÍFICA',
        );
        expect(
          stellarLink?.getAttribute(
            'href',
          ),
        ).toBe(
          '/laboratory/stellar-systems/fiche-qa',
        );

        selectionHandler(
          Object.freeze({
            bodyId:
              'planet-1',
            kind:
              'planet',
            label:
              'b',
            title:
              'Jotheria b',
          }),
        );

        fixture.detectChanges();

        expect(
          (
            fixture.nativeElement as
              HTMLElement
          ).querySelector(
            '[data-testid="system-scene-stellar-fiche-qa-link"]',
          ),
        ).toBeNull();
      },
    );

    it(
      'should open a navigation sheet for stars, planets, moons and every current minor-body family',
      () => {

        const fixture =
          TestBed.createComponent(
            SystemScene,
          );

        fixture
          .componentRef
          .setInput(
            'snapshot',
            sceneSnapshot(),
          );

        fixture.detectChanges();

        const selectionHandler =
          capturedSelectionHandler as
            SystemSceneSelectionChangeHandler;

        const cases = [
          ['star-a', 'star', 'Jotheria A', 'ESTRELLA'],
          ['planet-1', 'planet', 'Jotheria b', 'PLANETA'],
          ['moon-1-1', 'moon', 'Jotheria b I', 'LUNA'],
          ['minor-1-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA', 'minor-body', 'Asteroide AST-001', 'ASTEROIDE'],
          ['minor-2-BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB', 'minor-body', 'Cometa COM-005', 'COMETA'],
          ['minor-3-CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC', 'minor-body', 'TNO TNO-003', 'OBJETO TRANSNEPTUNIANO'],
          ['minor-4-DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD', 'minor-body', 'Capturado CAP-002', 'OBJETO EXTRASOLAR CAPTURADO'],
        ] as const;

        for (
          const [
            bodyId,
            kind,
            title,
            expectedText,
          ]
          of cases
        ) {
          selectionHandler(
            Object.freeze({
              bodyId,
              kind,
              label:
                title,
              title,
            }),
          );

          fixture.detectChanges();

          const card =
            (
              fixture.nativeElement as
                HTMLElement
            ).querySelector<HTMLElement>(
              '[data-testid="system-scene-selection"]',
            );

          expect(
            card,
          ).toBeTruthy();

          expect(
            card?.dataset['bodyId'],
          ).toBe(
            bodyId,
          );

          expect(
            card?.dataset['bodyKind'],
          ).toBe(
            kind,
          );

          expect(
            card?.textContent,
          ).toContain(
            expectedText,
          );
        }

        selectionHandler(
          Object.freeze({
            bodyId:
              'moon-1-1',
            kind:
              'moon',
            label:
              'I',
            title:
              'Jotheria b I',
          }),
        );

        fixture.detectChanges();

        expect(
          fixture.nativeElement.querySelector(
            '[data-testid="system-scene-selection"]',
          )?.textContent,
        ).toContain(
          'Anfitrión',
        );

        expect(
          fixture.nativeElement.querySelector(
            '[data-testid="system-scene-selection"]',
          )?.textContent,
        ).toContain(
          'Jotheria b',
        );
      },
    );

    it(
      'should let the user close and reopen the selected body sheet without clearing selection or camera tracking',
      () => {
        const fixture =
          TestBed.createComponent(
            SystemScene,
          );

        fixture.componentRef.setInput(
          'snapshot',
          sceneSnapshot(),
        );

        fixture.detectChanges();

        (
          capturedSelectionHandler as
            SystemSceneSelectionChangeHandler
        )(
          Object.freeze({
            bodyId:
              'planet-1',
            kind:
              'planet',
            label:
              'b',
            title:
              'Jotheria b',
          }),
        );

        fixture.detectChanges();

        const element =
          fixture.nativeElement as
            HTMLElement;

        element.querySelector<HTMLButtonElement>(
          '[data-testid="system-scene-body-card-close"]',
        )?.click();

        fixture.detectChanges();

        expect(
          fixture.componentInstance.selection()?.bodyId,
        ).toBe(
          'planet-1',
        );

        expect(
          fixture.componentInstance.bodyCardOpen(),
        ).toBe(
          false,
        );

        expect(
          element.querySelector(
            '[data-testid="system-scene-body-card-open"]',
          ),
        ).toBeTruthy();

        element.querySelector<HTMLButtonElement>(
          '[data-testid="system-scene-body-card-open"]',
        )?.click();

        fixture.detectChanges();

        expect(
          fixture.componentInstance.bodyCardOpen(),
        ).toBe(
          true,
        );

        expect(
          element.querySelector(
            '[data-testid="system-scene-body-card"]',
          ),
        ).toBeTruthy();
      },
    );

    it(
      'should keep individual scientific body fiches locked at CATALOGUED and unlock them only at CONFIRMED',
      () => {
        const fixture =
          TestBed.createComponent(
            SystemScene,
          );

        fixture.componentRef.setInput(
          'snapshot',
          sceneSnapshot(),
        );

        fixture.detectChanges();

        const selectionHandler =
          capturedSelectionHandler as
            SystemSceneSelectionChangeHandler;

        selectionHandler(
          Object.freeze({
            bodyId:
              'planet-1',
            kind:
              'planet' as const,
            label:
              'b',
            title:
              'Jotheria b',
          }),
        );

        fixture.detectChanges();

        const element =
          fixture.nativeElement as
            HTMLElement;

        const cataloguedAccess =
          element.querySelector<HTMLElement>(
            '[data-testid="system-scene-scientific-fiche-access"]',
          );

        expect(
          element.querySelector<HTMLElement>(
            '[data-testid="system-scene"]',
          )?.dataset['scientificBodyFiches'],
        ).toBe(
          'LOCKED',
        );

        expect(
          cataloguedAccess
            ?.dataset['access'],
        ).toBe(
          'LOCKED',
        );

        expect(
          cataloguedAccess
            ?.textContent,
        ).toContain(
          'REQUIERE SISTEMA CONFIRMADO',
        );

        expect(
          element.querySelector(
            '[data-testid="system-scene-planet-fiche-link"]',
          ),
        ).toBeNull();

        // Captured objects follow the same disclosure rule as planets,
        // moons, asteroids, comets and TNO: no individual card at CATALOGUED.
        selectionHandler(
          Object.freeze({
            bodyId:
              'minor-4-DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
            kind:
              'minor-body' as const,
            label:
              'CAP-002',
            title:
              'Capturado CAP-002',
          }),
        );

        fixture.detectChanges();

        expect(
          element.querySelector(
            '[data-testid="system-scene-minor-body-fiche-link"]',
          ),
        ).toBeNull();

        const confirmedSnapshot =
          Object.freeze({
            ...sceneSnapshot(),
            discoveryStateCode:
              DiscoveryState.CONFIRMED.code,
            discoveryStateLabel:
              'Confirmado',
            knowledgeLevel:
              ArchiveStellarSystemKnowledgeLevel.CONFIRMED,
          } satisfies SystemSceneSnapshot);

        fixture.componentRef.setInput(
          'snapshot',
          confirmedSnapshot,
        );

        fixture.detectChanges();

        selectionHandler(
          Object.freeze({
            bodyId:
              'planet-1',
            kind:
              'planet' as const,
            label:
              'b',
            title:
              'Jotheria b',
          }),
        );

        fixture.detectChanges();

        const confirmedAccess =
          element.querySelector<HTMLElement>(
            '[data-testid="system-scene-scientific-fiche-access"]',
          );

        expect(
          element.querySelector<HTMLElement>(
            '[data-testid="system-scene"]',
          )?.dataset['scientificBodyFiches'],
        ).toBe(
          'UNLOCKED',
        );

        expect(
          confirmedAccess
            ?.dataset['access'],
        ).toBe(
          'UNLOCKED',
        );

        expect(
          confirmedAccess
            ?.textContent,
        ).toContain(
          'DISPONIBLE',
        );

        const planetFicheLink =
          element.querySelector<HTMLAnchorElement>(
            '[data-testid="system-scene-planet-fiche-link"]',
          );

        expect(planetFicheLink).toBeTruthy();
        expect(planetFicheLink?.textContent).toContain(
          'ABRIR FICHA CIENTÍFICA',
        );
        expect(
          planetFicheLink?.getAttribute(
            'href',
          ),
        ).toContain(
          '/system/3/-17/8/planet/0',
        );

        expect(
          planetFicheLink?.getAttribute(
            'href',
          ),
        ).toContain(
          'u=96F17ABD83F31EF747FC750C996EB1C2',
        );
        expect(
          planetFicheLink?.getAttribute(
            'href',
          ),
        ).not.toContain(
          'seed=',
        );


        selectionHandler(
          Object.freeze({
            bodyId:
              'moon-1-1',
            kind:
              'moon' as const,
            label:
              'I',
            title:
              'Jotheria b I',
          }),
        );

        fixture.detectChanges();

        const moonFicheLink =
          element.querySelector<HTMLAnchorElement>(
            '[data-testid="system-scene-moon-fiche-link"]',
          );

        expect(moonFicheLink).toBeTruthy();
        expect(
          moonFicheLink?.getAttribute(
            'href',
          ),
        ).toContain(
          '/system/3/-17/8/planet/0/moon/0',
        );


        selectionHandler(
          Object.freeze({
            bodyId:
              'minor-1-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
            kind:
              'minor-body' as const,
            label:
              'AST-001',
            title:
              'Asteroide AST-001',
          }),
        );

        fixture.detectChanges();

        const minorBodyFicheLink =
          element.querySelector<HTMLAnchorElement>(
            '[data-testid="system-scene-minor-body-fiche-link"]',
          );

        expect(minorBodyFicheLink).toBeTruthy();
        expect(
          minorBodyFicheLink?.getAttribute(
            'href',
          ),
        ).toContain(
          '/system/3/-17/8/minor-body/asteroid/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
        );


        selectionHandler(
          Object.freeze({
            bodyId:
              'minor-2-BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
            kind:
              'minor-body' as const,
            label:
              'COM-005',
            title:
              'Cometa COM-005',
          }),
        );

        fixture.detectChanges();

        expect(
          element
            .querySelector<HTMLAnchorElement>(
              '[data-testid="system-scene-minor-body-fiche-link"]',
            )
            ?.getAttribute(
              'href',
            ),
        ).toContain(
          '/system/3/-17/8/minor-body/comet/BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
        );


        selectionHandler(
          Object.freeze({
            bodyId:
              'minor-3-CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC',
            kind:
              'minor-body' as const,
            label:
              'TNO-003',
            title:
              'TNO TNO-003',
          }),
        );

        fixture.detectChanges();

        expect(
          element
            .querySelector<HTMLAnchorElement>(
              '[data-testid="system-scene-minor-body-fiche-link"]',
            )
            ?.getAttribute(
              'href',
            ),
        ).toContain(
          '/system/3/-17/8/minor-body/tno/CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC',
        );

        selectionHandler(
          Object.freeze({
            bodyId:
              'minor-4-DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
            kind:
              'minor-body' as const,
            label:
              'CAP-002',
            title:
              'Capturado CAP-002',
          }),
        );

        fixture.detectChanges();

        const capturedFicheLink =
          element.querySelector<HTMLAnchorElement>(
            '[data-testid="system-scene-minor-body-fiche-link"]',
          );

        expect(capturedFicheLink).toBeTruthy();
        expect(capturedFicheLink?.getAttribute('href')).toContain(
          '/system/3/-17/8/minor-body/captured/DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
        );
        expect(capturedFicheLink?.getAttribute('href')).toContain(
          'u=96F17ABD83F31EF747FC750C996EB1C2',
        );
        expect(capturedFicheLink?.getAttribute('href')).not.toContain('seed=');
      },
    );

    it(
      'should keep the current tracked body while another body is inspected and only retarget after an explicit follow action',
      () => {

        const fixture =
          TestBed.createComponent(
            SystemScene,
          );

        fixture
          .componentRef
          .setInput(
            'snapshot',
            sceneSnapshot(),
          );

        fixture.detectChanges();

        const selectionHandler =
          capturedSelectionHandler as
            SystemSceneSelectionChangeHandler;

        selectionHandler(
          Object.freeze({
            bodyId:
              'planet-1',
            kind:
              'planet',
            label:
              'b',
            title:
              'Jotheria b',
          }),
        );

        fixture.detectChanges();

        const element =
          fixture.nativeElement as
            HTMLElement;

        element
          .querySelector<HTMLButtonElement>(
            '[data-testid="system-scene-follow-selection"]',
          )
          ?.click();

        selectionHandler(
          Object.freeze({
            bodyId:
              'star-a',
            kind:
              'star',
            label:
              'A',
            title:
              'Jotheria A',
          }),
        );

        fixture.detectChanges();

        expect(
          fixture
            .componentInstance
            .selection()
            ?.bodyId,
        ).toBe(
          'star-a',
        );

        expect(
          fixture
            .componentInstance
            .trackingSelection()
            ?.bodyId,
        ).toBe(
          'planet-1',
        );

        expect(
          followBody,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          element
            .querySelector<HTMLButtonElement>(
              '[data-testid="system-scene-follow-selection"]',
            )
            ?.disabled,
        ).toBe(
          false,
        );

        element
          .querySelector<HTMLButtonElement>(
            '[data-testid="system-scene-follow-selection"]',
          )
          ?.click();

        expect(
          followBody,
        ).toHaveBeenLastCalledWith(
          'star-a',
        );

        expect(
          fixture
            .componentInstance
            .trackingSelection()
            ?.bodyId,
        ).toBe(
          'star-a',
        );
      },
    );

    it('RISK-R1: allows an evaluated zero-crossing matrix but not an unavailable one', () => {
      const base = sceneSnapshot();
      const zero = Object.freeze({ ...base,
        orbitalRiskTargets: Object.freeze([]),
        orbitalRiskEvaluated: true,
        layers: Object.freeze({ ...base.layers,
          orbitalRiskTargetCount: 0, orbitalCrossingTargetCount: 0,
          orbitalApproachTargetCount: 0, orbitalCollisionGeometryTargetCount: 0,
        }),
      });
      const fixture = TestBed.createComponent(SystemScene);
      fixture.componentRef.setInput('snapshot', zero);
      fixture.detectChanges();
      const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
        '[data-testid="system-scene-layer-orbital-risk"]',
      )!;
      expect(button.disabled).toBe(false);
      expect(button.textContent).toContain('RIESGO · 0');
      button.click();
      fixture.detectChanges();
      expect(fixture.componentInstance.orbitalRiskVisible()).toBe(true);
      expect(fixture.nativeElement.querySelector(
        '[data-testid="system-scene-risk-evaluated-clear"]',
      )?.textContent).toContain('Matriz orbital evaluada');
      fixture.componentRef.setInput('snapshot', Object.freeze({ ...zero,
        orbitalRiskEvaluated: false,
      }));
      fixture.detectChanges();
      expect(button.disabled).toBe(true);
      expect(fixture.componentInstance.orbitalRiskVisible()).toBe(false);
    });

    it(
      'should toggle planet, moon, habitable-zone, orbital-risk and minor-body subtype layers through the shared SystemScene host',
      () => {

        const fixture =
          TestBed.createComponent(
            SystemScene,
          );

        fixture
          .componentRef
          .setInput(
            'snapshot',
            sceneSnapshot(),
          );

        fixture.detectChanges();

        const element =
          fixture.nativeElement as
            HTMLElement;

        const planetButton =
          element.querySelector<HTMLButtonElement>(
            '[data-testid="system-scene-layer-planets"]',
          );

        const moonButton =
          element.querySelector<HTMLButtonElement>(
            '[data-testid="system-scene-layer-moons"]',
          );

        const habitableZoneButton =
          element.querySelector<HTMLButtonElement>(
            '[data-testid="system-scene-layer-habitable-zone"]',
          );

        const orbitalRiskButton =
          element.querySelector<HTMLButtonElement>(
            '[data-testid="system-scene-layer-orbital-risk"]',
          );

        const asteroidButton =
          element.querySelector<HTMLButtonElement>(
            '[data-testid="system-scene-layer-asteroids"]',
          );

        const cometButton =
          element.querySelector<HTMLButtonElement>(
            '[data-testid="system-scene-layer-comets"]',
          );

        const tnoButton =
          element.querySelector<HTMLButtonElement>(
            '[data-testid="system-scene-layer-tno"]',
          );

        const capturedButton =
          element.querySelector<HTMLButtonElement>(
            '[data-testid="system-scene-layer-captured"]',
          );

        expect(
          planetButton?.disabled,
        ).toBe(false);

        expect(
          moonButton?.disabled,
        ).toBe(false);

        expect(
          habitableZoneButton?.disabled,
        ).toBe(false);

        expect(
          orbitalRiskButton?.disabled,
        ).toBe(false);

        expect(
          asteroidButton?.disabled,
        ).toBe(false);

        expect(
          cometButton?.disabled,
        ).toBe(false);

        expect(
          tnoButton?.disabled,
        ).toBe(false);

        expect(
          capturedButton?.disabled,
        ).toBe(false);

        planetButton?.click();
        fixture.detectChanges();

        expect(
          fixture.componentInstance.planetsVisible(),
        ).toBe(false);

        expect(
          setLayerVisibility,
        ).toHaveBeenLastCalledWith({
          planets: false,
          moons: false,
          habitableZone: false,
          orbitalRisk: false,
          asteroids: false,
          comets: false,
          transNeptunianObjects: false,
          capturedObjects: false,
          artificialSatellites: false,
        });

        moonButton?.click();
        habitableZoneButton?.click();
        orbitalRiskButton?.click();
        asteroidButton?.click();
        cometButton?.click();
        tnoButton?.click();
        capturedButton?.click();
        fixture.detectChanges();

        expect(
          fixture.componentInstance.moonsVisible(),
        ).toBe(true);

        expect(
          fixture.componentInstance.habitableZoneVisible(),
        ).toBe(true);

        expect(
          fixture.componentInstance.orbitalRiskVisible(),
        ).toBe(true);

        expect(
          element.querySelector(
            '[data-testid="system-scene-habitable-zone-legend"]',
          )?.textContent,
        ).toContain(
          '0.82–1.46 AU',
        );

        expect(
          element.querySelector(
            '[data-testid="system-scene-orbital-risk-legend"]',
          )?.textContent,
        ).toContain(
          'Aproximación',
        );

        expect(
          fixture.componentInstance.asteroidsVisible(),
        ).toBe(true);

        expect(
          element.querySelector(
            '[data-testid="system-scene-asteroid-belt-legend"]',
          )?.textContent,
        ).toContain(
          'INNER 2.20–3.10 AU',
        );

        expect(
          element.querySelector(
            '[data-testid="system-scene-asteroid-belt-legend"]',
          )?.textContent,
        ).toContain(
          'OUTER 9.50–14.8 AU',
        );

        expect(
          fixture.componentInstance.cometsVisible(),
        ).toBe(true);

        expect(
          fixture.componentInstance.transNeptunianObjectsVisible(),
        ).toBe(true);

        expect(
          fixture.componentInstance.capturedObjectsVisible(),
        ).toBe(true);

        expect(
          setLayerVisibility,
        ).toHaveBeenLastCalledWith({
          planets: false,
          moons: true,
          habitableZone: true,
          orbitalRisk: true,
          asteroids: true,
          comets: true,
          transNeptunianObjects: true,
          capturedObjects: true,
          artificialSatellites: false,
        });
      },
    );

    it(
      'should pause the runtime while the document is hidden, resume it when visible and remove the listener on destroy',
      () => {
        const ownVisibilityDescriptor =
          Object.getOwnPropertyDescriptor(
            document,
            'visibilityState',
          );

        let visibilityState:
          DocumentVisibilityState =
          'visible';

        Object.defineProperty(
          document,
          'visibilityState',
          {
            configurable:
              true,
            get:
              () =>
                visibilityState,
          },
        );

        try {
          const fixture =
            TestBed.createComponent(
              SystemScene,
            );

          fixture
            .componentRef
            .setInput(
              'snapshot',
              sceneSnapshot(),
            );

          fixture.detectChanges();

          expect(
            setPageVisible,
          ).toHaveBeenLastCalledWith(
            true,
          );

          visibilityState =
            'hidden';

          document.dispatchEvent(
            new Event(
              'visibilitychange',
            ),
          );

          expect(
            setPageVisible,
          ).toHaveBeenLastCalledWith(
            false,
          );

          visibilityState =
            'visible';

          document.dispatchEvent(
            new Event(
              'visibilitychange',
            ),
          );

          expect(
            setPageVisible,
          ).toHaveBeenLastCalledWith(
            true,
          );

          const callCountBeforeDestroy =
            vi.mocked(
              setPageVisible,
            ).mock.calls.length;

          fixture.destroy();

          visibilityState =
            'hidden';

          document.dispatchEvent(
            new Event(
              'visibilitychange',
            ),
          );

          expect(
            setPageVisible,
          ).toHaveBeenCalledTimes(
            callCountBeforeDestroy,
          );
        } finally {
          if (
            ownVisibilityDescriptor ===
              undefined
          ) {
            Reflect.deleteProperty(
              document,
              'visibilityState',
            );
          } else {
            Object.defineProperty(
              document,
              'visibilityState',
              ownVisibilityDescriptor,
            );
          }
        }
      },
    );

    it(
      'should expose an explicit unavailable state when WebGL2 cannot be created',
      () => {

        runtimeFactory
          .mockImplementationOnce(
            () => {
              throw new SystemSceneWebGl2UnavailableError();
            },
          );

        const fixture =
          TestBed.createComponent(
            SystemScene,
          );

        fixture
          .componentRef
          .setInput(
            'snapshot',
            sceneSnapshot(),
          );

        fixture.detectChanges();

        expect(
          fixture
            .componentInstance
            .renderState(),
        ).toBe(
          'unavailable',
        );

        expect(
          fixture
            .nativeElement
            .querySelector(
              '[data-testid="system-scene-unavailable"]',
            ),
        ).toBeTruthy();
      },
    );

    it(
      'should dispose the runtime when Angular destroys the route scene',
      () => {

        const fixture =
          TestBed.createComponent(
            SystemScene,
          );

        fixture
          .componentRef
          .setInput(
            'snapshot',
            sceneSnapshot(),
          );

        fixture.detectChanges();
        fixture.destroy();

        expect(
          dispose,
        ).toHaveBeenCalledTimes(
          1,
        );
      },
    );

    it(
      'should cap DPR and widen vertical/mobile camera FOV without changing physics',
      () => {

        expect(
          systemSceneDevicePixelRatio(
            0.5,
          ),
        ).toBe(
          1,
        );

        expect(
          systemSceneDevicePixelRatio(
            3.5,
          ),
        ).toBe(
          2,
        );

        expect(
          systemSceneDevicePixelRatio(
            Number.NaN,
          ),
        ).toBe(
          1,
        );

        expect(
          systemSceneCameraFovDegrees(
            0.7,
          ),
        ).toBe(
          54,
        );

        expect(
          systemSceneCameraFovDegrees(
            1,
          ),
        ).toBe(
          48,
        );

        expect(
          systemSceneCameraFovDegrees(
            16 /
              9,
          ),
        ).toBe(
          44,
        );
      },
    );
    it(
      'should keep a comfortable invisible picking radius when V4 compresses a visible planet',
      () => {
        expect(
          systemScenePickingRadiusScene(
            'planet',
            0.015,
          ),
        ).toBeGreaterThanOrEqual(
          0.085,
        );

        expect(
          systemScenePickingRadiusScene(
            'planet',
            0.015,
          ),
        ).toBeGreaterThan(
          0.015 *
          5,
        );
      },
    );

  },
);

function sceneSnapshot():
  SystemSceneSnapshot {

  return Object.freeze({
    universeSeed:
      '7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B1',

    generatorVersionCode:
      1,

    address:
      Object.freeze({
        galaxyIndex:
          '3',
        sectorKey:
          '-17',
        galacticObjectIndex:
          '8',
      }),

    proceduralIdentity:
      'G3 / S-17 / O8',

    title:
      'Jotheria',

    discoveryStateCode:
      4,

    discoveryStateLabel:
      'Catalogado',

    knowledgeLevel:
      ArchiveStellarSystemKnowledgeLevel
        .CATALOGUED,

    multiplicityName:
      'BINARY',

    componentCount:
      2,

    accessibleLabel:
      'Escena tridimensional del sistema estelar Jotheria. 2 estrellas, 1 planeta y 3 órbitas visibles.',

    stars:
      Object.freeze([
        Object.freeze({
          id:
            'star-a',
          kind:
            'star' as const,
          label:
            'A',
          title:
            'Jotheria A',
          colorHex:
            '#FFDDB2',
          radiusScene:
            0.32,
          position:
            Object.freeze({
              x: -0.6,
              y: 0,
              z: 0,
            }),
          orbitId:
            'orbit-star-a',
          motionContributions:
            Object.freeze([
              Object.freeze({
                motionId:
                  'stellar-inner-relative',
                scale:
                  -0.45,
              }),
            ]),
          surfaceStyle:
            'emissive' as const,
          lightIntensity:
            5.6,
          sourceLuminositySolar:
            1.2,
          surfaceEnvironment:
            null,
          giantAtmosphere:
            null,
          specialPresentation:
            null,
          spin:
            Object.freeze({
              source:
                'UNAVAILABLE' as const,
              rotationPeriodHours:
                null,
              axialTiltDegrees:
                null,
              isRetrograde:
                null,
              isSynchronized:
                false,
              epochPhaseDegrees:
                15,
            }),
        }),
        Object.freeze({
          id:
            'star-b',
          kind:
            'star' as const,
          label:
            'B',
          title:
            'Jotheria B',
          colorHex:
            '#D9EDFF',
          radiusScene:
            0.24,
          position:
            Object.freeze({
              x: 0.85,
              y: 0,
              z: 0.16,
            }),
          orbitId:
            'orbit-star-b',
          motionContributions:
            Object.freeze([
              Object.freeze({
                motionId:
                  'stellar-inner-relative',
                scale:
                  0.55,
              }),
            ]),
          surfaceStyle:
            'emissive' as const,
          lightIntensity:
            4.8,
          sourceLuminositySolar:
            0.6,
          surfaceEnvironment:
            null,
          giantAtmosphere:
            null,
          specialPresentation:
            null,
          spin:
            Object.freeze({
              source:
                'UNAVAILABLE' as const,
              rotationPeriodHours:
                null,
              axialTiltDegrees:
                null,
              isRetrograde:
                null,
              isSynchronized:
                false,
              epochPhaseDegrees:
                225,
            }),
        }),
      ]),

    planets:
      Object.freeze([
        Object.freeze({
          id:
            'planet-1',
          kind:
            'planet' as const,
          label:
            'Jotheria b',
          title:
            'Jotheria b',
          colorHex:
            '#4B7FCB',
          radiusScene:
            0.08,
          position:
            Object.freeze({
              x: 2.3,
              y: 0.07,
              z: 0.65,
            }),
          orbitId:
            'orbit-planet-1',
          motionContributions:
            Object.freeze([
              Object.freeze({
                motionId:
                  'planet-1-motion',
                scale:
                  1,
              }),
            ]),
          surfaceStyle:
            'oceanic' as const,
          lightIntensity:
            0,
          sourceLuminositySolar:
            null,
          surfaceEnvironment:
            null,
          giantAtmosphere:
            null,
          specialPresentation:
            null,
          spin:
            Object.freeze({
              source:
                'PLANET_19_3' as const,
              rotationPeriodHours:
                24,
              axialTiltDegrees:
                23.44,
              isRetrograde:
                false,
              isSynchronized:
                false,
              epochPhaseDegrees:
                30,
            }),
        }),
      ]),

    moons:
      Object.freeze([
        Object.freeze({
          id:
            'moon-1-1',
          kind:
            'moon' as const,
          label:
            'I',
          title:
            'Jotheria b I',
          hostPlanetId:
            'planet-1',
          hostPlanetOrdinal:
            1,
          colorHex:
            '#B9D8E8',
          radiusScene:
            0.02,
          position:
            Object.freeze({
              x: 2.42,
              y: 0.07,
              z: 0.65,
            }),
          orbitId:
            'orbit-moon-1-1',
          motionContributions:
            Object.freeze([]),
          spin:
            Object.freeze({
              source:
                'MOON_21_4' as const,
              rotationPeriodHours:
                72,
              axialTiltDegrees:
                null,
              isRetrograde:
                null,
              isSynchronized:
                true,
              epochPhaseDegrees:
                45,
            }),
          visualPresentation: Object.freeze({
          version: 1 as const,
          sourceMoonIdentity: 'MOON-FIXTURE-1',
          sourceHostPlanetType: 'GAS_GIANT',
          sourceRadiusEarth: 0.27,
          sourceMassEarth: 0.012,
          sourceMeanDensityGramsPerCubicCentimeter: 3.1,
          sourceSurfaceGravityEarth: 0.16,
          sourceAtmosphereRetentionIndex01: 0.46,
          sourceAtmosphereRegime: 'SUBSTANTIAL',
          sourceWaterInventoryIndex01: 0.62,
          sourceInferredIceRichnessIndex01: 0.48,
          sourceSubsurfaceOceanPotentialIndex01: 0.68,
          sourceSurfaceLiquidWaterPotentialIndex01: 0.42,
          sourceWaterRegime: 'MIXED',
          sourceEstimatedSurfaceTemperatureKelvin: 276,
          sourceGeologicalActivityIndex01: 0.44,
          sourceTidalHeatingIndex01: 0.32,
          sourceGeologyRegime: 'ACTIVE',
          sourceOverallHabitabilityIndex01: 0.52,
          sourceIsPotentiallyHabitable: true,
          sourceGiantHostSpecialization: true,
          sourceGiantCompositionRegime: 'MIXED_ROCK_ICE',
          sourceIsLargeGiantMoon: true,
          sourceIsTidallyActiveGiantMoon: false,
          sourceIsOceanBearingGiantMoonCandidate: true,
          shapeClass: 'MAJOR_PLANETARY' as const,
          surfaceStyle: 'OCEANIC' as const,
          presentationRadiusScene: 0.031,
          presentationIrregularity01: 0.02,
          presentationLiquidCoverage01: 0.42,
          presentationIceCoverage01: 0.34,
          presentationVolcanicCoverage01: 0.12,
          presentationCloudCoverage01: 0.38,
          presentationAtmospherePresent: true,
          presentationAtmosphereStrength01: 0.48,
          presentationAtmosphereShellScale: 1.035,
          presentationBaseColorHex: '#386F91',
          presentationAccentColorHex: '#A8BBA8',
          presentationAtmosphereColorHex: '#9FC9DF',
          presentationSeedUint32: 123456789,
        }),
        }),
      ]),

    minorBodies:
      Object.freeze([
        Object.freeze({
          id:
            'minor-1-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
          kind:
            'minor-body' as const,
          minorBodyKind:
            MinorBodyKind.ASTEROID,
          label:
            'AST-001',
          title:
            'Asteroide AST-001',
          colorHex:
            '#B59A78',
          radiusScene:
            0.014,
          position:
            Object.freeze({
              x: 3.2,
              y: 0,
              z: 0.4,
            }),
          orbitId:
            'orbit-minor-1',
          motionContributions:
            Object.freeze([]),
          asteroidPresentation:
            null,
          cometPresentation:
            null,
        }),
        Object.freeze({
          id:
            'minor-2-BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
          kind:
            'minor-body' as const,
          minorBodyKind:
            MinorBodyKind.COMET,
          label:
            'COM-005',
          title:
            'Cometa COM-005',
          colorHex:
            '#DCC7A0',
          radiusScene:
            0.014,
          position:
            Object.freeze({
              x: -3.8,
              y: 0.2,
              z: -0.7,
            }),
          orbitId:
            'orbit-minor-2',
          motionContributions:
            Object.freeze([]),
          asteroidPresentation:
            null,
          cometPresentation:
            Object.freeze({
              version: 1 as const,
              source: 'PHASE_22_6_COMET_ACTIVITY' as const,
              proceduralId: 'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
              sourceDiameterKilometers: 18,
              iceFraction01: 0.68,
              dustFraction01: 0.32,
              porosityIndex01: 0.62,
              bulkDensityGramsPerCubicCentimeter: 0.62,
              geometricAlbedo01: 0.04,
              volatileRichnessIndex01: 0.82,
              periodRegime: 'SHORT_PERIOD' as const,
              referenceLuminositySolar: 1,
              semiMajorAxisAu: 4,
              eccentricity: 0.75,
              periapsisAu: 1,
              apoapsisAu: 7,
              orbitalPeriodYears: 8,
              epochMeanAnomalyDegrees: 0,
              presentationTimeScale: 1,
              shapeSeedUint32: 123456,
              presentationNucleusColorHex: '#3F4141',
              presentationComaColorHex: '#B9EBF1',
              presentationDustTailColorHex: '#D6BD92',
              presentationIonTailColorHex: '#91DDFF',
              presentationNucleusRoughness01: 0.91,
              presentationNucleusAxisScaleX: 1.08,
              presentationNucleusAxisScaleY: 0.93,
              presentationNucleusAxisScaleZ: 0.99,
              presentationNucleusIrregularity01: 0.52,
            }),
        }),
        Object.freeze({
          id:
            'minor-3-CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC',
          kind:
            'minor-body' as const,
          minorBodyKind:
            MinorBodyKind.TRANS_NEPTUNIAN_OBJECT,
          label:
            'TNO-003',
          title:
            'TNO TNO-003',
          colorHex:
            '#8AA9C8',
          radiusScene:
            0.014,
          position:
            Object.freeze({
              x: 5.1,
              y: -0.1,
              z: 1.2,
            }),
          orbitId:
            'orbit-minor-3',
          motionContributions:
            Object.freeze([]),
          asteroidPresentation:
            null,
          cometPresentation:
            null,
        }),
        Object.freeze({
          id:
            'minor-4-DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
          kind:
            'minor-body' as const,
          minorBodyKind:
            MinorBodyKind.CAPTURED_EXTRASOLAR_OBJECT,
          label:
            'CAP-002',
          title:
            'Capturado CAP-002',
          colorHex:
            '#9FBCB0',
          radiusScene:
            0.014,
          position:
            Object.freeze({
              x: -4.4,
              y: 0.3,
              z: 1.4,
            }),
          orbitId:
            'orbit-minor-4',
          motionContributions:
            Object.freeze([]),
          asteroidPresentation:
            null,
          cometPresentation:
            null,
        }),
      ]),

    asteroidBelts:
      Object.freeze([
        Object.freeze({
          id:
            'asteroid-belt-inner',
          label:
            'Cinturón interior',
          region:
            'INNER' as const,
          innerEdgeAu:
            2.2,
          outerEdgeAu:
            3.1,
          peakAu:
            2.65,
          populationIndex01:
            0.58,
          innerRadiusScene:
            3.0,
          outerRadiusScene:
            4.1,
          peakRadiusScene:
            3.55,
          colorHex:
            '#7f8c99',
          opacity:
            0.075,
          peakOpacity:
            0.12,
          boundaryOpacity:
            0.18,
          anchorMotionContributions:
            Object.freeze([]),
        }),
        Object.freeze({
          id:
            'asteroid-belt-outer',
          label:
            'Cinturón exterior',
          region:
            'OUTER' as const,
          innerEdgeAu:
            9.5,
          outerEdgeAu:
            14.8,
          peakAu:
            12.1,
          populationIndex01:
            0.72,
          innerRadiusScene:
            5.3,
          outerRadiusScene:
            6.7,
          peakRadiusScene:
            6.0,
          colorHex:
            '#8ea5c8',
          opacity:
            0.09,
          peakOpacity:
            0.14,
          boundaryOpacity:
            0.22,
          anchorMotionContributions:
            Object.freeze([]),
        }),
      ]),

    habitableZone:
      Object.freeze({
        topology:
          'CIRCUMBINARY' as const,
        radiativeInnerEdgeAu:
          0.82,
        radiativeOuterEdgeAu:
          1.46,
        dynamicallyHabitableInnerEdgeAu:
          0.94,
        dynamicallyHabitableOuterEdgeAu:
          1.35,
        radiativeInnerRadiusScene:
          1.45,
        radiativeOuterRadiusScene:
          2.18,
        dynamicallyHabitableInnerRadiusScene:
          1.62,
        dynamicallyHabitableOuterRadiusScene:
          2.06,
        presentationAdjusted:
          true,
        dynamicalOverlapFraction01:
          0.72,
        anchorMotionContributions:
          Object.freeze([]),
      }),

    orbitalRiskTargets:
      Object.freeze([
        Object.freeze({
          id:
            'orbital-risk-planet-1',
          targetBodyId:
            'planet-1',
          targetOrbitId:
            'orbit-planet-1',
          targetKind:
            'planet' as const,
          targetLabel:
            'Jotheria b',
          sourceMinorBodyCount:
            2,
          riskCandidateCount:
            1,
          approachCorridorCount:
            1,
          radialCrossingOnlyCount:
            1,
          directCollisionGeometryCount:
            0,
          severity:
            'APPROACH' as const,
          highestOrbitalRiskIndex01:
            0.64,
          highestRegimeName:
            'PLANET_APPROACH_CORRIDOR',
          colorHex:
            '#FFAA52',
        }),
      ]),

    layers:
      Object.freeze({
        moonCount: 1,
        minorBodyCount: 4,
        habitableZoneAvailable: true,
        orbitalRiskTargetCount: 1,
        orbitalCrossingTargetCount: 0,
        orbitalApproachTargetCount: 1,
        orbitalCollisionGeometryTargetCount: 0,
      }),

    orbits:
      Object.freeze([
        Object.freeze({
          id:
            'orbit-star-a',
          kind:
            'stellar' as const,
          label:
            'A',
          colorHex:
            '#FFFFFF',
          opacity:
            0.22,
          semiMajorScene:
            0.7,
          semiMinorScene:
            0.7,
          focusOffsetScene:
            0,
          rotationDegrees:
            0,
          inclinationDegrees:
            0,
          motionId:
            'stellar-inner-relative',
          motionScale:
            -0.45,
          anchorMotionContributions:
            Object.freeze([]),
        }),
        Object.freeze({
          id:
            'orbit-star-b',
          kind:
            'stellar' as const,
          label:
            'B',
          colorHex:
            '#FFFFFF',
          opacity:
            0.22,
          semiMajorScene:
            0.95,
          semiMinorScene:
            0.95,
          focusOffsetScene:
            0,
          rotationDegrees:
            0,
          inclinationDegrees:
            0,
          motionId:
            'stellar-inner-relative',
          motionScale:
            0.55,
          anchorMotionContributions:
            Object.freeze([]),
        }),
        Object.freeze({
          id:
            'orbit-planet-1',
          kind:
            'planetary' as const,
          label:
            'Jotheria b',
          colorHex:
            '#99BCCD',
          opacity:
            0.26,
          semiMajorScene:
            2.4,
          semiMinorScene:
            2.35,
          focusOffsetScene:
            0.05,
          rotationDegrees:
            18,
          inclinationDegrees:
            4,
          motionId:
            'planet-1-motion',
          motionScale:
            1,
          anchorMotionContributions:
            Object.freeze([]),
        }),
      ]),

    motions:
      Object.freeze([
        Object.freeze({
          id:
            'stellar-inner-relative',
          semiMajorAxisAu:
            1.2,
          eccentricity:
            0.08,
          periodDays:
            120,
          rotationDegrees:
            0,
          inclinationDegrees:
            0,
          epochMeanAnomalyDegrees:
            30,
        }),
        Object.freeze({
          id:
            'planet-1-motion',
          semiMajorAxisAu:
            3.1,
          eccentricity:
            0.02,
          periodDays:
            420,
          rotationDegrees:
            18,
          inclinationDegrees:
            4,
          epochMeanAnomalyDegrees:
            140,
        }),
      ]),

    simulation:
      Object.freeze({
        epochSimulationDay:
          0,
        playbackDaysPerRealSecond:
          6.666666666666667,
      }),

    scale:
      Object.freeze({
        outerRadiusAu:
          6.2,
        orbitScaleScenePerAu:
          0.77,
        targetOuterRadiusScene:
          4.8,
      }),
  });
}
