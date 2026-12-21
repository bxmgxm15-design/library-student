
  (function(){
    // 1) Smart Offline Cache for Subjects (auto-save when online, auto-restore notice)
    const OFFLINE_CACHE_KEY = 'nursing_offline_subjects_v1';
    window.saveOfflineSubjectsCache = function(subs) {
      try {
        if (!Array.isArray(subs) || !subs.length) return;
        const lite = subs.map(x => ({
          id: x.id, name: x.name, code: x.code, year: x.year, semester: x.semester,
          section: x.section, desc: x.desc, writtenSummary: x.writtenSummary,
          mcqs: x.mcqs || [], qaList: x.qaList || [], pages: (x.pages || []).slice(0, 60),
          hidden: x.hidden
        }));
        localStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), items: lite }));
      } catch {}
    };
    setTimeout(() => {
      try {
        if (typeof state !== 'undefined' && Array.isArray(state.subjects) && state.subjects.length) {
          window.saveOfflineSubjectsCache(state.subjects);
        } else if (!navigator.onLine) {
          const raw = JSON.parse(localStorage.getItem(OFFLINE_CACHE_KEY) || 'null');
          if (raw && Array.isArray(raw.items) && raw.items.length && typeof state !== 'undefined') {
            state.subjects = raw.items;
            if (typeof renderAll === 'function') renderAll();
            if (typeof showToast === 'function') showToast('تم تحميل ' + raw.items.length + ' مواد من الذاكرة المحلية (دون إنترنت)');
          }
        }
      } catch {}
    }, 2200);

    // 2) Clinical Skills Checklists
    const SKILLS_KEY = 'nursing_skills_checks_v1';
    const PROCEDURES = [
      {
        id: 'iv_cannula',
        title: 'كانولا وريدية (IV)',
        steps: [
          'التأكد من هوية المريض، شرح الإجراء، وأخذ الموافقة.',
          'غسل اليدين وارتداء قفازات غير معقمة وتحضير الأدوات (كانولا مناسبة، عاصبة، كحول، ضماد).',
          'وضع العاصبة أعلى موقع الإدخال بـ 10-15 سم واختيار وريد مستقيم وملموس.',
          'تعقيم الجلد بمسحة كحولية بحركة دائرية من الداخل للخارج وتركه يجف.',
          'تثبيت الوريد بإبهام اليد غير المسيطرة وإدخال الكانولا بزاوية 15-30° (الشطفة للأعلى).',
          'مراقبة ارتجاع الدم في الغرفة الخلفية ثم خفض الزاوية وتقديم القثطرة وسحب الإبرة.',
          'فك العاصبة، الضغط بلطف فوق طرف القثطرة، والتثبيت بضماد شفاف وتدوين التاريخ والمقاس.',
          'التخلص من الإبرة في حاوية الأدوات الحادة وتوثيق الإجراء.'
        ]
      },
      {
        id: 'foley',
        title: 'القثطرة البولية',
        steps: [
          'التحقق من الطلب الطبي، هوية المريض، والخصوصية الكاملة.',
          'غسل اليدين وتحضير طقم القثطرة المعقم ومادة مزلقة معقمة وسيرنج ماء مقطر.',
          'فتح الطقم بطريقة معقمة وارتداء القفازات المعقمة.',
          'تعقيم منطقة الفتحة البولية بمسحات معقمة (من الأمام للخلف / بشكل دائري).',
          'تزليق طرف القثطرة وإدخالها بلطف حتى خروج البول ثم التقدم بـ 2-3 سم إضافية.',
          'نفخ البالون بكمية الماء المقطر الموصى بها (غالباً 5-10 مل) ثم سحب خفيف للتأكد من الثبات.',
          'توصيل كيس جمع البول وتثبيته أسفل مستوى المثانة مع توثيق اللون والكمية والتاريخ.'
        ]
      },
      {
        id: 'blood_draw',
        title: 'سحب الدم الوريدي',
        steps: [
          'التحقق من هوية المريض والطلب المخبري والأنابيب المطلوبة (CBC، كيمياء، تخثر...).',
          'غسل اليدين وارتداء قفازات وتطبيق العاصبة لفترة لا تتجاوز دقيقة واحدة.',
          'اختيار الوريد الأنسب (غالباً الوريد المرفقي الناصف) وتعقيم الجلد وتركه يجف.',
          'شد الجلد وإدخال الإبرة بزاوية 15-30° ثم سحب الكمية المطلوبة بالترتيب المخبري الصحيح.',
          'فك العاصبة قبل سحب الإبرة، وضع قطعة شاش جافة مع الضغط لمدة 2-3 دقائق دون ثني الذراع.',
          'تدوين اسم المريض والتاريخ على الأنابيب فوراً بجانب المريض والتخلص الآمن من الإبرة.'
        ]
      },
      {
        id: 'cpr',
        title: 'الإنعاش القلبي الرئوي (CPR)',
        steps: [
          'التأكد من أمان المكان للجميع.',
          'فحص استجابة المريض (النداء والهز اللطيف للكتفين).',
          'طلب المساعدة والإسعاف وإحضار جهاز الصدمات (AED) فوراً.',
          'فحص التنفس والنبض السباتي معاً لمدة لا تتجاوز 10 ثوانٍ.',
          'البدء بضغطات الصدر (منتصف عظم القص): عمق 5-6 سم ومعدل 100-120 ضغطة/دقيقة مع ارتداد كامل.',
          'فتح مجرى الهواء وإعطاء نفَسين إنقاذيين بعد كل 30 ضغطة (نسبة 30:2).',
          'استخدام جهاز AED فور وصوله واتباع تعليماته الصوتية مع تقليل الانقطاع.'
        ]
      },
      {
        id: 'injections',
        title: 'الحقن العضلية والوريدية',
        steps: [
          'تطبيق القواعد الست لإعطاء الدواء (المريض، الدواء، الجرعة، الطريق، الوقت، التوثيق).',
          'التحقق من الحساسية الدوائية وتاريخ صلاحية الدواء.',
          'تحديد الموقع التشريحي الصحيح للعضلي (زاوية 90°) أو الوريدي/تحت الجلد.',
          'تعقيم الجلد وتركه يجف تماماً لتجنب الحرقة والتلوث.',
          'الحقن ببطء ومراقبة أي علامات ألم شديد أو رد فعل تحسسي.',
          'التخلص الفوري من المحقنة في حاوية الأدوات الحادة وتوثيق الجرعة والموقع.'
        ]
      }
    ];
    let activeSkillId = PROCEDURES[0].id;
    function loadSkillChecks() {
      try { return JSON.parse(localStorage.getItem(SKILLS_KEY) || '{}') || {}; } catch { return {}; }
    }
    function saveSkillChecks(obj) {
      try { localStorage.setItem(SKILLS_KEY, JSON.stringify(obj)); } catch {}
    }
    function renderSkillsModal() {
      const tabsEl = document.getElementById('skills-procedure-tabs');
      const listEl = document.getElementById('skills-steps-list');
      const lbl = document.getElementById('skills-progress-label');
      const bar = document.getElementById('skills-progress-bar');
      if (!tabsEl || !listEl) return;
      const checks = loadSkillChecks();
      tabsEl.innerHTML = PROCEDURES.map(p => `
        <button type="button" data-skill-tab="${p.id}" class="px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border ${p.id === activeSkillId ? 'bg-teal-600 text-white border-teal-600' : 'bg-slate-50 text-slate-700 border-slate-200'}">${p.title}</button>
      `).join('');
      const proc = PROCEDURES.find(p => p.id === activeSkillId) || PROCEDURES[0];
      const doneArr = Array.isArray(checks[proc.id]) ? checks[proc.id] : [];
      const doneCount = doneArr.filter(Boolean).length;
      if (lbl) lbl.textContent = `التقدم: ${doneCount} / ${proc.steps.length}`;
      if (bar) bar.style.width = `${Math.round((doneCount / proc.steps.length) * 100)}%`;
      listEl.innerHTML = proc.steps.map((st, idx) => {
        const checked = !!doneArr[idx];
        return `<label class="flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer ${checked ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-800'}">
          <input type="checkbox" data-skill-idx="${idx}" ${checked ? 'checked' : ''} class="mt-0.5 w-4 h-4 shrink-0" />
          <span class="font-bold leading-relaxed">${idx + 1}. ${st}</span>
        </label>`;
      }).join('');
      tabsEl.querySelectorAll('[data-skill-tab]').forEach(btn => {
        btn.addEventListener('click', () => { activeSkillId = btn.dataset.skillTab; renderSkillsModal(); });
      });
      listEl.querySelectorAll('[data-skill-idx]').forEach(cb => {
        cb.addEventListener('change', () => {
          const all = loadSkillChecks();
          const arr = Array.isArray(all[proc.id]) ? all[proc.id] : [];
          arr[Number(cb.dataset.skillIdx)] = cb.checked;
          all[proc.id] = arr;
          saveSkillChecks(all);
          renderSkillsModal();
        });
      });
    }
    document.addEventListener('click', (e) => {
      if (e.target.closest('#btn-nav-skills')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        document.getElementById('student-skills-modal')?.classList.remove('hidden');
        renderSkillsModal();
      } else if (e.target.closest('#btn-close-skills')) {
        document.getElementById('student-skills-modal')?.classList.add('hidden');
      } else if (e.target.closest('#btn-reset-current-skill')) {
        const all = loadSkillChecks();
        delete all[activeSkillId];
        saveSkillChecks(all);
        renderSkillsModal();
      }
    });

    // 3) Spaced Repetition (SRS) helper bar inside Flashcards view
    const SRS_KEY = 'nursing_srs_v1';
    function getSrsMap() {
      try { return JSON.parse(localStorage.getItem(SRS_KEY) || '{}') || {}; } catch { return {}; }
    }
    function setSrsInterval(days) {
      try {
        if (typeof fcItems === 'undefined' || typeof fcIndex === 'undefined' || !fcItems[fcIndex]) return;
        const key = fcItems[fcIndex].key || fcItems[fcIndex].q;
        const m = getSrsMap();
        m[key] = { due: Date.now() + days * 86400000, days };
        localStorage.setItem(SRS_KEY, JSON.stringify(m));
        updateSrsDueLabel();
        if (typeof showToast === 'function') showToast(`تمت جدولة البطاقة للمراجعة بعد ${days === 1 ? 'يوم' : days + ' أيام'} ✓`);
      } catch {}
    }
    function updateSrsDueLabel() {
      const el = document.getElementById('srs-due-count');
      if (!el) return;
      const m = getSrsMap();
      const now = Date.now();
      const due = Object.values(m).filter(v => v && v.due <= now).length;
      el.textContent = `مستحقة اليوم: ${due}`;
    }
    setTimeout(() => {
      const knowBtn = document.getElementById('fc-known-btn') || document.getElementById('btn-fc-know');
      if (knowBtn && knowBtn.parentElement && !document.getElementById('srs-rating-bar')) {
        const bar = document.createElement('div');
        bar.id = 'srs-rating-bar';
        bar.className = 'flex flex-wrap items-center justify-center gap-1.5 mt-2 pt-2 border-t border-slate-200 w-full';
        bar.innerHTML = `
          <span class="text-[10px] font-bold text-slate-500">مراجعة متباعدة:</span>
          <button type="button" data-srs-days="1" class="px-2 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-extrabold">صعب (غداً)</button>
          <button type="button" data-srs-days="3" class="px-2 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-extrabold">متوسط (3 أيام)</button>
          <button type="button" data-srs-days="7" class="px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold">متقن (7 أيام)</button>
          <span id="srs-due-count" class="text-[10px] font-extrabold text-indigo-700">مستحقة اليوم: 0</span>
        `;
        knowBtn.parentElement.parentElement?.appendChild(bar);
        bar.querySelectorAll('[data-srs-days]').forEach(b => {
          b.addEventListener('click', () => setSrsInterval(Number(b.dataset.srsDays)));
        });
        updateSrsDueLabel();
      }
    }, 1500);
  })();
  