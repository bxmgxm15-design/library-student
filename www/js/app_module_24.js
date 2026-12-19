
  (function(){
    const DQ_ANS_KEY = 'nursing_daily_q_ans_v1';
    const DAILY_QUESTIONS = [
      { q: 'ما هو المعدل الطبيعي للتنفس عند البالغ السليم في حالة الراحة؟', opts: ['8–10 أنفاس/دقيقة', '12–20 نفساً/دقيقة', '24–30 نفساً/دقيقة', '32–40 نفساً/دقيقة'], ans: 1, why: 'معدل التنفس الطبيعي للبالغ هو 12–20 نفساً/دقيقة، وارتفاعه أول علامة مبكرة على التدهور السريري.' },
      { q: 'مريض سكري واعٍ يعاني من رجفة وتعرّق بارد وسكره 52 mg/dL، ما التدخّل الأول؟', opts: ['إعطاء أنسولين سريع', 'تطبيق قاعدة 15–15 بكربوهيدرات سريعة فموياً', 'إعطاء محلول ملحي فقط', 'الانتظار ساعة وإعادة القياس'], ans: 1, why: 'للمريض الواعي مع هبوط سكر الدم (<70 mg/dL) تُعطى 15غ كربوهيدرات سريعة ثم يُعاد القياس بعد 15 دقيقة.' },
      { q: 'أي مقياس يُستخدم لتقييم مستوى الوعي عند مريض إصابة الرأس؟', opts: ['مقياس APGAR', 'مقياس غلاسكو (GCS)', 'مقياس Braden', 'مقياس الألم البصري'], ans: 1, why: 'مقياس غلاسكو (GCS) يقيّم فتح العين، الاستجابة اللفظية، والحركية بدرجة من 3 إلى 15.' },
      { q: 'كل كم ساعة يُنصح بتغيير وضعية المريض طريح الفراش للوقاية من قرحات الضغط؟', opts: ['كل 6 ساعات', 'كل 4 ساعات', 'كل ساعتين', 'مرة يومياً'], ans: 2, why: 'التقليب كل ساعتين يحافظ على التروية ويقلل خطر تقرحات الضغط بشكل فعال.' },
      { q: 'ما أول إجراء تمريضي عند الاشتباه بتفاعل نقل دم (حمى وقشعريرة)؟', opts: ['خفض سرعة النقل فقط', 'إيقاف نقل الدم فوراً وإبقاء خط ملحي مستقل وإبلاغ الطبيب', 'إعطاء خافض حرارة ومتابعة النقل', 'سحب الكيس وإلقاؤه فوراً'], ans: 1, why: 'يجب إيقاف نقل الدم فوراً عند أي علامة تفاعل، والحفاظ على خط ملحي مستقل، وإبلاغ الطبيب وبنك الدم.' },
      { q: 'أي اضطراب كهرلي يرتبط غالباً بموجات T مؤنّفة (Peaked T Waves) على تخطيط القلب؟', opts: ['نقص الصوديوم', 'ارتفاع البوتاسيوم', 'نقص الكالسيوم', 'ارتفاع المغنيسيوم'], ans: 1, why: 'ارتفاع البوتاسيوم (Hyperkalemia) يُظهر موجات T مؤنّفة ويستدعي تدخلاً سريعاً لحماية القلب.' },
      { q: 'ما الحد الأدنى الطبيعي لإدرار البول عند البالغ كدليل على تروية كلوية جيدة؟', opts: ['0.1 مل/كغ/ساعة', '0.5 مل/كغ/ساعة', '2.5 مل/كغ/ساعة', '5 مل/كغ/ساعة'], ans: 1, why: 'إدرار البول أقل من 0.5 مل/كغ/ساعة عند البالغين علامة تستدعي التقييم العاجل للتروية.' }
    ];

    function todayKey() { return new Date().toISOString().slice(0, 10); }
    function getActDays() {
      try {
        const log = JSON.parse(localStorage.getItem('nursing_activity_log_v1') || '{}') || {};
        return Math.max(1, Object.values(log).filter(v => Number(v) > 0).length);
      } catch { return 1; }
    }

    // --- 1. View Switching for #view-home ---
    function showHomeView() {
      document.querySelectorAll('main > section[id^="view-"]').forEach(sec => sec.classList.add('hidden'));
      const home = document.getElementById('view-home');
      if (home) home.classList.remove('hidden');
      const yb = document.getElementById('student-years-bar');
      if (yb) yb.classList.add('v252-hidden-bar');
      document.getElementById('student-nav-menu')?.classList.add('hidden');
      renderHomeWidgets();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.v258ShowHomeView = showHomeView;

    function showCoursesViewClean() {
      const home = document.getElementById('view-home');
      if (home) home.classList.add('hidden');
      const cBtn = document.getElementById('btn-nav-courses');
      if (cBtn) cBtn.click();
    }

    // --- 2. Render Progress & Daily Question inside #view-home ---
    function renderHomeWidgets() {
      const days = getActDays();
      const pct = Math.min(100, Math.max(15, Math.round((days / 30) * 100)));
      const bar = document.getElementById('v258-prog-bar');
      const dEl = document.getElementById('v258-stat-days');
      const pEl = document.getElementById('v258-stat-pct');
      const lvEl = document.getElementById('v258-prog-level');
      if (bar) bar.style.width = pct + '%';
      if (dEl) dEl.textContent = String(days);
      if (pEl) pEl.textContent = pct + '%';
      if (lvEl) lvEl.textContent = days >= 14 ? 'نخبة متميزة 🏆' : days >= 7 ? 'متفوّق ⭐' : days >= 3 ? 'مثابر 🔥' : 'مبتدئ طموح';

      // Daily Question
      const dayIdx = Math.floor(Date.now() / 86400000) % DAILY_QUESTIONS.length;
      const dq = DAILY_QUESTIONS[dayIdx];
      const qEl = document.getElementById('v258-dq-text');
      const optsEl = document.getElementById('v258-dq-opts');
      const fbEl = document.getElementById('v258-dq-feedback');
      const dqStat = document.getElementById('v258-stat-dq');
      if (!qEl || !optsEl || !fbEl) return;

      let savedAns = null;
      try {
        const raw = JSON.parse(localStorage.getItem(DQ_ANS_KEY) || 'null');
        if (raw && raw.day === todayKey()) savedAns = raw.idx;
      } catch {}

      qEl.textContent = dq.q;
      optsEl.innerHTML = dq.opts.map((opt, idx) => {
        let cls = 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-sky-50';
        if (savedAns !== null) {
          if (idx === dq.ans) cls = 'border-emerald-400 bg-emerald-50 text-emerald-900';
          else if (idx === savedAns) cls = 'border-rose-400 bg-rose-50 text-rose-900';
        }
        return `<button type="button" data-v258-dq-opt="${idx}" class="p-3 rounded-2xl border font-bold text-right transition ${cls}">${opt}</button>`;
      }).join('');

      if (savedAns !== null) {
        const ok = savedAns === dq.ans;
        fbEl.className = 'p-3 rounded-2xl border text-xs font-bold leading-relaxed ' + (ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900');
        fbEl.textContent = (ok ? '✓ إجابة صحيحة! ' : '✗ الإجابة الصحيحة: ' + dq.opts[dq.ans] + '. ') + dq.why;
        fbEl.classList.remove('hidden');
        if (dqStat) dqStat.textContent = ok ? '✓' : '✗';
      } else {
        fbEl.classList.add('hidden');
        if (dqStat) dqStat.textContent = '؟';
      }
    }

    // --- 3. Task "Go to Challenge" Router ---
    let pendingChallengeAction = null;
    function resolveTaskDestination(text) {
      const t = String(text || '').toLowerCase();
      if (t.includes('اختبار تجريبي') || t.includes('امتحان تجريبي')) return { label: 'أدوات الطالب ← اختبار تجريبي', go: () => { document.getElementById('btn-nav-tools')?.click(); setTimeout(() => document.querySelector('[data-tool-tab="mock"]')?.click(), 60); } };
      if (t.includes('اختبار سريع') || t.includes('كويز') || t.includes('سؤال امتحاني')) return { label: 'اختبار سريع مخصص', go: () => document.getElementById('btn-nav-custom-quiz')?.click() };
      if (t.includes('بطاق')) return { label: 'أدوات الطالب ← بطاقات المراجعة', go: () => { document.getElementById('btn-nav-tools')?.click(); setTimeout(() => document.querySelector('[data-tool-tab="flashcards"]')?.click(), 60); } };
      if (t.includes('قاموس') || t.includes('مصطلح')) return { label: 'أدوات الطالب ← القاموس الطبي', go: () => { document.getElementById('btn-nav-tools')?.click(); setTimeout(() => document.querySelector('[data-tool-tab="glossary"]')?.click(), 60); } };
      if (t.includes('حاسب') || t.includes('جرع') || t.includes('وزن')) return { label: 'أدوات الطالب ← حاسبات تمريضية', go: () => { document.getElementById('btn-nav-tools')?.click(); setTimeout(() => document.querySelector('[data-tool-tab="calc"]')?.click(), 60); } };
      if (t.includes('اختصار')) return { label: 'الاختصارات الطبية', go: () => document.getElementById('btn-nav-abbr')?.click() };
      if (t.includes('مخبر') || t.includes('تحاليل') || t.includes('تحليل') || t.includes('قيمة')) return { label: 'القيم المخبرية', go: () => document.getElementById('btn-nav-labs')?.click() };
      if (t.includes('حالة سرير') || t.includes('قصة سرير') || t.includes('حالات')) return { label: 'الحالات السريرية السريعة', go: () => document.getElementById('btn-nav-cases')?.click() };
      if (t.includes('دواء') || t.includes('أدوية') || t.includes('إسعاف')) return { label: 'الأدوية الإسعافية', go: () => document.getElementById('btn-nav-emg-meds')?.click() };
      if (t.includes('عشوائي')) return { label: 'بنك الأسئلة العشوائية', go: () => document.getElementById('btn-nav-10m-rand')?.click() };
      if (t.includes('ملاحظ') || t.includes('تدوين') || t.includes('قاعدة ذهبية')) return { label: 'ملاحظاتي الخاصة', go: () => document.getElementById('btn-nav-notes')?.click() };
      if (t.includes('أخطاء') || t.includes('خطأ')) return { label: 'بنك أخطائي للمراجعة', go: () => document.getElementById('btn-open-wrong-bank')?.click() };
      if (t.includes('apgar') || t.includes('وليد')) return { label: 'مقياس APGAR التفاعلي', go: () => document.getElementById('btn-nav-apgar')?.click() };
      if (t.includes('مهار')) return { label: 'المهارات السريرية', go: () => document.getElementById('btn-nav-skills')?.click() };
      return { label: 'المواد الدراسية', go: () => showCoursesViewClean() };
    }

    function promptTaskChallenge(taskText) {
      const dest = resolveTaskDestination(taskText);
      const tEl = document.getElementById('v258-tc-title');
      const dEl = document.getElementById('v258-tc-dest');
      if (tEl) tEl.textContent = taskText;
      if (dEl) dEl.textContent = 'سيتم نقلك مباشرة إلى: ' + dest.label;
      pendingChallengeAction = dest.go;
      document.getElementById('v258-task-challenge-modal')?.classList.remove('hidden');
    }

    // --- 4. ZERO-SECOND REAL-TIME ACCOUNT SYNC (onSnapshot push, 0s polling delay!) ---
    function showSyncToast() {
      const el = document.getElementById('v258-sync-toast');
      if (!el) return;
      el.classList.remove('hidden');
      setTimeout(() => el.classList.add('hidden'), 2400);
    }
    function applyLiveProfilePatch(d, isFirst) {
      if (!d) return;
      let changed = false;
      try {
        const keys = ['nursing_student_profile_v1', 'nursing_student_profile', 'student_profile'];
        for (const k of keys) {
          const raw = localStorage.getItem(k);
          if (!raw) continue;
          const obj = JSON.parse(raw) || {};
          if (d.fullName && obj.fullName !== d.fullName) { obj.fullName = d.fullName; changed = true; }
          if (d.year && String(obj.year) !== String(d.year)) { obj.year = d.year; changed = true; }
          if (d.phone && obj.phone !== d.phone) { obj.phone = d.phone; changed = true; }
          if (d.studentId && obj.studentId !== d.studentId) { obj.studentId = d.studentId; changed = true; }
          localStorage.setItem(k, JSON.stringify(obj));
        }
        if (d.studentId) localStorage.setItem('nursing_student_id_v1', String(d.studentId));
        if (d.fullName) { const inp = document.getElementById('prof-fullname'); if (inp) inp.value = d.fullName; }
        if (d.year) { const sel = document.getElementById('prof-year'); if (sel) sel.value = String(d.year); }
        if (d.phone) { const ph = document.getElementById('prof-phone'); if (ph) ph.value = String(d.phone); }
        if (d.lastProfileEditAt === 0 || d.lastProfileEditAt === null) {
          localStorage.removeItem('nursing_last_profile_edit_v1');
        }
        const gTitle = document.getElementById('v25-greeting-title');
        if (d.fullName && gTitle) {
          const first = String(d.fullName).trim().split(' ')[0];
          gTitle.textContent = gTitle.textContent.replace(/،\s*[^👋]+/, `، ${first} `);
        }
        if (d.avatarPhoto) { localStorage.setItem('nursing_avatar_photo_v1', d.avatarPhoto); }
        if (d.avatarEmoji) { localStorage.setItem('nursing_avatar_emoji_v1', d.avatarEmoji); }
      } catch {}
      if (!isFirst && changed) showSyncToast();
    }

    function startZeroSecondAccountSync() {
      if (window.__v258SyncStarted) return;
      const devId = (() => { try { return localStorage.getItem('nursing_device_id_v1') || localStorage.getItem('nursing_student_device_id') || ''; } catch { return ''; } })();
      if (!devId || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      window.__v258SyncStarted = true;
      let firstA = true, firstB = true;
      try {
        firestoreDb.collection('student_profiles').doc(devId).onSnapshot((snap) => {
          if (snap && snap.exists) applyLiveProfilePatch(snap.data(), firstA);
          firstA = false;
        }, () => {});
      } catch {}
      try {
        firestoreDb.collection('public_profiles').doc(devId).onSnapshot((snap) => {
          if (snap && snap.exists) applyLiveProfilePatch(snap.data(), firstB);
          firstB = false;
        }, () => {});
      } catch {}
    }

    // --- Event Delegation ---
    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;

      if (t.closest('#btn-nav-home')) { showHomeView(); return; }
      if (t.closest('#btn-home-go-courses')) { showCoursesViewClean(); return; }
      if (t.closest('#btn-home-go-tasks')) { document.getElementById('btn-nav-tasks')?.click(); return; }
      if (t.closest('#btn-home-go-cases')) { document.getElementById('btn-nav-cases')?.click(); return; }
      if (t.closest('#btn-home-go-tools')) { document.getElementById('btn-nav-tools')?.click(); return; }
      if (t.closest('#btn-home-go-rand')) { document.getElementById('btn-nav-10m-rand')?.click(); return; }
      if (t.closest('#btn-home-go-profile')) { document.getElementById('btn-nav-profile')?.click(); return; }

      // Hide #view-home whenever user switches to any other nav section
      if (t.closest('#btn-nav-courses, #btn-nav-tools, #btn-nav-notifs, #btn-nav-designer')) {
        document.getElementById('view-home')?.classList.add('hidden');
      }

      // Daily question option click
      const dqOpt = t.closest('[data-v258-dq-opt]');
      if (dqOpt) {
        const idx = Number(dqOpt.dataset.v258DqOpt);
        const dayIdx = Math.floor(Date.now() / 86400000) % DAILY_QUESTIONS.length;
        const dq = DAILY_QUESTIONS[dayIdx];
        try { localStorage.setItem(DQ_ANS_KEY, JSON.stringify({ day: todayKey(), idx })); } catch {}
        renderHomeWidgets();
        if (idx === dq.ans) {
          if (typeof window.v25FireConfetti === 'function') window.v25FireConfetti();
          if (typeof window.v25Sfx === 'function') setTimeout(() => window.v25Sfx('correct', 2), 0);
        } else {
          if (typeof window.v25Sfx === 'function') setTimeout(() => window.v25Sfx('wrong'), 0);
        }
        return;
      }

      // Clicking a task row inside #stu-tasks-list opens "اذهب للتحدي" modal!
      const taskList = t.closest('#stu-tasks-list');
      if (taskList && !t.closest('button[data-claim-task], button.btn-claim-task')) {
        const row = t.closest('#stu-tasks-list > div, #stu-tasks-list > button, #stu-tasks-list > li');
        if (row) {
          const text = (row.textContent || '').replace(/\s+/g, ' ').trim();
          if (text && text.length >= 6) {
            promptTaskChallenge(text.slice(0, 140));
          }
        }
        return;
      }

      if (t.closest('#btn-v258-tc-cancel')) {
        pendingChallengeAction = null;
        document.getElementById('v258-task-challenge-modal')?.classList.add('hidden');
        return;
      }
      if (t.closest('#btn-v258-tc-confirm')) {
        document.getElementById('v258-task-challenge-modal')?.classList.add('hidden');
        document.getElementById('student-tasks-modal')?.classList.add('hidden');
        const go = pendingChallengeAction;
        pendingChallengeAction = null;
        if (typeof go === 'function') go();
      }
    });

    function init() {
      // Open Home Dashboard immediately on app load!
      showHomeView();
      setTimeout(startZeroSecondAccountSync, 600);
      setInterval(() => { if (!window.__v258SyncStarted) startZeroSecondAccountSync(); }, 1500);
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        try { window.lucide.createIcons(); } catch {}
      }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();
  