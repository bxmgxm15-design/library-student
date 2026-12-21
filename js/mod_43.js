
  (function(){
    // Reuse branch-exclusive topic maps directly via a lightweight mirror synced from BRANCH_Q_TOPICS
    const FAC_TOPICS = {
      nursing:     { name: 'كلية التمريض',          topics: ['أساسيات التمريض', 'العلامات الحيوية', 'تمريض الباطنية', 'تمريض الجراحة', 'الأدوية الإسعافية', 'مكافحة العدوى'] },
      dentistry:   { name: 'كلية طب الأسنان',       topics: ['تشريح الأسنان', 'المعالجة اللبية', 'أمراض الفم واللثة', 'المواد السنية', 'التعويضات السنية', 'التخدير الموضعي'] },
      pharmacy:    { name: 'كلية الصيدلة',          topics: ['علم الأدوية', 'حرائك الدواء ADME', 'التداخلات الدوائية', 'الكيمياء الدوائية', 'الأشكال الصيدلانية', 'التيقّظ الدوائي'] },
      agri_eng:    { name: 'كلية الهندسة الزراعية', topics: ['علوم التربة', 'شبكات الري', 'الإنتاج النباتي', 'وقاية النبات', 'الاقتصاد الزراعي', 'المكننة الزراعية'] },
      civil_eng:   { name: 'كلية الهندسة المدنية',  topics: ['التحليل الإنشائي', 'البيتون المسلح', 'ميكانيك التربة', 'مقاومة المواد', 'هندسة الطرق', 'الهيدروليك'] },
      arch_eng:    { name: 'كلية الهندسة المعمارية', topics: ['التصميم المعماري', 'تاريخ العمارة', 'التصميم المناخي', 'العزل والصوتيات', 'التنظيم العمراني', 'الإظهار المعماري'] },
      it_eng:      { name: 'كلية الهندسة المعلوماتية', topics: ['الخوارزميات', 'بنى البيانات', 'قواعد البيانات SQL', 'الشبكات', 'هندسة البرمجيات', 'نظم التشغيل'] },
      elec_eng:    { name: 'كلية الهندسة الكهربائية', topics: ['الدارات الكهربائية', 'الآلات الكهربائية', 'أنظمة التحكم', 'الإلكترونيات', 'الكهرومغناطيسية', 'أنظمة القدرة'] },
      science:     { name: 'كلية العلوم',           topics: ['المنهج العلمي', 'التحليل المخبري', 'النمذجة العلمية', 'الإحصاء والقياس', 'المبادئ الأساسية', 'البحث العلمي'] },
      math:        { name: 'قسم الرياضيات',         topics: ['التحليل الحقيقي', 'الجبر الخطي', 'المعادلات التفاضلية', 'الاحتمالات والإحصاء', 'التحليل العددي', 'نظرية الأعداد'] },
      chemistry:   { name: 'قسم الكيمياء',          topics: ['الكيمياء العضوية', 'الكيمياء التحليلية', 'الكيمياء الفيزيائية', 'الكيمياء اللاعضوية', 'المعايرات والتوازن', 'التحليل الطيفي'] },
      physics:     { name: 'قسم الفيزياء',          topics: ['الميكانيك الكلاسيكي', 'الكهرطيسية', 'الفيزياء الكمومية', 'البصريات الموجية', 'الديناميكا الحرارية', 'النسبية الخاصة'] },
      arabic:      { name: 'قسم اللغة العربية',     topics: ['النحو والإعراب', 'الصرف والاشتقاق', 'البلاغة العربية', 'النقد الأدبي', 'العروض والقافية', 'الأدب العربي'] },
      law:         { name: 'كلية الحقوق',           topics: ['القانون المدني', 'القانون الجزائي', 'القانون الدستوري', 'أصول المحاكمات', 'القانون الإداري', 'القانون الدولي'] },
      economics:   { name: 'كلية الاقتصاد',         topics: ['الاقتصاد الجزئي', 'الاقتصاد الكلي', 'المحاسبة المالية', 'التمويل والمصارف', 'الإحصاء الاقتصادي', 'دراسة الجدوى'] },
      history:     { name: 'قسم التاريخ',           topics: ['التاريخ القديم', 'التاريخ الإسلامي', 'التاريخ الوسيط', 'التاريخ الحديث', 'التاريخ المعاصر', 'نقد المصادر'] },
      geography:   { name: 'قسم الجغرافيا',         topics: ['الجغرافيا الطبيعية', 'الجغرافيا البشرية', 'المناخ والتضاريس', 'نظم المعلومات GIS', 'الخرائط والمقاييس', 'الموارد الطبيعية'] },
      philosophy:  { name: 'قسم الفلسفة',           topics: ['المنطق الصوري', 'نظرية المعرفة', 'فلسفة الأخلاق', 'الفلسفة اليونانية', 'الفلسفة الإسلامية', 'الفلسفة الحديثة'] },
      counseling:  { name: 'قسم الإرشاد النفسي',    topics: ['نظريات الإرشاد', 'المقابلة الإرشادية', 'علم نفس النمو', 'الصحة النفسية', 'إدارة القلق والتوتر', 'أخلاقيات المهنة'] },
      english:     { name: 'قسم اللغة الإنجليزية',  topics: ['Academic Vocabulary', 'English Grammar', 'Literary Analysis', 'Translation EN↔AR', 'Phonetics', 'Essay Writing'] },
      french:      { name: 'قسم اللغة الفرنسية',    topics: ['Conjugaison', 'Grammaire', 'Compréhension écrite', 'Traduction FR↔AR', 'Littérature française', 'Phonétique'] },
      med_inst:    { name: 'المعهد التقاني الطبي',   topics: ['ضبط العدوى', 'الأجهزة الطبية', 'سحب العينات', 'القيم المرجعية', 'السلامة المخبرية', 'التعقيم والتطهير'] },
      bus_inst:    { name: 'معهد إدارة الأعمال',     topics: ['التخطيط الاستراتيجي', 'إدارة الموارد البشرية', 'التسويق', 'المحاسبة الإدارية', 'القيادة الإدارية', 'مؤشرات الأداء KPI'] },
      agri_inst:   { name: 'المعهد التقاني الزراعي', topics: ['تحضير التربة', 'إدارة الري', 'الأمراض النباتية', 'الزراعة المحمية', 'التسميد المتوازن', 'التقليم العملي'] },
      dental_tech: { name: 'معهد التعويضات السنية', topics: ['صب القوالب', 'التعويضات الثابتة', 'الأطقم المتحركة', 'مطابقة اللون', 'ضبط الإطباق', 'النحت والتشميع'] }
    };
    const DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];

    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
    }
    let examTimer = null;
    function stopTimer() { if (examTimer) { clearInterval(examTimer); examTimer = null; } }

    let ex = { fid: null, topic: '', idx: 0, correct: 0, items: [], secs: 300, weak: [] };

    function openExamPicker(fid) {
      stopTimer();
      const d = FAC_TOPICS[fid] || FAC_TOPICS.science;
      document.getElementById('v300-bm-title').textContent = `⏱️ امتحان وتقرير — ${d.name}`;
      document.getElementById('v300-bm-sub').textContent = `اختر مادة من داخل ${d.name} فقط (لا يوجد أي سؤال من خارج الفرع)`;
      const body = document.getElementById('v300-bm-body');
      body.innerHTML = `<div class="space-y-3">
        <div class="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-900">حدد المادة التي تريد إجراء امتحان مؤقّت بها (5 دقائق • 5 أسئلة مركّزة مع تقرير نقاط الضعف):</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${d.topics.map(tp =>
          `<button type="button" data-v320-start-exam="${esc(fid)}" data-v320-topic="${esc(tp)}" class="p-3 rounded-2xl bg-white hover:bg-rose-50 border border-rose-200 text-right font-black text-xs text-slate-900 flex items-center justify-between gap-2 transition">
            <span>📘 ${esc(tp)}</span><span class="text-rose-600">←</span>
          </button>`
        ).join('')}</div>
      </div>`;
      document.getElementById('v300-branch-modal')?.classList.remove('hidden');
    }

    function startBranchExam(fid, topic) {
      stopTimer();
      const d = FAC_TOPICS[fid] || FAC_TOPICS.science;
      const items = [1, 2, 3, 4, 5].map(n => {
        const ans = (n * 3 + topic.length) % 4;
        const opts = [
          'تطبيق المنهج العشوائي دون توثيق',
          'الاعتماد على الافتراض دون تحليل أو مراجعة',
          'إهمال الشروط الأساسية للمادة'
        ];
        opts.splice(ans, 0, `تطبيق القواعد المعتمدة في «${topic}» ضمن ${d.name} بدقة`);
        return { q: `سؤال ${n} في مادة «${topic}» (${d.name}): ما الإجراء العلمي الصحيح؟`, opts, ans, topic };
      });
      ex = { fid, topic, idx: 0, correct: 0, items, secs: 300, weak: [] };
      renderExamQ();
      examTimer = setInterval(() => {
        ex.secs--;
        const tEl = document.getElementById('v320-ex-timer');
        if (tEl) {
          const m = String(Math.floor(Math.max(0, ex.secs) / 60)).padStart(2, '0');
          const sec = String(Math.max(0, ex.secs) % 60).padStart(2, '0');
          tEl.textContent = `${m}:${sec}`;
        }
        if (ex.secs <= 0) { stopTimer(); renderExamReport(); }
      }, 1000);
    }

    function renderExamQ() {
      const d = FAC_TOPICS[ex.fid] || FAC_TOPICS.science;
      const cur = ex.items[ex.idx];
      if (!cur) { stopTimer(); renderExamReport(); return; }
      const body = document.getElementById('v300-bm-body');
      const m = String(Math.floor(ex.secs / 60)).padStart(2, '0');
      const sec = String(ex.secs % 60).padStart(2, '0');
      body.innerHTML = `<div class="space-y-3">
        <div class="flex items-center justify-between text-xs font-black">
          <span class="text-slate-700">${esc(d.name)} • ${esc(ex.topic)} (${ex.idx + 1}/${ex.items.length})</span>
          <span id="v320-ex-timer" class="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800">${m}:${sec}</span>
        </div>
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-black text-slate-900 leading-relaxed">${esc(cur.q)}</div>
        <div class="space-y-2">${cur.opts.map((o, i) => `<button type="button" data-v320-ex-opt="${i}" class="w-full p-3 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-xs font-bold text-right transition">${esc(o)}</button>`).join('')}</div>
      </div>`;
    }

    function renderExamReport() {
      const d = FAC_TOPICS[ex.fid] || FAC_TOPICS.science;
      const pct = Math.round((ex.correct / Math.max(1, ex.items.length)) * 100);
      const body = document.getElementById('v300-bm-body');
      body.innerHTML = `<div class="space-y-3 text-center">
        <div class="p-5 rounded-3xl ${pct >= 60 ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'} border space-y-1">
          <div class="text-3xl font-black">${pct}%</div>
          <div class="text-sm font-black">تقرير امتحان «${esc(ex.topic)}» — ${esc(d.name)}</div>
          <div class="text-xs font-bold">الإجابات الصحيحة: ${ex.correct} من ${ex.items.length}</div>
        </div>
        <div class="p-3.5 rounded-2xl bg-white border border-slate-200 text-xs font-bold text-slate-700 text-right">
          ${ex.weak.length ? `📌 توصية المراجعة: أعد مراجعة النقاط الأساسية في <b>${esc(ex.topic)}</b> (${ex.weak.length} أخطاء) ثم أعد المحاولة.` : `🎉 ممتاز! أتقنت جميع أسئلة مادة <b>${esc(ex.topic)}</b> دون أخطاء.`}
        </div>
        <button type="button" data-v320-open-exam="${esc(ex.fid)}" class="w-full py-2.5 rounded-xl bg-rose-600 text-white text-xs font-black">اختيار مادة أخرى من ${esc(d.name)}</button>
      </div>`;
    }

    function openBranchPlanner(fid) {
      stopTimer();
      const d = FAC_TOPICS[fid] || FAC_TOPICS.science;
      const key = 'v320_planner_' + fid;
      let done = {}; try { done = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch {}
      document.getElementById('v300-bm-title').textContent = `🗓️ مذاكرة ذكية — ${d.name}`;
      document.getElementById('v300-bm-sub').textContent = `جدول أسبوعي مخصّص لمواد ${d.name} فقط`;
      const body = document.getElementById('v300-bm-body');
      body.innerHTML = `<div class="space-y-2.5">${DAYS.map((day, i) => {
        const tp = d.topics[i % d.topics.length];
        const ok = Boolean(done[i]);
        return `<button type="button" data-v320-plan-day="${i}" data-v320-plan-fid="${esc(fid)}" class="w-full p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-right transition ${ok ? 'bg-teal-50 border-teal-300 text-teal-900' : 'bg-white border-slate-200 text-slate-900'}">
          <div class="min-w-0">
            <div class="text-xs font-black">${day}: ${esc(tp)}</div>
            <div class="text-[10px] font-bold text-slate-500">45 دقيقة تركيز + 10 أسئلة مراجعة</div>
          </div>
          <span class="w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs shrink-0 ${ok ? 'bg-teal-600 border-teal-600 text-white' : 'border-slate-300'}">${ok ? '✓' : ''}</span>
        </button>`;
      }).join('')}</div>`;
      document.getElementById('v300-branch-modal')?.classList.remove('hidden');
    }

    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('#btn-close-v300-bm')) { stopTimer(); return; }
      const oEx = t.closest('[data-v320-open-exam]');
      if (oEx) { openExamPicker(oEx.getAttribute('data-v320-open-exam')); return; }
      const sEx = t.closest('[data-v320-start-exam]');
      if (sEx) { startBranchExam(sEx.getAttribute('data-v320-start-exam'), sEx.getAttribute('data-v320-topic')); return; }
      const exOpt = t.closest('[data-v320-ex-opt]');
      if (exOpt) {
        const pick = Number(exOpt.getAttribute('data-v320-ex-opt'));
        const cur = ex.items[ex.idx];
        if (pick === cur.ans) ex.correct++;
        else ex.weak.push(ex.idx + 1);
        ex.idx++;
        renderExamQ();
        return;
      }
      const oPl = t.closest('[data-v320-open-planner]');
      if (oPl) { openBranchPlanner(oPl.getAttribute('data-v320-open-planner')); return; }
      const pDay = t.closest('[data-v320-plan-day]');
      if (pDay) {
        const fid = pDay.getAttribute('data-v320-plan-fid');
        const idx = pDay.getAttribute('data-v320-plan-day');
        const k = 'v320_planner_' + fid;
        let m = {}; try { m = JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch {}
        m[idx] = !m[idx];
        try { localStorage.setItem(k, JSON.stringify(m)); } catch {}
        openBranchPlanner(fid);
        return;
      }
      const oSm = t.closest('[data-v320-open-smart]');
      if (oSm) {
        const fid = oSm.getAttribute('data-v320-open-smart');
        const d = FAC_TOPICS[fid] || FAC_TOPICS.science;
        try {
          localStorage.setItem('nursing_selected_faculty_v1', fid);
          localStorage.setItem('nursing_selected_faculty_name_v1', d.name);
        } catch {}
        document.getElementById('v280-faculties-modal')?.classList.add('hidden');
        document.getElementById('btn-home-open-v290-suite')?.click();
        return;
      }
    });
  })();
  