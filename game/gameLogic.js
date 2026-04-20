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
  const targetIdx = state.heldIngredientIndex !== -1
    ? state.heldIngredientIndex
    : state.ingredients.findIndex(i => i.active && i.stationIndex === 1);
  
  if (targetIdx === -1) return state;
  
  return { 
    ...state, 
    sliceMode: true, 
    interactionMode: 'slicing',
    sliceTargetIndex: targetIdx,
    slicedPieces: [],
    sliceLineStart: null,
    sliceLineEnd: null,
  };
}

export function exitSliceMode(state) {
  // Combine all sliced pieces into a single grouped ingredient
  if (state.slicedPieces.length === 0) {
    return { 
      ...state, 
      sliceMode: false, 
      interactionMode: 'normal',
      sliceTargetIndex: -1,
      sliceLineStart: null,
      sliceLineEnd: null,
    };
  }

  const ang = stationAngle(1);
  const BENCH_RADIUS = 2.4;
  const BENCH_HEIGHT = 0.0;
  const BENCH_THICK = 0.18;

  // Create a grouped ingredient at the board position
  const groupedIng = {
    id: `group_${state.nextId}`,
    typeId: state.slicedPieces[0].typeId, // Use first piece's type
    active: true,
    position: [
      Math.sin(ang) * BENCH_RADIUS,
      BENCH_HEIGHT + BENCH_THICK + 0.12,
      Math.cos(ang) * BENCH_RADIUS,
    ],
    rotation: 0,
    scale: 0.8, // Slightly smaller to represent "pieces"
    cookLevel: Math.max(...state.slicedPieces.map(p => p.cookLevel)),
    sliceT: 0.5,
    stationIndex: 1,
    mass: state.slicedPieces.reduce((sum, p) => sum + p.mass, 0),
    isGroup: true,
  };

  // Remove all sliced pieces from ingredients array
  const pieceIds = new Set(state.slicedPieces.map(p => p.id));
  let newIngredients = state.ingredients.filter(i => !pieceIds.has(i.id));
  
  // Add the grouped ingredient
  const freeSlot = newIngredients.findIndex(i => !i.active);
  if (freeSlot !== -1) {
    newIngredients[freeSlot] = groupedIng;
  } else if (newIngredients.length < 8) {
    newIngredients.push(groupedIng);
  }

  return { 
    ...state, 
    ingredients: newIngredients,
    sliceMode: false, 
    interactionMode: 'normal',
    slicedPieces: [],
    sliceTargetIndex: -1,
    sliceLineStart: null,
    sliceLineEnd: null,
    nextId: state.nextId + 1,
    heldIngredientIndex: -1,
  };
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

export function setSliceLine(state, start, end) {
  return {
    ...state,
    sliceLineStart: start,
    sliceLineEnd: end,
  };
}

export function performSlice(state) {
  if (!state.sliceLineStart || !state.sliceLineEnd) return state;
  
  const targetIndex = state.sliceTargetIndex;
  const ing = state.ingredients[targetIndex];
  if (!ing || !ing.active) return state;

  // Calculate slice plane from line
  const dx = state.sliceLineEnd[0] - state.sliceLineStart[0];
  const dy = state.sliceLineEnd[1] - state.sliceLineStart[1];
  const angle = Math.atan2(dy, dx);
  const nx = Math.sin(angle);
  const nz = -Math.cos(angle);

  const BENCH_RADIUS = 2.4;
  const BENCH_HEIGHT = 0.0;
  const BENCH_THICK = 0.18;
  
  // Position for new sliced piece (left side, in pile)
  const pileX = -0.25 - state.slicedPieces.length * 0.08;
  const pileY = BENCH_HEIGHT + BENCH_THICK + 0.08 + state.slicedPieces.length * 0.04;
  const ang = stationAngle(1);

  const newPiece = {
    ...ing,
    id: `${ing.id}_slice_${state.slicedPieces.length}`,
    position: [
      Math.sin(ang) * BENCH_RADIUS + pileX,
      pileY,
      Math.cos(ang) * BENCH_RADIUS,
    ],
    scale: ing.scale * 0.85,
    sliceT: 0.3,
    rotation: ing.rotation + Math.random() * 0.3 - 0.15,
  };

  // Update the original ingredient to be smaller (representing the remaining part)
  const newIngredients = state.ingredients.map((i, idx) => {
    if (idx === targetIndex) {
      return {
        ...i,
        scale: i.scale * 0.85,
        sliceT: 0.7,
      };
    }
    return i;
  });

  return {
    ...state,
    ingredients: newIngredients,
    slicedPieces: [...state.slicedPieces, newPiece],
    sliceLineStart: null,
    sliceLineEnd: null,
    slicePlane: [nx, 0, nz, 0],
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

  // Position ingredient being sliced to the right
  if (s.sliceMode && s.sliceTargetIndex !== -1) {
    const idx = s.sliceTargetIndex;
    const ing = s.ingredients[idx];
    if (ing) {
      const ang = stationAngle(1);
      const BENCH_RADIUS = 2.4;
      const BENCH_HEIGHT = 0.0;
      const BENCH_THICK = 0.18;
      const target = [
        Math.sin(ang) * BENCH_RADIUS + 0.25,
        BENCH_HEIGHT + BENCH_THICK + 0.15,
        Math.cos(ang) * BENCH_RADIUS,
      ];
      const lerpSpeed = 6.0;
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
  } else if (s.heldIngredientIndex !== -1) {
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