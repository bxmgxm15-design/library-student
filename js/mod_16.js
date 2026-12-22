
  (function(){
    // Fast global [data-close-modal] handler (fixes #admin-social-modal close button instantly)
    document.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('[data-close-modal]') : null;
      if (!btn) return;
      const mid = btn.getAttribute('data-close-modal');
      if (mid) {
        const el = document.getElementById(mid);
        if (el) el.classList.add('hidden');
      }
    }, true);

    // Back button returns to main screen (browser + Android Capacitor)
    function closeTopModalOrHome() {
      const openModals = Array.from(document.querySelectorAll('.fixed.inset-0')).filter(el => !el.classList.contains('hidden') && el.id && !el.id.includes('pin'));
      if (openModals.length) {
        const top = openModals[openModals.length - 1];
        top.classList.add('hidden');
        return true;
      }
      const navMenu = document.getElementById('admin-nav-menu');
      if (navMenu && !navMenu.classList.contains('hidden')) {
        navMenu.classList.add('hidden');
        return true;
      }
      const mainTab = document.getElementById('tab-admin-subjects');
      if (mainTab) { mainTab.click(); return true; }
      return false;
    }
    try {
      history.pushState({ appHome: true }, '');
      window.addEventListener('popstate', () => {
        if (closeTopModalOrHome()) {
          try { history.pushState({ appHome: true }, ''); } catch {}
        }
      });
      if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
        window.Capacitor.Plugins.App.addListener('backButton', () => {
          closeTopModalOrHome();
        });
      }
    } catch {}

    // Manual summary sync with #scientific-summary-preview & state
    const manualSumEl = document.getElementById('manual-summary-input');
    const sumPrevEl = document.getElementById('scientific-summary-preview');
    if (manualSumEl) {
      manualSumEl.addEventListener('input', () => {
        const val = manualSumEl.value.trim();
        if (sumPrevEl && val) sumPrevEl.textContent = val;
        try { if (typeof state !== 'undefined') state.manualSummaryOverride = val; } catch {}
      });
    }

    // (14) Mutual button lock inside a code row when clicking any action button
    document.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('.code-row-actions button') : null;
      if (!btn || btn.disabled) return;
      const row = btn.closest('.code-row-actions');
      if (!row) return;
      // Disable all other buttons in the same row right after click
      setTimeout(() => {
        row.querySelectorAll('button').forEach(b => {
          if (b !== btn) {
            b.disabled = true;
            b.classList.add('opacity-50', 'cursor-not-allowed', 'bg-slate-200', 'text-slate-400', 'border-slate-300');
          }
        });
        // If it's a copy/wa share action, lock sharing buttons persistently
        if (btn.matches('[data-wa-code], [data-copy-code]')) {
          btn.disabled = true;
          btn.classList.add('opacity-60', 'cursor-not-allowed');
        }
      }, 30);
    });

    // (15) Bulk selection & bulk disable/delete codes
    function getSelectedCodes() {
      return Array.from(document.querySelectorAll('.code-row-check:checked')).map(cb => cb.getAttribute('data-code-select')).filter(Boolean);
    }
    function updateBulkBar() {
      const sel = getSelectedCodes();
      const cnt = document.getElementById('codes-selected-cnt');
      const bDis = document.getElementById('btn-bulk-disable-codes');
      const bDel = document.getElementById('btn-bulk-delete-codes');
      if (cnt) cnt.textContent = sel.length;
      if (bDis) bDis.disabled = sel.length === 0;
      if (bDel) bDel.disabled = sel.length === 0;
    }
    function setBulkStatus(msg, isErr) {
      const el = document.getElementById('codes-bulk-status');
      if (!el) return;
      el.textContent = msg;
      el.className = 'mb-2 p-2.5 rounded-xl border text-xs font-extrabold ' + (isErr ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-emerald-50 border-emerald-200 text-emerald-800');
      el.classList.remove('hidden');
    }
    document.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'codes-select-all') {
        const checked = e.target.checked;
        document.querySelectorAll('.code-row-check').forEach(cb => { cb.checked = checked; });
        updateBulkBar();
      } else if (e.target && e.target.classList && e.target.classList.contains('code-row-check')) {
        updateBulkBar();
      }
    });
    document.addEventListener('click', async (e) => {
      const bDis = e.target && e.target.closest ? e.target.closest('#btn-bulk-disable-codes') : null;
      const bDel = e.target && e.target.closest ? e.target.closest('#btn-bulk-delete-codes') : null;
      if (!bDis && !bDel) return;
      const sel = getSelectedCodes();
      if (!sel.length) return;
      const btn = bDis || bDel;
      if (btn.getAttribute('data-armed') !== '1') {
        btn.setAttribute('data-armed', '1');
        btn.textContent = bDis ? `تأكيد تعطيل (${sel.length})؟` : `تأكيد حذف (${sel.length})؟`;
        setTimeout(() => {
          if (btn.isConnected) {
            btn.removeAttribute('data-armed');
            btn.textContent = bDis ? 'تعطيل المحدد' : 'حذف المحدد';
          }
        }, 4000);
        return;
      }
      btn.removeAttribute('data-armed');
      btn.textContent = bDis ? 'تعطيل المحدد' : 'حذف المحدد';
      btn.disabled = true;

      let archivedFallback = 0;
      let done = 0;
      for (const code of sel) {
        try {
          if (bDis) {
            if (typeof firestoreDb !== 'undefined' && firestoreDb) {
              await firestoreDb.collection('activation_codes').doc(code).update({ disabled: true, disabledAt: Date.now(), disabledReason: 'bulk_disabled' });
            }
            const cObj = (typeof state !== 'undefined' && Array.isArray(state.codes)) ? state.codes.find(x => (x.code || x.docId) === code) : null;
            if (cObj) cObj.disabled = true;
            done++;
          } else {
            let hardDeleted = false;
            if (typeof firestoreDb !== 'undefined' && firestoreDb) {
              try {
                await firestoreDb.collection('activation_codes').doc(code).delete();
                hardDeleted = true;
              } catch {
                await firestoreDb.collection('activation_codes').doc(code).update({ disabled: true, archivedByAdmin: true, archivedAt: Date.now() });
                archivedFallback++;
              }
            }
            if (typeof state !== 'undefined' && Array.isArray(state.codes)) {
              if (hardDeleted) state.codes = state.codes.filter(x => (x.code || x.docId) !== code);
              else {
                const cObj = state.codes.find(x => (x.code || x.docId) === code);
                if (cObj) { cObj.disabled = true; cObj.archivedByAdmin = true; }
              }
            }
            done++;
          }
        } catch {}
      }
      try { if (typeof renderCodesList === 'function') renderCodesList(); } catch {}
      updateBulkBar();
      const sa = document.getElementById('codes-select-all'); if (sa) sa.checked = false;
      if (bDis) setBulkStatus(`تم تعطيل ${done} كود بنجاح ✓`, false);
      else if (archivedFallback > 0) setBulkStatus(`تم تعطيل وإخفاء ${done} كود بنجاح (ملاحظة: قواعد Firestore تمنع الحذف النهائي لـ activation_codes).`, false);
      else setBulkStatus(`تم حذف ${done} كود بنجاح ✓`, false);
    });
  })();
  