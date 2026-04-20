export const ingredients = /* glsl */ `
float sdfOnion(vec3 p, float cook, float scale) {
  vec3 r = vec3(0.13, 0.11, 0.13) * scale;
  float base = sdEllipsoid(p, r);
  base += wobble(p, 22.0, 0.006) * (1.0 - cook * 0.5);
  base += cook * 0.01 * p.y;
  return base;
}
float sdfTomato(vec3 p, float cook, float scale) {
  vec3 r = vec3(0.12, 0.105, 0.12) * scale;
  float base = sdEllipsoid(p, r);
  float dimple = sdSphere(p - vec3(0.0, r.y * 0.85, 0.0), 0.03 * scale);
  base = opSmoothUnion(base, dimple, 0.02);
  base += wobble(p, 18.0, 0.004);
  return base;
}
float sdfPatty(vec3 p, float cook, float scale) {
  float r = (0.12 - cook * 0.01) * scale;
  float h = (0.03 + cook * 0.008) * scale;
  float base = sdDisc(p, r, h);
  base += wobble(p, 14.0, 0.005 + cook * 0.008);
  return base;
}
float sdfCheese(vec3 p, float cook, float scale, float melt) {
  vec3 hSize = vec3(0.1, 0.012, 0.1) * scale;
  float base = sdRoundBox(p, hSize, 0.005 * scale);
  if (melt > 0.01) {
    float droop = length(p.xz) / (hSize.x * 1.2);
    base -= melt * droop * droop * 0.04 * scale;
  }
  return base;
}
float sdfBunBottom(vec3 p, float scale) {
  float cyl = sdCylinder(p, 0.13 * scale, 0.03 * scale);
  float dome = sdHalfSphere(p - vec3(0.0, 0.03 * scale, 0.0), 0.13 * scale);
  float base = opSmoothUnion(cyl, dome, 0.03 * scale);
  base += wobble(p, 16.0, 0.003);
  return base;
}
float sdfBunTop(vec3 p, float scale) {
  float dome = sdEllipsoid(p, vec3(0.14, 0.09, 0.14) * scale);
  float flatPart = sdCylinder(p + vec3(0.0, 0.09 * scale, 0.0), 0.14 * scale, 0.02 * scale);
  float base = opSmoothUnion(dome, flatPart, 0.03 * scale);
  base += wobble(p, 14.0, 0.004);
  float seed1 = sdSphere(opRotateY(p - vec3(0.05 * scale, 0.085 * scale, 0.02 * scale), 0.5), 0.008 * scale);
  base = opSmoothUnion(base, seed1, 0.005);
  return base;
}
`;