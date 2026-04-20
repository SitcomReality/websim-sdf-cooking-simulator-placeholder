/**
 * HUD Main Module
 * Manages the heads-up display during gameplay.
 */
import { createActionButton } from './components/action-button.js';
import { createIngredientBox } from './components/ingredient-box.js';

export function createHUD(callbacks) {
  const hud = document.createElement('div');
  hud.className = 'hud-layer';

  hud.innerHTML = `
    <!-- Navigation Zones -->
    <div class="nav-zone nav-zone-left" id="nav-prev">
      <div class="nav-arrow" style="margin-left: 8px;">‹</div>
    </div>
    <div class="nav-zone nav-zone-right" id="nav-next">
      <div class="nav-arrow" style="margin-left: 14px;">›</div>
    </div>

    <!-- Station Info (Top) -->
    <div class="station-indicator-top">
      <div class="station-badge">
        <span id="station-emoji" style="font-size: 1.3rem;">📦</span>
        <div>
          <div id="station-name" style="font-size: 0.95rem; font-weight: 700; line-height: 1;">Ingredient Box</div>
          <div id="station-desc" style="font-size: 0.65rem; opacity: 0.7;">Pull out fresh ingredients</div>
        </div>
      </div>
    </div>

    <!-- Station Dots -->
    <div class="station-dots" id="station-dots">
      <div class="station-dot"></div>
      <div class="station-dot"></div>
      <div class="station-dot"></div>
      <div class="station-dot"></div>
      <div class="station-dot"></div>
    </div>

    <!-- Heat Indicator (Left) -->
    <div class="hud-status-card hud-status-left" id="heat-card" style="display: none;">
      <div style="margin-bottom: 4px; font-weight: 700;">🌡️ Heat: <span id="heat-value">0</span>%</div>
      <div style="width: 80px; height: 6px; border-radius: 999px; background: rgba(255,255,255,0.2); overflow: hidden;">
        <div id="heat-bar" style="width: 0%; height: 100%; background: #ff4500; transition: width 0.3s;"></div>
      </div>
    </div>

    <!-- Held Item (Right) -->
    <div class="hud-status-card hud-status-right" id="held-card" style="display: none;">
      <div style="display: flex; align-items: center; gap: 6px;">
        <span id="held-emoji" style="font-size: 1.2rem;">🥘</span>
        <div>
          <div id="held-name" style="font-weight: 700;">Item</div>
          <div id="held-status" style="opacity: 0.8;">Raw</div>
        </div>
      </div>
    </div>

    <!-- Slice Drawing Canvas -->
    <canvas id="slice-canvas" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; pointer-events: auto; z-index: 600;"></canvas>

    <!-- Action Bar (Bottom) -->
    <div class="action-bar-bottom">
      <div class="action-container" id="action-container"></div>
    </div>
  `;

  // Attach navigation
  hud.querySelector('#nav-prev').onclick = () => callbacks.onNavigate(-1);
  hud.querySelector('#nav-next').onclick = () => callbacks.onNavigate(1);

  // Setup slice canvas
  const sliceCanvas = hud.querySelector('#slice-canvas');
  const ctx = sliceCanvas.getContext('2d');
  let isDrawing = false;
  let startPos = null;

  const resizeCanvas = () => {
    sliceCanvas.width = window.innerWidth;
    sliceCanvas.height = window.innerHeight;
  };
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  sliceCanvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    startPos = [e.clientX, e.clientY];
  });

  sliceCanvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;
    ctx.clearRect(0, 0, sliceCanvas.width, sliceCanvas.height);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(startPos[0], startPos[1]);
    ctx.lineTo(e.clientX, e.clientY);
    ctx.stroke();
  });

  sliceCanvas.addEventListener('mouseup', (e) => {
    if (!isDrawing) return;
    isDrawing = false;
    const endPos = [e.clientX, e.clientY];
    callbacks.onSetSliceLine(startPos, endPos);
  });

  sliceCanvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    isDrawing = true;
    startPos = [touch.clientX, touch.clientY];
  });

  sliceCanvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (!isDrawing) return;
    const touch = e.touches[0];
    ctx.clearRect(0, 0, sliceCanvas.width, sliceCanvas.height);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(startPos[0], startPos[1]);
    ctx.lineTo(touch.clientX, touch.clientY);
    ctx.stroke();
  });

  sliceCanvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    if (!isDrawing) return;
    isDrawing = false;
    const touch = e.changedTouches[0];
    const endPos = [touch.clientX, touch.clientY];
    callbacks.onSetSliceLine(startPos, endPos);
  });

  hud._sliceCanvas = sliceCanvas;
  hud._sliceCtx = ctx;

  document.body.appendChild(hud);
  return hud;
}

/**
 * Updates the HUD elements based on current game state.
 * This replaces React's re-render cycle.
 */
