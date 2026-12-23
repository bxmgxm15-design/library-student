
  (function(){
    // 1) Font Scale (A- / A+)
    const FONT_KEY = 'nursing_font_scale_v1';
    function applyFontScale(pct) {
      const clamped = Math.max(85, Math.min(135, Number(pct) || 100));
      document.documentElement.style.fontSize = clamped + '%';
      try { localStorage.setItem(FONT_KEY, String(clamped)); } catch {}
      const lbl = document.getElementById('font-scale-label');
      if (lbl) lbl.textContent = clamped + '%';
    }
    try { applyFontScale(localStorage.getItem(FONT_KEY) || 100); } catch {}

    // 2) Local Storage Meter
    function updateStorageMeter() {
      let bytes = 0;
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i) || '';
          const v = localStorage.getItem(k) || '';
          bytes += (k.length + v.length) * 2;
        }
      } catch {}
      const kb = Math.round(bytes / 1024);
      const maxKb = 5120;
      const pct = Math.min(100, Math.max(1, Math.round((kb / maxKb) * 100)));
      const lbl = document.getElementById('storage-used-label');
      const bar = document.getElementById('storage-used-bar');
      const note = document.getElementById('storage-used-note');
      if (lbl) lbl.textContent = `${kb} KB / 5 MB (${pct}%)`;
      if (bar) {
        bar.style.width = pct + '%';
        bar.style.backgroundColor = pct > 75 ? '#e11d48' : (pct > 50 ? '#d97706' : '#0d9488');
      }
      if (note) note.textContent = pct > 75 ? 'تنبيه: الذاكرة المحلية شبه ممتلئة — يُنصح بتصدير نسخة احتياطية وتفريغ الملاحظات القديمة.' : 'المساحة مريحة وآمنة لحفظ موادك دون إنترنت.';
    }

    // 3) Daily Study Reminder (Native LocalNotifications when present + safe fallback)
    const REM_KEY = 'nursing_daily_reminder_v1';
    function loadReminderUI() {
      try {
        const r = JSON.parse(localStorage.getItem(REM_KEY) || 'null');
        if (!r) return;
        const t = document.getElementById('daily-rem-time');
        const c = document.getElementById('daily-rem-enabled');
        if (t && r.time) t.value = r.time;
        if (c) c.checked = Boolean(r.enabled);
      } catch {}
    }
    async function saveReminder() {
      const time = (document.getElementById('daily-rem-time')?.value || '19:00').trim();
      const enabled = Boolean(document.getElementById('daily-rem-enabled')?.checked);
      try { localStorage.setItem(REM_KEY, JSON.stringify({ time, enabled })); } catch {}
      try {
        const LN = window.Capacitor?.Plugins?.LocalNotifications;
        if (LN && window.Capacitor?.isNativePlatform?.()) {
          await LN.cancel({ notifications: [{ id: 901 }] }).catch(() => {});
          if (enabled) {
            const [hh, mm] = time.split(':').map(n => parseInt(n, 10) || 0);
            const perm = await LN.requestPermissions();
            if (perm.display === 'granted') {
              await LN.schedule({
                notifications: [{
                  id: 901,
                  title: 'مكتبتي — وقت المذاكرة اليومية',
                  body: 'لا تنسَ حل بضعة أسئلة اليوم للحفاظ على سلسلة تقدمك!',
                  schedule: { on: { hour: hh, minute: mm }, repeats: true }
                }]
              });
            }
          }
        }
      } catch {}
      if (typeof showToast === 'function') showToast(enabled ? `تم تفعيل التذكير اليومي الساعة ${time} ✓` : 'تم إيقاف التذكير اليومي.');
    }

    // 4) Custom Quiz Builder
    let cqPool = [], cqIdx = 0, cqScore = 0, cqTimerInt = null, cqLeft = 0, cqAnswered = false;
    function getCustomPool(source) {
      const list = [];
      try {
        if (source === 'wrongs') {
          const wb = JSON.parse(localStorage.getItem('nursing_wrong_bank_v1') || '[]');
          (Array.isArray(wb) ? wb : []).forEach(w => {
            if (w && w.question && Array.isArray(w.options) && w.options.length >= 2) {
              list.push({ question: w.question, options: w.options, correctIndex: Number(w.correctIndex) || 0 });
            }
          });
          return list;
        }
        const subs = (typeof state !== 'undefined' && Array.isArray(state.subjects)) ? state.subjects : [];
        subs.forEach(sub => {
          if (sub.hidden) return;
          if (source === 'exams' && sub.section !== 'exams') return;
          (sub.mcqs || []).forEach(q => {
            if (q && q.question && Array.isArray(q.options) && q.options.length >= 2) {
              list.push({ question: (typeof cleanQuestionText === 'function' ? cleanQuestionText(q.question) : q.question), options: q.options, correctIndex: Number(q.correctIndex) || 0 });
            }
          });
        });
      } catch {}
      return list.sort(() => Math.random() - 0.5);
    }
    function renderCqStep() {
      const q = cqPool[cqIdx];
      if (!q) { finishCq(); return; }
      cqAnswered = false;
      document.getElementById('cquiz-progress').textContent = `سؤال ${cqIdx + 1} / ${cqPool.length}`;
      document.getElementById('cquiz-question-box').textContent = q.question;
      const box = document.getElementById('cquiz-options');
      box.innerHTML = q.options.map((opt, i) => `
        <button type="button" data-cq-opt="${i}" class="w-full text-right p-3 rounded-xl border border-slate-200 bg-white font-bold text-slate-800">${opt}</button>
      `).join('');
      box.querySelectorAll('[data-cq-opt]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (cqAnswered) return;
          cqAnswered = true;
          const pick = Number(btn.dataset.cqOpt);
          if (pick === q.correctIndex) {
            cqScore++;
            btn.className = 'w-full text-right p-3 rounded-xl border border-emerald-400 bg-emerald-50 font-extrabold text-emerald-900';
          } else {
            btn.className = 'w-full text-right p-3 rounded-xl border border-rose-400 bg-rose-50 font-extrabold text-rose-900';
            const rightBtn = box.querySelector(`[data-cq-opt="${q.correctIndex}"]`);
            if (rightBtn) rightBtn.className = 'w-full text-right p-3 rounded-xl border border-emerald-400 bg-emerald-50 font-extrabold text-emerald-900';
          }
        });
      });
    }
    function finishCq() {
      if (cqTimerInt) { clearInterval(cqTimerInt); cqTimerInt = null; }
      document.getElementById('cquiz-runner')?.classList.add('hidden');
      document.getElementById('cquiz-result')?.classList.remove('hidden');
      document.getElementById('cquiz-score-txt').textContent = `${cqScore} / ${cqPool.length}`;
    }
    function startCq() {
      const count = parseInt(document.getElementById('cquiz-count')?.value || '20', 10);
      const source = document.getElementById('cquiz-source')?.value || 'all';
      const mins = parseInt(document.getElementById('cquiz-timer')?.value || '0', 10);
      const pool = getCustomPool(source);
      if (!pool.length) {
        if (typeof showToast === 'function') showToast('لا توجد أسئلة متاحة لهذا المصدر حالياً.');
        return;
      }
      cqPool = pool.slice(0, count);
      cqIdx = 0; cqScore = 0;
      document.getElementById('cquiz-setup')?.classList.add('hidden');
      document.getElementById('cquiz-result')?.classList.add('hidden');
      document.getElementById('cquiz-runner')?.classList.remove('hidden');
      if (cqTimerInt) clearInterval(cqTimerInt);
      const tEl = document.getElementById('cquiz-time-left');
      if (mins > 0) {
        cqLeft = mins * 60;
        const tick = () => {
          const m = String(Math.floor(cqLeft / 60)).padStart(2, '0');
          const sec = String(cqLeft % 60).padStart(2, '0');
          if (tEl) tEl.textContent = `${m}:${sec}`;
          if (cqLeft <= 0) { finishCq(); return; }
          cqLeft--;
        };
        tick();
        cqTimerInt = setInterval(tick, 1000);
      } else if (tEl) {
        tEl.textContent = 'مفتوح';
      }
      renderCqStep();
    }

    document.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('#btn-nav-custom-quiz')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        document.getElementById('student-custom-quiz-modal')?.classList.remove('hidden');
      } else if (t.closest('#btn-close-cquiz')) {
        if (cqTimerInt) { clearInterval(cqTimerInt); cqTimerInt = null; }
        document.getElementById('student-custom-quiz-modal')?.classList.add('hidden');
      } else if (t.closest('#btn-start-cquiz')) {
        startCq();
      } else if (t.closest('#btn-cquiz-next')) {
        cqIdx++;
        renderCqStep();
      } else if (t.closest('#btn-cquiz-reset') || t.closest('#btn-cquiz-restart')) {
        if (cqTimerInt) { clearInterval(cqTimerInt); cqTimerInt = null; }
        document.getElementById('cquiz-runner')?.classList.add('hidden');
        document.getElementById('cquiz-result')?.classList.add('hidden');
        document.getElementById('cquiz-setup')?.classList.remove('hidden');
      } else if (t.closest('#btn-nav-prefs')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        document.getElementById('student-prefs-modal')?.classList.remove('hidden');
        updateStorageMeter();
        loadReminderUI();
      } else if (t.closest('#btn-close-prefs')) {
        document.getElementById('student-prefs-modal')?.classList.add('hidden');
      } else if (t.closest('#btn-prefs-font-dec')) {
        applyFontScale((Number(localStorage.getItem(FONT_KEY)) || 100) - 5);
      } else if (t.closest('#btn-prefs-font-inc')) {
        applyFontScale((Number(localStorage.getItem(FONT_KEY)) || 100) + 5);
      } else if (t.closest('#btn-font-reset')) {
        applyFontScale(100);
      } else if (t.closest('#btn-save-daily-rem')) {
        saveReminder();
      }
    });
  })();
  