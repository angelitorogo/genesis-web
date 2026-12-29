import * as THREE from 'three';
import { freeDollyNavigationDepth, freeDollyStep, type FreeDollyAnchor, type FreeDollyResolution } from './system-scene-free-dolly-orbvis1';

import {
  OrbitControls,
} from 'three/addons/controls/OrbitControls.js';

const MIN_POLAR_ANGLE =
  0.08;

const MAX_POLAR_ANGLE =
  Math.PI -
  MIN_POLAR_ANGLE;

// ORBVIS.1R4-HF4: finer free-wheel navigation, without changing its reach.
const FREE_WHEEL_TRAVEL_SCALE = 0.5;

const CLICK_SELECTION_THRESHOLD_PIXELS =
  7;

const BODY_TRACKING_TRANSITION_MILLISECONDS =
  460;

export interface SystemSceneCameraLimits {
  readonly homeDistance:
    number;

  readonly minDistance:
    number;

  readonly maxDistance:
    number;

  readonly maxTargetRadius:
    number;
}

export type SystemScenePickHandler =
  (
    clientX:
      number,

    clientY:
      number,
  ) => void;

/**
 * Point-24.4 camera interaction controller shared by every SystemScene host,
 * extended at point 24.7 with presentation-only body tracking.
 *
 * The controller changes only the presentation camera. It never changes
 * orbital state or body physics. Left drag orbits, right drag pans, wheel
 * zooms to the cursor and touch uses one-finger orbit / two-finger dolly-pan.
 * A short primary click is forwarded to the scene picker; a drag is not.
 * Body tracking translates the camera/OrbitControls target with the selected
 * object's world position, preserving normal orbital simulation underneath.
 */
export class SystemSceneCameraController {

  private readonly controls:
    OrbitControls;

  private systemMaxTargetRadius =
    2;

  private freeDollyOverviewRadius = 4.8;

  /** Camera distance floor for free navigation, restored after following a body. */
  private systemMinDistance =
    0.08;

  private laboratoryCloseZoom =
    false;

  private freeNavigationEnabled = true;
  // null retains the existing behaviour for non-gameplay clients/laboratory.
  private manualFreeWheelORBVIS1R6: boolean | null = null;
  private trackedNativeMinDistanceORBVIS1R6 = 0.08;

  setManualFreeWheelORBVIS1R6(enabled: boolean | null): void {
    this.manualFreeWheelORBVIS1R6 = enabled;
    if (!this.bodyTrackingActive) return;
    const nativeFloor = this.subsystemFreeWheel ? this.systemMinDistance : this.trackedNativeMinDistanceORBVIS1R6;
    // Do not move the camera merely because the user changes wheel mode.
    this.controls.minDistance = enabled === true ? this.systemMinDistance :
      Math.min(nativeFloor, Math.max(this.systemMinDistance, this.camera.position.distanceTo(this.controls.target)));
  }

  private shipPreviousNearHF11: number | null = null;

  private restoreShipNearHF11():void {
    if(this.shipPreviousNearHF11===null)return;
    this.camera.near=this.shipPreviousNearHF11;
    this.shipPreviousNearHF11=null;
    this.camera.updateProjectionMatrix();
  }

  private subsystemFreeWheel = false;

  private bodyTrackingActive =
    false;

  private bodyTrackingTransitionComplete =
    false;

  private trackingStartTimestampMilliseconds:
    number | null =
    null;

  private readonly trackingStartBodyPosition =
    new THREE.Vector3();

  private readonly trackingLastBodyPosition =
    new THREE.Vector3();

  private readonly trackingStartCameraPosition =
    new THREE.Vector3();

  private readonly trackingStartControlsTarget =
    new THREE.Vector3();

  private readonly trackingViewDirection =
    new THREE.Vector3();

  private readonly trackingScratchBodyDelta =
    new THREE.Vector3();

  private readonly trackingScratchStartCamera =
    new THREE.Vector3();

  private readonly trackingScratchStartTarget =
    new THREE.Vector3();

  private readonly trackingScratchDesiredCamera =
    new THREE.Vector3();

  private trackingDesiredDistance =
    1;

  private pointerDown:
    {
      readonly pointerId:
        number;

      readonly button:
        number;

      readonly clientX:
        number;

      readonly clientY:
        number;

      moved:
        boolean;
    } | null =
    null;

