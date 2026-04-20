export const lighting = /* glsl */ `
vec3 calcNormal(vec3 p) {
  const vec2 e = vec2(1.0, -1.0) * 0.0035;
  return normalize(e.xyy * mapScene(p + e.xyy).x + e.yyx * mapScene(p + e.yyx).x + e.yxy * mapScene(p + e.yxy).x + e.xxx * mapScene(p + e.xxx).x);
}
float calcAO(vec3 pos, vec3 nor) {
  float occ = 0.0; float sca = 1.0;
  for (int i = 0; i < 5; i++) {
    float h = 0.01 + 0.12 * float(i) / 4.0;
    float d = mapScene(pos + h * nor).x;
    occ += (h - d) * sca; sca *= 0.85;
  }
  return clamp(1.0 - 3.0 * occ, 0.0, 1.0);
}
float toonStep(float x) { return (x > 0.75) ? 1.0 : (x > 0.35) ? 0.6 : 0.2; }
vec3 getMaterialColor(float mat, vec3 p, vec3 nor, float cook, vec3 worldP) {
  if (mat < -0.5 && mat > -1.5) return mix(vec3(0.88, 0.86, 0.84), vec3(0.82, 0.80, 0.78), mod(floor(worldP.x * 4.0) + floor(worldP.z * 4.0), 2.0));
  if (mat < -1.5 && mat > -2.5) return vec3(0.78, 0.74, 0.70);
  if (mat < -2.5 && mat > -3.5) return vec3(0.80, 0.80, 0.82);
  if (mat < -3.5 && mat > -4.5) return mix(vec3(0.25, 0.25, 0.28), vec3(0.60, 0.18, 0.08), u_panHeat * 0.6);
  if (mat < -4.5 && mat > -5.5) return mix(vec3(0.20, 0.20, 0.22), vec3(0.85, 0.30, 0.02), u_panHeat);
  if (mat < -5.5 && mat > -6.5) return vec3(0.74, 0.60, 0.44);
  if (mat < -6.5 && mat > -7.5) return vec3(0.78, 0.64, 0.46) + noise3(worldP * vec3(40.0, 1.0, 8.0)) * 0.12;
  if (mat < -7.5 && mat > -8.5) return vec3(0.42, 0.65, 0.44);
  if (mat < -8.5 && mat > -9.5) return vec3(0.94, 0.93, 0.91);
  if (mat < -9.5) return vec3(0.86, 0.84, 0.82);

  if (mat < 1.5) return mix(vec3(0.65, 0.25, 0.55), vec3(0.85, 0.80, 0.20), clamp(cook * 3.0, 0.0, 1.0));
  if (mat < 2.5) return mix(vec3(0.92, 0.18, 0.12), vec3(0.75, 0.20, 0.10), cook * 0.7);
  if (mat < 3.5) return mix(vec3(0.65, 0.35, 0.20), vec3(0.30, 0.14, 0.06), cook);
  if (mat < 4.5) return mix(vec3(0.98, 0.85, 0.12), vec3(0.85, 0.65, 0.10), cook * 0.3);
  if (mat < 5.5) return vec3(0.88, 0.68, 0.32);
  if (mat < 6.5) return vec3(0.90, 0.70, 0.30);
  return vec3(0.8);
}
float detectOutline(vec3 p, float mat, vec3 nor) {
  vec3 eps1 = vec3(0.004, 0.0, 0.0), eps2 = vec3(0.0, 0.0, 0.004);
  float edge = 1.0 - min(dot(nor, calcNormal(p + eps1)), dot(nor, calcNormal(p + eps2)));
  return smoothstep(0.2, 0.7, edge);
}
`;