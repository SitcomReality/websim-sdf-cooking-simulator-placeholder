export const sceneMap = /* glsl */ `
#define INGREDIENT_BLOCK(idx) \\
    itype = u_ingredients[idx].w; \\
    if (itype > 0.5) { \\
      ipos = u_ingredients[idx].xyz; \\
      float distToCenter = length(p - ipos); \\
      if (distToCenter < 0.5) { \\
        cook = u_ingredientExtra[idx].x; rot = u_ingredientExtra[idx].z; scale = max(u_ingredientExtra[idx].w, 0.5); melt = clamp(cook - 0.5, 0.0, 1.0) * 2.0; \\
        lp = opRotateY(p - ipos, rot); d = MAX_DIST; \\
        if (itype < 1.5) d = sdfOnion(lp, cook, scale); \\
        else if (itype < 2.5) d = sdfTomato(lp, cook, scale); \\
        else if (itype < 3.5) d = sdfPatty(lp, cook, scale); \\
        else if (itype < 4.5) d = sdfCheese(lp, cook, scale, melt); \\
        else if (itype < 5.5) d = sdfBunBottom(lp, scale); \\
        else if (itype < 6.5) d = sdfBunTop(lp, scale); \\
        if (u_sliceMode > 0.5 && float(idx) != u_heldIngredient) { d = opSmoothSub(d, -(dot(lp, u_slicePlane.xyz) - u_slicePlane.w) + 0.005, 0.008); } \\
        if (d < bestD) { bestD = d; bestM = itype; } \\
      } else if (distToCenter - 0.25 < bestD) { \\
        bestD = distToCenter - 0.25; bestM = itype; \\
      } \\
    }

vec2 mapScene(vec3 p) {
  float bestD = MAX_DIST; float bestM = MAT_FLOOR;
  float fl = sdPlane(p, vec3(0.0, 1.0, 0.0), 0.22);
  if (fl < bestD) { bestD = fl; bestM = MAT_FLOOR; }
  float wall = opUnion(abs(length(p.xz) - 5.0) - 0.1, sdPlane(p, vec3(0.0,-1.0,0.0), 2.8));
  if (wall < bestD) { bestD = wall; bestM = MAT_WALL; }
  float bench = sdfBench(p); if (bench < bestD) { bestD = bench; bestM = MAT_BENCH; }
  float pole = sdCylinder(p, 0.05, 1.5); if (pole < bestD) { bestD = pole; bestM = MAT_BENCH; }

  { float d; vec3 lp; float ang; vec3 sc;
    ang = 1.2566; sc = vec3(sin(ang)*BENCH_RADIUS, BENCH_HEIGHT+BENCH_THICK+0.01, cos(ang)*BENCH_RADIUS);
    lp = opRotateY(p - sc, -ang + 3.14159);
    d = sdfChopBoard(lp); if (d < bestD) { bestD = d; bestM = MAT_BOARD; }
    d = sdfKnife(lp - vec3(0.22, 0.02, 0.0)); if (d < bestD) { bestD = d; bestM = MAT_KNIFE; }
    ang = 2.5133; sc = vec3(sin(ang)*BENCH_RADIUS, BENCH_HEIGHT+BENCH_THICK+0.01, cos(ang)*BENCH_RADIUS);
    lp = opRotateY(p - sc, -ang + 3.14159);
    d = sdfStove(lp - vec3(0.0, -0.02, 0.0)); if (d < bestD) { bestD = d; bestM = MAT_STOVE; }
    d = sdfPan(lp - vec3(0.0, 0.04, 0.0)); if (d < bestD) { bestD = d; bestM = MAT_PAN; }
    { vec3 spatP = opRotateY(lp - vec3(-0.22, 0.07, 0.0), 0.4); d = sdfSpatula(spatP); if (d < bestD) { bestD = d; bestM = MAT_SPATULA; } }
    ang = 3.7699; sc = vec3(sin(ang)*BENCH_RADIUS, BENCH_HEIGHT+BENCH_THICK+0.01, cos(ang)*BENCH_RADIUS);
    lp = opRotateY(p - sc, -ang + 3.14159);
    d = sdfBin(lp); if (d < bestD) { bestD = d; bestM = MAT_BIN; }
    ang = 5.0265; sc = vec3(sin(ang)*BENCH_RADIUS, BENCH_HEIGHT+BENCH_THICK+0.01, cos(ang)*BENCH_RADIUS);
    lp = opRotateY(p - sc, -ang + 3.14159);
    d = sdfPlate(lp); if (d < bestD) { bestD = d; bestM = MAT_PLATE; }
  }

  { float itype; vec3 ipos; float cook; float rot; float scale; float melt; vec3 lp; float d; float m;
    INGREDIENT_BLOCK(0) INGREDIENT_BLOCK(1) INGREDIENT_BLOCK(2) INGREDIENT_BLOCK(3)
    INGREDIENT_BLOCK(4) INGREDIENT_BLOCK(5) INGREDIENT_BLOCK(6) INGREDIENT_BLOCK(7)
  }
  return vec2(bestD, bestM);
}
`;