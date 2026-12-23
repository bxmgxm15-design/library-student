
  (function(){
    // عند إصدار نسخة جديدة من التطبيق، غيّر هذا الرقم ليظهر المودال تلقائياً فوراً مرة واحدة عند كل مستخدم
    const APP_RELEASE_VERSION = '6.7.2';
    const SEEN_KEY = 'nursing_seen_version_v1';

    function markSeen() {
      try { localStorage.setItem(SEEN_KEY, APP_RELEASE_VERSION); } catch {}
    }
    function hideBootSplashNow() {
      const sp = document.getElementById('instant-boot-splash');
      if (sp) {
        sp.style.opacity = '0';
        sp.style.pointerEvents = 'none';
        sp.style.display = 'none';
      }
    }
    function closeWhatsNew() {
      markSeen();
      document.getElementById('student-changelog-modal')?.classList.add('hidden');
    }
    function syncBadge() {
      const b = document.getElementById('changelog-ver-badge');
      if (b) b.textContent = 'v' + APP_RELEASE_VERSION;
    }
    function maybeShowOnceForVersion() {
      syncBadge();
      let seen = '';
      try { seen = localStorage.getItem(SEEN_KEY) || ''; } catch {}
      if (seen === APP_RELEASE_VERSION) return;
      const modal = document.getElementById('student-changelog-modal');
      const kickModal = document.getElementById('code-disabled-modal');
      if (!modal) return;
      if (kickModal && !kickModal.classList.contains('hidden')) return;
      hideBootSplashNow();
      modal.classList.remove('hidden');
    }

    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#btn-ack-changelog') || t.closest('#btn-close-changelog')) {
        closeWhatsNew();
      } else if (t.closest('#btn-changelog-telegram')) {
        markSeen();
      }
    });

    // تشغيل فوري في اللحظة نفسها دون أي تأخير
    maybeShowOnceForVersion();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', maybeShowOnceForVersion);
    }
  })();
  