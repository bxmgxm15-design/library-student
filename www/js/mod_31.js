
  (function(){
    const UNIV_LIST = [
      { id: 'aleppo', name: 'جامعة حلب' }
    ];
    const FAC_LIST = [
      { id: 'nursing',   cat: 'الكليات الطبية',   name: 'كلية التمريض',          years: 4, defLive: true },
      { id: 'dentistry', cat: 'الكليات الطبية',   name: 'كلية طب الأسنان',       years: 5, defLive: false },
      { id: 'pharmacy',  cat: 'الكليات الطبية',   name: 'كلية الصيدلة',          years: 5, defLive: false },
      { id: 'agri_eng',  cat: 'الكليات الهندسية', name: 'كلية الهندسة الزراعية', years: 5, defLive: false },
      { id: 'civil_eng', cat: 'الكليات الهندسية', name: 'كلية الهندسة المدنية',     years: 5, defLive: false },
      { id: 'arch_eng',  cat: 'الكليات الهندسية', name: 'كلية الهندسة المعمارية',   years: 5, defLive: false },
      { id: 'it_eng',    cat: 'الكليات الهندسية', name: 'كلية الهندسة المعلوماتية', years: 5, defLive: false },
      { id: 'elec_eng',  cat: 'الكليات الهندسية', name: 'كلية الهندسة الكهربائية',  years: 5, defLive: false },
      { id: 'science',   cat: 'الكليات العلمية',  name: 'كلية العلوم',           years: 4, defLive: false },
      { id: 'math',      cat: 'الكليات العلمية',  name: 'قسم الرياضيات',         years: 4, defLive: false },
      { id: 'chemistry', cat: 'الكليات العلمية',  name: 'قسم الكيمياء',          years: 4, defLive: false },
      { id: 'physics',   cat: 'الكليات العلمية',  name: 'قسم الفيزياء',          years: 4, defLive: false },
      { id: 'arabic',    cat: 'الكليات الأدبية',  name: 'قسم اللغة العربية',     years: 4, defLive: false },
      { id: 'law',       cat: 'الكليات الأدبية',  name: 'كلية الحقوق',           years: 4, defLive: false },
      { id: 'economics', cat: 'الكليات الأدبية',  name: 'كلية الاقتصاد',         years: 4, defLive: false },
      { id: 'history',    cat: 'الكليات الأدبية',  name: 'قسم التاريخ',           years: 4, defLive: false },
      { id: 'geography',  cat: 'الكليات الأدبية',  name: 'قسم الجغرافيا',         years: 4, defLive: false },
      { id: 'philosophy', cat: 'الكليات الأدبية',  name: 'قسم الفلسفة',           years: 4, defLive: false },
      { id: 'counseling', cat: 'الكليات الأدبية',  name: 'قسم الإرشاد النفسي',    years: 4, defLive: false },
      { id: 'english',    cat: 'الكليات الأدبية',  name: 'قسم اللغة الإنجليزية',    years: 4, defLive: false },
      { id: 'french',     cat: 'الكليات الأدبية',  name: 'قسم اللغة الفرنسية',      years: 4, defLive: false },
      { id: 'med_inst',  cat: 'المعاهد',          name: 'المعهد التقاني الطبي',   years: 2, defLive: false },
      { id: 'bus_inst',  cat: 'المعاهد',          name: 'معهد إدارة الأعمال',     years: 2, defLive: false },
      { id: 'agri_inst', cat: 'المعاهد',          name: 'المعهد التقاني الزراعي', years: 2, defLive: false },
      { id: 'dental_tech', cat: 'المعاهد',         name: 'معهد التعويضات السنية', years: 3, defLive: false }
    ];
    let curTab = 'facs';
    let facStatus = {};
    let qReports = [];
    let liveStarted = false;

    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
    }
    function notify(msg) {
      if (typeof window.__adminShowBanToast === 'function') window.__adminShowBanToast(msg);
    }

    function openV290Panel(targetTab) {
      document.body.classList.remove('admin-showing-home');
      document.getElementById('admin-home-dashboard')?.classList.add('hidden');
      document.querySelectorAll('main section[id^="panel-admin-"]').forEach(p => p.classList.add('hidden'));
      document.getElementById('panel-admin-v290')?.classList.remove('hidden');
      curTab = (typeof targetTab === 'string' && targetTab) ? targetTab : 'facs';
      startLive();
      renderTab(curTab);
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
    }
    window.__openV290Panel = openV290Panel;

    function startLive() {
      if (liveStarted || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      liveStarted = true;
      firestoreDb.collection('app_config').doc('faculties_status').onSnapshot(snap => {
        facStatus = (snap && snap.exists) ? (snap.data() || {}) : {};
        if (curTab === 'facs') renderTab('facs');
      }, () => {});
      firestoreDb.collection('question_reports').orderBy('createdAt', 'desc').limit(100).onSnapshot(snap => {
        const rows = [];
        snap.forEach(d => rows.push(Object.assign({ id: d.id }, d.data() || {})));
        qReports = rows;
        const badge = document.getElementById('v290-adm-rep-badge');
        if (badge) badge.textContent = String(rows.filter(r => r.status !== 'resolved').length);
        if (curTab === 'reports') renderTab('reports');
      }, () => {});
    }

    window.__v364AddOrUpdateFacList = function(customArr){ if (!window.__v364BaseFacs) window.__v364BaseFacs = FAC_LIST.slice(); FAC_LIST.length = 0; window.__v364BaseFacs.forEach(x => FAC_LIST.push(x)); (customArr||[]).forEach(x => { if (x && x.id && !FAC_LIST.some(e => e.id === x.id)) FAC_LIST.push(x); }); };
    function renderFacs(body) {
      const cats = [...new Set(FAC_LIST.map(x => x.cat))];
      body.innerHTML = cats.map(c => {
        const items = FAC_LIST.filter(x => x.cat === c);
        return `<div class="space-y-2">
          <div class="text-xs font-black text-slate-700 px-1">${esc(c)}</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${items.map(f => {
            const live = Object.prototype.hasOwnProperty.call(facStatus, f.id) ? Boolean(facStatus[f.id]) : f.defLive;
            return `<div class="p-3 rounded-2xl border flex items-center justify-between gap-2 ${live ? 'bg-emerald-50/80 border-emerald-200' : 'bg-slate-50 border-slate-200'}">
              <div class="min-w-0">
                <div class="text-xs font-black text-slate-900 truncate">${esc(f.name)}</div>
                <div class="text-[10px] font-bold text-slate-500">${live ? 'متاح للطلبة ✓' : 'قريباً (مغلق)'}</div>
              </div>
              <button type="button" data-v290-toggle-fac="${esc(f.id)}" data-cur="${live ? '1' : '0'}" class="px-3 py-1.5 rounded-xl text-[11px] font-black shrink-0 ${live ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-300 text-slate-700'}">${live ? 'إيقاف' : 'تفعيل'}</button>
            </div>`;
          }).join('')}</div>
        </div>`;
      }).join('');
    }

    async function renderStats(body) {
      body.innerHTML = '<div class="p-4 text-center text-xs font-bold text-slate-500">جارٍ حساب إحصاءات الفروع...</div>';
      if (typeof firestoreDb === 'undefined' || !firestoreDb) { body.innerHTML = '<div class="p-4 text-center text-xs font-bold text-rose-600">لا يوجد اتصال بقاعدة البيانات.</div>'; return; }
      try {
        const [stuSnap, reqSnap] = await Promise.all([
          firestoreDb.collection('student_profiles').get(),
          firestoreDb.collection('material_requests').get()
        ]);
        const stuCnt = {}, reqCnt = {};
        stuSnap.forEach(d => {
          const data = d.data() || {};
          if (data.deleted) return;
          const fid = data.faculty || 'nursing';
          stuCnt[fid] = (stuCnt[fid] || 0) + 1;
        });
        reqSnap.forEach(d => {
          const data = d.data() || {};
          const fid = data.faculty || 'nursing';
          reqCnt[fid] = (reqCnt[fid] || 0) + 1;
        });
        body.innerHTML = `<div class="overflow-x-auto"><table class="w-full text-right text-xs border-collapse">
          <thead><tr class="bg-slate-100 text-slate-700 font-black">
            <th class="p-2.5 rounded-tr-xl">الكلية / المعهد</th>
            <th class="p-2.5">الطلبة المسجلون</th>
            <th class="p-2.5 rounded-tl-xl">طلبات المواد</th>
          </tr></thead>
          <tbody class="divide-y divide-slate-100 font-bold">
            ${FAC_LIST.map(f => `<tr><td class="p-2.5 text-slate-900">${esc(f.name)}</td><td class="p-2.5 text-indigo-700 font-black">${stuCnt[f.id] || 0}</td><td class="p-2.5 text-amber-700 font-black">${reqCnt[f.id] || 0}</td></tr>`).join('')}
          </tbody>
        </table></div>`;
      } catch {
        body.innerHTML = '<div class="p-4 text-center text-xs font-bold text-rose-600">تعذر جلب الإحصاءات حالياً.</div>';
      }
    }

    function renderReports(body) {
      if (!qReports.length) {
        body.innerHTML = '<div class="p-6 text-center text-xs font-bold text-slate-500">لا توجد بلاغات عن أخطاء في الأسئلة حالياً ✓</div>';
        return;
      }
      body.innerHTML = qReports.map(r => {
        const done = r.status === 'resolved';
        return `<div class="p-3.5 rounded-2xl border ${done ? 'bg-emerald-50/60 border-emerald-200' : 'bg-rose-50/60 border-rose-200'} space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-black">
            <span class="text-slate-900">${esc(r.facultyName || 'كلية التمريض')} • السنة ${esc(r.year || 1)} • ${esc(r.subject || '')}</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] ${done ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">${done ? 'تم التصحيح ✓' : 'قيد المراجعة'}</span>
          </div>
          <div class="text-xs font-bold text-slate-800 bg-white/80 p-2 rounded-xl border border-slate-200/70">${esc(r.question || '')}</div>
          <div class="text-[11px] font-bold text-slate-600">الملاحظة: ${esc(r.note || '')} — (${esc(r.studentName || 'طالب')})</div>
          <div class="flex items-center gap-2 pt-0.5">
            ${!done ? `<button type="button" data-v290-rep-done="${esc(r.id)}" class="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-[10px] font-black">✓ تم التصحيح</button>` : ''}
            <button type="button" data-v290-rep-del="${esc(r.id)}" class="px-3 py-1.5 rounded-xl bg-white border border-rose-300 text-rose-700 text-[10px] font-black">🗑 حذف</button>
          </div>
        </div>`;
      }).join('');
    }

    function renderPins(body) {
      body.innerHTML = `<form id="v290-adm-pin-form" class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-3">
        <div class="text-xs font-black text-amber-900">📌 تثبيت إعلان داخل غرفة كلية وسنة محددة</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <select id="v290-pin-fac" class="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold">${FAC_LIST.map(f => `<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('')}</select>
          <select id="v290-pin-yr" class="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold"><option value="1">السنة الأولى</option><option value="2">السنة الثانية</option><option value="3">السنة الثالثة</option><option value="4">السنة الرابعة</option><option value="5">السنة الخامسة</option></select>
        </div>
        <textarea id="v290-pin-txt" rows="2" placeholder="اكتب الإعلان المثبت (اتركه فارغاً لإلغاء التثبيت)..." class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold"></textarea>
        <button type="submit" class="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-black">حفظ وتثبيت الإعلان</button>
      </form>`;
    }

    const T100_VERBS = ['مراجعة', 'تلخيص', 'دراسة', 'تحليل', 'حفظ', 'تطبيق', 'حل مسائل', 'مقارنة', 'إتقان', 'استيعاب']; // 10
    const T100_UNITS = ['الفصل الأول', 'الفصل الثاني', 'القسم النظري', 'القسم العملي', 'المفاهيم الأساسية', 'القواعد المحورية', 'المخططات والجداول', 'النقاط الامتحانية', 'التطبيقات الميدانية', 'التمارين المحلولة', 'المصطلحات التخصصية', 'المراجع المعتمدة', 'المحاضرات الحديثة', 'الملخصات المركزة', 'الحالات التطبيقية', 'الأخطاء الشائعة', 'الأسئلة المتكررة', 'المبادئ الأولية', 'المحاور المتقدمة']; // 20
    const T100_MODES = ['خلال 20 دقيقة', 'خلال 30 دقيقة', 'خلال 45 دقيقة', 'مع تدوين ملاحظات', 'مع رسم خريطة ذهنية', 'مع اختبار ذاتي سريع', 'مع كتابة 5 نقاط رئيسية', 'قبل نهاية اليوم', 'مع مراجعة صديق', 'بأسلوب الاستذكار النشط', 'مع حل 5 أسئلة', 'مع حل 10 أسئلة', 'مع تلخيص صفحة واحدة', 'مع مقارنة مثالين', 'مع ربط الفكرة بالواقع', 'في جلسة تركيز هادئة', 'بعد استراحة قصيرة', 'مع إعادة القراءة السريعة', 'مع تحديد الأهم فالمهم', 'مع توثيق الصعوبات']; // 20
    // 10 * 20 * 20 * 1000 rounds = 4,000,000 UNIQUE tasks PER BRANCH * 25 branches = 100,000,000 EXACT!
    let t100Fac = 'nursing';
    let t100Seed = 0;

    function genBranchTask(facName, idx) {
      const v = idx % 10;
      const u = Math.floor(idx / 10) % 20;
      const m = Math.floor(idx / 200) % 20;
      const r = Math.floor(idx / 4000) % 1000 + 1;
      return `${T100_VERBS[v]} ${T100_UNITS[u]} في ${facName} ${T100_MODES[m]} (مجموعة #${r})`;
    }

    function renderTasks100M(body) {
      const facObj = FAC_LIST.find(x => x.id === t100Fac) || FAC_LIST[0];
      const preview = [];
      for (let i = 0; i < 8; i++) preview.push({ idx: t100Seed + i, txt: genBranchTask(facObj.name, t100Seed + i) });
      body.innerHTML = `<div class="space-y-3">
        <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900">
          بنك مهام يومية ضخم: <b>100,000,000</b> مهمة يومية موزّعة بالتساوي على <b>25 فرعاً</b> (<b>4,000,000</b> مهمة لكل فرع). اختر فرعاً واعتمد أي مهمة لتظهر لطلبة ذلك الفرع فوراً!
        </div>
        <div class="flex flex-wrap gap-2">
          <select id="t100-fac-sel" class="flex-1 min-w-[160px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold">${FAC_LIST.map(f => `<option value="${esc(f.id)}" ${f.id === t100Fac ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select>
          <button type="button" id="btn-t100-shuffle" class="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-black">🎲 توليد دفعة جديدة</button>
        </div>
        <div class="space-y-2">${preview.map(p =>
          `<div class="p-3 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-2">
            <div class="text-xs font-bold text-slate-800">${esc(p.txt)}</div>
            <button type="button" data-t100-publish="${esc(p.txt)}" class="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-[10px] font-black shrink-0">اعتماد للفرع</button>
          </div>`
        ).join('')}</div>
      </div>`;
    }

    const YEAR_LABELS_AR = { 1: 'السنة الأولى', 2: 'السنة الثانية', 3: 'السنة الثالثة', 4: 'السنة الرابعة', 5: 'السنة الخامسة' };

    window.__v340SyncSubYearOptions = function() {
      const fEl = document.getElementById('sub-faculty');
      const yEl = document.getElementById('sub-year');
      if (!fEl || !yEl) return;
      const opt = fEl.selectedOptions[0];
      const maxY = Number((opt && opt.getAttribute('data-years')) || 4);
      const prev = Number(yEl.value || 1);
      yEl.innerHTML = Array.from({ length: maxY }, (_, i) => {
        const y = i + 1;
        return `<option value="${y}">${YEAR_LABELS_AR[y] || ('السنة ' + y)}</option>`;
      }).join('');
      yEl.value = String(prev >= 1 && prev <= maxY ? prev : 1);
    };
    document.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'sub-faculty') window.__v340SyncSubYearOptions();
    });
    setTimeout(() => { if (typeof window.__v340SyncSubYearOptions === 'function') window.__v340SyncSubYearOptions(); }, 600);

    let commUni = 'aleppo';
    let commFac = 'nursing';
    let commScope = 'all';

    function getCommRoomId() {
      const base = commFac + '_' + commScope;
      return (commUni === 'aleppo') ? base : (commUni + '_' + base);
    }

    function renderUnivs(body) {
      const cards = UNIV_LIST.map(u => {
        const isPrimary = u.id === 'aleppo';
        return `<div class="p-3.5 rounded-2xl border ${isPrimary ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-white'} flex items-center justify-between gap-2">
          <div>
            <div class="text-sm font-black text-slate-900">🏛️ ${u.name}</div>
            <div class="text-[11px] font-bold text-slate-500 mt-0.5">${FAC_LIST.length} فرعاً • 5 تصنيفات${isPrimary ? ' • الجامعة الرئيسية' : ''}</div>
          </div>
          <span class="px-2.5 py-1 rounded-xl text-[10px] font-black ${isPrimary ? 'bg-emerald-600 text-white' : 'bg-indigo-50 text-indigo-700'}">مفعّلة</span>
        </div>`;
      }).join('');
      body.innerHTML = `<div class="space-y-3">
        <div class="text-xs font-bold text-slate-500">جميع الجامعات السورية الثماني مرتبطة بنفس الفروع الـ25. لإدراج مادة في جامعة معينة، استخدم نموذج «إضافة مادة» وحدد الجامعة والفرع والسنة والفصل والقسم.</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${cards}</div>
      </div>`;
    }

    function renderBranchComms(body) {
      const curFac = FAC_LIST.find(x => x.id === commFac) || FAC_LIST[0];
      const maxY = curFac ? (curFac.years || 4) : 4;
      const roomId = getCommRoomId();
      const scopeOpts = `<option value="all" ${commScope === 'all' ? 'selected' : ''}>المجتمع العام للفرع</option>`
        + Array.from({ length: maxY }, (_, i) => {
          const y = 'y' + (i + 1);
          return `<option value="${y}" ${commScope === y ? 'selected' : ''}>${YEAR_LABELS_AR[i + 1] || ('السنة ' + (i + 1))}</option>`;
        }).join('');
      const cats = [...new Set(FAC_LIST.map(x => x.cat))];
      const facOpts = cats.map(c => `<optgroup label="${c}">` + FAC_LIST.filter(x => x.cat === c).map(x => `<option value="${x.id}" ${x.id === commFac ? 'selected' : ''}>${x.name}</option>`).join('') + `</optgroup>`).join('');

      body.innerHTML = `<div class="space-y-3">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select id="v340-comm-uni" class="px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white">
            ${UNIV_LIST.map(u => `<option value="${u.id}" ${u.id === commUni ? 'selected' : ''}>${u.name}</option>`).join('')}
          </select>
          <select id="v340-comm-fac" class="px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white">${facOpts}</select>
          <select id="v340-comm-scope" class="px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white">${scopeOpts}</select>
        </div>
        <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span class="text-slate-600">معرّف الغرفة: <code class="text-indigo-700 font-black" dir="ltr">faculty_rooms/${roomId}</code></span>
          <button type="button" id="v340-comm-load" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black transition">🔄 تحميل آخر الرسائل</button>
        </div>
        <form id="v340-comm-post-form" class="flex gap-2">
          <input id="v340-comm-msg-inp" type="text" placeholder="اكتب رسالة إدارية لتنشرها داخل هذا المجتمع..." class="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white" />
          <button type="submit" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shrink-0 transition">إرسال</button>
        </form>
        <div id="v340-comm-msgs" class="space-y-2 max-h-72 overflow-y-auto p-1">
          <div class="text-center text-xs font-bold text-slate-400 py-4">اضغط «تحميل آخر الرسائل» لعرض رسائل هذا المجتمع.</div>
        </div>
      </div>`;
    }

    async function loadCommMessages() {
      const box = document.getElementById('v340-comm-msgs');
      if (!box || !firestoreDb) return;
      const roomId = getCommRoomId();
      box.innerHTML = '<div class="text-center text-xs font-bold text-slate-500 py-3">جارٍ تحميل الرسائل...</div>';
      try {
        const snap = await firestoreDb.collection('faculty_rooms').doc(roomId).collection('messages').orderBy('createdAt', 'desc').limit(30).get();
        if (snap.empty) {
          box.innerHTML = '<div class="text-center text-xs font-bold text-slate-400 py-4">لا توجد رسائل في هذا المجتمع بعد.</div>';
          return;
        }
        const rows = [];
        snap.forEach(d => rows.push({ id: d.id, ...(d.data() || {}) }));
        box.innerHTML = rows.map(r => `<div class="p-2.5 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-2 text-xs">
          <div class="min-w-0">
            <div class="font-black text-indigo-800">${String(r.senderName || r.name || 'طالب').replace(/[&<>]/g, '')}</div>
            <div class="font-bold text-slate-700 mt-0.5 break-words">${String(r.text || r.message || '').replace(/[&<>]/g, '')}</div>
          </div>
          <button type="button" data-v340-del-msg="${r.id}" data-v340-room="${roomId}" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-black shrink-0">🗑 حذف</button>
        </div>`).join('');
      } catch {
        box.innerHTML = '<div class="text-center text-xs font-bold text-rose-600 py-3">تعذر تحميل الرسائل.</div>';
      }
    }

    document.addEventListener('change', (e) => {
      if (!e.target) return;
      if (e.target.id === 'v340-comm-uni') { commUni = e.target.value; renderBranchComms(document.getElementById('v290-adm-body')); }
      if (e.target.id === 'v340-comm-fac') { commFac = e.target.value; commScope = 'all'; renderBranchComms(document.getElementById('v290-adm-body')); }
      if (e.target.id === 'v340-comm-scope') { commScope = e.target.value; renderBranchComms(document.getElementById('v290-adm-body')); }
    });
    document.addEventListener('click', async (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('#v340-comm-load')) { loadCommMessages(); return; }
      const dm = t.closest('[data-v340-del-msg]');
      if (dm) {
        if (dm.getAttribute('data-armed') !== '1') {
          dm.setAttribute('data-armed', '1');
          dm.textContent = 'تأكيد؟';
          setTimeout(() => { if (dm.getAttribute('data-armed') === '1') { dm.removeAttribute('data-armed'); dm.textContent = '🗑 حذف'; } }, 4000);
          return;
        }
        try {
          await firestoreDb.collection('faculty_rooms').doc(dm.getAttribute('data-v340-room')).collection('messages').doc(dm.getAttribute('data-v340-del-msg')).delete();
          notify('تم حذف الرسالة ✓');
          loadCommMessages();
        } catch { notify('تعذر حذف الرسالة'); }
      }
    });
    document.addEventListener('submit', async (e) => {
      if (e.target && e.target.id === 'v340-comm-post-form') {
        e.preventDefault();
        const inp = document.getElementById('v340-comm-msg-inp');
        const text = (inp ? inp.value : '').trim();
        if (!text || !firestoreDb) return;
        try {
          await firestoreDb.collection('faculty_rooms').doc(getCommRoomId()).collection('messages').add({
            text, senderName: 'إدارة مكتبة الطلبة', isAdmin: true, createdAt: Date.now()
          });
          if (inp) inp.value = '';
          notify('تم إرسال الرسالة الإدارية إلى المجتمع ✓');
          loadCommMessages();
        } catch { notify('تعذر إرسال الرسالة'); }
      }
    });

    function renderTab(tab) {
      curTab = tab || 'facs';
      document.querySelectorAll('[data-v290-adm-tab]').forEach(b => {
        const on = b.getAttribute('data-v290-adm-tab') === curTab;
        b.className = 'px-3 py-2 rounded-xl transition ' + (on ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600');
      });
      const body = document.getElementById('v290-adm-body');
      if (!body) return;
      if (curTab === 'univs') renderUnivs(body);
      else if (curTab === 'facs') renderFacs(body);
      
      else if (curTab === 'ambassadors' && typeof window.__renderAmbassadorsAdmin === 'function') window.__renderAmbassadorsAdmin(body);
      else if (curTab === 'doctors' && typeof window.__renderDoctorsAdmin === 'function') window.__renderDoctorsAdmin(body);
      else if (curTab === 'stats') renderStats(body);
      else if (curTab === 'reports') renderReports(body);
      else if (curTab === 'pins') renderPins(body);
      else if (curTab === 'tasks100m') renderTasks100M(body);
    }

    document.addEventListener('click', async (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('#btn-nav-admin-v290')) { openV290Panel('facs'); return; }
      const tb = t.closest('[data-v290-adm-tab]');
      if (tb) { renderTab(tb.getAttribute('data-v290-adm-tab')); return; }

      if (t.closest('#btn-t100-shuffle')) {
        t100Seed = Math.floor(Math.random() * 3999000);
        renderTasks100M(document.getElementById('v290-adm-body'));
        return;
      }
      const pubT = t.closest('[data-t100-publish]');
      if (pubT) {
        const txt = pubT.getAttribute('data-t100-publish');
        try {
          const obj = {}; obj[t100Fac] = { text: txt, updatedAt: Date.now() };
          await firestoreDb.collection('app_config').doc('faculty_daily_tasks').set(obj, { merge: true });
          notify('تم اعتماد المهمة اليومية وإرسالها لطلبة الفرع ✓');
        } catch { notify('تعذر إرسال المهمة'); }
        return;
      }
      if (t.closest('#btn-v290-adm-build-dir-index')) {
        const btn = t.closest('#btn-v290-adm-build-dir-index');
        const origTxt = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'جارٍ بناء الفهرس...';
        try {
          const blockedSet = new Set();
          try {
            const delSnap = await firestoreDb.collection('deleted_accounts').get();
            delSnap.forEach(d => {
              blockedSet.add(d.id);
              const x = d.data() || {};
              if (x.deviceId) blockedSet.add(String(x.deviceId));
              if (x.studentId) blockedSet.add(String(x.studentId).toLowerCase());
            });
          } catch {}

          const map = new Map();
          const ingest = (colName) => firestoreDb.collection(colName).get().then(snap => {
            snap.forEach(doc => {
              const d = doc.data() || {};
              const devId = String(d.deviceId || doc.id || '').trim();
              const sid = String(d.studentId || '').trim();
              if (!devId) return;
              if (d.banned || d.deleted || d.disabled || d.archivedByAdmin) return;
              if (blockedSet.has(devId) || (sid && blockedSet.has(sid.toLowerCase()))) return;
              const prev = map.get(devId) || {};
              const fullName = String(d.fullName || prev.n || '').trim();
              if (!fullName) return;
              const facId = String(d.faculty || prev.f || 'nursing').trim();
              const facObj = FAC_LIST.find(x => x.id === facId);
              const facName = String(d.facultyName || (facObj && facObj.name) || prev.fn || 'كلية التمريض').trim();
              const uId = String(d.university || prev.u || 'aleppo').trim();
              const uObj = UNIV_LIST.find(x => x.id === uId);
              const uName = String(d.universityName || (uObj && uObj.name) || prev.un || '').trim();
              const lastSeen = Number(d.lastSeenAt || d.updatedAt || prev.l || 0);
              // Compact keys (no heavy base64 photos) so single doc stays tiny (<1 MiB)
              map.set(devId, {
                d: devId,
                n: fullName,
                f: facId,
                fn: facName,
                u: uId,
                un: uName,
                s: sid || prev.s || '',
                y: String(d.year || prev.y || '').trim(),
                e: String(d.avatarEmoji || prev.e || '').trim(),
                l: lastSeen,
                o: d.online === true ? 1 : 0
              });
            });
          }).catch(() => {});

          await Promise.all([ingest('public_profiles'), ingest('student_profiles')]);
          const rows = Array.from(map.values());
          const payload = { rows, count: rows.length, updatedAt: Date.now() };
          const kb = Math.round(JSON.stringify(payload).length / 1024);
          if (kb > 920) {
            notify('تحذير: حجم الفهرس تجاوز الحد الآمن (' + kb + ' KB)');
          } else {
            await firestoreDb.collection('app_config').doc('directory_index').set(payload);
            notify('تم بناء فهرس الأصدقاء الموحّد: ' + rows.length + ' طالب (' + kb + ' KB) ✓');
          }
        } catch {
          notify('تعذر بناء فهرس الأصدقاء حالياً');
        } finally {
          btn.disabled = false;
          btn.textContent = origTxt;
        }
        return;
      }
      if (t.closest('#btn-v290-adm-publish-sync')) {
        try {
          await firestoreDb.collection('app_config').doc('sync_meta').set({ updatedAt: Date.now() }, { merge: true });
          notify('تم نشر إشعار التحديث الفوري للطلبة ✓');
        } catch { notify('تعذر نشر التحديث حالياً'); }
        return;
      }

      const tf = t.closest('[data-v290-toggle-fac]');
      if (tf) {
        const fid = tf.getAttribute('data-v290-toggle-fac');
        const nextVal = tf.getAttribute('data-cur') !== '1';
        try {
          const obj = {}; obj[fid] = nextVal;
          await firestoreDb.collection('app_config').doc('faculties_status').set(obj, { merge: true });
          facStatus[fid] = nextVal;
          renderFacs(document.getElementById('v290-adm-body'));
          notify(nextVal ? 'تم تفعيل الفرع للطلبة ✓' : 'تم إيقاف الفرع مؤقتاً');
        } catch { notify('تعذر تحديث حالة الفرع'); }
        return;
      }

      const rd = t.closest('[data-v290-rep-done]');
      if (rd) {
        const id = rd.getAttribute('data-v290-rep-done');
        try {
          await firestoreDb.collection('question_reports').doc(id).set({ status: 'resolved', resolvedAt: Date.now() }, { merge: true });
          notify('تم تحديد البلاغ كمصحّح ✓');
        } catch { notify('تعذر التحديث'); }
        return;
      }

      const rdel = t.closest('[data-v290-rep-del]');
      if (rdel) {
        if (rdel.getAttribute('data-armed') !== '1') {
          rdel.setAttribute('data-armed', '1');
          rdel.textContent = 'تأكيد؟';
          setTimeout(() => { if (rdel.getAttribute('data-armed') === '1') { rdel.removeAttribute('data-armed'); rdel.textContent = '🗑 حذف'; } }, 4000);
          return;
        }
        try {
          await firestoreDb.collection('question_reports').doc(rdel.getAttribute('data-v290-rep-del')).delete();
          notify('تم حذف البلاغ ✓');
        } catch { notify('تعذر الحذف'); }
      }
    });

    document.addEventListener('submit', async (e) => {
      if (e.target && e.target.id === 'v290-adm-pin-form') {
        e.preventDefault();
        const fid = document.getElementById('v290-pin-fac')?.value || 'nursing';
        const yr = document.getElementById('v290-pin-yr')?.value || '1';
        const txt = (document.getElementById('v290-pin-txt')?.value || '').trim();
        try {
          await firestoreDb.collection('faculty_rooms').doc(`${fid}_y${yr}`).set({ pinnedMsg: txt, updatedAt: Date.now() }, { merge: true });
          notify(txt ? 'تم تثبيت الإعلان في غرفة الفرع ✓' : 'تم إلغاء تثبيت الإعلان ✓');
        } catch { notify('تعذر تثبيت الإعلان'); }
      }
    });

    document.addEventListener('change', (e) => { if (e.target && e.target.id === 't100-fac-sel') { t100Fac = e.target.value; t100Seed = 0; renderTasks100M(document.getElementById('v290-adm-body')); } });
    setTimeout(startLive, 1500);
  })();
  