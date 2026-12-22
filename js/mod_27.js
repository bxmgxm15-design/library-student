
  (function(){
    // Lightweight inline toast (avoids blocked alert/confirm on WebView/APK)
    window.__adminShowBanToast = function(msg, isErr) {
      try {
        let el = document.getElementById('admin-ban-live-toast');
        if (!el) {
          el = document.createElement('div');
          el.id = 'admin-ban-live-toast';
          el.className = 'fixed bottom-5 left-1/2 -translate-x-1/2 z-[10120] max-w-[92vw] px-4 py-2.5 rounded-2xl shadow-xl text-xs font-black text-white transition-all duration-200 pointer-events-none';
          document.body.appendChild(el);
        }
        el.textContent = String(msg || '');
        el.style.background = isErr ? '#be123c' : '#059669';
        el.style.opacity = '1';
        el.style.transform = 'translate(-50%, 0)';
        clearTimeout(el._t);
        el._t = setTimeout(() => {
          el.style.opacity = '0';
          el.style.transform = 'translate(-50%, 10px)';
        }, 2800);
      } catch {}
    };

    let _syncTimer = null;
    function scheduleAllAccountViewsRefresh(delay) {
      clearTimeout(_syncTimer);
      _syncTimer = setTimeout(() => {
        try {
          const accPanel = document.getElementById('panel-admin-accounts');
          const isOpen = accPanel && !accPanel.classList.contains('hidden');
          if (window._loadRegisteredAccountsInner && isOpen) window._loadRegisteredAccountsInner();
          if (window.refreshAccountControls && isOpen) window.refreshAccountControls();
          if (window.renderVerifyAndDupPanel && isOpen) window.renderVerifyAndDupPanel();
        } catch {}
      }, typeof delay === 'number' ? delay : 300);
    }
    window.__scheduleAdminAccountsLiveSync = scheduleAllAccountViewsRefresh;

    // Immediate refresh after action buttons
    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('[data-sec-unban], [data-ban-account], [data-unban-account], [data-restore-account], [data-exec-del-account], [data-unban-dev], [data-restore-dev]')) {
        scheduleAllAccountViewsRefresh(500);
      }
      // Always refresh verification & ban controls when opening Accounts tab
      if (t.closest('#tab-admin-accounts, #btn-refresh-accounts, [data-admin-home-nav="panel-admin-accounts"]')) {
        scheduleAllAccountViewsRefresh(220);
      }
    });

    // Real-time Firestore sync for student_profiles and deleted_accounts
    let _rtStarted = false;
    function startRealtimeAccountSync() {
      if (_rtStarted) return;
      if (typeof firestoreDb === 'undefined' || !firestoreDb) return;
      _rtStarted = true;
      let firstProf = true;
      let firstDel = true;
      try {
        firestoreDb.collection('student_profiles').onSnapshot(() => {
          if (firstProf) { firstProf = false; return; }
          scheduleAllAccountViewsRefresh(260);
        }, () => {});
      } catch {}
      try {
        firestoreDb.collection('deleted_accounts').onSnapshot(() => {
          if (firstDel) { firstDel = false; return; }
          scheduleAllAccountViewsRefresh(260);
        }, () => {});
      } catch {}
    }

    const _waitInt = setInterval(() => {
      if (typeof firestoreDb !== 'undefined' && firestoreDb) {
        startRealtimeAccountSync();
        clearInterval(_waitInt);
      }
    }, 600);
    setTimeout(() => clearInterval(_waitInt), 30000);
  })();
  