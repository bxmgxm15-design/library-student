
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

    let data = {
      customDaily: [],
      customWeekly: [],
      autoRotate: true,
      dailyPerDay: 6,
      weeklyPerWeek: 5,
      rotateSeed: 0,
      cycleStartDay: getLocalDayIndex(),
      cycleStartWeek: getLocalWeekIndex()
    };
    let stats = { dailyCounts: {}, weeklyCounts: {} };
    let activeTab = 'daily';
    function esc(v){ return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
    function setSt(msg, isErr) {
      const el = document.getElementById('adm-tasks-status');
      if (!el) return;
      el.textContent = msg;
      el.className = 'mx-3 mt-2 p-2 rounded-xl border text-xs font-extrabold ' + (isErr ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-emerald-50 border-emerald-200 text-emerald-800');
      el.classList.remove('hidden');
    }
    function updateCounters() {
      const st = getCycleStats(activeTab, data);
      const tEl = document.getElementById('adm-tasks-total');
      const sEl = document.getElementById('adm-tasks-shown');
      const rEl = document.getElementById('adm-tasks-rem');
      const sLbl = document.getElementById('adm-tasks-shown-lbl');
      const subEl = document.getElementById('adm-tasks-cycle-sub');
      if (tEl) tEl.textContent = st.total.toLocaleString('en-US');
      if (sEl) sEl.textContent = st.shown.toLocaleString('en-US');
      if (rEl) rEl.textContent = st.remaining.toLocaleString('en-US');
      if (sLbl) sLbl.textContent = activeTab === 'daily' ? 'المعروض حتى اليوم' : 'المعروض حتى هذا الأسبوع';
      if (subEl) {
        subEl.textContent = activeTab === 'daily'
          ? `يعرض ${st.per} مهام جديدة يومياً بلا تكرار (${st.totalPeriods} يوماً كاملة) • المهام المخصّصة: ${st.customLen}`
          : `يعرض ${st.per} مهام جديدة أسبوعياً بلا تكرار (${st.totalPeriods} أسبوعاً كاملة) • المهام المخصّصة: ${st.customLen}`;
      }
      const dInp = document.getElementById('adm-tasks-daily-count');
      const wInp = document.getElementById('adm-tasks-weekly-count');
      if (dInp) dInp.value = String(data.dailyPerDay || 6);
      if (wInp) wInp.value = String(data.weeklyPerWeek || 5);
    }
    function renderAdmTasks() {
      const list = document.getElementById('adm-tasks-list');
      if (!list) return;
      updateCounters();
      const customList = activeTab === 'daily' ? (data.customDaily || []) : (data.customWeekly || []);
      const cMap = activeTab === 'daily' ? (stats.dailyCounts || {}) : (stats.weeklyCounts || {});
      const activeBatch = getActiveTasksForPeriod(activeTab, data).filter(x => x.isBank);

      let html = '';
      if (customList.length) {
        html += `<div class="text-[11px] font-black text-teal-800 px-1 pt-1">★ مهامك المخصّصة (تظهر فوق المهام التلقائية)</div>`;
        html += customList.map((it, idx) => {
          const key = String(it.id || '').replace(/[^a-zA-Z0-9_-]/g, '_');
          const cnt = Math.max(0, Number(cMap[key] || 0));
          return `<div class="p-2.5 rounded-xl bg-white border border-teal-300 space-y-1.5">
            <div class="flex items-center gap-2">
              <input type="text" data-adm-edit-task-title="${idx}" value="${esc(it.title)}" class="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-200 font-bold text-slate-800" />
              <input type="number" min="0" data-adm-edit-task-xp="${idx}" value="${Number(it.xp || 0)}" class="w-16 px-2 py-1.5 rounded-lg border border-slate-200 font-bold text-center text-amber-700" />
              <button type="button" data-adm-del-task="${idx}" class="px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-extrabold shrink-0">حذف</button>
            </div>
            <div class="text-[10px] font-extrabold text-teal-700 px-1">👥 أنجزها: ${cnt} طالب</div>
          </div>`;
        }).join('');
      }
      html += `<div class="text-[11px] font-black text-slate-700 px-1 pt-2">${activeTab === 'daily' ? '🔄 دفعة اليوم التلقائية من بنك 1,000 مهمة' : '🔄 دفعة هذا الأسبوع التلقائية من بنك 1,000 مهمة'}</div>`;
      html += activeBatch.map(it => {
        const key = String(it.id || '').replace(/[^a-zA-Z0-9_-]/g, '_');
        const cnt = Math.max(0, Number(cMap[key] || 0));
        return `<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="font-bold text-slate-800 leading-snug">${esc(it.title)}</div>
            <div class="text-[10px] font-bold text-slate-500 mt-0.5">#${it.bankNo} من 1,000 • 👥 أنجزها: ${cnt} طالب</div>
          </div>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200 shrink-0">+${it.xp} نقطة</span>
        </div>`;
      }).join('');
      list.innerHTML = html;
    }
    async function loadAdmTasks() {
      if (typeof firestoreDb !== 'undefined' && firestoreDb) {
        try {
          const doc = await firestoreDb.collection('app_config').doc('tasks_config').get();
          if (doc.exists) {
            const d = doc.data() || {};
            if (Array.isArray(d.customDaily)) data.customDaily = d.customDaily;
            if (Array.isArray(d.customWeekly)) data.customWeekly = d.customWeekly;
            data.dailyPerDay = Math.max(1, Number(d.dailyPerDay || 6));
            data.weeklyPerWeek = Math.max(1, Number(d.weeklyPerWeek || 5));
            data.rotateSeed = Number(d.rotateSeed || 0);
            if (d.cycleStartDay) data.cycleStartDay = Number(d.cycleStartDay);
            if (d.cycleStartWeek) data.cycleStartWeek = Number(d.cycleStartWeek);
          }
          const sDoc = await firestoreDb.collection('app_config').doc('tasks_stats').get();
          if (sDoc.exists) {
            const sd = sDoc.data() || {};
            stats.dailyCounts = sd.dailyCounts || {};
            stats.weeklyCounts = sd.weeklyCounts || {};
          }
        } catch {}
      }
      renderAdmTasks();
    }
    async function saveAdmTasks(auditNote) {
      if (typeof firestoreDb === 'undefined' || !firestoreDb) return setSt('لا يوجد اتصال بـ Firestore.', true);
      try {
        await firestoreDb.collection('app_config').doc('tasks_config').set({
          customDaily: data.customDaily,
          customWeekly: data.customWeekly,
          autoRotate: true,
          dailyPerDay: Math.max(1, Number(data.dailyPerDay || 6)),
          weeklyPerWeek: Math.max(1, Number(data.weeklyPerWeek || 5)),
          rotateSeed: Number(data.rotateSeed || 0),
          cycleStartDay: Number(data.cycleStartDay || getLocalDayIndex()),
          cycleStartWeek: Number(data.cycleStartWeek || getLocalWeekIndex()),
          poolVersion: 3,
          updatedAt: Date.now()
        }, { merge: true });
        if (window.logAdminAudit) window.logAdminAudit(auditNote || 'تحديث بنك المهام (1,000/1,000)', `يومي/يوم: ${data.dailyPerDay} | أسبوعي/أسبوع: ${data.weeklyPerWeek} | مخصّص يومي: ${data.customDaily.length} | مخصّص أسبوعي: ${data.customWeekly.length}`);
        setSt('تم حفظ ونشر إعدادات بنك المهام لحظياً لجميع الطلاب ✓', false);
      } catch (err) {
        setSt('تعذر الحفظ: ' + (err.code || err.message || ''), true);
      }
    }
    document.addEventListener('change', (e) => {
      if (e.target.id === 'adm-tasks-daily-count') {
        data.dailyPerDay = Math.max(1, Math.min(30, Number(e.target.value || 6)));
        renderAdmTasks();
      } else if (e.target.id === 'adm-tasks-weekly-count') {
        data.weeklyPerWeek = Math.max(1, Math.min(30, Number(e.target.value || 5)));
        renderAdmTasks();
      }
    });
    document.addEventListener('input', (e) => {
      const list = activeTab === 'daily' ? data.customDaily : data.customWeekly;
      if (e.target.hasAttribute && e.target.hasAttribute('data-adm-edit-task-title')) {
        const i = Number(e.target.getAttribute('data-adm-edit-task-title'));
        if (list[i]) list[i].title = e.target.value;
      } else if (e.target.hasAttribute && e.target.hasAttribute('data-adm-edit-task-xp')) {
        const i = Number(e.target.getAttribute('data-adm-edit-task-xp'));
        if (list[i]) list[i].xp = Number(e.target.value || 0);
      }
    });
    document.addEventListener('click', async (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#btn-nav-admin-tasks')) {
        document.getElementById('admin-nav-menu')?.classList.add('hidden');
        document.getElementById('admin-tasks-modal')?.classList.remove('hidden');
        loadAdmTasks();
      } else if (t.closest('[data-adm-task-tab]')) {
        activeTab = t.closest('[data-adm-task-tab]').getAttribute('data-adm-task-tab') || 'daily';
        document.querySelectorAll('.adm-task-tab').forEach(b => {
          const on = b.getAttribute('data-adm-task-tab') === activeTab;
          b.className = 'adm-task-tab py-2 rounded-xl ' + (on ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600');
        });
        renderAdmTasks();
      } else if (t.closest('#btn-adm-add-task')) {
        const ti = document.getElementById('adm-task-title-inp');
        const xi = document.getElementById('adm-task-xp-inp');
        const title = (ti?.value || '').trim();
        if (!title) return setSt('اكتب نص المهمة أولاً.', true);
        const xp = Math.max(0, Number(xi?.value || 0));
        const list = activeTab === 'daily' ? data.customDaily : data.customWeekly;
        list.unshift({ id: 'c_' + activeTab[0] + '_' + Date.now(), title, xp });
        if (ti) ti.value = '';
        renderAdmTasks();
        setSt('أُضيفت المهمة المخصّصة — اضغط «حفظ ونشر المهام لحظياً للطلاب» لاعتمادها.', false);
      } else if (t.closest('#btn-adm-rotate-now')) {
        data.rotateSeed = Number(data.rotateSeed || 0) + 1;
        renderAdmTasks();
        await saveAdmTasks('تدوير استثنائي لبنك المهام');
      } else if (t.closest('#btn-adm-reset-tasks-cycle')) {
        data.cycleStartDay = getLocalDayIndex();
        data.cycleStartWeek = getLocalWeekIndex();
        data.rotateSeed = Number(data.rotateSeed || 0) + 1;
        renderAdmTasks();
        await saveAdmTasks('إعادة ضبط دورة بنك المهام (1,000/1,000)');
      } else if (t.closest('[data-adm-del-task]')) {
        const b = t.closest('[data-adm-del-task]');
        const i = Number(b.getAttribute('data-adm-del-task'));
        if (b.getAttribute('data-armed') !== '1') {
          b.setAttribute('data-armed', '1'); b.textContent = 'تأكيد؟';
          setTimeout(() => { if (b.isConnected) { b.removeAttribute('data-armed'); b.textContent = 'حذف'; } }, 3500);
          return;
        }
        const list = activeTab === 'daily' ? data.customDaily : data.customWeekly;
        list.splice(i, 1);
        renderAdmTasks();
      } else if (t.closest('#btn-adm-save-tasks')) {
        await saveAdmTasks();
      }
    });
  })();
  