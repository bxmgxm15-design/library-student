
  (function initStudentEnhancementsV3() {
    const DARK_KEY = 'nursing_dark_mode_v1';
    const NOTES_KEY = 'nursing_subject_notes_v1';
    const DAILY_KEY = 'nursing_daily_stats_v1';

    // 1. Dark Mode
    function applyDarkMode(on) {
      document.documentElement.classList.toggle('dark-mode', !!on);
      const lbl = document.getElementById('darkmode-label');
      if (lbl) lbl.textContent = on ? 'الوضع النهاري ☀️' : 'الوضع الليلي 🌙';
    }
    try { applyDarkMode(localStorage.getItem(DARK_KEY) === '1'); } catch {}

    // 2. Normal Lab Values & Vitals (Offline)
    const LABS_DATA = [
      { name: 'ضغط الدم الطبيعي (BP)', val: '90/60 – 120/80 mmHg', cat: 'علامات حيوية' },
      { name: 'معدل النبض (HR)', val: '60 – 100 نبضة/دقيقة', cat: 'علامات حيوية' },
      { name: 'معدل التنفس (RR)', val: '12 – 20 نفس/دقيقة', cat: 'علامات حيوية' },
      { name: 'درجة الحرارة (Temp)', val: '36.5 – 37.5 °C', cat: 'علامات حيوية' },
      { name: 'تشبع الأكسجين (SpO2)', val: '95% – 100%', cat: 'علامات حيوية' },
      { name: 'حموضة الدم (ABG pH)', val: '7.35 – 7.45', cat: 'غازات الدم' },
      { name: 'ثاني أكسيد الكربون (PaCO2)', val: '35 – 45 mmHg', cat: 'غازات الدم' },
      { name: 'البيكربونات (HCO3)', val: '22 – 26 mEq/L', cat: 'غازات الدم' },
      { name: 'الصوديوم (Na+)', val: '135 – 145 mEq/L', cat: 'شوارد' },
      { name: 'البوتاسيوم (K+)', val: '3.5 – 5.0 mEq/L', cat: 'شوارد' },
      { name: 'الكالسيوم (Ca2+)', val: '8.5 – 10.5 mg/dL', cat: 'شوارد' },
      { name: 'المغنيسيوم (Mg2+)', val: '1.7 – 2.2 mg/dL', cat: 'شوارد' },
      { name: 'الكلوريد (Cl-)', val: '96 – 106 mEq/L', cat: 'شوارد' },
      { name: 'سكر الدم الصائم (FBG)', val: '70 – 100 mg/dL', cat: 'استقلاب' },
      { name: 'السكر التراكمي (HbA1c)', val: '< 5.7%', cat: 'استقلاب' },
      { name: 'كريات الدم البيضاء (WBC)', val: '4,500 – 11,000 /µL', cat: 'تعداد الدم CBC' },
      { name: 'الهيموغلوبين (Hb) ذكور', val: '13.5 – 17.5 g/dL', cat: 'تعداد الدم CBC' },
      { name: 'الهيموغلوبين (Hb) إناث', val: '12.0 – 15.5 g/dL', cat: 'تعداد الدم CBC' },
      { name: 'الصفيحات الدموية (Platelets)', val: '150,000 – 450,000 /µL', cat: 'تعداد الدم CBC' },
      { name: 'الكرياتينين (Creatinine)', val: '0.6 – 1.2 mg/dL', cat: 'وظائف الكلى' },
      { name: 'البولة الدموية (BUN)', val: '7 – 20 mg/dL', cat: 'وظائف الكلى' },
      { name: 'إنزيم الكبد (ALT)', val: '7 – 56 U/L', cat: 'وظائف الكبد' },
      { name: 'إنزيم الكبد (AST)', val: '10 – 40 U/L', cat: 'وظائف الكبد' },
      { name: 'نسبة التخثر (INR)', val: '0.8 – 1.1', note: 'مع الوارفارين: 2.0 – 3.0', cat: 'التخثر' }
    ];

    function renderLabs(filter) {
      const box = document.getElementById('labs-reference-list');
      if (!box) return;
      const q = String(filter || '').trim().toLowerCase();
      const rows = LABS_DATA.filter(x => !q || x.name.toLowerCase().includes(q) || x.cat.toLowerCase().includes(q) || x.val.toLowerCase().includes(q));
      box.innerHTML = rows.length ? rows.map(r => `
        <div class="flex flex-col gap-1 p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div class="flex items-start justify-between gap-2">
            <div class="font-extrabold text-slate-900 leading-snug min-w-0 flex-1">${r.name}</div>
            <span class="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-slate-500 shrink-0">${r.cat}</span>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-1 pt-0.5">
            <span class="inline-block font-mono font-black text-amber-700 text-xs bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-lg" dir="ltr">${r.val}</span>
            ${r.note ? `<span class="text-[10px] font-bold text-slate-600">${r.note}</span>` : ''}
          </div>
        </div>
      `).join('') : '<p class="text-center text-slate-400 font-bold py-4">لا توجد نتائج مطابقة.</p>';
    }

    // 3. Private Subject Notes
    function getNotes() { try { return JSON.parse(localStorage.getItem(NOTES_KEY) || '[]'); } catch { return []; } }
    function saveNotes(arr) { try { localStorage.setItem(NOTES_KEY, JSON.stringify(arr)); } catch {} }
    function renderNotes(filter) {
      const box = document.getElementById('student-notes-list');
      if (!box) return;
      const q = String(filter || '').trim().toLowerCase();
      const rows = getNotes().filter(n => !q || (n.subject || '').toLowerCase().includes(q) || (n.body || '').toLowerCase().includes(q));
      const esc = (s) => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
      box.innerHTML = rows.length ? rows.map(n => `
        <div class="p-3 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-1">
          <div class="flex items-center justify-between">
            <span class="font-black text-indigo-800">${esc(n.subject || 'ملاحظة عامة')}</span>
            <button type="button" data-del-note="${n.id}" class="text-rose-500 font-black text-[11px] px-1.5">حذف</button>
          </div>
          <p class="font-bold text-slate-700 whitespace-pre-wrap">${esc(n.body)}</p>
        </div>
      `).join('') : '<p class="text-center text-slate-400 font-bold py-3">لا توجد ملاحظات محفوظة بعد.</p>';
    }

    // 4. Weekly 7-Day Progress Chart
    window.recordDailyQuizStat = function(isCorrect) {
      try {
        const key = new Date().toISOString().slice(0, 10);
        const all = JSON.parse(localStorage.getItem(DAILY_KEY) || '{}');
        if (!all[key]) all[key] = { solved: 0, correct: 0 };
        all[key].solved += 1;
        if (isCorrect) all[key].correct += 1;
        localStorage.setItem(DAILY_KEY, JSON.stringify(all));
      } catch {}
    };

    function renderWeeklyChart() {
      const box = document.getElementById('wk-bars-container');
      if (!box) return;
      let all = {};
      try { all = JSON.parse(localStorage.getItem(DAILY_KEY) || '{}'); } catch {}
      const days = [];
      let sumS = 0, sumC = 0;
      const dayNames = ['أحد','اثن','ثلا','أرب','خمي','جمع','سبت'];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const k = d.toISOString().slice(0, 10);
        const s = (all[k] && all[k].solved) || 0;
        const c = (all[k] && all[k].correct) || 0;
        sumS += s; sumC += c;
        days.push({ label: dayNames[d.getDay()], solved: s, correct: c });
      }
      const maxS = Math.max(5, ...days.map(x => x.solved));
      document.getElementById('wk-total-solved').textContent = sumS;
      document.getElementById('wk-total-correct').textContent = sumC;
      document.getElementById('wk-accuracy').textContent = sumS ? Math.round((sumC / sumS) * 100) + '%' : '0%';
      box.innerHTML = days.map(d => {
        const h = Math.max(6, Math.round((d.solved / maxS) * 100));
        return `<div class="flex-1 flex flex-col items-center gap-1 h-full justify-end">
          <span class="text-[10px] font-black text-slate-600">${d.solved}</span>
          <div class="w-full max-w-[30px] rounded-t-lg bg-gradient-to-t from-teal-600 to-teal-400 transition-all" style="height:${h}%"></div>
          <span class="text-[10px] font-bold text-slate-500">${d.label}</span>
        </div>`;
      }).join('');
    }

    // 5. Flag-for-review button inside Mock Exam
    const mockFlags = new Set();
    const flagBtn = document.createElement('button');
    flagBtn.id = 'btn-mock-flag-q';
    flagBtn.type = 'button';
    flagBtn.className = 'mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 text-[11px] font-black';
    flagBtn.textContent = '🚩 تحديد السؤال للمراجعة';
    function attachFlagBtn() {
      const card = document.getElementById('mock-question-card');
      if (card && !document.getElementById('btn-mock-flag-q')) {
        card.appendChild(flagBtn);
      }
    }
    setInterval(() => {
      const runBox = document.getElementById('mock-running-box');
      if (runBox && !runBox.classList.contains('hidden')) attachFlagBtn();
    }, 1000);

    // 6. Hall of Fame inside Rankings modal
    async function loadHallOfFameIntoRanks() {
      const panel = document.getElementById('ranks-panel-peers');
      if (!panel || document.getElementById('hall-of-fame-box')) return;
      const box = document.createElement('div');
      box.id = 'hall-of-fame-box';
      box.className = 'mt-3 p-3 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2 text-xs';
      box.innerHTML = '<div class="font-black text-amber-900">🏛️ لوحة الشرف (أبطال الدورات السابقة)</div><div id="hof-list" class="text-[11px] font-bold text-amber-800">جارٍ التحميل...</div>';
      panel.appendChild(box);
      try {
        if (typeof firestoreDb === 'undefined' || !firestoreDb) return;
        const snap = await firestoreDb.collection('rank_hall_of_fame').orderBy('archivedAt', 'desc').limit(5).get();
        const list = document.getElementById('hof-list');
        if (!list) return;
        if (snap.empty) { list.textContent = 'لم تُؤرشف أي دورة بعد.'; return; }
        const esc = (s) => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
        const items = [];
        snap.forEach(d => {
          const r = d.data() || {};
          const dt = r.archivedAt ? new Date(r.archivedAt).toLocaleDateString('ar-SY') : '';
          const winners = (r.top3 || []).map((w, i) => `${['🥇','🥈','🥉'][i] || ''} ${esc(w.name || 'طالب')}`).join(' • ');
          items.push(`<div class="p-2 rounded-xl bg-white/80 border border-amber-100"><div class="text-[10px] text-slate-500">${esc(dt)}</div><div class="font-extrabold text-slate-800">${winners}</div></div>`);
        });
        list.innerHTML = items.join('');
      } catch {
        const list = document.getElementById('hof-list');
        if (list) list.textContent = 'لا توجد بيانات متاحة حالياً.';
      }
    }

    // 7. Live Ban & Deletion Force-Logout Check on student_profiles/{deviceId}
    function forceLogoutToLogin(reason) {
      try {
        localStorage.removeItem('nursing_student_profile_v1');
        localStorage.removeItem('nursing_unlocks_v1');
        localStorage.removeItem('nursing_profile_synced_once_v1');
      } catch {}
      try {
        if (typeof state !== 'undefined') state.unlocks = [];
      } catch {}
      // Close all open modals so user returns cleanly to login/account gate
      document.querySelectorAll('[id$="-modal"]').forEach(m => m.classList.add('hidden'));
      const ov = document.getElementById('student-ban-overlay');
      if (reason === 'banned') {
        if (ov) {
          const msgEl = ov.querySelector('p');
          if (msgEl) msgEl.textContent = 'تم حظر حسابك من قِبل الإدارة وتم إغلاق جلستك. للمراجعة يرجى التواصل مع الإدارة.';
          ov.classList.remove('hidden');
        }
        setTimeout(() => {
          try { if (window.Capacitor?.Plugins?.App?.exitApp) window.Capacitor.Plugins.App.exitApp(); } catch {}
        }, 2500);
        return;
      }
      if (ov) ov.classList.add('hidden');
      const delModal = document.getElementById('student-deleted-modal');
      if (delModal) {
        delModal.classList.remove('hidden');
        return;
      }
      try { (typeof showToast === 'function' ? showToast('تم حذف الحساب من قِبل الإدارة، يرجى التواصل مع الإدارة لشرح المشكلة.') : console.log('تم حذف الحساب من قِبل الإدارة، يرجى التواصل مع الإدارة لشرح المشكلة.')); } catch {}
      document.getElementById('student-auth-gate')?.classList.remove('hidden');
    }
    setTimeout(() => {
      try {
        if (typeof firestoreDb !== 'undefined' && firestoreDb) {
          const devId = localStorage.getItem('nursing_device_id_v1');
          if (devId) {
            firestoreDb.collection('student_profiles').doc(devId).onSnapshot((doc) => {
              const ov = document.getElementById('student-ban-overlay');
              if (doc.exists) {
                const d = doc.data() || {};
                try { localStorage.setItem('nursing_profile_synced_once_v1', '1'); } catch {}
                if (d.deleted) {
                  forceLogoutToLogin('deleted');
                  return;
                }
                if (d.banned) {
                  forceLogoutToLogin('banned');
                  return;
                }
                // Live instant verification badge & congratulation modal
                try {
                  const profRaw = localStorage.getItem('nursing_student_profile_v1');
                  const prof = profRaw ? JSON.parse(profRaw) : {};
                  const prevV = Boolean(prof && prof.verified);
                  const nowV = Boolean(d.verified);
                  if (prof && typeof prof === 'object') {
                    prof.verified = nowV;
                    localStorage.setItem('nursing_student_profile_v1', JSON.stringify(prof));
                  }
                  const vb = document.getElementById('badges-verified-banner');
                  if (vb) vb.classList.toggle('hidden', !nowV);
                  const seenKey = 'nursing_verified_modal_seen_at_v1';
                  const seenAt = Number(localStorage.getItem(seenKey) || '0');
                  const vAt = Number(d.verifiedAt || 1);
                  if (nowV && (!prevV || vAt > seenAt)) {
                    localStorage.setItem(seenKey, String(vAt));
                    const nmEl = document.getElementById('account-verified-name');
                    if (nmEl) nmEl.textContent = (prof && prof.fullName) ? prof.fullName : (d.fullName || '');
                    document.getElementById('account-verified-modal')?.classList.remove('hidden');
                    if (typeof showToast === 'function') showToast('🎉 مبروك! تم توثيق حسابك بالشارة الزرقاء ✓');
                  } else if (!nowV && prevV) {
                    localStorage.setItem(seenKey, '0');
                    if (typeof showToast === 'function') showToast('تم إلغاء توثيق الحساب من قِبل الإدارة.');
                  }
                } catch {}
                if (d.resetScoreAt) {
                  const lastReset = Number(localStorage.getItem('nursing_last_reset_score_at_v1') || 0);
                  if (Number(d.resetScoreAt) > lastReset) {
                    try {
                      localStorage.setItem('nursing_last_reset_score_at_v1', String(d.resetScoreAt));
                      localStorage.setItem('nursing_student_progress_v1', JSON.stringify({ subjects: {}, totalAnswered: 0, totalCorrect: 0 }));
                      localStorage.removeItem('nursing_rank_15d_v2');
                      localStorage.removeItem('nursing_weekly_rank_v1');
                      localStorage.removeItem('nursing_correct_streak_v1');
                    } catch {}
                    if (typeof updateProgressSummary === 'function') {
                      try { updateProgressSummary(); } catch {}
                    }
                  }
                }
                if (ov) ov.classList.add('hidden');
              } else {
                const wasSynced = localStorage.getItem('nursing_profile_synced_once_v1') === '1';
                if (wasSynced) {
                  forceLogoutToLogin('deleted');
                }
              }
            }, () => {});
          }
        }
      } catch {}
    }, 1800);

    // 8. Global Event Delegation
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      const closeBtn = t.closest('[data-close-modal]');
      if (closeBtn) {
        document.getElementById(closeBtn.getAttribute('data-close-modal'))?.classList.add('hidden');
        return;
      }
      if (t.closest('#btn-nav-darkmode')) {
        const isDark = !document.documentElement.classList.contains('dark-mode');
        applyDarkMode(isDark);
        try { localStorage.setItem(DARK_KEY, isDark ? '1' : '0'); } catch {}
        document.getElementById('student-nav-menu')?.classList.add('hidden');
      } else if (t.closest('#btn-nav-weekly-chart')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        renderWeeklyChart();
        document.getElementById('student-weekly-chart-modal')?.classList.remove('hidden');
      } else if (t.closest('#btn-nav-notes')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        renderNotes('');
        document.getElementById('student-notes-modal')?.classList.remove('hidden');
      } else if (t.closest('#btn-nav-labs')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        renderLabs('');
        document.getElementById('student-labs-modal')?.classList.remove('hidden');
      } else if (t.closest('#btn-nav-request-mat')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        try {
          const p = JSON.parse(localStorage.getItem('nursing_student_profile_v1') || 'null');
          if (p && p.year) document.getElementById('req-mat-year').value = String(p.year);
        } catch {}
        document.getElementById('req-mat-status')?.classList.add('hidden');
        document.getElementById('student-request-modal')?.classList.remove('hidden');
      } else if (t.closest('#btn-open-ranks-pill') || t.closest('#tab-rank-peers')) {
        setTimeout(loadHallOfFameIntoRanks, 400);
      } else if (t.closest('#btn-save-student-note')) {
        const sub = (document.getElementById('notes-subject-input')?.value || '').trim() || 'ملاحظة عامة';
        const body = (document.getElementById('notes-body-input')?.value || '').trim();
        if (!body) return;
        const arr = getNotes();
        arr.unshift({ id: Date.now().toString(36), subject: sub, body, ts: Date.now() });
        saveNotes(arr);
        document.getElementById('notes-body-input').value = '';
        renderNotes(document.getElementById('notes-search-input')?.value || '');
      } else if (t.closest('[data-del-note]')) {
        const id = t.closest('[data-del-note]').getAttribute('data-del-note');
        saveNotes(getNotes().filter(n => n.id !== id));
        renderNotes(document.getElementById('notes-search-input')?.value || '');
      } else if (t.closest('#btn-mock-flag-q')) {
        const idx = (typeof mockState !== 'undefined' && mockState) ? mockState.idx : 0;
        if (mockFlags.has(idx)) {
          mockFlags.delete(idx);
          flagBtn.textContent = '🚩 تحديد السؤال للمراجعة';
          flagBtn.classList.remove('bg-amber-400', 'text-slate-900');
        } else {
          mockFlags.add(idx);
          flagBtn.textContent = '✅ محدّد للمراجعة (اضغط للإلغاء)';
          flagBtn.classList.add('bg-amber-400', 'text-slate-900');
        }
      }
    });

    document.addEventListener('input', (e) => {
      if (e.target?.id === 'labs-search-input') renderLabs(e.target.value);
      if (e.target?.id === 'notes-search-input') renderNotes(e.target.value);
    });

    document.addEventListener('submit', async (e) => {
      if (e.target?.id !== 'student-request-form') return;
      e.preventDefault();
      const title = (document.getElementById('req-mat-title')?.value || '').trim();
      const year = Number(document.getElementById('req-mat-year')?.value || 1);
      const note = (document.getElementById('req-mat-note')?.value || '').trim();
      const st = document.getElementById('req-mat-status');
      if (!title) return;
      try {
        const prof = JSON.parse(localStorage.getItem('nursing_student_profile_v1') || '{}');
        await firestoreDb.collection('material_requests').add({
          title, year, note,
          studentName: prof.fullName || 'طالب',
          studentPhone: prof.phone || '',
          deviceId: localStorage.getItem('nursing_device_id_v1') || '',
          status: 'pending',
          createdAt: Date.now()
        });
        document.getElementById('req-mat-title').value = '';
        document.getElementById('req-mat-note').value = '';
        if (st) { st.textContent = 'تم إرسال طلبك بنجاح! شكراً لك ✓'; st.className = 'text-center text-[11px] font-bold text-emerald-700'; st.classList.remove('hidden'); }
      } catch {
        if (st) { st.textContent = 'تعذر إرسال الطلب حالياً، حاول لاحقاً.'; st.className = 'text-center text-[11px] font-bold text-rose-600'; st.classList.remove('hidden'); }
      }
    });
  })();
  