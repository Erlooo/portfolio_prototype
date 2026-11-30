(function() {
  const PASSWORD = '2241';
  const AUTH_KEY = 'portfolio_auth_v1';

  const styles = `
    #auth-gate-overlay {
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(245, 241, 234, 0.75);
      backdrop-filter: blur(8px) saturate(120%);
      -webkit-backdrop-filter: blur(8px) saturate(120%);
      z-index: 10000;
      display: flex; align-items: center; justify-content: center;
      font-family: var(--font-body, 'Outfit', sans-serif);
      transition: opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .auth-modal {
      width: 100%; max-width: 360px; padding: 40px 36px;
      background: #ffffff;
      border: 1px solid rgba(0,0,0,0.08);
      border-radius: 24px; text-align: center;
      box-shadow: 0 8px 48px rgba(0,0,0,0.10), 0 2px 8px rgba(0,0,0,0.06);
      position: relative;
    }
    .auth-logo {
      font-size: 1.4rem; font-weight: 800; letter-spacing: -0.03em;
      color: #1a1a1a; margin-bottom: 4px;
    }
    .auth-title {
      font-size: 0.58rem; text-transform: uppercase; letter-spacing: 0.2em;
      color: var(--accent, #ffb400); margin-bottom: 28px; font-weight: 700;
    }
    .auth-input-group {
      position: relative; margin-bottom: 16px;
    }
    .auth-input {
      width: 100%; background: #f5f1ea; border: 1px solid rgba(0,0,0,0.1);
      border-radius: 12px; padding: 14px; color: #1a1a1a;
      font-size: 1rem; text-align: center; letter-spacing: 0.4em;
      transition: all 0.2s; outline: none;
      font-family: var(--font-mono, 'JetBrains Mono', monospace);
    }
    .auth-input::placeholder { color: rgba(0,0,0,0.25); letter-spacing: 0.15em; }
    .auth-input:focus { border-color: var(--accent, #ffb400); box-shadow: 0 0 0 3px var(--accent-glow, rgba(255,180,0,0.12)); background: #fff; }
    .auth-btn {
      width: 100%; background: var(--accent, #ffb400); color: #fff; border: none;
      border-radius: 12px; padding: 14px; font-weight: 800;
      font-size: 0.78rem; cursor: pointer; transition: all 0.2s;
      text-transform: uppercase; letter-spacing: 0.12em;
      margin-bottom: 10px;
    }
    .auth-btn:hover { opacity: 0.88; transform: translateY(-1px); }

    .auth-back {
      display: block; width: 100%; background: transparent; color: #999;
      border: 1px solid rgba(0,0,0,0.1); border-radius: 12px; padding: 12px;
      font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.08em;
      text-decoration: none; font-weight: 600; transition: all 0.2s;
      font-family: var(--font-body, 'Outfit', sans-serif);
    }
    .auth-back:hover { color: #1a1a1a; border-color: rgba(0,0,0,0.2); background: rgba(0,0,0,0.03); }

    .auth-error {
      color: #e53e3e; font-size: 0.7rem; margin-top: 10px;
      height: 16px; opacity: 0; transition: opacity 0.2s;
      font-weight: 500;
    }
    .auth-error.visible { opacity: 1; }
    body.auth-locked { overflow: hidden !important; }

    @media (max-width: 600px) {
      #auth-gate-overlay { align-items: flex-end; }
      .auth-modal {
        max-width: 100%; margin: 0; border-radius: 24px 24px 0 0;
        padding: 32px 20px 48px;
        transform: translateY(100%);
        animation: auth-slide-up 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      .auth-modal::before {
        content: ''; position: absolute; top: 12px; left: 50%;
        transform: translateX(-50%); width: 36px; height: 4px;
        background: rgba(0,0,0,0.1); border-radius: 2px;
      }
      @keyframes auth-slide-up {
        to { transform: translateY(0); }
      }
    }
  `;

  function init() {
    if (sessionStorage.getItem(AUTH_KEY)) {
      document.body.classList.remove('locked');
      document.body.style.opacity = '1';
      return;
    }

    const styleSheet = document.createElement("style");
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);

    const overlay = document.createElement('div');
    overlay.id = 'auth-gate-overlay';
    overlay.innerHTML = `
      <div class="auth-modal">
        <div class="auth-logo">Herllon Alves</div>
        <div class="auth-title">Acesso Restrito</div>
        <div class="auth-input-group">
          <input type="password" class="auth-input" id="auth-pass" placeholder="••••" autocomplete="current-password">
          <div class="auth-error" id="auth-error">Senha incorreta.</div>
        </div>
        <button class="auth-btn" id="auth-submit">Entrar</button>
        <a href="cases.html" class="auth-back">Voltar ao Portfólio</a>
      </div>
    `;
    
    document.body.prepend(overlay);
    document.body.classList.add('auth-locked');
    document.body.style.opacity = '1';

    const input = document.getElementById('auth-pass');
    const btn = document.getElementById('auth-submit');
    const error = document.getElementById('auth-error');

    function validate() {
      if (input.value === PASSWORD) {
        sessionStorage.setItem(AUTH_KEY, 'true');
        overlay.style.opacity = '0';
        setTimeout(() => {
          overlay.remove();
          document.body.classList.remove('auth-locked');
          document.body.classList.remove('locked');
        }, 600);
      } else {
        error.classList.add('visible');
        input.style.borderColor = '#ff3b30';
        input.value = '';
        setTimeout(() => {
          error.classList.remove('visible');
          input.style.borderColor = '#252525';
        }, 2500);
      }
    }

    btn.addEventListener('click', validate);
    input.addEventListener('keypress', (e) => { if (e.key === 'Enter') validate(); });
    setTimeout(() => input.focus(), 200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
