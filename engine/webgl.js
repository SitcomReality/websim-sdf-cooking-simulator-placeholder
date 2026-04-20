export function createWebGLContext(canvas) {
  console.log('[WebGL] Requesting context...');
  const gl = canvas.getContext('webgl', {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
  });
  if (!gl) {
    console.error('[WebGL] Failed to get webgl context');
    throw new Error('WebGL not supported');
  }
  console.log('[WebGL] Context acquired');
  return gl;
}

export function compileShader(gl, type, source) {
  const typeName = type === gl.VERTEX_SHADER ? 'VERTEX' : 'FRAGMENT';
  console.log(`[WebGL] Compiling ${typeName} shader...`);
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Could not create shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    console.error(`[WebGL] ${typeName} compile error:`, log);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error:\n${log}`);
  }
  console.log(`[WebGL] ${typeName} shader compiled successfully.`);
  return shader;
}

export function createProgram(gl, vertSrc, fragSrc) {
  const vert = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  console.log('[WebGL] Linking program...');
  const prog = gl.createProgram();
  if (!prog) throw new Error('Could not create program');
  gl.attachShader(prog, vert);
  gl.attachShader(prog, frag);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog);
    console.error('[WebGL] Program link error:', log);
    throw new Error(`Program link error:\n${log}`);
  }
  console.log('[WebGL] Program linked successfully.');
  gl.deleteShader(vert);
  gl.deleteShader(frag);
  return prog;
}

export function createFullscreenQuad(gl) {
  const buf = gl.createBuffer();
  if (!buf) throw new Error('Could not create buffer');
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );
  return buf;
}

export function buildUniformCache(gl, prog, names) {
  const cache = {};
  for (const name of names) {
    cache[name] = gl.getUniformLocation(prog, name);
  }
  return cache;
}