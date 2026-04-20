import { stationAngle, isCompatible, STATION_COUNT } from './stations.js';

export function navigateStation(state, direction) {
  // Invert input direction so left/edge-left moves the camera the opposite way
  const next = (state.currentStation - direction + STATION_COUNT) % STATION_COUNT;
  const targetAngle = stationAngle(next);
  return {
    ...state,
    currentStation: next,
    camAngleTarget: targetAngle,
  };
}

export function updateCamera(state, dt) {
  let diff = state.camAngleTarget - state.camAngle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const speed = 6.0;
  const newAngle = state.camAngle + diff * Math.min(1, speed * dt);
  const blend = Math.abs(diff) < 0.05 ? 0 : Math.abs(diff) / (Math.PI * 2 / STATION_COUNT);
  return { ...state, camAngle: newAngle, stationBlend: Math.min(1, blend) };
}

export function spawnIngredient(state, typeId) {
  const ang = stationAngle(0);
  const id = `ing_${state.nextId}`;

  const BENCH_RADIUS = 2.4;
  const BENCH_HEIGHT = 0.0;
  const BENCH_THICK = 0.18;

  const newIng = {
    id,
    typeId,
    active: true,
    position: [
      Math.sin(ang) * BENCH_RADIUS,
      BENCH_HEIGHT + BENCH_THICK + 0.12,
      Math.cos(ang) * BENCH_RADIUS,
    ],
    rotation: Math.random() * Math.PI * 2,
    scale: 1.0,
    cookLevel: 0,
    sliceT: 0.5,
    stationIndex: 0,
    mass: 1.0,
  };

  const slots = state.ingredients.slice(0, 8);
  const freeSlot = slots.findIndex(i => !i.active);
  let newIngredients;

  if (freeSlot !== -1) {
    newIngredients = state.ingredients.map((ing, idx) =>
      idx === freeSlot ? newIng : ing
    );
  } else if (state.ingredients.length < 8) {
    newIngredients = [...state.ingredients, newIng];
  } else {
    return state;
  }

  return {
    ...state,
    ingredients: newIngredients,
    nextId: state.nextId + 1,
    heldIngredientIndex: freeSlot !== -1 ? freeSlot : state.ingredients.length,
  };
}

export function pickupIngredient(state, index) {
  if (state.heldIngredientIndex !== -1) return state;
  const ing = state.ingredients[index];
  if (!ing || !ing.active) return state;
  return { ...state, heldIngredientIndex: index };
}

export function dropIngredient(state) {
  const idx = state.heldIngredientIndex;
  if (idx === -1) return state;

  const ing = state.ingredients[idx];
  const station = state.currentStation;
  const ang = stationAngle(station);

  if (!isCompatible(station, ing.typeId) && station !== 3) {
    // Bounce back (just keep at current position logic)
  }

  const BENCH_RADIUS = 2.4;
  const BENCH_HEIGHT = 0.0;
  const BENCH_THICK  = 0.18;

  const newPos = [
    Math.sin(ang) * BENCH_RADIUS,
    BENCH_HEIGHT + BENCH_THICK + 0.12,
    Math.cos(ang) * BENCH_RADIUS,
  ];

  if (station === 3) {
    const newIngredients = state.ingredients.map((i, n) =>
      n === idx ? { ...i, active: false, position: newPos, stationIndex: station } : i
    );
    return { ...state, ingredients: newIngredients, heldIngredientIndex: -1 };
  }

  const newIngredients = state.ingredients.map((i, n) =>
    n === idx ? { ...i, position: newPos, stationIndex: station } : i
  );
  return { ...state, ingredients: newIngredients, heldIngredientIndex: -1 };
}

export function enterSliceMode(state) {
  if (state.currentStation !== 1) return state;
  return { ...state, sliceMode: true, interactionMode: 'slicing' };
}

export function exitSliceMode(state) {
  return { ...state, sliceMode: false, interactionMode: 'normal' };
}

export function setSliceAngle(state, angle) {
  const nx = Math.cos(angle);
  const nz = Math.sin(angle);
  return {
    ...state,
    sliceAngle: angle,
    slicePlane: [nx, 0, nz, 0],
  };
}

export function performSlice(state, targetIndex) {
  const ing = state.ingredients[targetIndex];
  if (!ing || !ing.active) return state;

  const basePos = ing.position;
  const offset = 0.05;
  const nx = state.slicePlane[0];
  const nz = state.slicePlane[2];

  const half1 = {
    ...ing,
    id: `${ing.id}_a`,
    position: [basePos[0] + nx * offset, basePos[1], basePos[2] + nz * offset],
    scale: ing.scale * 0.95,
    sliceT: 0.25,
  };
  const half2 = {
    ...ing,
    id: `${ing.id}_b`,
    position: [basePos[0] - nx * offset, basePos[1], basePos[2] - nz * offset],
    scale: ing.scale * 0.95,
    sliceT: 0.75,
  };

  let newIngredients = state.ingredients.filter((_, i) => i !== targetIndex);
  if (newIngredients.length < 7) newIngredients.push(half1);
  if (newIngredients.length < 8) newIngredients.push(half2);

  return {
    ...state,
    ingredients: newIngredients.slice(0, 8),
    sliceMode: false,
    interactionMode: 'normal',
  };
}

export function tickCooking(state, dt) {
  if (!state.panOn || state.panHeat < 0.1) return state;

  const cookRate = state.panHeat * 0.04 * dt; 

  const newIngredients = state.ingredients.map(ing => {
    if (!ing.active || ing.stationIndex !== 2) return ing;
    const newCook = Math.min(1.0, ing.cookLevel + cookRate);
    return { ...ing, cookLevel: newCook };
  });

  return { ...state, ingredients: newIngredients };
}

export function toggleStove(state) {
  const panOn = !state.panOn;
  return {
    ...state,
    panOn,
    panHeat: panOn ? Math.min(1.0, state.panHeat + 0.1) : state.panHeat,
  };
}

export function setPanHeat(state, heat) {
  return { ...state, panHeat: Math.max(0, Math.min(1, heat)) };
}

export function tickFrame(state) {
  const now = performance.now();
  const dt = Math.min((now - state.lastFrameTime) / 1000, 0.05);

  let s = { ...state, lastFrameTime: now, deltaTime: dt };
  s = updateCamera(s, dt);
  s = tickCooking(s, dt);

  if (s.heldIngredientIndex !== -1) {
    const idx = s.heldIngredientIndex;
    const ing = s.ingredients[idx];
    if (ing) {
      const ang = s.camAngle;
      const BENCH_RADIUS = 2.4;
      const HELD_Y = 0.35;
      const target = [
        Math.sin(ang) * (BENCH_RADIUS - 0.3),
        HELD_Y,
        Math.cos(ang) * (BENCH_RADIUS - 0.3),
      ];
      const lerpSpeed = 8.0;
      const newPos = [
        ing.position[0] + (target[0] - ing.position[0]) * Math.min(1, lerpSpeed * dt),
        ing.position[1] + (target[1] - ing.position[1]) * Math.min(1, lerpSpeed * dt),
        ing.position[2] + (target[2] - ing.position[2]) * Math.min(1, lerpSpeed * dt),
      ];
      s = {
        ...s,
        ingredients: s.ingredients.map((i, n) =>
          n === idx ? { ...i, position: newPos } : i
        ),
      };
    }
  }

  if (!s.panOn && s.panHeat > 0) {
    s = { ...s, panHeat: Math.max(0, s.panHeat - 0.03 * dt) };
  }

  return s;
}