  private readonly onControlsChange =
    () => {
      this.onChange();
    };

  private readonly onPointerDown =
    (
      event:
        PointerEvent,
    ): void => {

      if (
        event.button !==
        0
      ) {
        return;
      }

      this.pointerDown = {
        pointerId:
          event.pointerId,
        button:
          event.button,
        clientX:
          event.clientX,
        clientY:
          event.clientY,
        moved:
          false,
      };
    };

  private readonly onPointerMove =
    (
      event:
        PointerEvent,
    ): void => {

      const pointerDown =
        this.pointerDown;

      if (
        pointerDown ===
          null ||
        pointerDown.pointerId !==
          event.pointerId
      ) {
        return;
      }

      if (
        systemScenePointerTravelPixels(
          pointerDown.clientX,
          pointerDown.clientY,
          event.clientX,
          event.clientY,
        ) >
        CLICK_SELECTION_THRESHOLD_PIXELS
      ) {
        pointerDown.moved =
          true;
      }
    };

  private readonly onPointerUp =
    (
      event:
        PointerEvent,
    ): void => {

      const pointerDown =
        this.pointerDown;

      this.pointerDown =
        null;

      if (
        pointerDown ===
          null ||
        pointerDown.pointerId !==
          event.pointerId ||
        pointerDown.button !==
          0 ||
        pointerDown.moved
      ) {
        return;
      }

      if (
        systemScenePointerTravelPixels(
          pointerDown.clientX,
          pointerDown.clientY,
          event.clientX,
          event.clientY,
        ) >
        CLICK_SELECTION_THRESHOLD_PIXELS
      ) {
        return;
      }

      this.onPick(
        event.clientX,
        event.clientY,
      );
    };

  private readonly onPointerCancel =
    (): void => {
      this.pointerDown =
        null;
    };

  private readonly freeDollyRay = new THREE.Vector3();
  private readonly freeDollyForward = new THREE.Vector3();
  private readonly freeDollyDirection = new THREE.Vector3();
  private readonly freeDollyNextPosition = new THREE.Vector3();
  private readonly freeDollyNextTarget = new THREE.Vector3();

  private canUseFreeWheel(): boolean {
    return this.freeNavigationEnabled &&
      (this.manualFreeWheelORBVIS1R6 ?? (!this.bodyTrackingActive || (this.subsystemFreeWheel && this.bodyTrackingTransitionComplete))) &&
      this.controls.enabled && this.controls.enableZoom && !!this.resolveDollyAnchor;
  }

