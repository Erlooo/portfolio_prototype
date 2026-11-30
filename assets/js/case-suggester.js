const cases = [
  { id: 'smart-checkout', title: 'Checkout Unificado', path: 'smart-checkout.html', score: 100 },
  { id: 'pix-compliance', title: 'Design dentro da Regulação', path: 'pix-compliance.html', score: 85 },
  { id: 'bradesco-sinistro', title: 'Seguro de Automóvel sem Burocracia', path: 'bradesco-sinistro.html', score: 85 },
  { id: 'crypto-checkout-zonasul', title: 'Checkout Cripto no Varejo', path: 'crypto-checkout-zonasul.html', score: 80 },
  { id: 'wartable', title: 'WarTable', path: 'wartable.html', score: 65 }
];

function suggestCase() {
  const currentPath = window.location.pathname;
  const pool = cases.filter(c => !currentPath.includes(c.id));
  if (pool.length === 0) return null;
  const totalScore = pool.reduce((acc, c) => acc + c.score, 0);
  let r = Math.random() * totalScore;
  for (const c of pool) {
    if (r < c.score) return c;
    r -= c.score;
  }
  return pool[0];
}

function updateFooterNav() {
  const footerGrid = document.querySelector('.footer-grid');
  if (!footerGrid) return;

  const next = suggestCase();
  if (!next) return;

  const label = (window.translations && window.translations['next-label']) || 'Próximo case';

  footerGrid.innerHTML = `
    <a href="${next.path}" class="footer-nav-link">
      <span class="footer-nav-label">${label}</span>
      <span class="footer-nav-title">${next.title}</span>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
      </svg>
    </a>
  `;

  if (window.translatePage) {
    const savedLang = localStorage.getItem('lang') || 'pt';
    window.translatePage(savedLang);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateFooterNav();
});
