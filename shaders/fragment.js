import { constants } from './lib/constants.js';
import { materials } from './lib/materials.js';
import { noise } from './lib/noise.js';
import { sdf } from './lib/sdf.js';
import { camera } from './lib/camera.js';
import { ingredients } from './lib/shapes-ingredients.js';
import { environment } from './lib/shapes-environment.js';
import { sceneMap } from './lib/scene-map.js';
import { lighting } from './lib/lighting.js';

export const fragmentShader = /* glsl */ `
precision mediump float;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_camAngle;
uniform int u_station;
uniform float u_stationBlend;
uniform vec4 u_ingredients[8];
uniform vec4 u_ingredientExtra[8];
uniform float u_heldIngredient;
uniform float u_heldDist;
uniform vec4 u_slicePlane;
uniform float u_sliceMode;
uniform float u_panHeat;

${constants}
${materials}
${noise}
${sdf}
${camera}
${ingredients}
${environment}
${sceneMap}
${lighting}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
  Camera cam = getCamera(u_camAngle);
  vec3 rd = normalize(cam.dir + 0.85 * uv.x * cam.right + 0.85 * uv.y * cam.up);
  vec3 ro = cam.pos;
  float t = 0.0, mat = MAT_FLOOR; bool hit = false;
  for (int i = 0; i < MAX_STEPS; i++) {
    vec2 res = mapScene(ro + rd * t);
    if (res.x < EPS * (1.0 + t * 0.2)) { mat = res.y; hit = true; break; }
    if (t > MAX_DIST) break;
    t += res.x * 0.85;
  }
  if (!hit) {
    vec3 sky = mix(vec3(0.62, 0.78, 0.92), vec3(0.94, 0.90, 0.86), clamp(uv.y + 0.5, 0.0, 1.0));
    gl_FragColor = vec4(sky * (1.0 - 0.08 * (1.0 - smoothstep(0.0, 0.8, length(uv * vec2(0.6, 1.0))))), 1.0);
    return;
  }
  vec3 p = ro + rd * t, nor = calcNormal(p);
  float cook = 0.0;
  if (mat > 0.5) {
    if (abs(u_ingredients[0].w - mat) < 0.1) cook = u_ingredientExtra[0].x;
    else if (abs(u_ingredients[1].w - mat) < 0.1) cook = u_ingredientExtra[1].x;
    else if (abs(u_ingredients[2].w - mat) < 0.1) cook = u_ingredientExtra[2].x;
    else if (abs(u_ingredients[3].w - mat) < 0.1) cook = u_ingredientExtra[3].x;
    else if (abs(u_ingredients[4].w - mat) < 0.1) cook = u_ingredientExtra[4].x;
    else if (abs(u_ingredients[5].w - mat) < 0.1) cook = u_ingredientExtra[5].x;
    else if (abs(u_ingredients[6].w - mat) < 0.1) cook = u_ingredientExtra[6].x;
    else if (abs(u_ingredients[7].w - mat) < 0.1) cook = u_ingredientExtra[7].x;
  }
  vec3 col = getMaterialColor(mat, p - floor(p), nor, cook, p);
  float diff = toonStep(max(dot(nor, normalize(vec3(0.4, 1.0, 0.3))), 0.0));
  float rim = smoothstep(0.3, 0.8, pow(max(dot(nor, normalize(vec3(-0.6, 0.4, -0.8))), 0.0), 3.0));
  col *= (diff * calcAO(p, nor) + rim * 0.5 + 0.25 * calcAO(p, nor));
  col = mix(col, mat > 0.5 ? vec3(0.04) : vec3(0.5), detectOutline(p, mat, nor) * 0.85);
  col = mix(col, vec3(0.88, 0.86, 0.84), (1.0 - exp(-t * 0.035)) * 0.5);
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(0.88)), 1.0);
}
`;