  /** Capture the wheel before OrbitControls clamps it to the old orbit pivot.
   * Manual scientific mode is independent of selection; legacy clients retain native tracking zoom. */
  private readonly onFreeWheel = (event: WheelEvent): void => {
    if (!this.canUseFreeWheel() || event.deltaY === 0 || !this.resolveDollyAnchor) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    this.camera.updateMatrixWorld(true);
    this.camera.getWorldDirection(this.freeDollyForward);
    this.freeDollyRay.set(
      (event.clientX - rect.left) / rect.width * 2 - 1,
      1 - (event.clientY - rect.top) / rect.height * 2,
      0.5,
    ).unproject(this.camera).sub(this.camera.position).normalize();
    const tolerance = 9 * 2 * Math.tan(THREE.MathUtils.degToRad(this.camera.getEffectiveFOV()) / 2) / rect.height;
    const resolution = this.resolveDollyAnchor(this.camera.position, this.freeDollyRay, tolerance);
    const context = resolution && 'anchor' in resolution ? resolution : null;
    const anchor = resolution && 'anchor' in resolution ? resolution.anchor : resolution;
    const pivotDistance = this.camera.position.distanceTo(this.controls.target);
    const direction = anchor?.direction ?? this.freeDollyRay;
    this.freeDollyDirection.set(direction.x, direction.y, direction.z);
    const forwardCosine = this.freeDollyDirection.dot(this.freeDollyForward);
    const navigationDepth = freeDollyNavigationDepth(
      pivotDistance / Math.max(0.05, forwardCosine), this.freeDollyOverviewRadius,
      this.systemMinDistance, context?.regionDepth ?? null, context?.nearestDistance ?? Infinity,
    );
    const step = freeDollyStep({
      wheelPixels: event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rect.height : 1),
      pivotDistance,
      forwardCosine,
      navigationDepth,
      travelScale: FREE_WHEEL_TRAVEL_SCALE,
      minimumPivot: this.systemMinDistance,
      maximumPivot: this.controls.maxDistance,
      near: this.camera.near,
      anchor,
    });
    if (step.travel === 0) return;
    this.freeDollyNextPosition.copy(this.camera.position).addScaledVector(this.freeDollyDirection, step.travel);
    this.freeDollyNextTarget.copy(this.freeDollyNextPosition).addScaledVector(this.freeDollyForward, step.targetDistance);
    // The target is a point in the current view plane, not necessarily a body.
    // At an oblique angle its radius may exceed the old pan envelope even
    // while the camera is approaching a valid body. Keep that pivot instead
    // of rejecting the wheel; bound the actual flight to the navigation volume.
    const flightLimit = this.systemMaxTargetRadius + this.controls.maxDistance;
    if (this.freeDollyNextPosition.length() > flightLimit &&
        this.freeDollyNextPosition.length() > this.camera.position.length()) return;
    this.camera.position.copy(this.freeDollyNextPosition);
    this.controls.target.copy(this.freeDollyNextTarget);
    if (this.bodyTrackingActive && this.manualFreeWheelORBVIS1R6 === true) {
      // A manual wheel gesture takes over the in-progress auto approach, but
      // subsequent frames still follow the moving body without snapping back.
      this.bodyTrackingTransitionComplete = true;
    }
    if (this.subsystemFreeWheel || (this.bodyTrackingActive && this.manualFreeWheelORBVIS1R6 === true)) {
      // Remain in the moving host frame without constraining travel to its orbit extent.
      this.controls.cursor.copy(this.controls.target);
      this.controls.maxTargetRadius = Number.POSITIVE_INFINITY;
    } else {
      this.controls.cursor.set(0, 0, 0);
      this.controls.maxTargetRadius = Math.max(this.systemMaxTargetRadius,
        this.freeDollyNextTarget.length() * (1 + 1e-10));
    }
    if (!this.controls.update()) this.onChange();
  };

  /** Telemetry only; mirrors the existing wheel eligibility guard. */
  readDistanceDiagnosticsORBVIS1R4(): {
    readonly pivotDistanceScene: number;
    readonly minimumPivotDistanceScene: number;
    readonly freeWheelAvailable: boolean;
  } {
    return {
      pivotDistanceScene: this.camera.position.distanceTo(this.controls.target),
      minimumPivotDistanceScene: this.controls.minDistance,
      freeWheelAvailable: this.canUseFreeWheel(),
    };
  }

  private readonly onContextMenu =
    (
      event:
        MouseEvent,
    ): void => {
      event.preventDefault();
    };

  constructor(
    private readonly camera:
      THREE.PerspectiveCamera,

    private readonly canvas:
      HTMLCanvasElement,

    private readonly onChange:
      () => void,

    private readonly onPick:
      SystemScenePickHandler,
    private readonly resolveDollyAnchor?: (origin: THREE.Vector3, ray: THREE.Vector3, tolerance: number) => FreeDollyAnchor | FreeDollyResolution | null,
  ) {

    this.controls =
      new OrbitControls(
        camera,
        canvas,
      );

    this.controls.enableRotate =
      true;
    this.controls.enablePan =
      true;
    this.controls.enableZoom =
      true;
    this.controls.enableDamping =
      false;
    this.controls.screenSpacePanning =
      true;
    this.controls.zoomToCursor =
      true;
    this.controls.zoomSpeed =
      0.82;
    this.controls.panSpeed =
      0.72;
    this.controls.rotateSpeed =
      0.58;
    this.controls.minPolarAngle =
      MIN_POLAR_ANGLE;
    this.controls.maxPolarAngle =
      MAX_POLAR_ANGLE;

    this.controls.mouseButtons.LEFT =
      THREE.MOUSE.ROTATE;
    this.controls.mouseButtons.MIDDLE =
      THREE.MOUSE.DOLLY;
    this.controls.mouseButtons.RIGHT =
      THREE.MOUSE.PAN;

    this.controls.touches.ONE =
      THREE.TOUCH.ROTATE;
    this.controls.touches.TWO =
      THREE.TOUCH.DOLLY_PAN;

    this.controls.addEventListener(
      'change',
      this.onControlsChange,
    );

    this.canvas.addEventListener('wheel', this.onFreeWheel, { capture: true, passive: false });
    this.canvas.addEventListener(
      'pointerdown',
      this.onPointerDown,
    );
    this.canvas.addEventListener(
      'pointermove',
      this.onPointerMove,
    );
    this.canvas.addEventListener(
      'pointerup',
      this.onPointerUp,
    );
    this.canvas.addEventListener(
      'pointercancel',
      this.onPointerCancel,
    );
    this.canvas.addEventListener(
      'contextmenu',
      this.onContextMenu,
    );
  }

  frameSystem(
    outerRadiusScene:
      number,
    laboratoryCloseZoom = false,
    navigationOuterRadiusScene = outerRadiusScene,
    freeNavigationEnabled = !laboratoryCloseZoom,
  ): void {

    this.manualFreeWheelORBVIS1R6 = null;
    this.stopBodyTracking();
    this.controls.minPolarAngle = MIN_POLAR_ANGLE;
    this.controls.maxPolarAngle = MAX_POLAR_ANGLE;

    this.laboratoryCloseZoom = laboratoryCloseZoom;
    this.freeNavigationEnabled = freeNavigationEnabled;
    this.freeDollyOverviewRadius = outerRadiusScene;

    const limits =
      systemSceneCameraLimits(
        outerRadiusScene,
        laboratoryCloseZoom,
      );

    this.systemMinDistance =
      limits.minDistance;
    this.controls.minDistance =
      limits.minDistance;
    const navigationLimits = systemSceneCameraLimits(Math.max(outerRadiusScene,navigationOuterRadiusScene),laboratoryCloseZoom);
    this.controls.maxDistance =
      navigationLimits.maxDistance;
    this.controls.minTargetRadius =
      0;
    this.systemMaxTargetRadius =
      navigationLimits.maxTargetRadius;
    this.controls.maxTargetRadius =
      navigationLimits.maxTargetRadius;

    this.controls.target.set(
      0,
      0,
      0,
    );
    this.controls.cursor.set(
      0,
      0,
      0,
    );

    this.camera.position.set(
      limits.homeDistance *
        0.18,
      limits.homeDistance *
        0.34,
      limits.homeDistance,
    );
    this.camera.lookAt(
      0,
      0,
      0,
    );

    this.controls.update();
    this.controls.saveState();
    this.onChange();
  }

  beginBodyTracking(
    worldPosition:
      THREE.Vector3,

    bodyRadiusScene:
      number,
    framingRadiusScene: number = bodyRadiusScene,
    preferredViewDirection: THREE.Vector3 | null = null,
  ): void {

    this.restoreShipNearHF11();
    this.controls.zoomToCursor = true;
    this.subsystemFreeWheel = false;
    this.controls.minPolarAngle = MIN_POLAR_ANGLE;
    this.controls.maxPolarAngle = MAX_POLAR_ANGLE;
    this.bodyTrackingActive =
      true;
    this.bodyTrackingTransitionComplete =
      false;
    this.trackingStartTimestampMilliseconds =
      null;

    this.trackingStartBodyPosition.copy(
      worldPosition,
    );
    this.trackingLastBodyPosition.copy(
      worldPosition,
    );
    this.trackingStartCameraPosition.copy(
      this.camera.position,
    );
    this.trackingStartControlsTarget.copy(
      this.controls.target,
    );

    this.trackingViewDirection
      .copy(
        this.camera.position,
      )
      .sub(
        this.controls.target,
      );

    if (
      this.trackingViewDirection.lengthSq() <
        1e-10
    ) {
      this.trackingViewDirection.set(
        0.18,
        0.34,
        1,
      );
    }

    if (preferredViewDirection !== null && preferredViewDirection.lengthSq() > 1e-10) {
      this.trackingViewDirection.copy(preferredViewDirection);
    }
    this.trackingViewDirection.normalize();

    // Tracking zoom is relative to the selected body's rendered extent,
    // never to the total radius of its SINGLE/BINARY/TRIPLE stellar system.
    this.controls.minDistance =
      systemSceneTrackedBodyMinDistanceV1(
        bodyRadiusScene,
        this.laboratoryCloseZoom,
      );

    this.trackedNativeMinDistanceORBVIS1R6 = this.controls.minDistance;
    this.trackingDesiredDistance =
      systemSceneBodyFocusDistance(
        Math.max(bodyRadiusScene, framingRadiusScene),
        this.controls.minDistance,
        this.controls.maxDistance,
        this.laboratoryCloseZoom,
      );

    this.controls.minTargetRadius =
      0;
    this.controls.maxTargetRadius =
      Number.POSITIVE_INFINITY;
    this.controls.cursor.copy(
      worldPosition,
    );
    if (this.manualFreeWheelORBVIS1R6 === true) this.controls.minDistance = this.systemMinDistance;

    this.onChange();
  }

  /** Ship-only framing: keep the pivot near the actual cargo geometry,
   * rather than applying the planet's absolute inspection distance floor. */
  beginDysonShipTracking(worldPosition:THREE.Vector3,radiusScene:number):void{
    const radius=Number.isFinite(radiusScene)&&radiusScene>0?radiusScene:1e-6;
    this.beginBodyTracking(worldPosition,radius);
    // Do not let the system-wide near plane dictate the close-up of tiny vessels.
    this.shipPreviousNearHF11=this.camera.near;
    this.camera.near=Math.min(this.camera.near,radius*.2);
    this.camera.updateProjectionMatrix();
    const floor=radius*1.6;
    this.trackedNativeMinDistanceORBVIS1R6=floor;
    this.controls.minDistance=floor;
    this.trackingDesiredDistance=Math.min(this.controls.maxDistance,radius*4.5);
  }

  /** HF10 — compact terminal framing at its own world-space center.
   * Native wheel zoom is centered on that pivot; explicit pan/free-wheel
   * navigation remain available through the existing controls. */
  beginOrbitalStationTracking(worldPosition:THREE.Vector3,radiusScene:number):void{
    this.setManualFreeWheelORBVIS1R6(false);
    this.beginDysonShipTracking(worldPosition,radiusScene);
    this.controls.zoomToCursor=false;
  }

  /** A host overview is a framing extent, not the solid radius of a body. */
  beginSubsystemTracking(worldPosition: THREE.Vector3, solidRadiusScene: number,
    framingRadiusScene: number): void {
    if (!this.freeNavigationEnabled) {
      this.beginBodyTracking(worldPosition, framingRadiusScene);
      return;
    }
    this.beginBodyTracking(worldPosition, solidRadiusScene, framingRadiusScene);
    this.subsystemFreeWheel = true;
    // Free dolly protects the actual target surface; the pivot floor is only numerical.
    this.controls.minDistance = this.systemMinDistance;
    this.onChange();
  }

  /** Pivot toward the host without entering the auto-framing transition.
   * The eye and projection stay fixed. Its distance to the NEW pivot is
   * naturally different from the old planet distance, not a zoom gesture.
   */
  orientSystemKeepingPositionORBVIS1R9(worldPosition: THREE.Vector3, trackHost: boolean): boolean {
    const offset = this.camera.position.clone().sub(worldPosition);
    const distance = offset.length();
    if (!Number.isFinite(distance) || distance <= 1e-10) return false;

    this.stopBodyTracking();
    this.controls.target.copy(worldPosition);
    this.controls.cursor.copy(worldPosition);
    // Do not let OrbitControls push the eye away to satisfy an old pivot limit.
    this.controls.minDistance = Math.min(this.systemMinDistance, distance);
    this.controls.maxDistance = Math.max(this.controls.maxDistance, distance);
    // This scene uses the Y-up camera. Admit the actual viewing angle if
    // it lies outside the normal orbit range (e.g. looking almost vertically).
    const polar = Math.acos(Math.max(-1, Math.min(1, offset.y / distance)));
    this.controls.minPolarAngle = Math.min(MIN_POLAR_ANGLE, polar);
    this.controls.maxPolarAngle = Math.max(MAX_POLAR_ANGLE, polar);
    if (trackHost) {
      this.subsystemFreeWheel = true;
      this.bodyTrackingActive = true;
      this.bodyTrackingTransitionComplete = true;
      this.trackingLastBodyPosition.copy(worldPosition);
      this.controls.maxTargetRadius = Number.POSITIVE_INFINITY;
    }
    this.controls.update();
    this.onChange();
    return true;
  }

  /** Stop only the automatic approach; subsequent frames retain the body's
   * translation, the current pivot, camera position and projection. */
  holdTrackingFramingORBVIS1R9HF2(): void {
    if (!this.bodyTrackingActive) return;
    this.bodyTrackingTransitionComplete = true;
    // An approach may still be outside a close-up limit. Admitting the current
    // distance avoids a clamp on the next OrbitControls.update().
    const distance = this.camera.position.distanceTo(this.controls.target);
    this.controls.minDistance = Math.min(this.controls.minDistance, distance);
    this.controls.maxDistance = Math.max(this.controls.maxDistance, distance);
  }

  updateBodyTracking(
    worldPosition:
      THREE.Vector3,

    timestampMilliseconds:
      number,
  ): void {

    if (
      !this.bodyTrackingActive
    ) {
      return;
    }

    if (
      this.trackingStartTimestampMilliseconds ===
        null
    ) {
      this.trackingStartTimestampMilliseconds =
        Number.isFinite(
          timestampMilliseconds,
        )
          ? timestampMilliseconds
          : 0;
    }

    const safeTimestamp =
      Number.isFinite(
        timestampMilliseconds,
      )
        ? timestampMilliseconds
        : this.trackingStartTimestampMilliseconds;

    const transitionFraction =
      Math.min(
        1,
        Math.max(
          0,
          (
            safeTimestamp -
            this.trackingStartTimestampMilliseconds
          ) /
            BODY_TRACKING_TRANSITION_MILLISECONDS,
        ),
      );

    if (!this.bodyTrackingTransitionComplete && transitionFraction < 1) {
      const eased =
        smoothStep01(
          transitionFraction,
        );

      this.trackingScratchBodyDelta
        .copy(
          worldPosition,
        )
        .sub(
          this.trackingStartBodyPosition,
        );

      this.trackingScratchStartCamera
        .copy(
          this.trackingStartCameraPosition,
        )
        .add(
          this.trackingScratchBodyDelta,
        );

      this.trackingScratchStartTarget
        .copy(
          this.trackingStartControlsTarget,
        )
        .add(
          this.trackingScratchBodyDelta,
        );

      this.trackingScratchDesiredCamera
        .copy(
          this.trackingViewDirection,
        )
        .multiplyScalar(
          this.trackingDesiredDistance,
        )
        .add(
          worldPosition,
        );

      this.camera.position.lerpVectors(
        this.trackingScratchStartCamera,
        this.trackingScratchDesiredCamera,
        eased,
      );

      this.controls.target.lerpVectors(
        this.trackingScratchStartTarget,
        worldPosition,
        eased,
      );

      this.controls.cursor.copy(
        this.controls.target,
      );
      this.controls.update();
      this.trackingLastBodyPosition.copy(
        worldPosition,
      );
      return;
    }

    if (
      !this.bodyTrackingTransitionComplete
    ) {
      this.trackingScratchDesiredCamera
        .copy(
          this.trackingViewDirection,
        )
        .multiplyScalar(
          this.trackingDesiredDistance,
        )
        .add(
          worldPosition,
        );

      this.camera.position.copy(
        this.trackingScratchDesiredCamera,
      );
      this.controls.target.copy(
        worldPosition,
      );
      this.controls.cursor.copy(
        worldPosition,
      );
      this.trackingLastBodyPosition.copy(
        worldPosition,
      );
      this.bodyTrackingTransitionComplete =
        true;
      this.controls.update();
      return;
    }

    this.trackingScratchBodyDelta
      .copy(
        worldPosition,
      )
      .sub(
        this.trackingLastBodyPosition,
      );

    this.camera.position.add(
      this.trackingScratchBodyDelta,
    );
    this.controls.target.add(
      this.trackingScratchBodyDelta,
    );
    this.controls.cursor.copy(
      this.controls.target,
    );
    this.trackingLastBodyPosition.copy(
      worldPosition,
    );
    this.controls.update();
  }

  stopBodyTracking():
    void {

    this.restoreShipNearHF11();
    this.controls.zoomToCursor = true;
    this.subsystemFreeWheel = false;
    this.bodyTrackingActive =
      false;
    this.bodyTrackingTransitionComplete =
      false;
    this.trackingStartTimestampMilliseconds =
      null;
    this.controls.minDistance =
      this.systemMinDistance;
    this.controls.maxTargetRadius =
      this.systemMaxTargetRadius;
    this.controls.cursor.copy(
      this.controls.target,
    );
  }

  resetView():
    void {

    this.stopBodyTracking();
    this.controls.minPolarAngle = MIN_POLAR_ANGLE;
    this.controls.maxPolarAngle = MAX_POLAR_ANGLE;
    // Reset the bound center before OrbitControls restores the saved camera.
    this.controls.cursor.set(0, 0, 0);
    this.controls.reset();
    this.controls.cursor.set(
      0,
      0,
      0,
    );
    this.controls.update();
    this.onChange();
  }

  dispose():
    void {

    this.controls.removeEventListener(
      'change',
      this.onControlsChange,
    );

    this.canvas.removeEventListener('wheel', this.onFreeWheel, true);
    this.canvas.removeEventListener(
      'pointerdown',
      this.onPointerDown,
    );
    this.canvas.removeEventListener(
      'pointermove',
      this.onPointerMove,
    );
    this.canvas.removeEventListener(
      'pointerup',
      this.onPointerUp,
    );
    this.canvas.removeEventListener(
      'pointercancel',
      this.onPointerCancel,
    );
    this.canvas.removeEventListener(
      'contextmenu',
      this.onContextMenu,
    );

    this.controls.dispose();
  }
}

