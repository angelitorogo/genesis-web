import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

// Real WebGL2 validation of the production fragment shader, not a string-only
// check or a mock GPU. The synthetic camera deliberately isolates sky optics.
test('GENESIS 40.13-HF4 · GLSL ES 3, emisión continua y aislamiento del fondo', async ({ page }) => {
  test.setTimeout(15_000);
  const source = readFileSync('src/app/presentation/infrastructure/sky-phenomena-render-4013.ts', 'utf8');
  const fragment = source.match(/fragmentShader:`([\s\S]*?)`/ )?.[1];
  expect(fragment).toBeTruthy();
  await page.setContent('<canvas width="320" height="180"></canvas>');
  const result = await page.evaluate((fragment) => {
    const canvas = document.querySelector('canvas')!;
    const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL 2 no disponible');
    const prefix = '#version 300 es\nprecision highp float;\nprecision highp int;\n';
    const vertex = `out vec3 ray;
      uniform vec3 forward, right, vertical;
      void main(){vec2 p=vec2(float((gl_VertexID & 1)*2-1),float(((gl_VertexID >> 1)&1)*2-1));
      ray=forward+p.x*right*1.25+p.y*vertical*0.70;gl_Position=vec4(p,0.0,1.0);}`;
    function shader(type: number, text: string) {
      const s = gl!.createShader(type)!;
      gl!.shaderSource(s, prefix + text); gl!.compileShader(s);
      if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) throw new Error(gl!.getShaderInfoLog(s) ?? 'Error GLSL');
      return s;
    }
    const vs = shader(gl.VERTEX_SHADER, vertex);
    // Same compatibility aliases Three.js supplies for ShaderMaterial in WebGL2.
    const fs = shader(gl.FRAGMENT_SHADER, '#define varying in\nout highp vec4 pc_fragColor;\n#define gl_FragColor pc_fragColor\n' + fragment);
    const program = gl.createProgram()!;
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Error de enlace');
    gl.useProgram(program);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const lat = 68 * Math.PI / 180, elevation = .35;
    const up = [Math.cos(lat), Math.sin(lat), 0];
    const tangent = [Math.sin(lat), -Math.cos(lat), 0];
    const forward = tangent.map((v, i) => v * Math.cos(elevation) + up[i]! * Math.sin(elevation));
    const vertical = up.map((v, i) => v * Math.cos(elevation) - tangent[i]! * Math.sin(elevation));
    const common: Record<string, number | number[]> = {
      forward, right: [0, 0, 1], vertical, up, magneticPole: [0, 1, 0], magneticEast: [1, 0, 0],
      pole: [0, 1, 0], centre: [1, 0, 0], sun: forward, width: .25, radial: .4, disc: 1, asymmetry: .2,
      band: 0, halo: 0, airglow: 0, localSky: 1, aurora: .7, phase: .6, auroraObserver: 1,
      auroraEnergy: .55, auroraSpectrum: [1, 0, 0], auroraHeights: [80 / 6371, 300 / 6371],
      auroraShape: [.40, .085, .65, .05], auroraWaves: [4, 83, .4, 0],
    };
    function render(overrides: Record<string, number | number[]>) {
      for (const [name, value] of Object.entries({ ...common, ...overrides })) {
        const loc = gl!.getUniformLocation(program, name);
        if (typeof value === 'number') gl!.uniform1f(loc, value);
        else if (value.length === 2) gl!.uniform2fv(loc, value);
        else if (value.length === 3) gl!.uniform3fv(loc, value);
        else if (value.length === 4) gl!.uniform4fv(loc, value);
      }
      gl!.viewport(0, 0, canvas.width, canvas.height);
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
      const pixels = new Uint8Array(canvas.width * canvas.height * 4);
      gl!.readPixels(0, 0, canvas.width, canvas.height, gl!.RGBA, gl!.UNSIGNED_BYTE, pixels);
      return pixels;
    }
    const stats = (p: Uint8Array) => {
      let r = 0, g = 0, b = 0, lit = 0;
      for (let i = 0; i < p.length; i += 4) {
        const x = p[i]!, y = p[i + 1]!, z = p[i + 2]!;
        r += x; g += y; b += z; if (Math.max(x, y, z) > 8) lit++;
      }
      return { r, g, b, lit };
    };
    const equal = (a: Uint8Array, b: Uint8Array) => a.every((v, i) => v === b[i]);
    const oxygen = render({});
    const nitrogen = render({ auroraSpectrum: [0, 1, 0] });
    const weak = render({ aurora: .1 });
    const advanced = render({ phase: 1.1 });
    const restored = render({});
    const changedShape = render({ auroraWaves: [6, 105, 2.4, 0] });
    const disabled = stats(render({ aurora: 0 }));
    const background = render({ aurora: 0, band: .3, halo: .4, airglow: .2 });
    const backgroundOtherProfile = render({ aurora: 0, band: .3, halo: .4, airglow: .2,
      auroraSpectrum: [0, 1, 0], auroraShape: [.2, .03, .4, .02], phase: 2 });
    const error = gl.getError();
    gl.deleteVertexArray(vao); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs);
    return { oxygen: stats(oxygen), nitrogen: stats(nitrogen), weak: stats(weak), disabled,
      background: stats(background), backgroundIdentical: equal(background, backgroundOtherProfile),
      motion: !equal(oxygen, advanced), reversible: equal(oxygen, restored), individual: !equal(oxygen, changedShape), error };
  }, fragment!);
  expect(result.error).toBe(0);
  expect(result.oxygen.lit).toBeGreaterThan(100);
  expect(result.nitrogen.lit).toBeGreaterThan(100);
  expect(result.oxygen.g).toBeGreaterThan(result.oxygen.b);
  expect(result.nitrogen.b).toBeGreaterThan(result.nitrogen.g);
  expect(result.weak.g).toBeGreaterThan(0);
  expect(result.weak.g).toBeLessThan(result.oxygen.g);
  expect(result.disabled).toEqual({ r: 0, g: 0, b: 0, lit: 0 });
  expect(result.background.lit).toBeGreaterThan(100);
  expect(result.backgroundIdentical).toBe(true);
  expect(result.motion).toBe(true);
  expect(result.reversible).toBe(true);
  expect(result.individual).toBe(true);
});
