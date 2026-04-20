export const sceneMap = /* glsl */ `
vec2 mapScene(vec3 p) {
  float bestD = MAX_DIST; 
  float bestM = MAT_FLOOR;
  
  // Floor & Environment
  float fl = sdPlane(p, vec3(0.0, 1.0, 0.0), 0.22);
  if (fl < bestD) { bestD = fl; bestM = MAT_FLOOR; }
  
  float wall = opUnion(abs(length(p.xz) - 5.0) - 0.1, sdPlane(p, vec3(0.0,-1.0,0.0), 2.8));
  if (wall < bestD) { bestD = wall; bestM = MAT_WALL; }
  
  float bench = sdfBench(p); 
  if (bench < bestD) { bestD = bench; bestM = MAT_BENCH; }
  
  float pole = sdCylinder(p, 0.05, 1.5); 
  if (pole < bestD) { bestD = pole; bestM = MAT_BENCH; }

  // Stations
  for (int i=0; i<STATION_COUNT; i++) {
    float ang = 0.0;
    if (i == 0) ang = STATION_ANG_0;
    else if (i == 1) ang = STATION_ANG_1;
    else if (i == 2) ang = STATION_ANG_2;
    else if (i == 3) ang = STATION_ANG_3;
    else if (i == 4) ang = STATION_ANG_4;

    vec3 sc = vec3(sin(ang)*BENCH_RADIUS, BENCH_HEIGHT+BENCH_THICK+0.01, cos(ang)*BENCH_RADIUS);
    vec3 lp = opRotateY(p - sc, -ang + 3.14159);
    float d = MAX_DIST;
    if (i == 0) { // Ingredient Box
      d = sdfBoxStation(lp);
      if (d < bestD) { bestD = d; bestM = MAT_BENCH; }
    } else if (i == 1) { // Chopping Board
      d = sdfChopBoard(lp);
      if (d < bestD) { bestD = d; bestM = MAT_BOARD; }
      d = sdfKnife(lp - vec3(0.22, 0.02, 0.0));
      if (d < bestD) { bestD = d; bestM = MAT_KNIFE; }
    } else if (i == 2) { // Stove/Pan
      d = sdfStove(lp - vec3(0.0, -0.02, 0.0));
      if (d < bestD) { bestD = d; bestM = MAT_STOVE; }
      d = sdfPan(lp - vec3(0.0, 0.04, 0.0));
      if (d < bestD) { bestD = d; bestM = MAT_PAN; }
      vec3 spatP = opRotateY(lp - vec3(-0.22, 0.07, 0.0), 0.4);
      d = sdfSpatula(spatP);
      if (d < bestD) { bestD = d; bestM = MAT_SPATULA; }
    } else if (i == 3) { // Bin
      d = sdfBin(lp);
      if (d < bestD) { bestD = d; bestM = MAT_BIN; }
    } else if (i == 4) { // Plate
      d = sdfPlate(lp);
      if (d < bestD) { bestD = d; bestM = MAT_PLATE; }
    }
  }

  // Ingredients Loop
  for (int i = 0; i < 8; i++) {
    vec4 ing = u_ingredients[i];
    float itype = ing.w;
    if (itype > 0.5) {
      vec3 ipos = ing.xyz;
      if (length(p - ipos) < 0.6) {
        vec4 extra = u_ingredientExtra[i];
        float cook = extra.x;
        float rot = extra.z;
        float scale = max(extra.w, 0.2);
        float melt = clamp(cook - 0.5, 0.0, 1.0) * 2.0;
        vec3 lp = opRotateY(p - ipos, rot);
        float d = MAX_DIST;
        
        if (itype < 1.5) d = sdfOnion(lp, cook, scale);
        else if (itype < 2.5) d = sdfTomato(lp, cook, scale);
        else if (itype < 3.5) d = sdfPatty(lp, cook, scale);
        else if (itype < 4.5) d = sdfCheese(lp, cook, scale, melt);
        else if (itype < 5.5) d = sdfBunBottom(lp, scale);
        else if (itype < 6.5) d = sdfBunTop(lp, scale);
        
        if (u_sliceMode > 0.5 && float(i) != u_heldIngredient) {
            float slice = (dot(lp, u_slicePlane.xyz) - u_slicePlane.w);
            d = opSmoothSub(d, -slice + 0.005, 0.008);
        }
        
        if (d < bestD) {
          bestD = max(d, 0.0001);
          bestM = itype;
        }
      }
    }
  }

  return vec2(bestD, bestM);
}
`;