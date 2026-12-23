
  (function(){
    function esc(s) {
      return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
    }

    // =========================================================================
    // 1. TIMED EXAM + WEAKNESS REPORT
    // =========================================================================
    const EXAM_BANK = [
      { cat: 'أساسيات التمريض', q: 'ما هو المعدل الطبيعي للنبض عند البالغ في حالة الراحة؟', opts: ['60 إلى 100 نبضة/دقيقة', '40 إلى 55 نبضة/دقيقة', '110 إلى 130 نبضة/دقيقة', '130 إلى 160 نبضة/دقيقة'], ans: 0 },
      { cat: 'أساسيات التمريض', q: 'أي موقع يُعدّ الأدق لقياس درجة الحرارة المركزية روتينياً في الطوارئ؟', opts: ['الإبط', 'الشرج', 'الجبين السطحي', 'كف اليد'], ans: 1 },
      { cat: 'الطوارئ والإسعاف', q: 'ما هو الترتيب الصحيح للتقييم الأولي لمصاب الحوادث؟', opts: ['ABCDE', 'DCBAE', 'BCEDA', 'CADBE'], ans: 0 },
      { cat: 'الطوارئ والإسعاف', q: 'ما نسبة الضغطات إلى الأنفاس في الإنعاش القلبي الرئوي للبالغين (منقذ واحد)؟', opts: ['30 ضغطة : 2 نفس', '15 ضغطة : 2 نفس', '5 ضغطات : 1 نفس', '20 ضغطة : 3 أنفاس'], ans: 0 },
      { cat: 'العناية المركزة', q: 'ما القيمة الطبيعية لإشباع الأكسجين (SpO2) لدى البالغ السليم؟', opts: ['95% إلى 100%', '80% إلى 88%', '70% إلى 79%', '88% إلى 91%'], ans: 0 },
      { cat: 'العناية المركزة', q: 'ما أول علامة مبكرة لضعف التروية الدماغية في العناية المركزة؟', opts: ['تغيّر مستوى الوعي', 'ارتفاع الحرارة فقط', 'احمرار الجلد', 'سعال جاف'], ans: 0 },
      { cat: 'التمريض الباطني', q: 'أي موقع يُنصح به لحقن الأنسولين لضمان امتصاص منتظم وأسرع؟', opts: ['البطن (مع الابتعاد عن السرة)', 'ساعد اليد', 'باطن القدم', 'فوق المرفق'], ans: 0 },
      { cat: 'التمريض الباطني', q: 'ما الإجراء الإسعافي الفوري لمريض سكري واعٍ يعاني من هبوط سكر حاد؟', opts: ['إعطاؤه 15 غرام سكر سريع الامتصاص فموياً', 'حقنه بأنسولين إضافي', 'إعطاؤه ماءً فقط', 'جعله يركض لتنشيط الدورة'], ans: 0 },
      { cat: 'التمريض الجراحي', q: 'ما الهدف الرئيسي من تشجيع المريض على النهوض المبكر بعد الجراحة؟', opts: ['الوقاية من الخثار الوريدي العميق وتحسين التنفس', 'رفع درجة الحرارة', 'تقليل شرب السوائل', 'تأخير التئام الجرح'], ans: 0 },
      { cat: 'التمريض الجراحي', q: 'أي علامة تدل على التهاب الجرح الجراحي؟', opts: ['احمرار وتورم وخروج قيح مع حرارة موضعية', 'جفاف حواف الجرح', 'شحوب طبيعي حول الغرز', 'انخفاض الألم تدريجياً'], ans: 0 },
      { cat: 'تمريض الأطفال', q: 'متى يُجرى تقييم APGAR لحديث الولادة؟', opts: ['بعد دقيقة واحدة و5 دقائق من الولادة', 'بعد ساعة واحدة فقط', 'بعد 24 ساعة', 'قبل الولادة بيوم'], ans: 0 },
      { cat: 'تمريض الأطفال', q: 'ما العضلة المفضّلة للحقن العضلي عند الرضع دون السنتين؟', opts: ['المتسعة الوحشية (Vastus lateralis)', 'العضلة الدالية فقط', 'الألوية الظهرية', 'عضلة الساعد'], ans: 0 },
      { cat: 'النسائية والتوليد', q: 'ما الهدف من تدليك قاع الرحم مباشرة بعد ولادة المشيمة؟', opts: ['تحفيز انقباض الرحم والوقاية من النزيف', 'تخفيف آلام الظهر', 'تسريع رضاعة الطفل', 'زيادة إفراز الحليب'], ans: 0 },
      { cat: 'مكافحة العدوى', q: 'أي إجراء يُعدّ الأهم لمنع انتقال العدوى داخل المستشفى؟', opts: ['نظافة اليدين قبل وبعد كل تماس مع المريض', 'ارتداء ساعتين في اليد', 'فتح النوافذ فقط', 'تبديل الملاءة أسبوعياً'], ans: 0 },
      { cat: 'الصحة النفسية', q: 'ما المبدأ الأساسي في التواصل العلاجي مع مريض يعاني من الهلاوس؟', opts: ['تقبّل مشاعره دون تأكيد صحة الهلوسة أو الجدال معه', 'تأييد الهلوسة بالكامل', 'الصراخ لتنبيهه', 'تجاهله التام'], ans: 0 }
    ];

    let examState = { items: [], idx: 0, answers: {}, leftSec: 0, timerId: null };

    function renderExamSetup() {
      clearInterval(examState.timerId);
      document.getElementById('v270-exam-timer')?.classList.add('hidden');
      const body = document.getElementById('v270-exam-body');
      if (!body) return;
      const cats = Array.from(new Set(EXAM_BANK.map(x => x.cat)));
      body.innerHTML = `
        <div class="p-3.5 rounded-2xl bg-indigo-50/90 border border-indigo-200 space-y-1">
          <div class="font-black text-indigo-900">اختبر نفسك بزمن حقيقي واحصل على تقرير نقاط الضعف</div>
          <div class="text-[11px] font-bold text-indigo-700">يتم احتساب الاختبار تلقائياً ضمن المهام بعد التسليم.</div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <label class="space-y-1 font-black text-slate-700">عدد الأسئلة
            <select id="v270-ex-count" class="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-bold">
              <option value="5">5 أسئلة</option>
              <option value="10" selected>10 أسئلة</option>
              <option value="15">15 سؤالاً</option>
            </select>
          </label>
          <label class="space-y-1 font-black text-slate-700">المدة الزمنية
            <select id="v270-ex-mins" class="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-bold">
              <option value="5">5 دقائق</option>
              <option value="10" selected>10 دقائق</option>
              <option value="20">20 دقيقة</option>
            </select>
          </label>
          <label class="space-y-1 font-black text-slate-700">التخصص
            <select id="v270-ex-cat" class="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-bold">
              <option value="all">شامل جميع التخصصات</option>
              ${cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
            </select>
          </label>
        </div>
        <button id="btn-v270-start-exam" type="button" class="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm transition">🚀 ابدأ الامتحان المؤقّت الآن</button>
      `;
    }

    function fmtTime(sec) {
      const m = Math.floor(sec / 60), s = sec % 60;
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }

    function startTimedExam() {
      const cnt = Number(document.getElementById('v270-ex-count')?.value || 10);
      const mins = Number(document.getElementById('v270-ex-mins')?.value || 10);
      const cat = document.getElementById('v270-ex-cat')?.value || 'all';
      let pool = cat === 'all' ? [...EXAM_BANK] : EXAM_BANK.filter(x => x.cat === cat);
      if (pool.length < cnt) pool = [...EXAM_BANK];
      pool.sort(() => Math.random() - 0.5);
      examState = { items: pool.slice(0, Math.min(cnt, pool.length)), idx: 0, answers: {}, leftSec: mins * 60, timerId: null };
      const tEl = document.getElementById('v270-exam-timer');
      if (tEl) { tEl.classList.remove('hidden'); tEl.textContent = fmtTime(examState.leftSec); }
      examState.timerId = setInterval(() => {
        examState.leftSec--;
        if (tEl) tEl.textContent = fmtTime(Math.max(0, examState.leftSec));
        if (examState.leftSec <= 0) finishTimedExam();
      }, 1000);
      renderExamQuestion();
    }

    function renderExamQuestion() {
      const body = document.getElementById('v270-exam-body');
      const cur = examState.items[examState.idx];
      if (!body || !cur) return;
      const picked = examState.answers[examState.idx];
      const pct = Math.round(((examState.idx + 1) / examState.items.length) * 100);
      body.innerHTML = `
        <div class="flex items-center justify-between text-[11px] font-black text-slate-600">
          <span>سؤال ${examState.idx + 1} من ${examState.items.length}</span>
          <span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">${esc(cur.cat)}</span>
        </div>
        <div class="w-full h-2 rounded-full bg-slate-200 overflow-hidden"><div class="h-full bg-indigo-600" style="width:${pct}%"></div></div>
        <div class="p-3.5 rounded-2xl bg-white border border-slate-200 font-black text-sm text-slate-900 leading-relaxed">${esc(cur.q)}</div>
        <div class="space-y-2">
          ${cur.opts.map((o, i) => `
            <button type="button" data-v270-ex-opt="${i}" class="w-full p-3 rounded-2xl border text-right font-bold transition ${picked === i ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-800 border-slate-200 hover:bg-indigo-50'}">${esc(o)}</button>
          `).join('')}
        </div>
        <div class="flex items-center justify-between gap-2 pt-2">
          <button id="btn-v270-ex-prev" type="button" class="px-4 py-2 rounded-xl bg-slate-100 font-black text-slate-700" ${examState.idx === 0 ? 'disabled' : ''}>السابق</button>
          ${examState.idx < examState.items.length - 1
            ? '<button id="btn-v270-ex-next" type="button" class="px-5 py-2 rounded-xl bg-indigo-600 text-white font-black">التالي ←</button>'
            : '<button id="btn-v270-ex-finish" type="button" class="px-5 py-2 rounded-xl bg-emerald-600 text-white font-black">✓ إنهاء وإصدار التقرير</button>'}
        </div>
      `;
    }

    function finishTimedExam() {
      clearInterval(examState.timerId);
      document.getElementById('v270-exam-timer')?.classList.add('hidden');
      const body = document.getElementById('v270-exam-body');
      if (!body) return;
      let ok = 0;
      const byCat = {};
      const wrongs = [];
      examState.items.forEach((it, i) => {
        if (!byCat[it.cat]) byCat[it.cat] = { total: 0, ok: 0 };
        byCat[it.cat].total++;
        if (examState.answers[i] === it.ans) {
          ok++; byCat[it.cat].ok++;
        } else {
          wrongs.push({ q: it.q, correct: it.opts[it.ans], cat: it.cat });
        }
      });
      const pct = Math.round((ok / Math.max(1, examState.items.length)) * 100);
      const ranked = Object.entries(byCat).map(([cat, v]) => ({ cat, pct: Math.round((v.ok / v.total) * 100), ok: v.ok, total: v.total }))
        .sort((a, b) => a.pct - b.pct);

      // Mark verified activity for tasks & monthly badges!
      if (typeof window.v262MarkTaskActivity === 'function') window.v262MarkTaskActivity('mock_exam');
      try {
        const s = JSON.parse(localStorage.getItem('nursing_v270_stats_v1') || '{}') || {};
        s.exams = (Number(s.exams) || 0) + 1;
        s.bestPct = Math.max(Number(s.bestPct) || 0, pct);
        localStorage.setItem('nursing_v270_stats_v1', JSON.stringify(s));
      } catch {}

      body.innerHTML = `
        <div class="p-4 rounded-2xl text-center space-y-1 ${pct >= 70 ? 'bg-emerald-50 border border-emerald-300 text-emerald-900' : 'bg-amber-50 border border-amber-300 text-amber-900'}">
          <div class="text-3xl font-black">${pct}%</div>
          <div class="font-black">أجبت بشكل صحيح على ${ok} من ${examState.items.length} سؤالاً</div>
        </div>
        <div class="space-y-2">
          <div class="font-black text-slate-900">📊 تقرير نقاط الضعف حسب التخصص:</div>
          ${ranked.map(r => `
            <div class="p-2.5 rounded-xl bg-white border border-slate-200 space-y-1">
              <div class="flex justify-between font-bold"><span>${esc(r.cat)}</span><span class="${r.pct < 60 ? 'text-rose-600' : 'text-emerald-700'}">${r.pct}% (${r.ok}/${r.total})</span></div>
              <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden"><div class="h-full ${r.pct < 60 ? 'bg-rose-500' : 'bg-emerald-500'}" style="width:${r.pct}%"></div></div>
            </div>
          `).join('')}
        </div>
        ${wrongs.length ? `
          <div class="space-y-1.5">
            <div class="font-black text-rose-700">❌ راجع الأسئلة الخاطئة (${wrongs.length}):</div>
            ${wrongs.map(w => `<div class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 space-y-0.5"><div class="font-bold text-slate-900">${esc(w.q)}</div><div class="text-[11px] font-black text-emerald-700">الصحيح: ${esc(w.correct)}</div></div>`).join('')}
          </div>
        ` : '<div class="p-3 rounded-xl bg-emerald-50 text-emerald-800 font-black text-center">ممتاز! لم تخطئ في أي سؤال 🎉</div>'}
        <button id="btn-v270-ex-retry" type="button" class="w-full py-2.5 rounded-2xl bg-indigo-600 text-white font-black">🔄 امتحان جديد</button>
      `;
    }

    // =========================================================================
    // 2. SMART WEEKLY STUDY PLANNER
    // =========================================================================
    const PLAN_KEY = 'nursing_smart_plan_v1';
    const DAYS_AR = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

    function renderPlanner() {
      const body = document.getElementById('v270-planner-body');
      if (!body) return;
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem(PLAN_KEY) || 'null'); } catch {}
      const subjVal = saved?.rawSubjects || 'التمريض الباطني, علم الأدوية, التشريح, المهارات السريرية';
      const hrsVal = saved?.hours || 3;
      const dateVal = saved?.examDate || '';
      const planRows = Array.isArray(saved?.days) ? saved.days : [];

      body.innerHTML = `
        <div class="p-3.5 rounded-2xl bg-teal-50 border border-teal-200 space-y-2">
          <div class="font-black text-teal-900">أدخل موادك وساعات مذاكرتك لنولّد لك جدولاً أسبوعياً متوازناً</div>
          <input id="v270-pl-subjects" type="text" value="${esc(subjVal)}" placeholder="اكتب المواد مفصولة بفاصلة..." class="w-full p-2.5 rounded-xl border border-teal-200 bg-white font-bold" />
          <div class="grid grid-cols-2 gap-2">
            <label class="font-bold text-slate-700">ساعات يومياً
              <input id="v270-pl-hours" type="number" min="1" max="12" value="${hrsVal}" class="w-full p-2 rounded-xl border border-teal-200 bg-white font-bold mt-1" />
            </label>
            <label class="font-bold text-slate-700">تاريخ الامتحان
              <input id="v270-pl-date" type="date" value="${esc(dateVal)}" class="w-full p-2 rounded-xl border border-teal-200 bg-white font-bold mt-1" />
            </label>
          </div>
          <button id="btn-v270-gen-plan" type="button" class="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-black">✨ توليد الجدول الأسبوعي الذكي</button>
        </div>
        <div class="space-y-2">
          ${planRows.map((d, i) => `
            <button type="button" data-v270-pl-toggle="${i}" class="w-full p-3 rounded-2xl border text-right flex items-center justify-between gap-2 ${d.done ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-white border-slate-200 text-slate-800'}">
              <div>
                <div class="font-black">${esc(d.day)} — ${esc(d.subject)}</div>
                <div class="text-[11px] font-bold text-slate-500">${esc(d.task)}</div>
              </div>
              <span class="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${d.done ? 'bg-emerald-600 text-white' : 'bg-slate-100 border border-slate-300 text-transparent'}">✓</span>
            </button>
          `).join('')}
        </div>
      `;
    }

    function generateSmartPlan() {
      const raw = String(document.getElementById('v270-pl-subjects')?.value || '').trim();
      const hours = Math.max(1, Math.min(12, Number(document.getElementById('v270-pl-hours')?.value || 3)));
      const examDate = document.getElementById('v270-pl-date')?.value || '';
      const subs = raw.split(/[,،]/).map(s => s.trim()).filter(Boolean);
      const list = subs.length ? subs : ['مراجعة عامة للتمريض'];
      const days = DAYS_AR.map((day, i) => {
        if (i === 6) return { day, subject: 'مراجعة شاملة وراحة', task: `اختبار مؤقّت (${Math.max(1, hours - 1)} ساعة) + مراجعة الأخطاء`, done: false };
        const sub = list[i % list.length];
        return { day, subject: sub, task: `${hours} ساعات: دراسة محاضرة + مراجعة التمارين + 5 مهارات`, done: false };
      });
      try { localStorage.setItem(PLAN_KEY, JSON.stringify({ rawSubjects: raw, hours, examDate, days })); } catch {}
      renderPlanner();
    }

    // =========================================================================
    // 3. MONTHLY COMMITMENT BADGES
    // =========================================================================
    function renderMonthlyBadges() {
      const body = document.getElementById('v270-badges-body');
      if (!body) return;
      let stats = {}, skillsDone = 0, savedQ = 0, verifiedDays = 0;
      try { stats = JSON.parse(localStorage.getItem('nursing_v270_stats_v1') || '{}') || {}; } catch {}
      try { skillsDone = (JSON.parse(localStorage.getItem('nursing_300_skills_done_v1') || '[]') || []).length; } catch {}
      try { savedQ = (JSON.parse(localStorage.getItem('nursing_saved_questions_v1') || '[]') || []).length; } catch {}
      try {
        const act = JSON.parse(localStorage.getItem('nursing_task_verified_act_v1') || '{}') || {};
        verifiedDays = Object.keys(act).filter(k => k.startsWith('d_')).length;
      } catch {}

      const badges = [
        { icon: '🥉', name: 'المواظب البرونزي', desc: 'أكمل أنشطة موثّقة في 3 أيام مختلفة', cur: verifiedDays, goal: 3 },
        { icon: '🥈', name: 'المتألق الفضي', desc: 'أكمل أنشطة موثّقة في 10 أيام مختلفة', cur: verifiedDays, goal: 10 },
        { icon: '🥇', name: 'البطل الذهبي', desc: 'أكمل أنشطة موثّقة في 20 يوماً مختلفاً', cur: verifiedDays, goal: 20 },
        { icon: '⏱️', name: 'صياد الاختبارات', desc: 'أنهِ 3 امتحانات مؤقّتة', cur: Number(stats.exams) || 0, goal: 3 },
        { icon: '🩺', name: 'بطل المهارات السريرية', desc: 'أتقن 30 مهارة سريرية من أصل 300', cur: skillsDone, goal: 30 },
        { icon: '🔖', name: 'جامع الأسئلة الذهبية', desc: 'احفظ 5 أسئلة مهمة في المرجعية', cur: savedQ, goal: 5 }
      ];

      body.innerHTML = `
        <div class="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 font-bold text-center">تُفتح الأوسمة تلقائياً بناءً على نشاطك الفعلي داخل التطبيق هذا الشهر.</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          ${badges.map(b => {
            const pct = Math.min(100, Math.round((b.cur / b.goal) * 100));
            const ok = b.cur >= b.goal;
            return `<div class="p-3 rounded-2xl border ${ok ? 'bg-emerald-50 border-emerald-300' : 'bg-white border-slate-200'} space-y-1.5">
              <div class="flex items-center gap-2">
                <span class="text-2xl ${ok ? '' : 'grayscale opacity-60'}">${b.icon}</span>
                <div>
                  <div class="font-black text-slate-900">${b.name} ${ok ? '✓' : ''}</div>
                  <div class="text-[10px] font-bold text-slate-500">${b.desc}</div>
                </div>
              </div>
              <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden"><div class="h-full ${ok ? 'bg-emerald-500' : 'bg-amber-400'}" style="width:${pct}%"></div></div>
              <div class="text-[10px] font-black text-slate-600 text-left">${Math.min(b.cur, b.goal)} / ${b.goal}</div>
            </div>`;
          }).join('')}
        </div>
      `;
    }

    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('#btn-v270-open-exam')) {
        document.getElementById('v260-more-hub-modal')?.classList.add('hidden');
        renderExamSetup();
        document.getElementById('v270-timed-exam-modal')?.classList.remove('hidden');
        return;
      }
      if (t.closest('#btn-close-v270-exam')) {
        clearInterval(examState.timerId);
        document.getElementById('v270-timed-exam-modal')?.classList.add('hidden');
        return;
      }
      if (t.closest('#btn-v270-start-exam') || t.closest('#btn-v270-ex-retry')) {
        startTimedExam(); return;
      }
      const exOpt = t.closest('[data-v270-ex-opt]');
      if (exOpt) {
        examState.answers[examState.idx] = Number(exOpt.dataset.v270ExOpt);
        renderExamQuestion(); return;
      }
      if (t.closest('#btn-v270-ex-prev') && examState.idx > 0) { examState.idx--; renderExamQuestion(); return; }
      if (t.closest('#btn-v270-ex-next') && examState.idx < examState.items.length - 1) { examState.idx++; renderExamQuestion(); return; }
      if (t.closest('#btn-v270-ex-finish')) { finishTimedExam(); return; }

      if (t.closest('#btn-v270-open-planner')) {
        document.getElementById('v260-more-hub-modal')?.classList.add('hidden');
        renderPlanner();
        document.getElementById('v270-smart-planner-modal')?.classList.remove('hidden');
        return;
      }
      if (t.closest('#btn-close-v270-planner')) {
        document.getElementById('v270-smart-planner-modal')?.classList.add('hidden');
        return;
      }
      if (t.closest('#btn-v270-gen-plan')) { generateSmartPlan(); return; }
      const plTog = t.closest('[data-v270-pl-toggle]');
      if (plTog) {
        try {
          const idx = Number(plTog.dataset.v270PlToggle);
          const s = JSON.parse(localStorage.getItem(PLAN_KEY) || 'null');
          if (s && s.days && s.days[idx]) {
            s.days[idx].done = !s.days[idx].done;
            localStorage.setItem(PLAN_KEY, JSON.stringify(s));
            renderPlanner();
          }
        } catch {}
        return;
      }

      if (t.closest('#btn-v270-open-badges')) {
        document.getElementById('v260-more-hub-modal')?.classList.add('hidden');
        renderMonthlyBadges();
        document.getElementById('v270-monthly-badges-modal')?.classList.remove('hidden');
        return;
      }
      if (t.closest('#btn-close-v270-badges')) {
        document.getElementById('v270-monthly-badges-modal')?.classList.add('hidden');
        return;
      }
    });
  })();
  