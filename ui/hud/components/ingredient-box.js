/**
 * Ingredient Box Component
 * Specialized HUD widget for spawning ingredients.
 */

const INGREDIENT_OPTIONS = [
  { typeId: 1, emoji: '🧅', label: 'Onion' },
  { typeId: 2, emoji: '🍅', label: 'Tomato' },
  { typeId: 3, emoji: '🥩', label: 'Patty' },
  { typeId: 4, emoji: '🧀', label: 'Cheese' },
  { typeId: 5, emoji: '🍞', label: 'Bun ↓' },
  { typeId: 6, emoji: '🍞', label: 'Bun ↑' },
];

export function createIngredientBox(onSpawn, selectedTypeId) {
  const container = document.createElement('div');
  container.style.display = 'flex';
  container.style.gap = '6px';
  container.style.alignItems = 'center';

  INGREDIENT_OPTIONS.forEach(opt => {
    const btn = document.createElement('button');
    const isActive = selectedTypeId === opt.typeId;
    
    btn.style.cssText = `
      background: ${isActive ? 'rgba(255,180,40,0.7)' : 'rgba(255,255,255,0.15)'};
      border: 1.5px solid ${isActive ? 'rgba(255,200,80,0.8)' : 'rgba(255,255,255,0.2)'};
      border-radius: 12px;
      padding: 6px 10px;
      color: #fff;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1px;
      transition: all 0.15s;
    `;

    btn.innerHTML = `
      <span style="font-size: 1.1rem;">${opt.emoji}</span>
      <span style="font-size: 0.55rem; font-weight: 600; opacity: 0.85;">${opt.label}</span>
    `;

    btn.onclick = () => onSpawn(opt.typeId);
    container.appendChild(btn);
  });

  return container;
}