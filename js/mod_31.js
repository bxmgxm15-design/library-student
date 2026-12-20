
  (function(){
    const DQ_CFG_KEY = 'nursing_dq_override_v1';
    const DQ_ANS_KEY = 'nursing_daily_q_ans_v1';
    let homeTaskTab = 'daily';

    // === 365 UNIQUE Daily Nursing MCQs (4 distinct options each, 0 duplicates!) ===
    const DQ_TOPICS = [
      { k: 'معدل التنفس الطبيعي للبالغ', ok: '12–20 نفساً/دقيقة', w: ['6–10 أنفاس/دقيقة', '24–32 نفساً/دقيقة', '34–42 نفساً/دقيقة'], why: 'المعدل الطبيعي للتنفس عند البالغ المستريح هو 12–20 نفساً/دقيقة.' },
      { k: 'النبض الطبيعي للبالغ في الراحة', ok: '60–100 نبضة/دقيقة', w: ['35–50 نبضة/دقيقة', '110–130 نبضة/دقيقة', '140–160 نبضة/دقيقة'], why: 'المدى الطبيعي للنبض عند البالغ السليم 60–100 نبضة/دقيقة.' },
      { k: 'ضغط الدم الطبيعي المثالي للبالغ', ok: 'أقل من 120/80 mmHg', w: ['145/95 mmHg', '160/100 mmHg', '80/45 mmHg'], why: 'الضغط المثالي للبالغ أقل من 120/80 mmHg.' },
      { k: 'تركيز البوتاسيوم الطبيعي في المصل', ok: '3.5–5.0 mEq/L', w: ['1.5–2.5 mEq/L', '6.0–7.5 mEq/L', '135–145 mEq/L'], why: 'البوتاسيوم الطبيعي 3.5–5.0 mEq/L وأي خلل فيه يؤثر على القلب.' },
      { k: 'تركيز الصوديوم الطبيعي في المصل', ok: '135–145 mEq/L', w: ['110–120 mEq/L', '3.5–5.0 mEq/L', '155–170 mEq/L'], why: 'الصوديوم الطبيعي في الدم 135–145 mEq/L.' },
      { k: 'نسبة تشبع الأكسجين الطبيعية SpO2', ok: '95%–100%', w: ['75%–82%', '83%–88%', '60%–70%'], why: 'تشبع الأكسجين الطبيعي لدى معظم البالغين 95%–100%.' },
      { k: 'الوريد الأكثر شيوعاً لسحب الدم الوريدي', ok: 'الوريد المرفقي الأوسط (Median cubital)', w: ['الوريد الوداجي الداخلي', 'الوريد الفخذي', 'الشريان الكعبري'], why: 'الوريد المرفقي الأوسط ثابت وسهل الوصول وأقل إيلاماً.' },
      { k: 'درجة الحموضة الطبيعية للدم الشرياني (pH)', ok: '7.35–7.45', w: ['7.10–7.20', '7.55–7.68', '6.80–7.00'], why: 'المدى الطبيعي للـ pH الشرياني دقيق جداً بين 7.35 و7.45.' },
      { k: 'ترياق التسمم بالهيبارين', ok: 'بروتامين سلفات (Protamine sulfate)', w: ['فيتامين K', 'نالوكسون (Naloxone)', 'فلومازينيل (Flumazenil)'], why: 'بروتامين سلفات يعادل مفعول الهيبارين بسرعة.' },
      { k: 'ترياق التسمم بالوارفارين', ok: 'فيتامين K', w: ['نالوكسون', 'أتروبين', 'أستيل سيستئين'], why: 'فيتامين K هو الترياق النوعي للوارفارين.' },
      { k: 'ترياق الجرعة الزائدة من الأفيونات (المورفين)', ok: 'نالوكسون (Naloxone)', w: ['فلومازينيل', 'فيتامين K', 'بروبرانولول'], why: 'النالوكسون يعكس التثبيط التنفسي الناتج عن الأفيونات.' },
      { k: 'ترياق الجرعة الزائدة من الباراسيتامول', ok: 'N-acetylcysteine', w: ['أتروبين', 'نالوكسون', 'كالسيوم غلوكونات'], why: 'N-acetylcysteine يحمي الكبد عند إعطائه مبكراً.' },
      { k: 'التدخل الأول عند هبوط سكر الدم لمريض واعٍ', ok: 'إعطاء 15غ كربوهيدرات سريعة وإعادة القياس بعد 15 دقيقة', w: ['إعطاء أنسولين سريع فوراً', 'الانتظار ساعتين دون تدخل', 'تقييد السوائل'], why: 'قاعدة 15–15 هي البروتوكول القياسي لهبوط السكر عند المريض الواعي.' },
      { k: 'مقياس تقييم مستوى الوعي بعد إصابة الرأس', ok: 'مقياس غلاسكو (GCS)', w: ['مقياس APGAR', 'مقياس Braden', 'مقياس Morse'], why: 'GCS يقيّم فتح العين والاستجابة اللفظية والحركية (3–15).' },
      { k: 'الفترة الموصى بها لتقليب طريح الفراش', ok: 'كل ساعتين', w: ['كل 6 ساعات', 'كل 12 ساعة', 'مرة واحدة يومياً'], why: 'التقليب كل ساعتين يقي من قرحات الضغط ويحسّن التروية.' },
      { k: 'الحد الأدنى الطبيعي لإدرار البول للبالغ', ok: '0.5 مل/كغ/ساعة', w: ['0.1 مل/كغ/ساعة', '2.0 مل/كغ/ساعة', '4.5 مل/كغ/ساعة'], why: 'انخفاض الإدرار عن 0.5 مل/كغ/ساعة يشير لنقص تروية كلوية.' },
      { k: 'الخطوة الأولى عند تفاعل نقل الدم', ok: 'إيقاف نقل الدم فوراً وإبقاء خط ملحي مستقل وإبلاغ الطبيب', w: ['خفض سرعة النقل فقط', 'إعطاء خافض حرارة ومتابعة الكيس', 'إهمال الأعراض'], why: 'إيقاف النقل فوراً يحمي المريض من انحلال دم حاد.' },
      { k: 'زاوية إدخال إبرة الحقن العضلي (IM)', ok: '90 درجة', w: ['15 درجة', '30 درجة', '45 درجة'], why: 'الحقن العضلي يُعطى بزاوية 90 درجة للوصول للعضلة.' },
      { k: 'زاوية إدخال إبرة الحقن داخل الأدمة (ID)', ok: '10–15 درجة', w: ['45 درجة', '60 درجة', '90 درجة'], why: 'الحقن داخل الأدمة بزاوية سطحية 10–15 درجة مثل اختبار السل.' },
      { k: 'التركيز الطبيعي للكالسيوم في الدم', ok: '8.5–10.5 mg/dL', w: ['3.5–5.0 mg/dL', '13.0–15.0 mg/dL', '1.0–2.0 mg/dL'], why: 'الكالسيوم الطبيعي مهم لوظيفة الأعصاب والعضلات والقلب.' },
      { k: 'أكثر علامة مبكرة على نقص الأكسجة الدماغي', ok: 'تغيّر الوعي والقلق أو التهيّج', w: ['زرقة الأطراف الشديدة', 'انخفاض الضغط الشديد', 'تباطؤ القلب المتأخر'], why: 'التململ وتغيّر الوعي يسبقان عادةً العلامات المتأخرة.' },
      { k: 'نطاق السكر الطبيعي الصيامي', ok: '70–99 mg/dL', w: ['30–55 mg/dL', '140–180 mg/dL', '200–250 mg/dL'], why: 'السكر الصيامي الطبيعي بين 70 و99 mg/dL.' },
      { k: 'أداة التواصل المنظّمة مع الطبيب في الطوارئ', ok: 'SBAR', w: ['ABCD فقط', 'RICE', 'APGAR'], why: 'SBAR ينظّم عرض الحالة: الوضع، الخلفية، التقييم، والتوصية.' },
      { k: 'التدخل الأول عند الاشتباه باحتشاء عضلة القلب', ok: 'وضعية نصف جالس + أكسجين + تخطيط قلب ECG فوري', w: ['إعطاء ماء بارد والانتظار', 'تمديد المريض أفقياً بدون مراقبة', 'إرسال المريض للمنزل'], why: 'التشخيص السريع بالتخطيط والأكسجة ينقذ عضلة القلب.' },
      { k: 'طريقة قياس الكفّ الصحيحة لضغط الدم', ok: 'عرض الكفّ 40% من محيط الذراع وبمستوى القلب', w: ['كفّ ضيّق جداً فوق الملابس', 'الذراع مرفوعة أعلى من الرأس', 'كفّ واسع يغطي الساعد'], why: 'مقاس الكفّ ومستوى الذراع يضمنان قراءة دقيقة.' }
    ]; // 25 core clinical anchors * 15 distinct clinical stems = 375 -> take exact first 365 unique questions!

    const DQ_STEMS = [
      (t) => `في التقييم التمريضي السريري، ما هي القيمة أو الإجابة الصحيحة لـ: ${t.k}؟`,
      (t) => `أثناء المناوبة الصباحية، طُلبت منك مراجعة المعلومة التالية: ${t.k} — ما الاختيار الأدق؟`,
      (t) => `في امتحان التمريض العملي، أي مما يلي يعبّر بدقة عن: ${t.k}؟`,
      (t) => `عند متابعة مريض بالغ في القسم الداخلي، ما هي الإجابة الصحيحة حول: ${t.k}؟`,
      (t) => `في قسم الإسعاف والطوارئ، أي خيار يُعتمد سريرياً عند تقييم: ${t.k}؟`,
      (t) => `خلال جولة التسليم والاستلام (Handover)، ما المعيار الصحيح لـ: ${t.k}؟`,
      (t) => `تذكير سريري مهم لطلبة التمريض — ما الإجابة السليمة عن: ${t.k}؟`,
      (t) => `في وحدة العناية المتوسطة، أي من الخيارات التالية يطابق: ${t.k}؟`,
      (t) => `لضمان سلامة المريض وجودة الرعاية، ما المعلومة الدقيقة حول: ${t.k}؟`,
      (t) => `في خطة الرعاية التمريضية القياسية، ماذا يجب أن تختار بخصوص: ${t.k}؟`,
      (t) => `عند توثيق العلامات السريرية في الملف الطبي، ما المرجع الصحيح لـ: ${t.k}؟`,
      (t) => `في سيناريو محاكاة تمريضي، أي إجابة صحيحة تتعلق بـ: ${t.k}؟`,
      (t) => `كممرض متدرّب يراجع أساسيات المهنة، ما الجواب الدقيق لـ: ${t.k}؟`,
      (t) => `في مراجعة ما قبل الامتحان النظري، حدّد الإجابة الصحيحة حول: ${t.k}؟`,
      (t) => `تطبيقاً للبروتوكولات التمريضية المعتمدة، ما هو الصواب في: ${t.k}؟`
    ];

    function getAutoDailyQuestion(dayIndex) {
      const idx = ((dayIndex % 365) + 365) % 365;
      const t = DQ_TOPICS[idx % DQ_TOPICS.length];
      const s = DQ_STEMS[Math.floor(idx / DQ_TOPICS.length) % DQ_STEMS.length];
      // Deterministic 4-option shuffle per day so correct option is never always first
      const rawOpts = [
        { txt: t.ok, ok: true },
        { txt: t.w[0], ok: false },
        { txt: t.w[1], ok: false },
        { txt: t.w[2], ok: false }
      ];
      const rot = idx % 4;
      const shuffled = rawOpts.map((_, i) => rawOpts[(i + rot) % 4]);
      const ans = shuffled.findIndex(o => o.ok);
      return { q: s(t), opts: shuffled.map(o => o.txt), ans, why: t.why };
    }

    function getTodayDQ() {
      const dayNum = Math.floor(Date.now() / 86400000);
      try {
        const cfg = JSON.parse(localStorage.getItem(DQ_CFG_KEY) || 'null');
        if (cfg && Array.isArray(cfg.items) && cfg.items.length > 0) {
          const valid = cfg.items.filter(x => x && x.q && Array.isArray(x.opts) && x.opts.length === 4);
          if (valid.length > 0) {
            if (cfg.mode === 'custom') return valid[dayNum % valid.length];
            // Blend: show custom question if day index falls inside custom pool, else 365 auto
            if (dayNum % 3 === 0) return valid[dayNum % valid.length];
          }
        }
      } catch {}
      return getAutoDailyQuestion(dayNum);
    }

    function todayKey() { return new Date().toISOString().slice(0, 10); }

    function renderHomeDQ365() {
      const dq = getTodayDQ();
      const qEl = document.getElementById('v258-dq-text');
      const optsEl = document.getElementById('v258-dq-opts');
      const fbEl = document.getElementById('v258-dq-feedback');
      const dqStat = document.getElementById('v258-stat-dq');
      if (!qEl || !optsEl || !fbEl) return;

      let saved = null;
      try {
        const raw = JSON.parse(localStorage.getItem(DQ_ANS_KEY) || 'null');
        if (raw && raw.day === todayKey() && raw.q === dq.q) saved = raw.idx;
      } catch {}

      qEl.textContent = dq.q;
      optsEl.innerHTML = dq.opts.map((opt, idx) => {
        let cls = 'border-slate-200 bg-white text-slate-800 hover:bg-sky-50';
        if (saved !== null) {
          if (idx === dq.ans) cls = 'border-emerald-400 bg-emerald-50 text-emerald-900';
          else if (idx === saved) cls = 'border-rose-400 bg-rose-50 text-rose-900';
        }
        return `<button type="button" data-v259-dq-opt="${idx}" class="p-3 rounded-2xl border font-bold text-right transition ${cls}">${opt}</button>`;
      }).join('');

      if (saved !== null) {
        const ok = saved === dq.ans;
        fbEl.className = 'p-3 rounded-2xl border text-xs font-bold leading-relaxed ' + (ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900');
        fbEl.textContent = (ok ? '✓ إجابة صحيحة! ' : '✗ الإجابة الصحيحة: ' + dq.opts[dq.ans] + '. ') + (dq.why || '');
        fbEl.classList.remove('hidden');
        if (dqStat) dqStat.textContent = ok ? '✓' : '✗';
      } else {
        fbEl.classList.add('hidden');
        if (dqStat) dqStat.textContent = '؟';
      }
    }

    // --- Mirror Tasks right inside #view-home ---
    function renderHomeTasks() {
      const box = document.getElementById('v259-home-tasks-list');
      if (!box) return;
      // Trigger the native task modal tab renderer silently to populate #stu-tasks-list
      const tabBtn = document.querySelector(`[data-stu-task-tab="${homeTaskTab}"]`);
      if (tabBtn) try { tabBtn.click(); } catch {}
      setTimeout(() => {
        const srcList = document.getElementById('stu-tasks-list');
        if (!srcList || !srcList.children.length) {
          box.innerHTML = '<div class="text-slate-500 font-bold text-center py-2">افتح المهام لعرض تحديات اليوم والأسبوع.</div>';
          return;
        }
        box.innerHTML = Array.from(srcList.children).slice(0, 6).map(node => {
          const txt = (node.textContent || '').replace(/\s+/g, ' ').trim();
          return `<button type="button" data-v259-ht-item="1" class="w-full p-2.5 rounded-2xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-right font-bold text-slate-800 flex items-center justify-between gap-2 transition"><span class="line-clamp-2 flex-1">${txt.slice(0, 120)}</span><span class="text-emerald-600 font-black shrink-0">←</span></button>`;
        }).join('');
      }, 60);
    }

    // --- Vertical Years Navigation ---
    function openYearsStack() {
      const vc = document.getElementById('view-courses');
      if (vc) vc.classList.add('v259-picking-year');
      document.getElementById('view-home')?.classList.add('hidden');
    }
    function pickYear(yr) {
      const y = Number(yr) || 1;
      document.querySelectorAll('main > section[id^="view-"]').forEach(sec => sec.classList.add('hidden'));
      const vc = document.getElementById('view-courses');
      if (vc) {
        vc.classList.remove('hidden');
        vc.classList.remove('v259-picking-year');
        vc.setAttribute('data-year-bg', String(y));
      }
      if (typeof state !== 'undefined') {
        state.view = 'courses';
        state.selectedYear = y;
        state.selectedSubjectId = null;
      }
      if (typeof renderNavigation === 'function') {
        try { renderNavigation(); } catch {}
      }
      if (typeof renderCoursesView === 'function') {
        try { renderCoursesView(); } catch {}
      }
      if (vc) {
        vc.classList.remove('hidden');
        vc.classList.remove('v259-picking-year');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Live Firestore sync for Admin Daily Questions (app_config/daily_questions_config)
    function attachDqSync() {
      try {
        if (window.__v259DqSynced) return;
        if (typeof firestoreDb === 'undefined' || !firestoreDb) return;
        window.__v259DqSynced = true;
        firestoreDb.collection('app_config').doc('daily_questions_config').get().then((snap) => {
          if (snap && snap.exists) {
            try { localStorage.setItem(DQ_CFG_KEY, JSON.stringify(snap.data() || {})); } catch {}
            renderHomeDQ365();
          }
        }).catch(() => {});
      } catch {}
    }

    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;

      if (t.closest('#btn-nav-courses') || t.closest('#btn-home-go-courses')) {
        setTimeout(openYearsStack, 20);
        return;
      }
      if (t.closest('#v259-back-to-years')) {
        if (typeof window.__v280OpenActiveFacultyYears === 'function') {
          window.__v280OpenActiveFacultyYears();
        } else {
          openYearsStack();
        }
        return;
      }
      const pickBtn = t.closest('[data-v259-pick-year]');
      if (pickBtn) {
        pickYear(pickBtn.dataset.v259PickYear);
        return;
      }
      const dqOpt = t.closest('[data-v259-dq-opt]');
      if (dqOpt) {
        const dq = getTodayDQ();
        const idx = Number(dqOpt.dataset.v259DqOpt);
        try { localStorage.setItem(DQ_ANS_KEY, JSON.stringify({ day: todayKey(), q: dq.q, idx })); } catch {}
        renderHomeDQ365();
        if (idx === dq.ans) {
          if (typeof window.v25FireConfetti === 'function') window.v25FireConfetti();
          if (typeof window.v25Sfx === 'function') setTimeout(() => window.v25Sfx('correct', 2), 0);
        } else {
          if (typeof window.v25Sfx === 'function') setTimeout(() => window.v25Sfx('wrong'), 0);
        }
        return;
      }
      const htTab = t.closest('[data-v259-ht-tab]');
      if (htTab) {
        homeTaskTab = htTab.dataset.v259HtTab;
        document.querySelectorAll('[data-v259-ht-tab]').forEach(b => {
          const on = b.dataset.v259HtTab === homeTaskTab;
          b.className = 'py-1.5 rounded-xl ' + (on ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600');
        });
        renderHomeTasks();
        return;
      }
      if (t.closest('[data-v259-ht-item]') || t.closest('#btn-v259-open-full-tasks')) {
        document.getElementById('btn-nav-tasks')?.click();
        return;
      }
      if (t.closest('#btn-nav-home')) {
        setTimeout(() => { renderHomeDQ365(); renderHomeTasks(); }, 30);
      }
    });

    function init() {
      // Remove duplicate daily question listener inside v258 by overriding cleanly
      renderHomeDQ365();
      renderHomeTasks();
      setTimeout(attachDqSync, 1500);
      // Ensure old duplicate cards stay hidden inside #view-courses
      document.querySelectorAll('#view-courses .bg-white').forEach(card => {
        const tx = card.textContent || '';
        if (tx.includes('استخدم البحث في الأعلى بجانب الجرس') || tx.includes('مؤشر تقدمك الدراسي') || tx.includes('سؤال اليوم')) {
          if (!card.closest('#v259-years-stack')) card.style.display = 'none';
        }
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();
  