export function updateHUD(hud, state, callbacks, stations, ingredientMeta) {
  const { INGREDIENT_NAMES, INGREDIENT_EMOJIS } = ingredientMeta;
  const station = stations[state.currentStation];
  const isSlicing = state.sliceMode;
  const isHolding = state.heldIngredientIndex !== -1;

  // 1. Update Station Info
  hud.querySelector('#station-emoji').textContent = station.emoji;
  hud.querySelector('#station-name').textContent = station.name;
  hud.querySelector('#station-desc').textContent = station.description;

  // 2. Update Dots
  const dots = hud.querySelectorAll('.station-dot');
  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i === state.currentStation);
  });

  // 3. Update Heat Card
  const heatCard = hud.querySelector('#heat-card');
  if (state.currentStation === 2) {
    heatCard.style.display = 'flex';
    const heatPercent = Math.round(state.panHeat * 100);
    hud.querySelector('#heat-value').textContent = heatPercent;
    hud.querySelector('#heat-bar').style.width = `${heatPercent}%`;
    hud.querySelector('#heat-bar').style.background = `hsl(${30 - state.panHeat * 30}deg, 100%, 50%)`;
  } else {
    heatCard.style.display = 'none';
  }

  // 4. Update Held Item Card
  const heldCard = hud.querySelector('#held-card');
  if (isHolding && !isSlicing) {
    heldCard.style.display = 'flex';
    const ing = state.ingredients[state.heldIngredientIndex];
    if (ing) {
      hud.querySelector('#held-emoji').textContent = INGREDIENT_EMOJIS[ing.typeId] || '🥘';
      hud.querySelector('#held-name').textContent = INGREDIENT_NAMES[ing.typeId] || 'Item';
      const statusText = ing.cookLevel < 0.3 ? '🟡 Raw' : ing.cookLevel < 0.7 ? '🟠 Cooking' : '🔴 Cooked';
      hud.querySelector('#held-status').textContent = statusText;
    }
  } else {
    heldCard.style.display = 'none';
  }

  // 5. Update slice canvas visibility
  const sliceCanvas = hud._sliceCanvas;
  if (sliceCanvas) {
    sliceCanvas.style.display = isSlicing ? 'block' : 'none';
    if (isSlicing && state.sliceLineStart && state.sliceLineEnd) {
      const ctx = hud._sliceCtx;
      ctx.clearRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(state.sliceLineStart[0], state.sliceLineStart[1]);
      ctx.lineTo(state.sliceLineEnd[0], state.sliceLineEnd[1]);
      ctx.stroke();
    }
  }

  // 6. Update Actions (Rebuild container if needed, or update buttons)
  const actionContainer = hud.querySelector('#action-container');
  actionContainer.innerHTML = '';

  if (state.currentStation === 0) {
    actionContainer.appendChild(createIngredientBox(callbacks.onSpawnIngredient, state.selectedIngredientType));
  }

  if (state.currentStation === 1 && !isSlicing) {
    const btn = createActionButton({
      emoji: '🔪',
      label: 'Use Knife',
      onClick: callbacks.onEnterSliceMode
    });
    const hasIngredient = isHolding || state.ingredients.some(i => i.active && i.stationIndex === 1);
    btn.disabled = !hasIngredient;
    actionContainer.appendChild(btn);
  }

  if (isSlicing) {
    const instructDiv = document.createElement('div');
    instructDiv.style.cssText = 'color: #fff; font-size: 0.75rem; font-weight: 600; padding: 4px 8px;';
    instructDiv.textContent = state.sliceLineStart && state.sliceLineEnd ? 'Draw again or slice!' : 'Draw a line to slice';
    
    const sliceBtn = createActionButton({ emoji: '✂️', label: 'Slice!', onClick: callbacks.onPerformSlice });
    sliceBtn.disabled = !state.sliceLineStart || !state.sliceLineEnd;
    
    const doneBtn = createActionButton({ emoji: '✓', label: 'Done', onClick: callbacks.onExitSliceMode });
    
    actionContainer.appendChild(instructDiv);
    actionContainer.appendChild(sliceBtn);
    actionContainer.appendChild(doneBtn);
  }

  if (state.currentStation === 2) {
    const stoveBtn = createActionButton({
      emoji: state.panOn ? '🔥' : '❄️',
      label: state.panOn ? 'Stove ON' : 'Stove OFF',
      onClick: callbacks.onToggleStove,
      className: state.panOn ? 'active' : ''
    });
    actionContainer.appendChild(stoveBtn);
  }

  if (isHolding && !isSlicing) {
    actionContainer.appendChild(createActionButton({
      emoji: '📥',
      label: 'Place Here',
      onClick: callbacks.onDropIngredient
    }));
  }
}