
  (function(){
    const APP_CURRENT_VERSION = '1.0.0';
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

    setTimeout(() => {
      try {
        if (typeof firestoreDb === 'undefined' || !firestoreDb) return;
        firestoreDb.collection('app_config').doc('version').get().then((doc) => {
          if (!doc || !doc.exists) return;
          const d = doc.data() || {};
          const latest = String(d.latestVersion || '').trim();
          const url = String(d.downloadUrl || '').trim();
          const notes = String(d.notes || 'تحسينات في الأداء وإصلاحات عامة.').trim();
          const force = Boolean(d.forceUpdate);
          if (!latest || !isNewerVersion(latest, APP_CURRENT_VERSION)) return;
          if (!isSafeHttpsUrl(url)) return;
          if (!force && dismissedVer === latest) return;

          const modal = document.getElementById('student-update-modal');
          const verEl = document.getElementById('upd-version-label');
          const notesEl = document.getElementById('upd-notes-text');
          const linkEl = document.getElementById('upd-download-link');
          const laterBtn = document.getElementById('btn-upd-later');
          if (!modal || !linkEl) return;

          if (verEl) verEl.textContent = `v${APP_CURRENT_VERSION} → v${latest}`;
          if (notesEl) notesEl.textContent = notes;
          linkEl.setAttribute('href', url);
          if (laterBtn) {
            laterBtn.classList.toggle('hidden', force);
            laterBtn.onclick = () => {
              dismissedVer = latest;
              try { sessionStorage.setItem('nursing_upd_dismissed', latest); } catch {}
              modal.classList.add('hidden');
            };
          }
          modal.classList.remove('hidden');
        }).catch(() => {});
      } catch {}
    }, 2500);
  })();
  