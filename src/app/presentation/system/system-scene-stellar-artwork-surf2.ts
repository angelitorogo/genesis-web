/** Original STARVIS orbital artwork extracted without modifying shader or texture profiles. */
import * as THREE from 'three';
import {STARVIS_DIFFRACTION_BEAMS} from './system-scene-stellar-diffraction-profile';
import {STELLAR_SOLID_PHOTOSPHERE_DEPTH_STARVIS2R5K} from './system-scene-stellar-solid-depth-starvis2r5k';
import {parseDisplayHexColor, type StellarVisualIdentitySURF2} from './system-scene-stellar-visual-surf2';
const clamp01=(value:number)=>Math.min(1,Math.max(0,value));
export function stellarPhotosphereMaterial(
  star:
    StellarVisualIdentitySURF2,
  visualColorHex:string,
): THREE.ShaderMaterial {

  const rgb =
    parseDisplayHexColor(
      visualColorHex,
    );

  const baseColor =
    new THREE.Color(
      rgb.red / 255,
      rgb.green / 255,
      rgb.blue / 255,
    );

  const hotColor =
    baseColor.clone().lerp(
      new THREE.Color(1, 1, 1),
      0.12,
    );

  const seed =
    Array.from(
      `${star.id}:${star.label}:${star.colorHex}`,
    ).reduce(
      (accumulator, character) =>
        accumulator + character.charCodeAt(0),
      0,
    ) / 997;

  const opticalRadiusScene =
    star.opticalRadiusScene ??
    star.radiusScene;

  const surfaceEnergy =
    clamp01(
      (opticalRadiusScene - 0.12) / (0.96 - 0.12),
    );

  return new THREE.ShaderMaterial({
    uniforms: {
      uBaseColor: { value: baseColor },
      uHotColor: { value: hotColor },
      uSeed: { value: seed },
      uSurfaceEnergy: { value: surfaceEnergy },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      varying vec3 vWorldNormal;
      varying vec3 vObjectNormal;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vObjectNormal = normalize(normal);
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uBaseColor;
      uniform vec3 uHotColor;
      uniform float uSeed;
      uniform float uSurfaceEnergy;
      varying vec3 vWorldPosition;
      varying vec3 vWorldNormal;
      varying vec3 vObjectNormal;

      // STARVIS.2R3: spatial, seam-free photospheric granulation. Using
      // atan/asin introduced view-dependent meridian bands near the silhouette.
      float waveField(vec3 p) {
        float a=sin(dot(p,vec3(7.11,3.73,5.91))+uSeed*3.7);
        float b=sin(dot(p,vec3(-4.83,9.07,2.29))+uSeed*5.1);
        float c=sin(dot(p,vec3(11.13,-6.27,8.57))+uSeed*8.0);
        return clamp(0.5+0.18*a+0.12*b+0.08*c,0.0,1.0);
      }

      void main() {
        vec3 objectNormal = normalize(vObjectNormal);
        vec3 viewDir = normalize(cameraPosition - vWorldPosition);
        float mu = max(dot(normalize(vWorldNormal), viewDir), 0.0);
        float limb = pow(1.0 - mu, 1.85);
        float centerGlow = pow(mu, 0.62);
        float pattern = clamp(waveField(objectNormal), 0.0, 1.0);
        float cellular = 0.5 + 0.5 * sin(dot(objectNormal,vec3(14.73,-11.39,9.71)) + uSeed * 11.0);
        float granulation = clamp(pattern * 0.78 + cellular * 0.22, 0.0, 1.0);
        // STARVIS.2R4: stellar edge stays bright and in the host hue,
        // never a grey/black limb from multiplying a dark base twice.
        vec3 deep = uBaseColor * (0.92 + 0.05 * uSurfaceEnergy);
        vec3 mid = mix(deep, uBaseColor, 0.60 + 0.18 * granulation);
        vec3 bright = mix(uBaseColor, uHotColor, 0.35 + 0.22 * granulation + 0.10 * uSurfaceEnergy);
        vec3 color = mix(mid, bright, centerGlow * (0.40 + 0.20 * uSurfaceEnergy) + granulation * 0.22);
        color += uHotColor * limb * (0.10 + 0.12 * uSurfaceEnergy);
        float intensity = 0.88 + centerGlow * (0.18 + 0.05 * uSurfaceEnergy) + granulation * 0.10;
        // STARVIS.2R5k: one genuinely opaque stellar disk writes its own
        // depth. Do not fade its alpha: the same-color limb gradient and the
        // additive exterior corona/bloom provide the desired optical softness.
        color = mix(uBaseColor * 1.04, color, smoothstep(0.0,0.32,mu));
        gl_FragColor = vec4(color * intensity, 1.0);
      }
    `,
    ...STELLAR_SOLID_PHOTOSPHERE_DEPTH_STARVIS2R5K,
    toneMapped: false,
  });
}

export function stellarSpriteMaterial(
  texture:
    THREE.Texture,

  color:
    THREE.ColorRepresentation,

  opacity:
    number,
): THREE.SpriteMaterial {

  return new THREE.SpriteMaterial({
    map:
      texture,
    color,
    transparent:
      true,
    opacity,
    blending:
      THREE.AdditiveBlending,
    depthWrite:
      false,
    toneMapped:
      false,
  });
}

export function stellarDiffractionColor(
  stellarColorHex:
    string,

  energy01:
    number,
): THREE.Color {

  const stellar =
    new THREE.Color(
      stellarColorHex,
    );

  return stellar.lerp(
    new THREE.Color(
      0xffffff,
    ),
    0.34 +
      0.18 *
        energy01,
  );
}

export function createRadialGlowTexture(
  kind:
    'broad' |
    'compact',
): THREE.CanvasTexture {

  const size =
    256;

  const canvas =
    document.createElement(
      'canvas',
    );

  canvas.width =
    size;
  canvas.height =
    size;

  const context =
    canvas.getContext(
      '2d',
    );

  if (
    context ===
    null
  ) {
    throw new Error(
      'Unable to create stellar glow texture.',
    );
  }

  const center =
    size /
    2;

  const gradient =
    context.createRadialGradient(
      center,
      center,
      0,
      center,
      center,
      center,
    );

  if (
    kind ===
    'compact'
  ) {
    gradient.addColorStop(
      0,
      'rgba(255,255,255,0.96)',
    );
    gradient.addColorStop(
      0.12,
      'rgba(255,255,255,0.82)',
    );
    gradient.addColorStop(
      0.30,
      'rgba(255,255,255,0.34)',
    );
    gradient.addColorStop(
      0.58,
      'rgba(255,255,255,0.075)',
    );
    gradient.addColorStop(
      1,
      'rgba(255,255,255,0)',
    );
  } else {
    gradient.addColorStop(
      0,
      'rgba(255,255,255,0.70)',
    );
    gradient.addColorStop(
      0.16,
      'rgba(255,255,255,0.36)',
    );
    gradient.addColorStop(
      0.40,
      'rgba(255,255,255,0.12)',
    );
    gradient.addColorStop(
      0.72,
      'rgba(255,255,255,0.025)',
    );
    gradient.addColorStop(
      1,
      'rgba(255,255,255,0)',
    );
  }

  context.fillStyle =
    gradient;
  context.fillRect(
    0,
    0,
    size,
    size,
  );

  const texture =
    new THREE.CanvasTexture(
      canvas,
    );

  texture.colorSpace =
    THREE.SRGBColorSpace;
  texture.needsUpdate =
    true;

  return texture;
}

export function createStellarGlareTexture():
  THREE.CanvasTexture {

  const size =
    512;

  const canvas =
    document.createElement(
      'canvas',
    );

  canvas.width =
    size;
  canvas.height =
    size;

  const context =
    canvas.getContext(
      '2d',
    );

  if (
    context ===
    null
  ) {
    throw new Error(
      'Unable to create stellar diffraction texture.',
    );
  }

  const center =
    size /
    2;

  const centralGlow =
    context.createRadialGradient(
      center,
      center,
      0,
      center,
      center,
      54,
    );

  centralGlow.addColorStop(
    0,
    'rgba(255,255,255,0.95)',
  );
  centralGlow.addColorStop(
    0.18,
    'rgba(255,255,255,0.42)',
  );
  centralGlow.addColorStop(
    0.55,
    'rgba(255,255,255,0.08)',
  );
  centralGlow.addColorStop(
    1,
    'rgba(255,255,255,0)',
  );

  context.fillStyle =
    centralGlow;
  context.fillRect(
    center -
      54,
    center -
      54,
    108,
    108,
  );

  for (const [angle, length, width, opacity, blur] of STARVIS_DIFFRACTION_BEAMS) {
    drawDiffractionBeam(context, center, angle, length, width, opacity, blur);
  }

  const texture =
    new THREE.CanvasTexture(
      canvas,
    );

  texture.colorSpace =
    THREE.SRGBColorSpace;
  texture.needsUpdate =
    true;

  return texture;
}

function drawDiffractionBeam(
  context:
    CanvasRenderingContext2D,

  center:
    number,

  angleRadians:
    number,

  halfLength:
    number,

  lineWidth:
    number,

  opacity:
    number,

  blurPixels:
    number,
): void {

  context.save();
  context.translate(
    center,
    center,
  );
  context.rotate(
    angleRadians,
  );

  const gradient =
    context.createLinearGradient(
      -halfLength,
      0,
      halfLength,
      0,
    );

  gradient.addColorStop(
    0,
    'rgba(255,255,255,0)',
  );
  gradient.addColorStop(
    0.34,
    `rgba(255,255,255,${opacity * 0.18})`,
  );
  gradient.addColorStop(
    0.485,
    `rgba(255,255,255,${opacity * 0.72})`,
  );
  gradient.addColorStop(
    0.5,
    `rgba(255,255,255,${opacity})`,
  );
  gradient.addColorStop(
    0.515,
    `rgba(255,255,255,${opacity * 0.72})`,
  );
  gradient.addColorStop(
    0.66,
    `rgba(255,255,255,${opacity * 0.18})`,
  );
  gradient.addColorStop(
    1,
    'rgba(255,255,255,0)',
  );

  context.strokeStyle =
    gradient;
  context.lineWidth =
    lineWidth;
  context.lineCap =
    'round';
  context.shadowColor =
    `rgba(255,255,255,${opacity * 0.72})`;
  context.shadowBlur =
    blurPixels;

  context.beginPath();
  context.moveTo(
    -halfLength,
    0,
  );
  context.lineTo(
    halfLength,
    0,
  );
  context.stroke();
  context.restore();
}

