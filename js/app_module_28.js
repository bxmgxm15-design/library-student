
  (function(){
    const ACT_KEY = 'nursing_task_verified_act_v1';

    function dayKey() {
      try {
        return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Damascus' }).format(new Date());
      } catch {
        return new Date().toISOString().slice(0, 10);
      }
    }
    function weekKey() {
      const d = new Date();
      const tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
      const dayNum = tmp.getUTCDay() || 7;
      tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
      const wk = Math.ceil((((tmp - yearStart) / 86400000) + 1) / 7);
      return tmp.getUTCFullYear() + '-W' + String(wk).padStart(2, '0');
    }

    function readAct() {
      try { return JSON.parse(localStorage.getItem(ACT_KEY) || '{}') || {}; } catch { return {}; }
    }
    function writeAct(obj) {
      try { localStorage.setItem(ACT_KEY, JSON.stringify(obj)); } catch {}
    }

    function detectReq(taskText) {
      const t = String(taskText || '').toLowerCase();
      if (t.includes('اختبار تجريبي') || t.includes('امتحان تجريبي') || t.includes('محاكاة امتحان') || t.includes('اختبار شامل') || t.includes('اجتياز اختبار') || t.includes('اختبار نهائي')) {
        return { key: 'mock_exam', label: 'الاختبار التجريبي', cond: 'أنهِ الاختبار التجريبي ليُحتسب تلقائياً', go: () => { document.getElementById('btn-nav-tools')?.click(); setTimeout(() => document.querySelector('[data-tool-tab="mock"]')?.click(), 90); } };
      }
      if (t.includes('اختبار سريع') || t.includes('كويز') || t.includes('سؤال امتحاني')) {
        return { key: 'quick_quiz', label: 'الاختبار السريع', cond: 'أجب عن أسئلة الاختبار السريع ليُحتسب تلقائياً', go: () => (document.getElementById('btn-nav-custom-quiz') || document.getElementById('btn-nav-10m-rand'))?.click() };
      }
      if (t.includes('عشوائي')) {
        return { key: 'random_q', label: 'سؤال عشوائي', cond: 'أجب عن السؤال العشوائي ليُحتسب تلقائياً', go: () => document.getElementById('btn-nav-10m-rand')?.click() };
      }
      if (t.includes('السؤال اليومي') || t.includes('سؤال اليوم')) {
        return { key: 'daily_q', label: 'السؤال اليومي', cond: 'أجب عن السؤال اليومي ليُحتسب تلقائياً', go: () => document.getElementById('btn-home-go-more')?.click() };
      }
      if (t.includes('بطاق') || t.includes('فلاش')) {
        return { key: 'flashcards', label: 'بطاقات المراجعة', cond: 'راجع بطاقة واحدة على الأقل ليُحتسب تلقائياً', go: () => { document.getElementById('btn-nav-tools')?.click(); setTimeout(() => document.querySelector('[data-tool-tab="flashcards"]')?.click(), 90); } };
      }
      if (t.includes('قاموس') || t.includes('مصطلح')) {
        return { key: 'glossary', label: 'القاموس الطبي', cond: 'تصفّح أو ابحث في القاموس الطبي ليُحتسب تلقائياً', go: () => { document.getElementById('btn-nav-tools')?.click(); setTimeout(() => document.querySelector('[data-tool-tab="glossary"]')?.click(), 90); } };
      }
      if (t.includes('اختصار')) {
        return { key: 'abbr', label: 'الاختصارات الطبية', cond: 'افتح وتصفّح الاختصارات الطبية ليُحتسب تلقائياً', go: () => document.getElementById('btn-nav-abbr')?.click() };
      }
      if (t.includes('مخبر') || t.includes('تحاليل') || t.includes('تحليل') || t.includes('قيمة')) {
        return { key: 'labs', label: 'القيم المخبرية', cond: 'تصفّح القيم المخبرية ليُحتسب تلقائياً', go: () => document.getElementById('btn-nav-labs')?.click() };
      }
      if (t.includes('حالة سرير') || t.includes('قصة سرير') || t.includes('حالات')) {
        return { key: 'clinical_case', label: 'الحالات السريرية', cond: 'أجب عن حالة سريرية ليُحتسب تلقائياً', go: () => document.getElementById('btn-nav-cases')?.click() };
      }
      if (t.includes('دواء') || t.includes('أدوية') || t.includes('إسعاف')) {
        return { key: 'emg_meds', label: 'الأدوية الإسعافية', cond: 'تصفّح دواءً إسعافياً ليُحتسب تلقائياً', go: () => document.getElementById('btn-nav-emg-meds')?.click() };
      }
      if (t.includes('مهار')) {
        return { key: 'skills', label: 'المهارات السريرية', cond: 'راجع مهارة سريرية ليُحتسب تلقائياً', go: () => document.getElementById('btn-nav-skills')?.click() };
      }
      if (t.includes('apgar') || t.includes('وليد')) {
        return { key: 'apgar', label: 'مقياس APGAR', cond: 'طبّق تقييم APGAR ليُحتسب تلقائياً', go: () => document.getElementById('btn-nav-apgar')?.click() };
      }
      if (t.includes('ملاحظ')) {
        return { key: 'notes', label: 'ملاحظاتي الخاصة', cond: 'اكتب واحفظ ملاحظة ليُحتسب تلقائياً', go: () => document.getElementById('btn-nav-notes')?.click() };
      }
      if (t.includes('أخطاء') || t.includes('خطأ')) {
        return { key: 'wrong_bank', label: 'بنك أخطائي', cond: 'راجع بنك أخطائك ليُحتسب تلقائياً', go: () => document.getElementById('btn-open-wrong-bank')?.click() };
      }
      if (t.includes('24 ساع') || t.includes('مراجعة سريعة')) {
        return { key: 'cram', label: 'مراجعة آخر 24 ساعة', cond: 'ادخل لمراجعة آخر 24 ساعة ليُحتسب تلقائياً', go: () => document.getElementById('btn-nav-cram')?.click() };
      }
      if (t.includes('دليل') || t.includes('جيب') || t.includes('gcs')) {
        return { key: 'pocket', label: 'أدلة الجيب و GCS', cond: 'طبّق أدلة الجيب أو GCS ليُحتسب تلقائياً', go: () => document.getElementById('btn-nav-pocket')?.click() };
      }
      if (t.includes('مجتمع')) {
        return { key: 'community', label: 'المجتمعات الدراسية', cond: 'شارك في مجتمع دراسي ليُحتسب تلقائياً', go: () => document.getElementById('btn-nav-communities')?.click() };
      }
      if (t.includes('صديق') || t.includes('أصدقاء')) {
        return { key: 'friends', label: 'إنجازات الأصدقاء', cond: 'تفاعل مع الأصدقاء ليُحتسب تلقائياً', go: () => document.getElementById('btn-nav-friends-feed')?.click() };
      }
      if (t.includes('سؤال')) {
        return { key: 'random_q', label: 'سؤال عشوائي', cond: 'أجب عن سؤال ليُحتسب تلقائياً', go: () => document.getElementById('btn-nav-10m-rand')?.click() };
      }
      return { key: 'courses_study', label: 'السنوات الدراسية', cond: 'افتح مادة أو محاضرة من السنوات الدراسية ليُحتسب تلقائياً', go: () => document.getElementById('btn-nav-courses')?.click() };
    }

    function isVerified(actKey, period) {
      const store = readAct();
      const bucket = period === 'weekly' ? ('w_' + weekKey()) : ('d_' + dayKey());
      return Boolean(store[bucket] && store[bucket][actKey] > 0);
    }

    function toast(msg, kind) {
      const el = document.getElementById('v260-instant-toast');
      if (!el) return;
      el.textContent = msg;
      el.style.backgroundColor = kind === 'ok' ? 'rgba(5, 150, 105, 0.95)' : (kind === 'lock' ? 'rgba(180, 83, 9, 0.95)' : 'rgba(15, 23, 42, 0.92)');
      el.classList.remove('hidden');
      clearTimeout(window.__v260ToastTimer);
      window.__v260ToastTimer = setTimeout(() => {
        el.classList.add('hidden');
        el.style.backgroundColor = '';
      }, 2800);
    }

    function getActiveTab() {
      const w = document.querySelector('[data-stu-task-tab="weekly"]');
      if (w && w.className && w.className.includes('bg-white')) return 'weekly';
      return 'daily';
    }

    function decorateTaskButtons() {
      const list = document.getElementById('stu-tasks-list');
      if (!list) return;
      const tab = getActiveTab();
      list.querySelectorAll('[data-toggle-stu-task]').forEach(btn => {
        const txt = (btn.textContent || '').replace(/\s+/g, ' ').trim();
        const req = detectReq(txt);
        const ok = isVerified(req.key, tab);
        const chk = btn.querySelector('span');
        let badge = btn.querySelector('.v262-status-badge');
        if (!badge) {
          badge = document.createElement('div');
          badge.className = 'v262-status-badge';
          const textWrap = btn.querySelector('.min-w-0');
          if (textWrap) textWrap.appendChild(badge);
        }
        if (ok) {
          btn.classList.add('bg-emerald-50', 'border-emerald-300', 'text-emerald-900');
          btn.classList.remove('bg-white', 'border-slate-200', 'text-slate-800');
          if (chk) {
            chk.textContent = '✓';
            chk.className = 'w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black shrink-0 bg-emerald-600 text-white';
          }
          badge.innerHTML = '<span class="v262-verified-pill">✓ مكتملة وموثّقة</span>';
          btn.dataset.v262Verified = '1';
        } else {
          btn.classList.remove('bg-emerald-50', 'border-emerald-300', 'text-emerald-900');
          btn.classList.add('bg-white', 'border-slate-200', 'text-slate-800');
          if (chk) {
            chk.textContent = '🔒';
            chk.className = 'w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black shrink-0 bg-amber-50 border border-amber-300 text-amber-700';
          }
          badge.innerHTML = '<span class="v262-lock-pill">🔒 ' + req.cond + '</span>';
          btn.dataset.v262Verified = '0';
        }
      });

      // Update visible progress bar strictly from VERIFIED completed tasks
      const btns = list.querySelectorAll('[data-toggle-stu-task]');
      if (btns.length > 0) {
        let verifiedDone = 0;
        btns.forEach(b => { if (b.dataset.v262Verified === '1') verifiedDone++; });
        const pTxt = document.getElementById('stu-tasks-progress-txt');
        const pBar = document.getElementById('stu-tasks-progress-bar');
        if (pTxt) pTxt.textContent = verifiedDone + '/' + btns.length;
        if (pBar) pBar.style.width = Math.round((verifiedDone / btns.length) * 100) + '%';
      }
    }

    function recordVerifiedActivity(actKey) {
      if (!actKey) return;
      const store = readAct();
      const dB = 'd_' + dayKey();
      const wB = 'w_' + weekKey();
      if (!store[dB]) store[dB] = {};
      if (!store[wB]) store[wB] = {};
      const wasNewToday = !store[dB][actKey];
      store[dB][actKey] = (Number(store[dB][actKey]) || 0) + 1;
      store[wB][actKey] = (Number(store[wB][actKey]) || 0) + 1;
      writeAct(store);
      decorateTaskButtons();
      if (wasNewToday) {
        const list = document.getElementById('stu-tasks-list');
        if (list) {
          let matched = false;
          list.querySelectorAll('[data-toggle-stu-task]').forEach(btn => {
            const req = detectReq(btn.textContent || '');
            if (req.key === actKey) matched = true;
          });
          if (matched) {
            toast('🎉 أحسنت! تم استيفاء شرط المهمة وإنجازها تلقائياً.', 'ok');
            if (typeof window.v25FireConfetti === 'function') window.v25FireConfetti();
            if (typeof window.v25Sfx === 'function') setTimeout(() => window.v25Sfx('correct', 3), 0);
          }
        }
      }
    }
    window.v262MarkTaskActivity = recordVerifiedActivity;

    // 1. STRICT BLOCK: Prevent manual toggling of unverified tasks & redirect straight to task condition
    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      const taskBtn = t.closest('[data-toggle-stu-task]');
      if (taskBtn) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        const txt = (taskBtn.textContent || '').replace(/\s+/g, ' ').trim();
        const req = detectReq(txt);
        const tab = getActiveTab();
        if (isVerified(req.key, tab)) {
          toast('✓ هذه المهمة مكتملة وموثّقة بنجاح!', 'ok');
        } else {
          document.getElementById('student-tasks-modal')?.classList.add('hidden');
          document.getElementById('view-home')?.classList.add('hidden');
          try { req.go(); } catch {}
          toast('🔒 ' + req.cond, 'lock');
        }
        return;
      }

      // Refresh lock badges when opening tasks modal or switching tabs
      if (t.closest('#btn-nav-tasks') || t.closest('#btn-home-go-tasks') || t.closest('[data-stu-task-tab]')) {
        setTimeout(decorateTaskButtons, 80);
        setTimeout(decorateTaskButtons, 280);
      }

      // ---- REAL ACTIVITY TRACKERS (Only fired on actual interaction!) ----
      // Mock exam submission / answering inside mock tab
      if (t.closest('#btn-submit-mock, #mock-submit-btn, [data-mock-submit], .mock-finish-btn')) {
        recordVerifiedActivity('mock_exam');
      }
      if (t.closest('[data-mock-opt], input[name^="mock-q-"], input[name^="mq_"]')) {
        // Count mock exam attempt when user actually answers a mock exam question
        const mockBox = t.closest('#tool-panel-mock, #mock-exam-container');
        if (mockBox) {
          window.__v262MockAnswers = (window.__v262MockAnswers || 0) + 1;
          if (window.__v262MockAnswers >= 3) recordVerifiedActivity('mock_exam');
        }
      }
      // Random question answered
      if (t.closest('[data-rand-opt], [data-10m-opt], #rand-q-options button')) {
        recordVerifiedActivity('random_q');
      }
      // Daily question answered
      if (t.closest('[data-v259-dq-opt], [data-v258-dq-opt]')) {
        recordVerifiedActivity('daily_q');
      }
      // Clinical case answered
      if (t.closest('[data-case-opt], #clinical-case-options button, [data-v25-case-opt]')) {
        recordVerifiedActivity('clinical_case');
      }
      // Custom quick quiz finished/answered
      if (t.closest('[data-cq-opt], #cq-submit-btn, #btn-cq-finish')) {
        recordVerifiedActivity('quick_quiz');
      }
      // Flashcards flipped
      if (t.closest('#flashcard-box, .flashcard-flip, [data-fc-flip], #btn-fc-flip, #btn-fc-next')) {
        recordVerifiedActivity('flashcards');
      }
      // APGAR scored
      if (t.closest('[data-apgar-score], [data-apgar-item], .apgar-btn')) {
        recordVerifiedActivity('apgar');
      }
      // Emergency meds / skills / pocket / cram / wrong bank / labs / abbr interactions
      if (t.closest('#emg-meds-list > *, [data-emg-med]')) recordVerifiedActivity('emg_meds');
      if (t.closest('#skills-list > *, [data-skill-item], [data-skill-toggle]')) recordVerifiedActivity('skills');
      if (t.closest('#pocket-modal button, [data-gcs-score]')) recordVerifiedActivity('pocket');
      if (t.closest('#wrong-bank-list button, [data-wrong-opt]')) recordVerifiedActivity('wrong_bank');
      if (t.closest('#btn-save-note, #btn-add-note')) recordVerifiedActivity('notes');
      if (t.closest('#btn-nav-cram')) recordVerifiedActivity('cram');
      if (t.closest('#btn-nav-labs')) recordVerifiedActivity('labs');
      if (t.closest('#btn-nav-abbr')) recordVerifiedActivity('abbr');
      if (t.closest('#btn-nav-communities') || t.closest('#comm-chat-form button[type="submit"]')) recordVerifiedActivity('community');
      if (t.closest('[data-like-post]') || t.closest('#soc-room-send')) recordVerifiedActivity('friends');
      // Studying a subject/lecture inside #view-courses
      if (t.closest('#view-courses [data-subject-id], #view-courses [data-lecture-id], #view-courses a[href]')) {
        recordVerifiedActivity('courses_study');
      }
    }, true);

    // Track glossary search input
    document.addEventListener('input', (e) => {
      const t = e.target; if (!t) return;
      if ((t.id && t.id.includes('glossary')) && String(t.value || '').trim().length >= 2) {
        recordVerifiedActivity('glossary');
      }
    }, true);

    // Observe dynamic re-renders of #stu-tasks-list so badges stay accurate
    function init() {
      const list = document.getElementById('stu-tasks-list');
      if (list && typeof MutationObserver !== 'undefined') {
        const obs = new MutationObserver(() => {
          clearTimeout(window.__v262DecorTimer);
          window.__v262DecorTimer = setTimeout(decorateTaskButtons, 20);
        });
        obs.observe(list, { childList: true });
      }
      setTimeout(decorateTaskButtons, 300);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();
  