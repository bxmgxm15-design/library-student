
  (function fixAllButtonsStudent() {
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#btn-nav-menu-toggle')) {
        setTimeout(() => { try { if (window.lucide) lucide.createIcons(); } catch {} }, 30);
      }
      if (t.closest('#btn-nav-notifs')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
      }
      // Close any modal when clicking its backdrop directly
      if (t.id && (t.id.endsWith('-modal') || t.id === 'ranks-modal') && !t.id.includes('profile')) {
        if (t.id !== 'student-profile-modal') t.classList.add('hidden');
      }
    });
  })();
  