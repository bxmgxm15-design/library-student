
  (function(){
    function setYearBg(yr) {
      const vc = document.getElementById('view-courses');
      if (!vc) return;
      if (yr >= 1 && yr <= 4) vc.setAttribute('data-active-year', String(yr));
      else vc.removeAttribute('data-active-year');
    }

    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      const pick = t.closest('[data-v259-pick-year]');
      if (pick) {
        setYearBg(Number(pick.dataset.v259PickYear));
        return;
      }
      if (t.closest('#v259-back-to-years') || t.closest('#btn-nav-courses') || t.closest('#btn-home-go-courses')) {
        setYearBg(0);
      }
    }, true);

    // Extra instant 0ms ban listener on public_profiles/{devId} for immediate suspension across devices
    function attachInstantBanListener() {
      if (window.__v265PubBanAttached) return;
      let devId = '';
      try { devId = localStorage.getItem('nursing_device_id_v1') || localStorage.getItem('nursing_student_device_id') || ''; } catch {}
      if (!devId || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      window.__v265PubBanAttached = true;
      try {
        firestoreDb.collection('public_profiles').doc(devId).onSnapshot(snap => {
          if (!snap || !snap.exists) return;
          const d = snap.data() || {};
          const ov = document.getElementById('v264-ban-overlay');
          if (d.banned === true) {
            try { localStorage.setItem('nursing_auto_banned_v1', '1'); } catch {}
            const rEl = document.getElementById('v264-ban-reason');
            if (rEl && d.banReason) rEl.textContent = d.banReason;
            if (ov) ov.classList.remove('hidden');
          } else if (d.banned === false) {
            try { localStorage.removeItem('nursing_auto_banned_v1'); localStorage.setItem('nursing_sec_score_v1', '0'); } catch {}
            if (ov) ov.classList.add('hidden');
          }
        }, () => {});
      } catch {}
    }

    function init() {
      setTimeout(attachInstantBanListener, 900);
      setTimeout(attachInstantBanListener, 2800);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();
  