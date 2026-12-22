
  (function(){
    function esc(v){ return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
    function genSid(seed) {
      const s = String(seed || Date.now());
      let h = 2166136261 >>> 0;
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      const FACULTY_ID_PREFIX = {
      nursing: 'NRS', dentistry: 'DNT', pharmacy: 'PHR',
      agri_eng: 'AGE', civil_eng: 'CIV', arch_eng: 'ARC', it_eng: 'ITE', elec_eng: 'ELC',
      science: 'SCI', math: 'MTH', chemistry: 'CHM', physics: 'PHY',
      arabic: 'ARB', law: 'LAW', economics: 'ECN', history: 'HST', geography: 'GEO', philosophy: 'PHL', counseling: 'PSY', english: 'ENG', french: 'FRN',
      med_inst: 'MDI', bus_inst: 'BUS', agri_inst: 'AGI', dental_tech: 'DTC'
    };
      const _fid = (typeof arguments !== 'undefined' && arguments[1]) ? arguments[1] : 'nursing';
      const _pfx = FACULTY_ID_PREFIX[_fid] || 'STD';
      let h2 = 2166136261 >>> 0;
      const _seed = String(s || '') + '|' + _fid;
      for (let i = 0; i < _seed.length; i++) { h2 ^= _seed.charCodeAt(i); h2 = Math.imul(h2, 16777619) >>> 0; }
      return _pfx + '-' + String((h2 % 899999) + 100000);
    }

    // 1) Show #admin-home-pinned-banner ONLY on main screen (#panel-admin-subjects), hide on other sub-views
    function syncAdminPinnedBanner() {
      const banner = document.getElementById('admin-home-pinned-banner');
      const home = document.getElementById('panel-admin-subjects');
      if (!banner || !home) return;
      const onHome = !home.classList.contains('hidden');
      banner.classList.toggle('hidden', !onHome);
    }

    // Observe all main admin panels for hidden class changes
    function watchAdminPanels() {
      const panels = Array.from(document.querySelectorAll('main > section[id^="panel-admin-"]'));
      const obs = new MutationObserver(syncAdminPinnedBanner);
      panels.forEach(p => obs.observe(p, { attributes: true, attributeFilter: ['class'] }));
      syncAdminPinnedBanner();
    }

    // 2) Strict Back Button Handler (ALWAYS returns to main screen, never exits app)
    function admCloseTopOrHome() {
      const navMenu = document.getElementById('admin-nav-menu');
      if (navMenu && !navMenu.classList.contains('hidden')) { navMenu.classList.add('hidden'); return true; }
      const modals = Array.from(document.querySelectorAll('div[id*="modal"].fixed, div[id*="modal"]:not(.hidden)')).filter(m =>
        m.id && m.id.includes('modal') && !m.classList.contains('hidden') && m.offsetParent !== null
      );
      if (modals.length) {
        const top = modals[modals.length - 1];
        const closeBtn = top.querySelector('[data-close-modal], button[id*="close"]');
        if (closeBtn) closeBtn.click();
        else top.classList.add('hidden');
        return true;
      }
      const home = document.getElementById('panel-admin-subjects');
      if (home && home.classList.contains('hidden')) {
        const tabHome = document.getElementById('tab-admin-subjects');
        if (tabHome) tabHome.click();
        syncAdminPinnedBanner();
        return true;
      }
      return false;
    }

    try {
      history.pushState({ admV23Root: true }, '');
      window.addEventListener('popstate', () => {
        admCloseTopOrHome();
        try { history.pushState({ admV23Root: true }, ''); } catch {}
      });
      if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
        window.Capacitor.Plugins.App.addListener('backButton', () => {
          admCloseTopOrHome();
        });
      }
    } catch {}

    // 3) Inject "تعديل البيانات" + Student ID badge into every row of the Admin Accounts list
    function decorateAdminAccountRows() { /* Edit button now rendered natively inside renderAccountsTable() */ }

    const accObserver = new MutationObserver(() => {
      clearTimeout(window.__admV23T);
      window.__admV23T = setTimeout(decorateAdminAccountRows, 100);
    });

    async function openEditStudentModal(dev) {
      document.getElementById('adm-edit-stu-dev').value = dev;
      const st = document.getElementById('adm-edit-stu-status');
      if (st) st.classList.add('hidden');
      document.getElementById('adm-edit-stu-reset-lock').checked = false;
      document.getElementById('admin-edit-student-modal')?.classList.remove('hidden');
      if (typeof firestoreDb === 'undefined' || !firestoreDb) return;
      try {
        const doc = await firestoreDb.collection('student_profiles').doc(dev).get();
        const d = doc.exists ? (doc.data() || {}) : {};
        document.getElementById('adm-edit-stu-name').value = d.fullName || d.name || '';
        document.getElementById('adm-edit-stu-year').value = String(d.year || '1');
        document.getElementById('adm-edit-stu-phone').value = d.phone || '';
        const sid = d.studentId || genSid(dev, d.faculty || 'nursing');
        document.getElementById('adm-edit-stu-id').value = sid;
        if (!d.studentId) {
          firestoreDb.collection('student_profiles').doc(dev).set({ studentId: sid }, { merge: true }).catch(() => {});
        }
      } catch {}
    }

    document.addEventListener('click', async (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('[data-adm-open-edit-stu]')) {
        openEditStudentModal(t.closest('[data-adm-open-edit-stu]').getAttribute('data-adm-open-edit-stu'));
      } else if (t.closest('#btn-adm-save-stu-edit')) {
        const dev = document.getElementById('adm-edit-stu-dev')?.value;
        const fullName = (document.getElementById('adm-edit-stu-name')?.value || '').trim();
        const year = (document.getElementById('adm-edit-stu-year')?.value || '1').trim();
        const phone = (document.getElementById('adm-edit-stu-phone')?.value || '').trim();
        const studentId = (document.getElementById('adm-edit-stu-id')?.value || '').trim() || genSid(dev, 'nursing');
        const resetLock = !!document.getElementById('adm-edit-stu-reset-lock')?.checked;
        const st = document.getElementById('adm-edit-stu-status');
        if (!dev || !fullName) {
          if (st) { st.textContent = 'يرجى إدخال اسم الطالب.'; st.className = 'p-2 rounded-xl border bg-rose-50 border-rose-200 text-rose-700 text-[11px] font-extrabold'; st.classList.remove('hidden'); }
          return;
        }
        try {
          const payload = { fullName, year, phone, studentId, updatedAt: Date.now() };
          if (resetLock) payload.lastProfileEditAt = 0;
          await firestoreDb.collection('student_profiles').doc(dev).set(payload, { merge: true });
        try {
          await firestoreDb.collection('public_profiles').doc(dev).set({
            fullName: payload.fullName,
            studentId: payload.studentId,
            year: payload.year,
            updatedAt: Date.now()
          }, { merge: true });
        } catch {}
          if (window.logAdminAudit) window.logAdminAudit('تعديل بيانات طالب', `${fullName} (${studentId})`);
          if (st) { st.textContent = 'تم حفظ تعديلات الطالب لحظياً ✓'; st.className = 'p-2 rounded-xl border bg-emerald-50 border-emerald-200 text-emerald-800 text-[11px] font-extrabold'; st.classList.remove('hidden'); }
        } catch (err) {
          if (st) { st.textContent = 'تعذر الحفظ: ' + (err.code || err.message || ''); st.className = 'p-2 rounded-xl border bg-rose-50 border-rose-200 text-rose-700 text-[11px] font-extrabold'; st.classList.remove('hidden'); }
        }
      } else if (t.closest('[id^="tab-admin-"]')) {
        setTimeout(syncAdminPinnedBanner, 60);
      }
    });

    setTimeout(() => {
      watchAdminPanels();
      const accPanel = document.getElementById('panel-admin-accounts') || document.body;
      accObserver.observe(accPanel, { childList: true, subtree: true });
      decorateAdminAccountRows();
    }, 600);
  })();
  