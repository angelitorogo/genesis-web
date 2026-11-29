import * as THREE from 'three';
import {
  blackHoleLensRadiusSTARVIS2R5m,
  installBlackHoleBackdropLensingSTARVIS2R5m,
  radialLensOffsetSTARVIS2R5m,
  STARVIS2R5M_MAX_ISOLATED_LENSES,
  STARVIS2R5M_OUTER_RADIUS_RATIO,
} from './system-scene-black-hole-background-lensing-starvis2r5m';

describe('GENESIS STARVIS.2R5m — lensing del fondo en agujeros negros oscuros aislados', () => {
  it('limita la zona de deformación a la corona R–1,30R con transición suave', () => {
    const R = 0.4;
    expect(STARVIS2R5M_OUTER_RADIUS_RATIO).toBeCloseTo(1.3, 8);
    expect(radialLensOffsetSTARVIS2R5m(R - 0.01, R)).toBe(0);
    expect(radialLensOffsetSTARVIS2R5m(R, R)).toBe(0);
    expect(radialLensOffsetSTARVIS2R5m(1.3 * R, R)).toBe(0);
    expect(radialLensOffsetSTARVIS2R5m(1.31 * R, R)).toBe(0);
    expect(radialLensOffsetSTARVIS2R5m(1.15 * R, R)).toBeGreaterThan(0);
    expect(radialLensOffsetSTARVIS2R5m(1.15 * R, R)).toBeLessThan(0.15 * R);
    expect(radialLensOffsetSTARVIS2R5m(Number.NaN, R)).toBe(0);
  });

  it('instala el desplazamiento en el shader de las estrellas de fondo sin crear otras geometrías', () => {
    const points = new THREE.PointsMaterial({color:0xaec9dc, size:0.55,
      sizeAttenuation:true, transparent:true, depthWrite:false, opacity:0.7});
    const binding = installBlackHoleBackdropLensingSTARVIS2R5m(points);
    const compilation = {
      uniforms: {} as Record<string, unknown>,
      vertexShader: '#include <common>\nvoid main() {\n#include <project_vertex>\n}',
    };
    points.onBeforeCompile(compilation as never, {} as THREE.WebGLRenderer);
    expect(compilation.vertexShader).toContain('uSTARVIS2R5mLensCenters');
    expect(compilation.vertexShader).toContain('gl_Position.xy = starNdc * gl_Position.w;');
    expect(compilation.vertexShader).toContain('if (-mvPosition.z <= lens.w');
    expect(compilation.vertexShader).toContain('lens.z * 0.3');
    expect(compilation.uniforms['uSTARVIS2R5mLensCenters']).toBeDefined();
    expect(binding.count).toBe(0);
    expect(points.color.getHex()).toBe(0xaec9dc);
    expect(points.depthWrite).toBe(false);
    expect(points.transparent).toBe(true);
    expect(points.customProgramCacheKey()).toContain('STARVIS2R5m');
    points.dispose();
  });

  it('actualiza centro y radio proyectados con la cámara y desactiva el efecto sin anfitrión', () => {
    const material = new THREE.PointsMaterial();
    const binding = installBlackHoleBackdropLensingSTARVIS2R5m(material);
    const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.01, 1000);
    camera.position.set(0,0,10);
    camera.lookAt(0,0,0);
    const root = new THREE.Group();
    root.updateMatrixWorld(true);
    binding.update(camera, [{object: root, horizonRadiusScene:0.82}]);
    expect(binding.count).toBe(1);
    const first = binding.lenses[0]!.clone();
    expect(first.x).toBeCloseTo(0, 6);
    expect(first.y).toBeCloseTo(0, 6);
    expect(first.z).toBeGreaterThan(0);
    expect(first.w).toBeCloseTo(10, 4);
    expect(first.z).toBeCloseTo(blackHoleLensRadiusSTARVIS2R5m(
      camera.projectionMatrix.elements[5]!, 0.82, 10), 5);
    camera.position.set(0,0,20);
    camera.lookAt(0,0,0);
    binding.update(camera, [{object: root, horizonRadiusScene:0.82}]);
    expect(binding.lenses[0]!.z).toBeCloseTo(first.z / 2, 5);
    binding.update(camera, []);
    expect(binding.count).toBe(0);
    material.dispose();
  });

  it('la lente permanece circular en el plano de pantalla independientemente del aspecto', () => {
    expect(blackHoleLensRadiusSTARVIS2R5m(2.5,1,10)).toBeCloseTo(0.25,7);
    expect(blackHoleLensRadiusSTARVIS2R5m(2.5,1,0)).toBe(0);
    expect(blackHoleLensRadiusSTARVIS2R5m(2.5,0,10)).toBe(0);
  });

  it('elude lentes detrás de la cámara o fuera de campo; admite hasta tres sin duplicarlas', () => {
    const material = new THREE.PointsMaterial();
    const binding = installBlackHoleBackdropLensingSTARVIS2R5m(material);
    const camera = new THREE.PerspectiveCamera(44, 1.5, 0.01, 1000);
    camera.position.set(0,0,10);
    camera.lookAt(0,0,0);
    const offscreen = new THREE.Object3D();
    offscreen.position.set(1000,0,0);
    binding.update(camera,[{object:offscreen,horizonRadiusScene:.1}]);
    expect(binding.count).toBe(0);
    const behindCamera = new THREE.Object3D();
    behindCamera.position.set(0,0,20);
    binding.update(camera,[{object:behindCamera,horizonRadiusScene:.1}]);
    expect(binding.count).toBe(0);
    const objects = Array.from({length:5},(_,index)=>{
      const object = new THREE.Object3D();
      object.position.set(index*.35,0,0);
      return {object,horizonRadiusScene:.1};
    });
    binding.update(camera,objects);
    expect(binding.count).toBe(STARVIS2R5M_MAX_ISOLATED_LENSES);
    material.dispose();
  });
});
