export const STATION_COUNT = 5;

export function stationAngle(id) {
  return (id / STATION_COUNT) * Math.PI * 2;
}

export const STATIONS = [
  {
    id: 0,
    name: 'Ingredient Box',
    emoji: '📦',
    angle: stationAngle(0),
    description: 'Pull out unlimited fresh ingredients',
    maxIngredients: 0,
    compatibleTypes: [],
  },
  {
    id: 1,
    name: 'Chopping Board',
    emoji: '🔪',
    angle: stationAngle(1),
    description: 'Slice and dice ingredients with the knife',
    maxIngredients: 3,
    compatibleTypes: [1, 2, 4, 5, 6],
  },
  {
    id: 2,
    name: 'Frying Pan',
    emoji: '🍳',
    angle: stationAngle(2),
    description: 'Cook ingredients on the stove',
    maxIngredients: 4,
    compatibleTypes: [1, 2, 3, 4],
  },
  {
    id: 3,
    name: 'Compost Bin',
    emoji: '🗑️',
    angle: stationAngle(3),
    description: 'Dispose of unwanted ingredients',
    maxIngredients: 99,
    compatibleTypes: [1, 2, 3, 4, 5, 6, 7],
  },
  {
    id: 4,
    name: 'Plating Area',
    emoji: '🍽️',
    angle: stationAngle(4),
    description: 'Assemble your dish on the plate',
    maxIngredients: 6,
    compatibleTypes: [1, 2, 3, 4, 5, 6, 7],
  },
];

export function getStation(id) {
  return STATIONS[id];
}

export function isCompatible(stationId, typeId) {
  const station = STATIONS[stationId];
  if (stationId === 3) return true;
  if (stationId === 0) return false;
  return station.compatibleTypes.includes(typeId);
}