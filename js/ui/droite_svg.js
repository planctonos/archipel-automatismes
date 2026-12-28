/**
 * js/ui/droite_svg.js
 * Composant SVG réutilisable pour la droite des réels (lecture & placement par clic).
 * Supporte `visibleLabels` (tableau de repères exacts) ou `labelStep` (pas d'affichage régulier).
 */

export function renderNumberLine(containerEl, visual, onPlaceCallback) {
  containerEl.classList.remove('hidden');

  const width = 580;
  const height = 100;
  const pad = 40;
  const { min, max, step, labelStep = 1, visibleLabels = null, mode, targetValue } = visual;
  const toX = (val) => pad + ((val - min) / (max - min)) * (width - 2 * pad);

  const hasExactLabels = Array.isArray(visibleLabels) && visibleLabels.length > 0;
  const shouldShowLabel = (val) => {
    if (hasExactLabels) {
      return visibleLabels.some((lbl) => Math.abs(lbl - val) < 1e-6);
    }
    return Math.abs(Math.round(val / labelStep) * labelStep - val) < 1e-6;
  };

  let ticks = '';
  const total = Math.round((max - min) / step);
  for (let i = 0; i <= total; i++) {
    const val = Number((min + i * step).toFixed(4));
    const x = toX(val);
    const isMajor = shouldShowLabel(val);
    const h = isMajor ? 14 : 7;

    ticks += `<line x1="${x}" y1="${52 - h}" x2="${x}" y2="${52 + h}" stroke="#334155" stroke-width="${isMajor ? 2.4 : 1.3}" />`;
    if (isMajor) {
      const label = String(val).replace('.', ',');
      ticks += `<text x="${x}" y="82" text-anchor="middle" font-size="13" fill="#0f172a" font-weight="700">${label}</text>`;
    }
  }

  let marker = '';
  if (mode === 'read') {
    const tx = toX(targetValue);
    marker = `
      <circle cx="${tx}" cy="52" r="7" fill="#ef4444" />
      <text x="${tx}" y="28" text-anchor="middle" font-size="15" font-weight="700" fill="#ef4444">A</text>
    `;
  }

  containerEl.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}">
      <line x1="${pad - 18}" y1="52" x2="${width - pad + 18}" y2="52" stroke="#0f172a" stroke-width="2.5" />
      <polygon points="${width - pad + 22},52 ${width - pad + 12},46 ${width - pad + 12},58" fill="#0f172a" />
      ${ticks}
      ${marker}
      <g id="user-marker"></g>
    </svg>
  `;

  if (mode === 'place' && typeof onPlaceCallback === 'function') {
    const svg = containerEl.querySelector('svg');
    svg.addEventListener('click', (e) => {
      const rect = svg.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * width;
      const rawVal = min + ((px - pad) / (width - 2 * pad)) * (max - min);
      const snapped = Number((Math.round(rawVal / step) * step).toFixed(4));
      const clamped = Math.max(min, Math.min(max, snapped));
      const cx = toX(clamped);

      svg.querySelector('#user-marker').innerHTML = `
        <circle cx="${cx}" cy="52" r="8" fill="#2563eb" />
        <text x="${cx}" y="26" text-anchor="middle" font-size="14" font-weight="700" fill="#2563eb">A</text>
      `;
      onPlaceCallback(String(clamped));
    });
  }
}