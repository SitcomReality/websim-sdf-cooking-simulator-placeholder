export function createInitialState() {
  return {
    phase: 'splash',
    camAngle: 0,
    camAngleTarget: 0,
    currentStation: 0,
    stationBlend: 0,
    interactionMode: 'normal',
    heldIngredientIndex: -1,
    sliceMode: false,
    slicePlane: [0, 1, 0, 0],
    sliceAngle: 0,
    ingredients: [],
    nextId: 1,
    panHeat: 0,
    panOn: false,
    selectedIngredientType: 1,
    lastFrameTime: performance.now(),
    deltaTime: 0,
  };
}