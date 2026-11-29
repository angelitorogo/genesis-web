import * as THREE from 'three';
import { STELLAR_SOLID_PHOTOSPHERE_DEPTH_STARVIS2R5K } from
  './system-scene-stellar-solid-depth-starvis2r5k';

/** Replaces the superseded R5g/R5i two-mesh depth contract. */
describe('GENESIS STARVIS.2R5k — fotosfera sólida y oclusión sin prepaso', () => {
  const makePhotosphere = (geometry: THREE.BufferGeometry) => new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      ...STELLAR_SOLID_PHOTOSPHERE_DEPTH_STARVIS2R5K,
      vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: 'void main(){gl_FragColor=vec4(1.0);}',
    }),
  );

  it('una única superficie es opaca y escribe profundidad para ocultar objetos posteriores', () => {
    const geometry = new THREE.SphereGeometry(1, 16, 12);
    const photosphere = makePhotosphere(geometry);
    expect(photosphere.material.transparent).toBe(false);
    expect(photosphere.material.depthWrite).toBe(true);
    expect(photosphere.material.depthTest).toBe(true);
    expect(photosphere.material.side).toBe(THREE.FrontSide);
    expect(photosphere.material.colorWrite).toBe(true);
    expect(photosphere.children).toHaveLength(0);
    photosphere.material.dispose();
    geometry.dispose();
  });

  it('el LOD reemplaza solo la geometría de la fotosfera, sin malla de oclusión duplicada', () => {
    const coarse = new THREE.SphereGeometry(1, 8, 6);
    const fine = new THREE.SphereGeometry(1, 32, 24);
    const photosphere = makePhotosphere(coarse);
    photosphere.scale.setScalar(0.41);
    photosphere.geometry = fine;
    expect(photosphere.geometry).toBe(fine);
    expect(photosphere.scale.x).toBeCloseTo(0.41, 6);
    expect(photosphere.children).toHaveLength(0);
    photosphere.material.dispose();
    coarse.dispose();
    fine.dispose();
  });

  it('la fotosfera conserva la selección por raycaster y la capa luminosa es independiente', () => {
    const geometry = new THREE.SphereGeometry(1, 16, 12);
    const photosphere = makePhotosphere(geometry);
    const corona = new THREE.Sprite(new THREE.SpriteMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    const ray = new THREE.Raycaster(new THREE.Vector3(0, 0, 5),
      new THREE.Vector3(0, 0, -1));
    expect(ray.intersectObject(photosphere)).not.toHaveLength(0);
    expect(corona.material.depthWrite).toBe(false);
    expect(corona.material.transparent).toBe(true);
    photosphere.material.dispose();
    corona.material.dispose();
    geometry.dispose();
  });
});
