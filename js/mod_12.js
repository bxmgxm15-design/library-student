
  (function(){
    const APP_CURRENT_VERSION = '6.6.6';
    window.APP_CURRENT_VERSION = APP_CURRENT_VERSION;
    function parseVer(v) {
      return String(v || '0').replace(/[^0-9.]/g, '').split('.').map(n => parseInt(n, 10) || 0);
    }
    function isNewerVersion(remote, local) {
      const r = parseVer(remote), l = parseVer(local);
      const len = Math.max(r.length, l.length, 3);
      for (let i = 0; i < len; i++) {
        const rv = r[i] || 0, lv = l[i] || 0;
        if (rv > lv) return true;
        if (rv < lv) return false;
      }
      return false;
    }
    function isSafeHttpsUrl(u) {
      try {
        const parsed = new URL(String(u || '').trim());
        return parsed.protocol === 'https:';
      } catch { return false; }
    }
    let dismissedVer = '';
    try { dismissedVer = sessionStorage.getItem('nursing_upd_dismissed') || ''; } catch {}
    let started = false;

    function startUpdater() {
      if (started) return;
      if (typeof firestoreDb === 'undefined' || !firestoreDb) {
        setTimeout(startUpdater, 1500);
        return;
      }
      started = true;
      const webBtn = document.getElementById('btn-upd-refresh-web');
      if (webBtn) {
        webBtn.onclick = async () => {
          webBtn.textContent = 'جارٍ جلب آخر نسخة...';
          try {
            if ('caches' in window) {
              const keys = await caches.keys();
              await Promise.all(keys.map(k => caches.delete(k)));
            }
            if (navigator.serviceWorker) {
              const regs = await navigator.serviceWorker.getRegistrations();
              await Promise.all(regs.map(r => r.update()));
            }
          } catch {}
          location.reload();
        };
      }
      try {
        firestoreDb.collection('app_config').doc('version').onSnapshot((doc) => {
          const modal = document.getElementById('student-update-modal');
          if (!doc || !doc.exists) { if (modal) modal.classList.add('hidden'); return; }
          const d = doc.data() || {};
          if (d.active === false) { if (modal) modal.classList.add('hidden'); return; }
          const latest = String(d.latestVersion || '').trim();
          const url = String(d.downloadUrl || d.updateUrl || 'https://t.me/librarynurs').trim();
          const notes = String(d.notes || 'تحسينات في الأداء وإصلاحات عامة.').trim();
          const force = Boolean(d.forceUpdate);
          if (!latest || !isNewerVersion(latest, APP_CURRENT_VERSION)) {
            if (modal) modal.classList.add('hidden');
            return;
          }
          if (!force && dismissedVer === latest) return;

          const verEl = document.getElementById('upd-version-label');
          const notesEl = document.getElementById('upd-notes-text');
          const linkEl = document.getElementById('upd-download-link');
          const laterBtn = document.getElementById('btn-upd-later');
          const forceBadge = document.getElementById('upd-force-badge');
          if (!modal || !linkEl) return;

          if (verEl) verEl.textContent = `v${APP_CURRENT_VERSION} → v${latest}`;
          if (notesEl) notesEl.textContent = notes;
          if (forceBadge) forceBadge.classList.toggle('hidden', !force);
          linkEl.setAttribute('href', isSafeHttpsUrl(url) ? url : 'https://t.me/librarynurs');
          if (laterBtn) {
            laterBtn.classList.toggle('hidden', force);
            laterBtn.onclick = () => {
              dismissedVer = latest;
              try { sessionStorage.setItem('nursing_upd_dismissed', latest); } catch {}
              modal.classList.add('hidden');
            };
          }
          modal.classList.remove('hidden');
        }, () => {});
      } catch {}
    }
    setTimeout(startUpdater, 1800);
  })();
  