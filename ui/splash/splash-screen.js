/**
 * Splash Screen Module
 * Handles the initial title screen and quality settings.
 */

export function createSplashScreen(onStart) {
  let selectedQuality = 'mid';

  const container = document.createElement('div');
  container.className = 'splash-container';

  // Floating background emojis
  const emojis = ['🧅', '🍅', '🧀', '🥩', '🍔', '🔪', '🍳'];
  emojis.forEach((emoji, i) => {
    const el = document.createElement('div');
    el.className = 'splash-bg-emoji';
    el.textContent = emoji;
    el.style.fontSize = `${2 + (i % 3) * 0.8}rem`;
    el.style.left = `${(i * 14 + 5) % 90}%`;
    el.style.top = `${(i * 17 + 10) % 85}%`;
    el.style.animation = `float${i % 3} ${4 + i * 0.7}s ease-in-out infinite`;
    el.style.animationDelay = `${i * 0.4}s`;
    container.appendChild(el);
  });

  const card = document.createElement('div');
  card.className = 'splash-card';
  card.innerHTML = `
    <div>
      <div style="font-size: 3.2rem; line-height: 1; margin-bottom: 2px;">🍳</div>
      <h1 class="splash-title">Where Did All The<br><span style="color: #d4750a">Cheese Go?</span></h1>
      <p class="splash-subtitle">A 3D kitchen simulation in signed distance fields</p>
    </div>
    <p style="font-size: 0.88rem; color: #6b4c1e; line-height: 1.6; max-width: 320px; animation: fadeUp 0.6s 0.3s both;">
      Slice. Fry. Plate. The ingredients await.<br>
      <span style="opacity: 0.7">Use A/D or screen edges to spin the bench.</span>
    </p>
    <div class="quality-picker">
      <p class="quality-picker-label">Render Quality</p>
      <div class="quality-options">
        <button class="quality-btn" data-q="low">🥔 Potato</button>
        <button class="quality-btn active" data-q="mid">💻 Normal</button>
        <button class="quality-btn" data-q="high">🚀 Ultra</button>
      </div>
      <p id="quality-desc" style="font-size: 0.7rem; color: #9a7040; mt: 5px;">75% resolution — recommended</p>
    </div>
    <button class="start-btn">Start Cooking 🍽️</button>
    <div style="animation: fadeUp 0.6s 0.9s both; font-size: 0.72rem; color: #9a7040; line-height: 1.8;">
      <span style="font-weight: 700">A / D</span> or touch edges — rotate bench &nbsp;|&nbsp;
      <span style="font-weight: 700">Click</span> — pick up / place
    </div>
  `;

  container.appendChild(card);

  // Quality button logic
  const qualityBtns = card.querySelectorAll('.quality-btn');
  const qualityDesc = card.querySelector('#quality-desc');
  const descs = {
    low: 'Half resolution — runs everywhere',
    mid: '75% resolution — recommended',
    high: 'Full resolution — needs a real GPU'
  };

  qualityBtns.forEach(btn => {
    btn.onclick = () => {
      qualityBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedQuality = btn.dataset.q;
      qualityDesc.textContent = descs[selectedQuality];
    };
  });

  // Start logic
  const startBtn = card.querySelector('.start-btn');
  startBtn.onclick = () => {
    container.style.opacity = '0';
    container.style.transition = 'opacity 0.6s ease';
    setTimeout(() => {
      container.remove();
      onStart(selectedQuality);
    }, 600);
  };

  document.body.appendChild(container);
  return container;
}