import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {colsurfN2CreateStellarHorizonGate,colsurfN2DirectStarTransmission,
  colsurfN2TwilightDiffuseTransmission,COLSURF_N2_DEEP_NIGHT_AMBIENT_MAX} from
  './colsurf-n2-stellar-horizon-occlusion';

const sun=(x:number,y:number,z:number)=>({x,y,z});

describe('GENESIS COLSURF.N2-HF2 · luz estelar con oclusión por el planeta',()=>{
  it('corta por completo la luz directa en y bajo el horizonte, aunque la roca mire hacia abajo',()=>{
    const up=new THREE.Vector3(0,1,0);
    expect(colsurfN2DirectStarTransmission(up,sun(0,-1,0))).toBe(0);
    expect(colsurfN2DirectStarTransmission(up,sun(1,0,0))).toBe(0);
    expect(colsurfN2DirectStarTransmission(up,sun(0,1,0))).toBe(1);
    // La orientación de la normal de cada roca NO debe reactivar el sol.
    const rockWithUndersideNormal=new THREE.Mesh(
      new THREE.SphereGeometry(1,8,6),new THREE.MeshStandardMaterial(),
    );
    const key=new THREE.DirectionalLight('#ffffff',2.35);
    const gate=colsurfN2CreateStellarHorizonGate([key],[sun(0,-1,0)]);
    gate.update(up);
    expect(key.intensity).toBe(0);
    rockWithUndersideNormal.geometry.dispose();
    (rockWithUndersideNormal.material as THREE.Material).dispose();
  });

  it('distingue estrellas múltiples: la que está debajo NO ilumina, aunque otra esté arriba',()=>{
    const ambient=new THREE.HemisphereLight('#aaccff','#111111',.28);
    const above=new THREE.DirectionalLight('#ffaabb',1.8);
    const below=new THREE.DirectionalLight('#aaccff',2.6);
    const gate=colsurfN2CreateStellarHorizonGate([ambient,above,below],
      [sun(0,1,0),sun(0,-1,0)]);
    gate.update(new THREE.Vector3(0,1,0));
    expect(above.intensity).toBeCloseTo(1.8);
    expect(below.intensity).toBe(0);
    expect(ambient.intensity).toBe(.28);
    gate.update(new THREE.Vector3(0,-1,0));
    expect(above.intensity).toBe(0);
    expect(below.intensity).toBeCloseTo(2.6);
    gate.update(null);
    expect(above.intensity).toBe(1.8);
    expect(below.intensity).toBe(2.6);
    expect(ambient.intensity).toBe(.28);
  });

  it('el amanecer suaviza solo por encima del horizonte y nunca produce intensidad negativa',()=>{
    const up=new THREE.Vector3(0,1,0);
    expect(colsurfN2DirectStarTransmission(up,sun(1,-.00001,0))).toBe(0);
    const grazing=colsurfN2DirectStarTransmission(up,sun(1,.018,0));
    expect(grazing).toBeGreaterThan(0);
    expect(grazing).toBeLessThan(1);
    expect(colsurfN2DirectStarTransmission(up,sun(1,.06,0))).toBe(1);
    expect(colsurfN2DirectStarTransmission(up,sun(Number.NaN,0,0))).toBe(0);
  });

  it('conserva magnitudes originales y no acumula atenuación durante muchas vueltas',()=>{
    const key=new THREE.DirectionalLight('#ffffff',2.35);
    const gate=colsurfN2CreateStellarHorizonGate([key],[sun(1,0,0)]);
    for(let i=0;i<60;i++){
      gate.update(new THREE.Vector3(-1,0,0));
      expect(key.intensity).toBe(0);
      gate.update(new THREE.Vector3(1,0,0));
      expect(key.intensity).toBeCloseTo(2.35);
    }
    gate.update(null);
    expect(key.intensity).toBe(2.35);
  });

  it('sin estrellas definidas apaga los focos de respaldo solo en inspección',()=>{
    const key=new THREE.DirectionalLight('#ffffff',2.15);
    const rim=new THREE.DirectionalLight('#70bfff',.75);
    const gate=colsurfN2CreateStellarHorizonGate([key,rim],[]);
    gate.update(new THREE.Vector3(0,1,0));
    expect(key.intensity).toBe(0);
    expect(rim.intensity).toBe(0);
    gate.update(null);
    expect(key.intensity).toBe(2.15);
    expect(rim.intensity).toBe(.75);
  });

  it('reduce el relleno hemisférico a noche profunda sin iluminar rocas alejadas',()=>{
    const hemi=new THREE.HemisphereLight('#aaccff','#333333',.28);
    const sunLight=new THREE.DirectionalLight('#ffffff',2.35);
    const gate=colsurfN2CreateStellarHorizonGate([hemi,sunLight],[sun(0,1,0)]);
    const up=new THREE.Vector3(0,-1,0);
    gate.update(up);
    expect(sunLight.intensity).toBe(0);
    expect(hemi.intensity).toBeCloseTo(COLSURF_N2_DEEP_NIGHT_AMBIENT_MAX);
    expect(hemi.intensity).toBeLessThan(.005);
    gate.update(new THREE.Vector3(1,.02,0));
    expect(hemi.intensity).toBeGreaterThan(COLSURF_N2_DEEP_NIGHT_AMBIENT_MAX);
    expect(hemi.intensity).toBeLessThan(.28);
    gate.update(new THREE.Vector3(0,1,0));
    expect(hemi.intensity).toBeCloseTo(.28);
    gate.update(null);
    expect(sunLight.intensity).toBe(2.35);
    expect(hemi.intensity).toBe(.28);
  });

  it('con varias estrellas la luz difusa solo se apaga cuando todas están ocultas',()=>{
    const ambient=new THREE.HemisphereLight('#ffffff','#101010',.28);
    const lights=[new THREE.DirectionalLight('#ffffff',2),new THREE.DirectionalLight('#ffaaaa',1)];
    const gate=colsurfN2CreateStellarHorizonGate([ambient,...lights],[sun(0,1,0),sun(0,-1,0)]);
    const up=new THREE.Vector3(0,1,0);
    gate.update(up);
    expect(ambient.intensity).toBeCloseTo(.28);
    expect(lights[0]!.intensity).toBeCloseTo(2);
    expect(lights[1]!.intensity).toBe(0);
    up.set(1,0,0);
    gate.update(up);
    expect(lights.every(light=>light.intensity===0)).toBe(true);
    expect(ambient.intensity).toBeGreaterThan(COLSURF_N2_DEEP_NIGHT_AMBIENT_MAX);
    expect(ambient.intensity).toBeLessThan(.28);
    up.set(0,0,1);
    gate.update(up);
    up.set(0,-1,0);
    gate.update(up);
    expect(ambient.intensity).toBeCloseTo(.28);
    expect(lights[1]!.intensity).toBeCloseTo(1);
  });

  it('mantiene el ambiente heredado sin datos estelares, sin inventar focos directos',()=>{
    const ambient=new THREE.HemisphereLight('#aaccff','#161616',1.1);
    const fallback=new THREE.DirectionalLight('#ffffff',2.15);
    const gate=colsurfN2CreateStellarHorizonGate([ambient,fallback],[]);
    gate.update(new THREE.Vector3(0,1,0));
    expect(fallback.intensity).toBe(0);
    expect(ambient.intensity).toBeCloseTo(1.1);
    gate.update(null);
    expect(fallback.intensity).toBeCloseTo(2.15);
    expect(ambient.intensity).toBeCloseTo(1.1);
  });

  it('el crepúsculo es continuo y no introduce saltos ni NaN',()=>{
    const up=new THREE.Vector3(0,1,0);
    expect(colsurfN2TwilightDiffuseTransmission(up,[])).toBe(1);
    expect(colsurfN2TwilightDiffuseTransmission(up,[sun(0,-1,0)])).toBe(0);
    expect(colsurfN2TwilightDiffuseTransmission(up,[sun(0,1,0)])).toBe(1);
    expect(colsurfN2TwilightDiffuseTransmission(up,[sun(0,Number.NaN,0)])).toBe(1);
    const transmissions: number[] = [];
    for(let i=0;i<100;i++){
      const altitude=-.25+i*.005;
      transmissions.push(colsurfN2TwilightDiffuseTransmission(up,[sun(1,altitude,0)]));
    }
    expect(transmissions.every(v=>Number.isFinite(v)&&v>=0&&v<=1)).toBe(true);
    expect(transmissions.every((v,i)=>i===0||v>=transmissions[i-1]!)).toBe(true);
  });

  it('una normal girada con el planeta determina el horizonte sin depender de la cámara',()=>{
    const up=new THREE.Vector3(0,1,0);
    const sunFixed=sun(0,1,0);
    const orientation=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI);
    expect(colsurfN2DirectStarTransmission(up.clone().applyQuaternion(orientation),sunFixed)).toBe(0);
    expect(colsurfN2DirectStarTransmission(up,sunFixed)).toBe(1);
  });
});

