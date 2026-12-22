
  (function fixAllButtonsAdmin() {
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#btn-admin-nav-toggle')) {
        setTimeout(() => { try { if (window.lucide) lucide.createIcons(); } catch {} }, 30);
      }
      // Always close nav menu when any admin tab button is clicked
      if (t.closest('#admin-nav-menu button')) {
        document.getElementById('admin-nav-menu')?.classList.add('hidden');
      }
    });
  })();
  