export function systemSceneCameraLimits(
  outerRadiusScene:
    number,
  laboratoryCloseZoom = false,
): SystemSceneCameraLimits {

  const safeOuterRadius =
    Number.isFinite(
      outerRadiusScene,
    ) &&
    outerRadiusScene >
      0
      ? outerRadiusScene
      : 4.8;

  const homeDistance =
    Math.max(
      7.4,
      safeOuterRadius *
        2.25,
    );

  return Object.freeze({
    homeDistance,
    // Navigation range must not inherit stellar-system extent. In particular,
    // a large TRIPLE system must not force a larger near-zoom limit than a
    // SINGLE system with a similarly sized planet.
    minDistance:
      laboratoryCloseZoom
        ? 0.006
        : 0.08,
    maxDistance:
      Math.max(
        28,
        homeDistance *
          5.5,
      ),
    maxTargetRadius:
      Math.max(
        2,
        safeOuterRadius *
          1.45,
      ),
  });
}

/**
 * Near-zoom floor around a followed body, in scene units.
 * The center-to-camera distance stays outside its rendered radius while
 * remaining independent of the host system's total orbital architecture.
 */
export function systemSceneTrackedBodyMinDistanceV1(
  bodyRadiusScene: number,
  laboratoryCloseZoom = false,
): number {
  const radius = Number.isFinite(bodyRadiusScene) && bodyRadiusScene > 0
    ? bodyRadiusScene
    : 0.04;
  return Math.max(laboratoryCloseZoom ? 0.006 : 0.025, radius * 1.12);
}

