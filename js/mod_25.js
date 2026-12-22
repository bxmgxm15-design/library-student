
  (function(){
    function closeAdminModals() {
      document.querySelectorAll('.fixed.inset-0').forEach(el => {
        if (el.id === 'admin-pin-overlay' || el.id === 'admin-lock-overlay' || el.id === 'admin-sec-banner') return;
        if (!el.classList.contains('hidden')) el.classList.add('hidden');
      });
    }

    function showAdminHome() {
      closeAdminModals();
      document.getElementById('panel-admin-suspicious')?.classList.add('hidden');
      document.getElementById('panel-admin-banned')?.classList.add('hidden');
      document.getElementById('panel-admin-deleted')?.classList.add('hidden');
      document.getElementById('panel-admin-audit')?.classList.add('hidden');
            document.getElementById('panel-admin-v290')?.classList.add('hidden');
      document.body.classList.add('admin-showing-home');
      const home = document.getElementById('admin-home-dashboard');
      if (home) home.classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function hideAdminHome() {
      document.body.classList.remove('admin-showing-home');
      const home = document.getElementById('admin-home-dashboard');
      if (home) home.classList.add('hidden');
    }

    function injectModalHomeButtons() {
      document.querySelectorAll('.fixed.inset-0').forEach(modal => {
        if (modal.id === 'admin-pin-overlay' || modal.id === 'admin-lock-overlay' || modal.id === 'admin-sec-banner') return;
        if (modal.dataset.admHomeAdded === '1') return;
        const closeBtn = modal.querySelector('button[id^="btn-close-"]');
        if (!closeBtn || !closeBtn.parentElement) return;
        if (modal.querySelector('[data-adm-go-home]')) { modal.dataset.admHomeAdded = '1'; return; }
        const hBtn = document.createElement('button');
        hBtn.type = 'button';
        hBtn.setAttribute('data-adm-go-home', '1');
        hBtn.title = 'العودة للواجهة الرئيسية';
        hBtn.className = 'adm-modal-home-btn';
        hBtn.textContent = '🏠';
        closeBtn.parentElement.insertBefore(hBtn, closeBtn);
        modal.dataset.admHomeAdded = '1';
      });
    }

    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('#btn-admin-header-home') || t.closest('[data-adm-go-home]')) {
        e.preventDefault();
        showAdminHome();
        return;
      }
      const goCard = t.closest('[data-adm-home-go]');
      if (goCard) {
        const sel = goCard.getAttribute('data-adm-home-go');
        const target = sel ? document.querySelector(sel) : null;
        if (target) {
          // Tab views hide Home Dashboard; modal buttons keep Home Dashboard underneath cleanly
          if (sel.startsWith('#tab-admin-')) {
            document.getElementById('panel-admin-suspicious')?.classList.add('hidden');
            document.getElementById('panel-admin-banned')?.classList.add('hidden');
            document.getElementById('panel-admin-deleted')?.classList.add('hidden');
      document.getElementById('panel-admin-audit')?.classList.add('hidden');
            hideAdminHome();
          } else if (sel === '#btn-nav-admin-suspicious' || sel === '#btn-nav-admin-banned' || sel === '#btn-nav-admin-deleted' || sel === '#btn-nav-admin-audit' || sel === '#btn-nav-admin-v290') {
            hideAdminHome();
          }
          target.click();
        }
      }
    }, true);

    function init() {
      showAdminHome();
      injectModalHomeButtons();
      setTimeout(injectModalHomeButtons, 1000);
      setTimeout(injectModalHomeButtons, 2800);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();
  