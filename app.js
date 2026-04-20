/**
 * Where Did All The Cheese Go? — Main Application Logic (Vanilla JS)
 * Coordinates the renderer, game logic, and UI.
 */

import { createInitialState } from './game/state.js';
import { Renderer } from './engine/renderer.js';
import { createSplashScreen } from './ui/splash/splash-screen.js';
import { createHUD, updateHUD } from './ui/hud/hud.js';
import * as GameLogic from './game/gameLogic.js';
import { STATIONS } from './game/stations.js';
import { INGREDIENT_NAMES, INGREDIENT_EMOJIS } from './game/ingredientDefs.js';

const EDGE_ZONE_PX = 72;

class App {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.renderer = null;
    this.state = createInitialState();
    this.hud = null;
    this.rafId = null;
    this.hudSyncCounter = 0;
    this.lastStateKey = "";

    this.init();
  }

  async init() {
    // Show splash screen first
    this.splash = createSplashScreen(this.handleStart.bind(this));
  }

  async handleStart(quality) {
    console.log('[App] Starting handleStart with quality:', quality);
    const scaleMap = { low: 0.45, mid: 0.72, high: 1.0 };
    const renderScale = scaleMap[quality];

    try {
      console.log('[App] Initializing Renderer...');
      this.renderer = new Renderer(this.canvas, renderScale);
      console.log('[App] Renderer initialized successfully.');
      
      this.state.phase = 'playing';
      this.canvas.style.opacity = '1';

      // Create HUD with callbacks
      console.log('[App] Creating HUD...');
      this.hud = createHUD({
        onNavigate: (dir) => { this.state = GameLogic.navigateStation(this.state, dir); },
        onToggleStove: () => { this.state = GameLogic.toggleStove(this.state); },
        onEnterSliceMode: () => { this.state = GameLogic.enterSliceMode(this.state); },
        onExitSliceMode: () => { this.state = GameLogic.exitSliceMode(this.state); },
        onPerformSlice: () => {
          const s = this.state;
          const target = s.heldIngredientIndex !== -1
            ? s.heldIngredientIndex
            : s.ingredients.findIndex(i => i.active && i.stationIndex === 1);
          if (target !== -1) {
            this.state = GameLogic.performSlice(s, target);
          }
        },
        onSetSliceAngle: (a) => { this.state = GameLogic.setSliceAngle(this.state, a); },
        onSpawnIngredient: (typeId) => {
          this.state.selectedIngredientType = typeId;
          this.state = GameLogic.spawnIngredient(this.state, typeId);
        },
        onDropIngredient: () => { this.state = GameLogic.dropIngredient(this.state); }
      });

      this.setupInput();
      console.log('[App] Starting game loop...');
      this.startLoop();
    } catch (err) {
      console.error('[App] Error during initialization:', err);
      this.showError(err.message);
    }
  }

  setupInput() {
    window.addEventListener('keydown', (e) => {
      if (this.state.phase !== 'playing') return;
      if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        this.state = GameLogic.navigateStation(this.state, -1);
      }
      if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
        this.state = GameLogic.navigateStation(this.state, 1);
      }
      if (e.key === 'Escape' && this.state.sliceMode) {
        this.state = GameLogic.exitSliceMode(this.state);
      }
    });

    this.canvas.addEventListener('click', (e) => {
      if (this.state.phase !== 'playing') return;
      
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const w = rect.width;

      if (x < EDGE_ZONE_PX) {
        this.state = GameLogic.navigateStation(this.state, -1);
        return;
      }
      if (x > w - EDGE_ZONE_PX) {
        this.state = GameLogic.navigateStation(this.state, 1);
        return;
      }

      if (this.state.heldIngredientIndex !== -1) {
        this.state = GameLogic.dropIngredient(this.state);
      } else {
        const stationIdx = this.state.currentStation;
        const ingIndex = this.state.ingredients.findIndex(
          (i, idx) => i.active && i.stationIndex === stationIdx && idx < 8
        );
        if (ingIndex !== -1) {
          this.state = GameLogic.pickupIngredient(this.state, ingIndex);
        }
      }
    });
  }

  startLoop() {
    const loop = () => {
      this.state = GameLogic.tickFrame(this.state);
      this.renderer.drawFrame(this.state);

      this.hudSyncCounter++;
      if (this.hudSyncCounter % 4 === 0) {
        const stateKey = `${this.state.currentStation}-${this.state.heldIngredientIndex}-${this.state.sliceMode}-${this.state.panOn}-${Math.floor(this.state.panHeat*20)}-${this.state.ingredients.length}`;
        if (stateKey !== this.lastStateKey) {
          this.lastStateKey = stateKey;
          updateHUD(
            this.hud, 
            this.state, 
            {
              onNavigate: (dir) => { this.state = GameLogic.navigateStation(this.state, dir); },
              onToggleStove: () => { this.state = GameLogic.toggleStove(this.state); },
              onEnterSliceMode: () => { this.state = GameLogic.enterSliceMode(this.state); },
              onExitSliceMode: () => { this.state = GameLogic.exitSliceMode(this.state); },
              onPerformSlice: () => {
                const s = this.state;
                const target = s.heldIngredientIndex !== -1
                  ? s.heldIngredientIndex
                  : s.ingredients.findIndex(i => i.active && i.stationIndex === 1);
                if (target !== -1) {
                  this.state = GameLogic.performSlice(s, target);
                }
              },
              onSetSliceAngle: (a) => { this.state = GameLogic.setSliceAngle(this.state, a); },
              onSpawnIngredient: (typeId) => {
                this.state.selectedIngredientType = typeId;
                this.state = GameLogic.spawnIngredient(this.state, typeId);
              },
              onDropIngredient: () => { this.state = GameLogic.dropIngredient(this.state); }
            }, 
            STATIONS, 
            { INGREDIENT_NAMES, INGREDIENT_EMOJIS }
          );
        }
      }

      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  showError(msg) {
    const errorOverlay = document.createElement('div');
    errorOverlay.style.cssText = `
      fixed inset-0 flex flex-col items-center justify-center text-center p-8;
      background: #1a1008; color: #f5c070; z-index: 2000;
      position: fixed; top: 0; left: 0; right: 0; bottom: 0;
    `;
    errorOverlay.innerHTML = `
      <div style="font-size: 3rem; margin-bottom: 16px;">⚠️</div>
      <h2 style="font-size: 1.4rem; font-weight: 700; margin-bottom: 8px;">Renderer failed to initialize</h2>
      <p style="opacity: 0.7; font-size: 0.85rem; max-width: 400px;">${msg}</p>
      <button id="error-retry" style="margin-top: 16px; padding: 10px 24px; border-radius: 999px; background: #d4750a; color: #fff; border: none; cursor: pointer; font-weight: 700;">Retry</button>
    `;
    document.body.appendChild(errorOverlay);
    errorOverlay.querySelector('#error-retry').onclick = () => window.location.reload();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new App();
});