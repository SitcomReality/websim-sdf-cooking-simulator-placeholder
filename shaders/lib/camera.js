export const camera = /* glsl */ `
struct Camera {
  vec3 pos;
  vec3 dir;
  vec3 right;
  vec3 up;
};

Camera getCamera(float angle) {
  float armLen  = 1.1;
  float armH    = 1.35;
  vec3 armDir = vec3(sin(angle), 0.0, cos(angle));
  vec3 camPos = armDir * armLen + vec3(0.0, armH, 0.0);
  vec3 lookAt = vec3(armDir.x * BENCH_RADIUS, BENCH_HEIGHT, armDir.z * BENCH_RADIUS);
  vec3 camDir = normalize(lookAt - camPos);
  vec3 worldUp = vec3(0.0, 1.0, 0.0);
  vec3 right = normalize(cross(camDir, worldUp));
  vec3 up = normalize(cross(right, camDir));
  Camera cam;
  cam.pos = camPos; cam.dir = camDir; cam.right = right; cam.up = up;
  return cam;
}
`;