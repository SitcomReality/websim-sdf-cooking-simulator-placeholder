/**
 * Ingredient metadata: display names, emojis, and properties.
 * These match the shader constants and logic IDs.
 */

export const INGREDIENT_NAMES = {
  0: 'Nothing',
  1: 'Onion',
  2: 'Tomato',
  3: 'Patty',
  4: 'Cheese Slice',
  5: 'Bun (Bottom)',
  6: 'Bun (Top)',
  7: 'Slice',
};

export const INGREDIENT_EMOJIS = {
  0: '',
  1: '🧅',
  2: '🍅',
  3: '🥩',
  4: '🧀',
  5: '🍞',
  6: '🍞',
  7: '🔪',
};

export const INGREDIENT_DEFS = {
  0: { typeId: 0, name: 'None', emoji: '', canSlice: false, canCook: false, canMelt: false, baseScale: 1, mass: 0 },
  1: { typeId: 1, name: 'Onion', emoji: '🧅', canSlice: true, canCook: true, canMelt: false, baseScale: 1, mass: 0.8 },
  2: { typeId: 2, name: 'Tomato', emoji: '🍅', canSlice: true, canCook: true, canMelt: false, baseScale: 1, mass: 0.7 },
  3: { typeId: 3, name: 'Patty', emoji: '🥩', canSlice: false, canCook: true, canMelt: false, baseScale: 1, mass: 1.5 },
  4: { typeId: 4, name: 'Cheese', emoji: '🧀', canSlice: true, canCook: true, canMelt: true, baseScale: 1, mass: 0.5 },
  5: { typeId: 5, name: 'Bun (Bottom)', emoji: '🍞', canSlice: false, canCook: true, canMelt: false, baseScale: 1, mass: 0.6 },
  6: { typeId: 6, name: 'Bun (Top)', emoji: '🍞', canSlice: false, canCook: true, canMelt: false, baseScale: 1, mass: 0.6 },
  7: { typeId: 7, name: 'Slice', emoji: '🔪', canSlice: true, canCook: true, canMelt: false, baseScale: 0.9, mass: 0.4 },
};