export function systemSceneBodyFocusDistance(
  bodyRadiusScene:
    number,

  minDistance:
    number,

  maxDistance:
    number,
  laboratoryCloseZoom = false,
): number {

  const safeRadius =
    Number.isFinite(
      bodyRadiusScene,
    ) &&
    bodyRadiusScene >
      0
      ? bodyRadiusScene
      : 0.04;

  const safeMinDistance =
    Number.isFinite(
      minDistance,
    ) &&
    minDistance >
      0
      ? minDistance
      : 0.28;

  const safeMaxDistance =
    Number.isFinite(
      maxDistance,
    ) &&
    maxDistance >
      safeMinDistance
      ? maxDistance
      : Math.max(
          safeMinDistance *
            4,
          2,
        );

  const preferredDistance =
    laboratoryCloseZoom
      ? Math.max(
          0.10,
          safeRadius * 3.5,
          safeMinDistance * 1.6,
        )
      : Math.max(
          0.78,
          safeRadius *
            8.5,
          safeMinDistance *
            1.6,
        );

  return Math.max(
    safeMinDistance,
    Math.min(
      safeMaxDistance *
        0.72,
      preferredDistance,
    ),
  );
}

function smoothStep01(
  value:
    number,
): number {
  const clamped =
    Math.min(
      1,
      Math.max(
        0,
        value,
      ),
    );

  return clamped *
    clamped *
    (
      3 -
      2 *
        clamped
    );
}

export function systemScenePointerTravelPixels(
  startX:
    number,

  startY:
    number,

  endX:
    number,

  endY:
    number,
): number {

  return Math.hypot(
    endX -
      startX,
    endY -
      startY,
  );
}
