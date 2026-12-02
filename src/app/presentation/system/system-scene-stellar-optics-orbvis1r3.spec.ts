import * as THREE from 'three';
import { applyStellarOpticalLayerORBVIS1R3 as applyLayer,
  bindStellarOpticalLayerORBVIS1R3 as bindLayer,
  stellarPointEnergyORBVIS1R3 as energy, stellarPointTexturePixelsORBVIS1R3 as pixels,
  stellarPointWeightORBVIS1R3 as weight, stellarSceneUnitsPerPixelORBVIS1R3 as unitsPerPixel,
  stellarSphereTransmissionORBVIS1R3 as transmission } from './system-scene-stellar-optics-orbvis1r3';

describe('ORBVIS.1R3 — óptica estelar adaptativa', () => {
  it('uses the same projected CSS extent at 1440x900, 768x1024 and 390x844', () => {
    for (const [w,h] of [[1440,900],[768,1024],[390,844]] as const) {
      const camera = new THREE.PerspectiveCamera(44,w/h,.01,1e6);
      camera.updateMatrixWorld(true);
      for (const depth of [100,5000,10000]) {
        const star = new THREE.Vector3(depth*.12,0,-depth);
        const units = unitsPerPixel(depth,camera.projectionMatrix.elements[5]!,h);
        const diameter = 17*units;
        const a = star.clone().add(new THREE.Vector3(-diameter/2,0,0)).project(camera);
        const b = star.clone().add(new THREE.Vector3(diameter/2,0,0)).project(camera);
        expect((b.x-a.x)*w/2).toBeCloseTo(17,9);
      }
    }
  });

  it('reuses STARVIS sprites without moving or scaling the star, or mutating its light', () => {
    const group = new THREE.Group(); group.position.set(123,456,-5000);
    const geometry = new THREE.SphereGeometry(1,20,14);
    const solidMaterial = new THREE.MeshBasicMaterial();
    const solid = new THREE.Mesh(geometry,solidMaterial); solid.scale.setScalar(.08);
    const light = new THREE.PointLight(0xffcc88,2);
    const material = new THREE.SpriteMaterial({color:0xffcc88,opacity:.45,
      depthTest:true,depthWrite:false,transparent:true,blending:THREE.AdditiveBlending});
    const sprite = new THREE.Sprite(material); sprite.scale.set(.32,.32,1);
    group.add(solid,light,sprite);
    const layer = bindLayer(sprite,'core'); const unit = 5;
    try {
      const e = energy(.7,5000,'K');
      applyLayer(layer,unit,weight(2*.08/unit),e,1);
      expect(sprite.scale.x/unit).toBeCloseTo(pixels('core',e),10);
      expect(sprite.material).toBe(material);
      expect(material.depthTest).toBe(true);
      expect(material.depthWrite).toBe(false);
      expect(material.color.getHex()).toBe(0xffcc88);
      expect(group.position.toArray()).toEqual([123,456,-5000]);
      expect(group.scale.toArray()).toEqual([1,1,1]);
      expect(solid.scale.toArray()).toEqual([.08,.08,.08]);
      expect(solid.geometry).toBe(geometry);
      expect(light.intensity).toBe(2);
      expect(group.children.length).toBe(3);
      applyLayer(layer,.001,weight(160),e,1);
      expect(sprite.scale.toArray()).toEqual([.32,.32,1]);
      expect(material.opacity).toBe(.45);
    } finally {material.dispose();geometry.dispose();solidMaterial.dispose();}
  });

  it('keeps individual brightness and suppresses the enlarged optical signature during total occultation', () => {
    const material = new THREE.SpriteMaterial({opacity:.5,depthTest:true,depthWrite:false});
    const sprite = new THREE.Sprite(material); sprite.scale.set(.1,.1,1);
    const layer = bindLayer(sprite,'glare');
    try {
      const eA = energy(20,5000,'A'), eB = energy(.02,5000,'M');
      expect(eA).toBeGreaterThan(eB);
      expect(pixels('glare',eA)).toBeGreaterThan(pixels('glare',eB));
      const star = new THREE.Vector3(0,0,-5000);
      const blocker = new THREE.Vector3(0,0,-10);
      const blocked = transmission(star,5000,.1,blocker,1);
      expect(blocked).toBe(0);
      applyLayer(layer,5,1,eA,blocked);
      expect(material.opacity).toBe(0);
      blocker.set(0,0,-6000);
      applyLayer(layer,5,1,eA,transmission(star,5000,.1,blocker,1));
      expect(material.opacity).toBeGreaterThan(0);
      expect(material.depthTest).toBe(true);
    } finally {material.dispose();}
  });

  it('is continuous at point mode boundaries and preserves the same state on repeated zoom', () => {
    const material = new THREE.SpriteMaterial({opacity:.42});
    const sprite = new THREE.Sprite(material); sprite.scale.set(.4,.4,1);
    const layer = bindLayer(sprite,'outer'); const e = energy(1,100,'G');
    try {
      let previous = 0;
      for (let i=0;i<=1000;i++) {
        const d = 1+i*.008, units = .2/d;
        applyLayer(layer,units,weight(d),e,1);
        const size = sprite.scale.x;
        if(i>0) expect(Math.abs(size-previous)).toBeLessThan(.06);
        previous=size;
      }
      applyLayer(layer,.2,weight(1),e,1);
      const first = [sprite.scale.x,material.opacity];
      applyLayer(layer,.001,weight(200),e,1);
      applyLayer(layer,.2,weight(1),e,1);
      expect([sprite.scale.x,material.opacity]).toEqual(first);
    } finally {material.dispose();}
  });
});
