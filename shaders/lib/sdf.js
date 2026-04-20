// Core SDF primitives and operations.
export const sdf = /* glsl */ `
float sdSphere(vec3 p, float r) { return length(p) - r; }
float sdEllipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r), k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / k1;
}
float sdBox(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}
float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}
float sdCylinder(vec3 p, float r, float h) {
  vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
}
float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}
float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}
float sdPlane(vec3 p, vec3 n, float h) { return dot(p, n) + h; }
float sdDisc(vec3 p, float r, float h) { return sdCylinder(p, r, h); }
float sdHalfSphere(vec3 p, float r) { return max(sdSphere(p, r), -p.y); }

float opUnion(float a, float b) { return min(a, b); }
float opSub(float base, float sub) { return max(base, -sub); }
float opSmoothUnion(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float opSmoothSub(float base, float sub, float k) {
  float h = clamp(0.5 - 0.5 * (base + sub) / k, 0.0, 1.0);
  return mix(base, -sub, h) + k * h * (1.0 - h);
}

vec3 opRotateY(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}
float wobble(vec3 p, float freq, float amp) {
  return sin(p.x * freq) * sin(p.y * freq) * sin(p.z * freq) * amp;
}
`;