describe('41.8 · cromatismo del terreno bajo anfitriones fríos',()=>{
  it('conserva el tono cálido en luz directa y difusa y restaura la inspección orbital',()=>{
    const hemi=new THREE.HemisphereLight('#aaccff','#333333',.28);
    const key=new THREE.DirectionalLight('#ffffff',2.35);
    const source={x:0,y:1,z:0,weight01:1,sourceStarColorHex:'#A86143',sourceStarvisFamily:'BROWN_DWARF' as const};
    const gate=colsurfN2CreateStellarHorizonGate([hemi,key],[source]);
    const sky=hemi.color.clone(),ground=hemi.groundColor.clone();
    gate.update(new THREE.Vector3(0,1,0));
    expect(key.color.getHexString()).toBe('a86143');
    expect(hemi.color.r).toBeGreaterThan(hemi.color.b);
    expect(hemi.groundColor.r).toBeGreaterThan(hemi.groundColor.b);
    expect(key.intensity).toBeCloseTo(2.35);
    gate.update(new THREE.Vector3(0,-1,0));
    expect(key.intensity).toBe(0);
    expect(hemi.intensity).toBeCloseTo(COLSURF_N2_DEEP_NIGHT_AMBIENT_MAX);
    gate.update(null);
    expect(key.color.getHexString()).toBe('ffffff');
    expect(hemi.color.equals(sky)).toBe(true);
    expect(hemi.groundColor.equals(ground)).toBe(true);
  });
});
