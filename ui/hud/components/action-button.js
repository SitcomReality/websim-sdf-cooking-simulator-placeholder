/**
 * Action Button Component
 * Returns a standard action button for the HUD.
 */
export function createActionButton({ emoji, label, onClick, className = '' }) {
  const btn = document.createElement('button');
  btn.className = `action-btn ${className}`;
  btn.innerHTML = `
    <span style="font-size: 1.3rem;">${emoji}</span>
    <span style="font-size: 0.62rem; font-weight: 600;">${label}</span>
  `;
  btn.onclick = onClick;
  return btn;
}