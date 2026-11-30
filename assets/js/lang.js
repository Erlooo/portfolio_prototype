(function() {
  window.translatePage = function(lang) {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
    localStorage.setItem('lang', lang);

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (!el.hasAttribute('data-orig')) {
        el.setAttribute('data-orig', el.innerHTML);
      }
      
      const translation = (window.translations && window.translations[lang]) ? window.translations[lang][key] : null;
      
      if (translation !== null && translation !== undefined) {
        el.innerHTML = translation;
      } else if (lang === 'pt') {
        el.innerHTML = el.getAttribute('data-orig');
      }
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => window.translatePage(btn.dataset.lang));
    });

    const savedLang = localStorage.getItem('lang') || 'pt';
    window.translatePage(savedLang);
  });
})();
