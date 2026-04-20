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
    console.log('[Renderer] Constructor called');
    this.canvas = canvas;
    this.renderScale = renderScale;
    
    console.log('[Renderer] Creating WebGL context...');
    this.gl = createWebGLContext(canvas);
    
    console.log('[Renderer] Compiling program...');
    try {
      this.prog = createProgram(this.gl, vertexShader, fragmentShader);
    } catch (e) {
      console.error('[Renderer] Program creation failed:', e);
      throw e;
    }
    
    console.log('[Renderer] Creating full-screen quad...');
    this.buf = createFullscreenQuad(this.gl);
    const uniformNames = [
      'u_resolution', 'u_time', 'u_camAngle', 'u_station', 'u_stationBlend',
      'u_heldIngredient', 'u_heldDist', 'u_slicePlane', 'u_sliceMode', 'u_panHeat'
    ];
    for (let i = 0; i < 8; i++) {
      uniformNames.push(`u_ingredients[${i}]`);
      uniformNames.push(`u_ingredientExtra[${i}]`);
    }
    console.log('[Renderer] Building uniform cache for', uniformNames.length, 'uniforms...');
    this.uniforms = buildUniformCache(this.gl, this.prog, uniformNames);

    this.ingData = new Float32Array(32);
    this.extData = new Float32Array(32);
    this.rafId = 0;
    this.startTime = performance.now();
    this._firstFrameDrawn = false;
    console.log('[Renderer] Initialization complete.');
  }

  resize() {
    const w = Math.floor(window.innerWidth * this.renderScale);
    const h = Math.floor(window.innerHeight * this.renderScale);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.gl.viewport(0, 0, w, h);
    }
  }

  drawFrame(state) {
    if (!this._firstFrameDrawn) {
      console.log('[Renderer] Drawing very first frame...');
    }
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

    this.ingData.fill(0);
    this.extData.fill(0);
    
    // Combine regular ingredients and sliced pieces
    const allIngredients = [...state.ingredients];
    if (state.slicedPieces && state.slicedPieces.length > 0) {
      allIngredients.push(...state.slicedPieces);
    }
    
    const count = Math.min(allIngredients.length, 8);
    for (let i = 0; i < count; i++) {
      const ing = allIngredients[i];
      if (ing && ing.active) {
        const i4 = i * 4;
        this.ingData[i4 + 0] = ing.position[0];
        this.ingData[i4 + 1] = ing.position[1];
        this.ingData[i4 + 2] = ing.position[2];
        this.ingData[i4 + 3] = ing.typeId;
        this.extData[i4 + 0] = ing.cookLevel;
        this.extData[i4 + 1] = ing.sliceT;
        this.extData[i4 + 2] = ing.rotation;
        this.extData[i4 + 3] = ing.scale;
      }
    }

    for (let i = 0; i < 8; i++) {
      const loc = u[`u_ingredients[${i}]`];
      if (loc) gl.uniform4fv(loc, this.ingData.subarray(i * 4, i * 4 + 4));
      const locE = u[`u_ingredientExtra[${i}]`];
      if (locE) gl.uniform4fv(locE, this.extData.subarray(i * 4, i * 4 + 4));
    }

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (!this._firstFrameDrawn) {
      console.log('[Renderer] First frame draw call completed.');
      this._firstFrameDrawn = true;
    }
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