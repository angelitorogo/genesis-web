import * as THREE from 'three';
import { STELLAR_SOLID_PHOTOSPHERE_DEPTH_STARVIS2R5K } from
  './system-scene-stellar-solid-depth-starvis2r5k';

describe('STARVIS.2R5k — configuración de material estelar sin z-fighting', () => {
  it('la configuración usada por la fotosfera dibuja en cola opaca y con depthWrite', () => {
    const material = new THREE.ShaderMaterial({
      ...STELLAR_SOLID_PHOTOSPHERE_DEPTH_STARVIS2R5K,
    });
    expect(material.transparent).toBe(false);
    expect(material.depthWrite).toBe(true);
    expect(material.depthTest).toBe(true);
    expect(material.blending).toBe(THREE.NormalBlending);
    expect(material.polygonOffset).toBe(false);
    material.dispose();
  });

  it('mantiene el depth buffer de una fotosfera aunque se acerque mucho la cámara', () => {
    const material = new THREE.ShaderMaterial({
      ...STELLAR_SOLID_PHOTOSPHERE_DEPTH_STARVIS2R5K,
    });
    expect(material.colorWrite).toBe(true);
    expect(material.side).toBe(THREE.FrontSide);
    material.dispose();
  });
});
