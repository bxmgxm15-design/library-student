
  (function(){

    const TOTAL_DAILY_BANK = 1000;
    const TOTAL_WEEKLY_BANK = 1000;
    const TASK_TOPICS = [
      'التمريض الباطني', 'التمريض الجراحي', 'تمريض العناية المركزة', 'تمريض الطوارئ والإسعاف',
      'تمريض الأطفال', 'تمريض النساء والتوليد', 'تمريض الصحة النفسية', 'تمريض صحة المجتمع',
      'علم الأدوية السريري', 'علم التشريح', 'علم وظائف الأعضاء', 'علم الأمراض',
      'الأحياء الدقيقة والعدوى', 'التغذية السريرية', 'أساسيات التمريض', 'أخلاقيات المهنة',
      'تمريض القلب والأوعية', 'تمريض الجهاز التنفسي', 'تمريض الكلى والمسالك', 'تمريض الجهاز العصبي',
      'تمريض الجهاز الهضمي', 'تمريض الغدد الصماء', 'تمريض العظام والكسور', 'تمريض الأورام',
      'العلامات الحيوية', 'الإنعاش القلبي الرئوي (BLS/ACLS)', 'الوقاية ومكافحة العدوى', 'رعاية الجروح والحروق',
      'المحاليل الوريدية والشوارد', 'غازات الدم الشرياني (ABG)', 'تخطيط القلب الكهربائي (ECG)', 'أدوية الإسعاف والحرجة',
      'جرعات الأطفال بالوزن', 'التثقيف الصحي للمريض', 'التواصل العلاجي', 'إدارة الألم والتسكين',
      'سلامة المريض والمنشآت', 'التمريض المسنّي', 'الإسعافات الأولية', 'مهارات الفحص السريري'
    ]; // 40 topics

    const DAILY_TEMPLATES = [
      { t: (x) => `حل 10 أسئلة متنوعة في ${x}`, xp: 10 },
      { t: (x) => `حل 15 سؤالاً تدريبياً في ${x}`, xp: 15 },
      { t: (x) => `قراءة ملخص كتابي مركز حول ${x}`, xp: 10 },
      { t: (x) => `مراجعة 8 بطاقات تعليمية (Flashcards) في ${x}`, xp: 10 },
      { t: (x) => `حفظ 10 مصطلحات طبية مرتبطة بـ ${x}`, xp: 10 },
      { t: (x) => `حل 3 قصص سريرية تطبيقية تخص ${x}`, xp: 15 },
      { t: (x) => `مراجعة 4 أسئلة من بنك الأخطاء في ${x}`, xp: 15 },
      { t: (x) => `تدوين ملاحظة أو قاعدة ذهبية حول ${x} في ملاحظاتي`, xp: 10 },
      { t: (x) => `الاطلاع على سؤال محفوظ من موضوع ${x}`, xp: 5 },
      { t: (x) => `الإجابة عن السؤال العشوائي اليومي مع ربطه بـ ${x}`, xp: 10 },
      { t: (x) => `مراجعة 3 قيم مخبرية مرتبطة بمجال ${x}`, xp: 10 },
      { t: (x) => `مراجعة دواءَين شائعَين في ${x}`, xp: 10 },
      { t: (x) => `استعراض خطوات مهارة سريرية واحدة في ${x}`, xp: 10 },
      { t: (x) => `إجراء تمرين واحد في الحاسبات التمريضية يخص ${x}`, xp: 10 },
      { t: (x) => `إنشاء اختبار سريع من 8 أسئلة حول ${x}`, xp: 15 },
      { t: (x) => `تلخيص أهم 3 نقاط امتحانياً في ${x}`, xp: 10 },
      { t: (x) => `تقليب 12 بطاقة مراجعة سريعة متعلقة بـ ${x}`, xp: 10 },
      { t: (x) => `تحليل قصة سريرية من دفعة اليوم ومقارنتها بـ ${x}`, xp: 15 },
      { t: (x) => `مشاركة فائدة سريعة حول ${x} مع مجتمعك الدراسي`, xp: 10 },
      { t: (x) => `تشجيع زميل في تبويب الأصدقاء بعد مراجعة ${x}`, xp: 5 },
      { t: (x) => `مراجعة شريط إتقانك في ${x} وتحديد نقطة ضعف واحدة`, xp: 5 },
      { t: (x) => `حفظ 6 مصطلحات إنكليزية–عربية من القاموس عن ${x}`, xp: 10 },
      { t: (x) => `تصحيح خطأين قديمين في بنك الأخطاء حول ${x}`, xp: 10 },
      { t: (x) => `التحقق من تعليل 5 أسئلة امتحانياً في ${x}`, xp: 10 },
      { t: (x) => `اختبار نفسك شفوياً في أبرز مفاهيم ${x}`, xp: 10 }
    ]; // 25 templates * 40 topics = 1,000 unique daily tasks!

    const WEEKLY_TEMPLATES = [
      { t: (x) => `إكمال اختبار تجريبي شامل يتضمن محور ${x}`, xp: 40 },
      { t: (x) => `حل 50 سؤالاً إجمالياً في ${x} خلال هذا الأسبوع`, xp: 35 },
      { t: (x) => `إتقان مهارتين سريريتين مرتبطتين بـ ${x}`, xp: 25 },
      { t: (x) => `إنجاز 15 قصة سريرية متنوعة تغطي ${x}`, xp: 30 },
      { t: (x) => `حفظ 35 مصطلحاً طبياً جديداً في مجال ${x}`, xp: 25 },
      { t: (x) => `قراءة ومراجعة ملخصات كاملة لوحدات ${x}`, xp: 30 },
      { t: (x) => `مراجعة 40 بطاقة تعليمية (Flashcards) في ${x}`, xp: 30 },
      { t: (x) => `تقليص بنك الأخطاء بمراجعة 15 سؤالاً عن ${x}`, xp: 25 },
      { t: (x) => `إتمام جلسة مراجعة آخر 24 ساعة لموضوع ${x}`, xp: 25 },
      { t: (x) => `إنشاء وحل 3 اختبارات سريعة مخصصة حول ${x}`, xp: 30 },
      { t: (x) => `تدوين 4 خلاصات وملاحظات امتحانياً حول ${x}`, xp: 20 },
      { t: (x) => `مراجعة جميع القيم المخبرية المرتبطة بـ ${x}`, xp: 20 },
      { t: (x) => `دراسة الأدوية الأساسية والإسعافية الخاصة بـ ${x}`, xp: 25 },
      { t: (x) => `إجراء 3 تمارين في الحاسبات التمريضية وجرعة الطفل لـ ${x}`, xp: 20 },
      { t: (x) => `تنظيم ومراجعة الأسئلة المحفوظة المتعلقة بـ ${x}`, xp: 15 },
      { t: (x) => `مشاركة إنجازك يدوياً أو تشجيع 3 زملاء خلال أسبوع ${x}`, xp: 15 },
      { t: (x) => `مناقشة سؤال سريري واحد داخل مجتمعك الدراسي عن ${x}`, xp: 20 },
      { t: (x) => `حفظ نسخة احتياطية لتقدمك بعد أسبوع دراسة ${x}`, xp: 10 },
      { t: (x) => `رفع نسبة الإتقان في ${x} بمقدار 10% خلال الأسبوع`, xp: 35 },
      { t: (x) => `حل 30 سؤالاً متتالياً دون خطأ كبير في ${x}`, xp: 30 },
      { t: (x) => `كتابة مقارنة سريرية سريعة لأهم حالتَين في ${x}`, xp: 25 },
      { t: (x) => `مراجعة التدخلات التمريضية ذات الأولوية في ${x}`, xp: 25 },
      { t: (x) => `تثبيت 25 مصطلحاً من القاموس الطبي مع أمثلة في ${x}`, xp: 20 },
      { t: (x) => `إنجاز 20 بطاقة صعبة عبر التكرار المتباعد في ${x}`, xp: 25 },
      { t: (x) => `إجراء مراجعة أسبوعية شاملة لأخطاء ${x} السابقة`, xp: 25 }
    ]; // 25 templates * 40 topics = 1,000 unique weekly tasks!

    function getLocalDayIndex() {
      const d = new Date();
      return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    }
    function getLocalWeekIndex() {
      return Math.floor((getLocalDayIndex() + 3) / 7);
    }
    // Coprime LCG permutation visits every index 0..999 once without repeating
    function getTaskByBankIndex(tab, logicalIdx, seed) {
      const s = Math.abs(Number(seed) || 0);
      if (tab === 'daily') {
        const idx = ((logicalIdx + s * 37) * 7919 + 104729) % TOTAL_DAILY_BANK;
        const tIdx = Math.floor(idx / TASK_TOPICS.length);
        const topIdx = idx % TASK_TOPICS.length;
        const tpl = DAILY_TEMPLATES[tIdx];
        return { id: `bd_${idx}`, title: tpl.t(TASK_TOPICS[topIdx]), xp: tpl.xp, isBank: true, bankNo: idx + 1 };
      } else {
        const idx = ((logicalIdx + s * 29) * 613 + 73819) % TOTAL_WEEKLY_BANK;
        const tIdx = Math.floor(idx / TASK_TOPICS.length);
        const topIdx = idx % TASK_TOPICS.length;
        const tpl = WEEKLY_TEMPLATES[tIdx];
        return { id: `bw_${idx}`, title: tpl.t(TASK_TOPICS[topIdx]), xp: tpl.xp, isBank: true, bankNo: idx + 1 };
      }
    }
    function getCycleStats(tab, cfg) {
      const per = Math.max(1, Number(tab === 'daily' ? (cfg.dailyPerDay || 6) : (cfg.weeklyPerWeek || 5)));
      const customLen = Array.isArray(tab === 'daily' ? cfg.customDaily : cfg.customWeekly) ? (tab === 'daily' ? cfg.customDaily : cfg.customWeekly).length : 0;
      const bankTotal = tab === 'daily' ? TOTAL_DAILY_BANK : TOTAL_WEEKLY_BANK;
      const nowIdx = tab === 'daily' ? getLocalDayIndex() : getLocalWeekIndex();
      const startIdx = Number(tab === 'daily' ? (cfg.cycleStartDay || nowIdx) : (cfg.cycleStartWeek || nowIdx));
      const elapsedPeriods = Math.max(0, nowIdx - startIdx);
      const cyclePos = (elapsedPeriods * per) % bankTotal;
      const shown = Math.min(bankTotal, cyclePos + per);
      const remaining = Math.max(0, bankTotal - shown);
      const totalPeriods = Math.ceil(bankTotal / per);
      return { bankTotal, customLen, total: bankTotal + customLen, per, shown, remaining, elapsedPeriods, cyclePos, totalPeriods };
    }
    function getActiveTasksForPeriod(tab, cfg) {
      const st = getCycleStats(tab, cfg);
      const customList = Array.isArray(tab === 'daily' ? cfg.customDaily : cfg.customWeekly) ? (tab === 'daily' ? cfg.customDaily : cfg.customWeekly) : [];
      const bankTotal = st.bankTotal;
      const seed = Number(cfg.rotateSeed || 0);
      const items = [];
      // Always include active bank tasks for today / this week
      for (let i = 0; i < st.per; i++) {
        items.push(getTaskByBankIndex(tab, (st.cyclePos + i) % bankTotal, seed));
      }
      // Also include any custom admin tasks at the top so admin additions appear immediately
      return [...customList, ...items];
    }

    let tasksConfig = {
      customDaily: [],
      customWeekly: [],
      autoRotate: true,
      dailyPerDay: 6,
      weeklyPerWeek: 5,
      rotateSeed: 0,
      cycleStartDay: getLocalDayIndex(),
      cycleStartWeek: getLocalWeekIndex()
    };
    let activeTab = 'daily';
    let unsubTasks = null;

    function esc(v){ return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
    function getPeriodKey(tab) {
      if (tab === 'daily') return `nursing_tasks_done_d_${getLocalDayIndex()}_s${tasksConfig.rotateSeed || 0}`;
      return `nursing_tasks_done_w_${getLocalWeekIndex()}_s${tasksConfig.rotateSeed || 0}`;
    }
    function getDone(tab) {
      try { return new Set(JSON.parse(localStorage.getItem(getPeriodKey(tab)) || '[]') || []); } catch { return new Set(); }
    }
    function saveDone(tab, set) {
      try { localStorage.setItem(getPeriodKey(tab), JSON.stringify(Array.from(set))); } catch {}
    }
    function renderTasks() {
      const list = document.getElementById('stu-tasks-list');
      if (!list) return;
      const items = getActiveTasksForPeriod(activeTab, tasksConfig);
      const st = getCycleStats(activeTab, tasksConfig);
      const done = getDone(activeTab);
      const doneCount = items.filter(t => done.has(t.id)).length;
      const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;
      const lbl = document.getElementById('stu-tasks-tab-label');
      const pTxt = document.getElementById('stu-tasks-progress-txt');
      const pBar = document.getElementById('stu-tasks-progress-bar');
      const sub = document.getElementById('stu-tasks-rotate-hint');
      if (lbl) {
        lbl.textContent = activeTab === 'daily'
          ? 'مهام اليوم (تتغيّر تلقائياً غداً)'
          : 'مهام هذا الأسبوع (تتغيّر الأسبوع القادم)';
      }
      if (sub) {
        sub.textContent = activeTab === 'daily'
          ? `🔄 مهام اليوم: ${st.per} مهام متجدّدة يومياً`
          : `🔄 مهام الأسبوع: ${st.per} مهام متجدّدة أسبوعياً`;
        sub.classList.remove('hidden');
      }
      if (pTxt) pTxt.textContent = `${doneCount}/${items.length}`;
      if (pBar) pBar.style.width = `${pct}%`;

      list.innerHTML = items.map(t => {
        const isDone = done.has(t.id);
        return `<button type="button" data-toggle-stu-task="${esc(t.id)}" class="w-full p-3 rounded-2xl border text-right flex items-center justify-between gap-2.5 transition ${isDone ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'}">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${isDone ? 'bg-emerald-600 text-white' : 'bg-slate-100 border border-slate-300 text-transparent'}">✓</span>
            <div class="min-w-0">
              <div class="font-bold leading-snug ${isDone ? 'line-through opacity-80' : ''}">${esc(t.title)}</div>
              ${t.isBank ? `<div class="text-[9px] text-slate-400 font-bold mt-0.5">#${t.bankNo} من 1,000</div>` : `<div class="text-[9px] text-teal-600 font-extrabold mt-0.5">★ مهمة مضافة من الإدارة</div>`}
            </div>
          </div>
          ${t.xp ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${isDone ? 'bg-emerald-200 text-emerald-900' : 'bg-amber-50 text-amber-800 border border-amber-200'}">+${Number(t.xp)} نقطة</span>` : ''}
        </button>`;
      }).join('');
    }
    function startTasksListener() {
      if (unsubTasks || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      try {
        unsubTasks = null; firestoreDb.collection('app_config').doc('tasks_config').get().then((doc) => {
          if (doc.exists) {
            const d = doc.data() || {};
            if (Array.isArray(d.customDaily)) tasksConfig.customDaily = d.customDaily;
            if (Array.isArray(d.customWeekly)) tasksConfig.customWeekly = d.customWeekly;
            tasksConfig.autoRotate = d.autoRotate !== false;
            tasksConfig.dailyPerDay = Math.max(1, Number(d.dailyPerDay || 6));
            tasksConfig.weeklyPerWeek = Math.max(1, Number(d.weeklyPerWeek || 5));
            tasksConfig.rotateSeed = Number(d.rotateSeed || 0);
            if (d.cycleStartDay) tasksConfig.cycleStartDay = Number(d.cycleStartDay);
            if (d.cycleStartWeek) tasksConfig.cycleStartWeek = Number(d.cycleStartWeek);
            renderTasks();
          }
        }).catch(() => {});
      } catch {}
    }

    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#btn-nav-tasks')) {
        startTasksListener();
        document.getElementById('student-tasks-modal')?.classList.remove('hidden');
        renderTasks();
      } else if (t.closest('#btn-close-stu-tasks')) {
        document.getElementById('student-tasks-modal')?.classList.add('hidden');
      } else if (t.closest('[data-stu-task-tab]')) {
        activeTab = t.closest('[data-stu-task-tab]').getAttribute('data-stu-task-tab') || 'daily';
        document.querySelectorAll('.stu-task-tab').forEach(b => {
          const on = b.getAttribute('data-stu-task-tab') === activeTab;
          b.className = 'stu-task-tab py-2 rounded-xl ' + (on ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600');
        });
        renderTasks();
      } else if (t.closest('[data-toggle-stu-task]')) {
        const tid = t.closest('[data-toggle-stu-task]').getAttribute('data-toggle-stu-task');
        const done = getDone(activeTab);
        const wasDone = done.has(tid);
        if (wasDone) done.delete(tid);
        else done.add(tid);
        saveDone(activeTab, done);
        renderTasks();
        try {
          if (typeof firestoreDb !== 'undefined' && firestoreDb && typeof firebase !== 'undefined' && firebase.firestore) {
            const field = (activeTab === 'daily' ? 'dailyCounts.' : 'weeklyCounts.') + String(tid).replace(/[^a-zA-Z0-9_-]/g, '_');
            firestoreDb.collection('app_config').doc('tasks_stats').set({
              [field]: firebase.firestore.FieldValue.increment(wasDone ? -1 : 1),
              updatedAt: Date.now()
            }, { merge: true }).catch(() => {});
          }
        } catch {}
      }
    });
    setTimeout(startTasksListener, 1500);
  })();
  