import { vertexShader } from '../shaders/vertex.js';
import { fragmentShader } from '../shaders/fragment.js';
import {
  createWebGLContext,
  createProgram,
  createFullscreenQuad,
  buildUniformCache,
} from './webgl.js';

export class Renderer {
  constructor(canvas, renderScale = 0.75) {
    this.canvas = canvas;
    this.renderScale = renderScale;
    this.gl = createWebGLContext(canvas);
    this.prog = createProgram(this.gl, vertexShader, fragmentShader);
    this.buf = createFullscreenQuad(this.gl);
    this.uniforms = buildUniformCache(this.gl, this.prog, [
      'u_resolution',
      'u_time',
      'u_camAngle',
      'u_station',
      'u_stationBlend',
      'u_ingredients[0]',
      'u_ingredientExtra[0]',
      'u_heldIngredient',
      'u_heldDist',
      'u_slicePlane',
      'u_sliceMode',
      'u_panHeat',
      'a_position',
    ]);
    this.rafId = 0;
    this.startTime = performance.now();
  }

  resize() {
    const w = Math.floor(this.canvas.clientWidth * this.renderScale);
    const h = Math.floor(this.canvas.clientHeight * this.renderScale);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.gl.viewport(0, 0, w, h);
  }

  drawFrame(state) {
    const gl = this.gl;
    const t = (performance.now() - this.startTime) / 1000;

    this.resize();

    gl.useProgram(this.prog);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    const posLoc = gl.getAttribLocation(this.prog, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const u = this.uniforms;

    gl.uniform2f(u['u_resolution'], this.canvas.width, this.canvas.height);
    gl.uniform1f(u['u_time'], t);
    gl.uniform1f(u['u_camAngle'], state.camAngle);
    gl.uniform1i(u['u_station'], state.currentStation);
    gl.uniform1f(u['u_stationBlend'], state.stationBlend);
    gl.uniform1f(u['u_heldIngredient'], state.heldIngredientIndex);
    gl.uniform1f(u['u_heldDist'], 0.45);
    gl.uniform1f(u['u_sliceMode'], state.sliceMode ? 1.0 : 0.0);
    gl.uniform1f(u['u_panHeat'], state.panHeat);

    const sp = state.slicePlane;
    gl.uniform4f(u['u_slicePlane'], sp[0], sp[1], sp[2], sp[3]);

    const ingVec4 = new Array(32).fill(0);
    const extVec4 = new Array(32).fill(0);
    const ings = state.ingredients.slice(0, 8);
    for (let i = 0; i < 8; i++) {
      const ing = ings[i];
      if (ing && ing.active) {
        ingVec4[i * 4 + 0] = ing.position[0];
        ingVec4[i * 4 + 1] = ing.position[1];
        ingVec4[i * 4 + 2] = ing.position[2];
        ingVec4[i * 4 + 3] = ing.typeId;
        extVec4[i * 4 + 0] = ing.cookLevel;
        extVec4[i * 4 + 1] = ing.sliceT;
        extVec4[i * 4 + 2] = ing.rotation;
        extVec4[i * 4 + 3] = ing.scale;
      }
    }

    for (let i = 0; i < 8; i++) {
      const loc = gl.getUniformLocation(this.prog, `u_ingredients[${i}]`);
      gl.uniform4fv(loc, ingVec4.slice(i * 4, i * 4 + 4));
      const locE = gl.getUniformLocation(this.prog, `u_ingredientExtra[${i}]`);
      gl.uniform4fv(locE, extVec4.slice(i * 4, i * 4 + 4));
    }

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  startLoop(getState) {
    const loop = () => {
      this.drawFrame(getState());
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this.rafId);
  }

  dispose() {
    this.stop();
    const gl = this.gl;
    gl.deleteProgram(this.prog);
    gl.deleteBuffer(this.buf);
  }

  static async probePerformance(canvas) {
    try {
      const gl = canvas.getContext('webgl');
      if (!gl) return 'low';
      const renderer = gl.getParameter(gl.RENDERER);
      if (!renderer) return 'low';
      const r = renderer.toLowerCase();
      if (r.includes('swiftshader') || r.includes('llvmpipe') || r.includes('software')) return 'low';
      if (r.includes('intel') && !r.includes('iris')) return 'mid';
      return 'high';
    } catch {
      return 'low';
    }
  }
}