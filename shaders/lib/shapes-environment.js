export const environment = /* glsl */ `
float sdfBench(vec3 p) {
  // A flat-topped ring-shaped slab
  float d_horiz = abs(length(p.xz) - BENCH_RADIUS) - BENCH_WIDTH;
  // Slab exists from y=0 to y=BENCH_THICK
  float d_vert = max(p.y - BENCH_THICK, -p.y);
  float slab = max(d_horiz, d_vert);
  return slab - 0.01; // Small rounding for aesthetic
}
float sdfChopBoard(vec3 lp) { return sdRoundBox(lp, vec3(0.18, 0.012, 0.14), 0.01); }
float sdfKnife(vec3 lp) {
  float blade = sdBox(lp + vec3(0.0, -0.005, 0.0), vec3(0.14, 0.005, 0.006));
  float handle = sdRoundBox(lp - vec3(-0.16, 0.0, 0.0), vec3(0.05, 0.012, 0.012), 0.008);
  return opUnion(blade, handle);
}
float sdfPan(vec3 lp) {
  float base = sdCylinder(lp, 0.18, 0.025);
  float wall = sdCylinder(lp, 0.18, 0.055);
  float inner = sdCylinder(lp - vec3(0.0, 0.035, 0.0), 0.165, 0.04);
  float pan = opUnion(opSub(wall, inner), base);
  float handle = sdCapsule(lp, vec3(0.18, 0.01, 0.0), vec3(0.34, 0.01, 0.0), 0.016);
  return opUnion(pan, handle);
}
float sdfStove(vec3 lp) {
  float ring = sdTorus(lp - vec3(0.0, -0.03, 0.0), vec2(0.12, 0.025));
  float base = sdCylinder(lp - vec3(0.0, -0.06, 0.0), 0.22, 0.04);
  return opSmoothUnion(ring, base, 0.02);
}
float sdfSpatula(vec3 lp) {
  float head = sdRoundBox(lp, vec3(0.08, 0.004, 0.07), 0.005);
  float handle = sdCapsule(lp, vec3(0.0, 0.0, 0.07), vec3(0.0, 0.02, 0.24), 0.010);
  return opUnion(head, handle);
}
float sdfBin(vec3 lp) {
  float outer = sdCylinder(lp, 0.12, 0.18), inner = sdCylinder(lp - vec3(0.0, 0.02, 0.0), 0.105, 0.17);
  return opUnion(opSub(outer, inner), sdRoundBox(lp - vec3(0.0, 0.20, 0.0), vec3(0.13, 0.012, 0.13), 0.01));
}
float sdfPlate(vec3 lp) {
  return opSmoothUnion(sdCylinder(lp, 0.18, 0.01), sdTorus(lp - vec3(0.0, 0.005, 0.0), vec2(0.17, 0.018)), 0.015);
}
float sdfBoxStation(vec3 lp) {
  float outer = sdRoundBox(lp, vec3(0.16, 0.10, 0.16), 0.01);
  float inner = sdBox(lp - vec3(0.0, 0.02, 0.0), vec3(0.14, 0.10, 0.14));
  return opSub(outer, inner);
}
`;