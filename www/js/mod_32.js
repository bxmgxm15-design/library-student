
(function(){
  const YEAR_NAMES = {1:'الأولى',2:'الثانية',3:'الثالثة',4:'الرابعة',5:'الخامسة'};
  let ambList = {};
  let submissions = [];
  let subFilter = 'pending';
  let searchQ = '';
  let editingId = '';
  let delConfirmId = '';
  let listenersStarted = false;

  function autoGenPrefix(name){
    const s = String(name||'').trim();
    const map = [
      ['بشري','MED'],['طب','MED'],['بيطر','VET'],['صيدل','PHR'],['أسنان','DNT'],['اسنان','DNT'],['تمريض','NRS'],
      ['ميكانيك','MEC'],['كهرب','ELC'],['مدني','CIV'],['عمارة','ARC'],['معمار','ARC'],['معلومات','ITE'],['حاسوب','ITE'],['زراع','AGR'],
      ['رياضي','MTH'],['كيمياء','CHM'],['فيزياء','PHY'],['علوم','SCI'],['حقوق','LAW'],['قانون','LAW'],['شريع','SHR'],
      ['اقتصاد','ECN'],['إدار','BUS'],['ادار','BUS'],['تاريخ','HST'],['جغرافي','GEO'],['فلسف','PHL'],['إرشاد','PSY'],['ارشاد','PSY'],
      ['إنجليز','ENG'],['انجليز','ENG'],['فرنس','FRN'],['عربي','ARB'],['ترجم','TRN'],['إعلام','JRN'],['اعلام','JRN'],
      ['مختبر','LAB'],['أشع','RAD'],['اشع','RAD'],['تخدير','ANS'],['تعويض','DTC'],['تغذي','NUT'],['معهد','INS']
    ];
    let base = '';
    for (const [kw, code] of map) {
      if (s.includes(kw)) { base = code; break; }
    }
    if (!base) {
      const en = s.replace(/[^a-zA-Z]/g,'').toUpperCase();
      if (en.length >= 3) base = en.slice(0,3);
      else {
        let h = 0;
        for (let i=0;i<s.length;i++) h = ((h<<5)-h) + s.charCodeAt(i);
        const alpha = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
        const x = Math.abs(h);
        base = alpha[x%alpha.length] + alpha[(x>>4)%alpha.length] + alpha[(x>>8)%alpha.length];
      }
    }
    const used = new Set((customFacs||[]).map(f => String(f.prefix||'').replace(/-$/,'').toUpperCase()));
    let cand = base;
    let n = 2;
    while (used.has(cand) && n < 99) { cand = base.slice(0,2) + String(n); n++; }
    return cand;
  }
  function esc(s){ return String(s||'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function norm(s){ return String(s||'').trim().toUpperCase(); }
  function toast(msg, type){
    if (typeof showToast === 'function') showToast(msg, type || 'info');
  }
  function getFacs(){
    try {
      const sel = document.getElementById('sub-faculty');
      if (sel && sel.options && sel.options.length > 1) {
        const out = [];
        for (const opt of sel.options) {
          if (!opt.value) continue;
          out.push({ id: opt.value, name: (opt.textContent || opt.value).trim() });
        }
        if (out.length) return out;
      }
    } catch {}
    return [
      {id:'nursing',name:'كلية التمريض'},{id:'dentistry',name:'كلية طب الأسنان'},{id:'pharmacy',name:'كلية الصيدلة'},
      {id:'agri_eng',name:'الهندسة الزراعية'},{id:'civil_eng',name:'الهندسة المدنية'},{id:'arch_eng',name:'الهندسة المعمارية'},
      {id:'it_eng',name:'الهندسة المعلوماتية'},{id:'elec_eng',name:'الهندسة الكهربائية'},
      {id:'science',name:'كلية العلوم'},{id:'math',name:'الرياضيات'},{id:'chemistry',name:'الكيمياء'},{id:'physics',name:'الفيزياء'},
      {id:'arabic',name:'اللغة العربية'},{id:'law',name:'كلية الحقوق'},{id:'economics',name:'كلية الاقتصاد'},
      {id:'history',name:'التاريخ'},{id:'geography',name:'الجغرافيا'},{id:'philosophy',name:'الفلسفة'},
      {id:'counseling',name:'الإرشاد النفسي'},{id:'english',name:'اللغة الإنجليزية'},{id:'french',name:'اللغة الفرنسية'},
      {id:'med_inst',name:'المعهد الطبي'},{id:'bus_inst',name:'معهد إدارة الأعمال'},{id:'agri_inst',name:'المعهد الزراعي'},{id:'dental_tech',name:'تقنيات التعويضات السنية'}
    ];
  }

  function updatePendingBadge(){
    const b = document.getElementById('v610-adm-amb-badge');
    if (!b) return;
    const cnt = submissions.filter(s => s.status === 'pending').length;
    b.textContent = String(cnt);
    if (cnt > 0) b.classList.remove('hidden'); else b.classList.add('hidden');
  }

  function startListeners(){
    if (listenersStarted) return;
    if (typeof firestoreDb === 'undefined' || !firestoreDb) {
      setTimeout(startListeners, 1200);
      return;
    }
    listenersStarted = true;
    try {
      firestoreDb.collection('app_config').doc('ambassadors').onSnapshot(snap => {
        ambList = (snap && snap.exists && snap.data().list) ? snap.data().list : {};
        const body = document.getElementById('v290-adm-body');
        if (body && body.querySelector('#v610-adm-amb-root')) renderAmbassadors(body);
      }, () => {});
      firestoreDb.collection('ambassador_submissions').onSnapshot(snap => {
        const arr = [];
        snap.forEach(d => arr.push({ id: d.id, ...(d.data() || {}) }));
        arr.sort((a,b) => (b.createdAt||0) - (a.createdAt||0));
        submissions = arr;
        updatePendingBadge();
        const body = document.getElementById('v290-adm-body');
        if (body && body.querySelector('#v610-adm-amb-root')) renderAmbassadors(body);
      }, () => {});
    } catch {}
  }

  async function saveAmbMap(){
    if (typeof firestoreDb === 'undefined' || !firestoreDb) {
      toast('لا يوجد اتصال بقاعدة البيانات.', 'error');
      return false;
    }
    try {
      await firestoreDb.collection('app_config').doc('ambassadors').set({
        updatedAt: Date.now(),
        list: ambList
      });
      return true;
    } catch {
      toast('تعذر حفظ بيانات السفراء في السحابة.', 'error');
      return false;
    }
  }

  function renderAmbassadors(body){
    startListeners();
    const facs = getFacs();
    const entries = Object.values(ambList).sort((a,b) => (b.grantedAt||0) - (a.grantedAt||0));
    const total = entries.length;
    const activeCnt = entries.filter(a => a.active).length;
    const directCnt = entries.filter(a => a.active && a.canDirectPublish).length;
    const pendCnt = submissions.filter(s => s.status === 'pending').length;
    const ed = editingId && ambList[editingId] ? ambList[editingId] : null;

    const filteredAmb = entries.filter(a => {
      if (!searchQ) return true;
      const q = searchQ.toLowerCase();
      return (a.name||'').toLowerCase().includes(q) || (a.studentId||'').toLowerCase().includes(q) || (a.facultyName||'').toLowerCase().includes(q);
    });

    const filteredSubs = submissions.filter(s => subFilter === 'all' ? true : s.status === subFilter);

    body.innerHTML = `<div id="v610-adm-amb-root" class="space-y-4">
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div class="p-3 rounded-2xl bg-amber-50 border border-amber-200"><div class="text-[10px] font-bold text-amber-800">إجمالي السفراء</div><div class="text-xl font-black text-amber-950">${total}</div></div>
        <div class="p-3 rounded-2xl bg-emerald-50 border border-emerald-200"><div class="text-[10px] font-bold text-emerald-800">السفراء النشطون</div><div class="text-xl font-black text-emerald-950">${activeCnt}</div></div>
        <div class="p-3 rounded-2xl bg-indigo-50 border border-indigo-200"><div class="text-[10px] font-bold text-indigo-800">نشر مباشر</div><div class="text-xl font-black text-indigo-950">${directCnt}</div></div>
        <div class="p-3 rounded-2xl bg-rose-50 border border-rose-200"><div class="text-[10px] font-bold text-rose-800">طلبات معلّقة</div><div class="text-xl font-black text-rose-950">${pendCnt}</div></div>
      </div>

      <form id="v610-adm-amb-form" class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div class="text-sm font-black text-slate-900">${ed ? '✏️ تعديل صلاحيات السفير: ' + esc(ed.name) : '🏅 منح صلاحية سفير وشارة جديدة'}</div>
          ${ed ? '<button type="button" id="btn-v610-adm-cancel-edit" class="text-[11px] font-black text-slate-600 hover:underline">إلغاء التعديل</button>' : ''}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input id="v610-adm-sid" type="text" required value="${esc(ed?.studentId||'')}" placeholder="الرقم الجامعي مثال: NRS-1001" class="px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold" dir="ltr">
          <input id="v610-adm-name" type="text" required value="${esc(ed?.name||'')}" placeholder="اسم الطالب الكامل" class="px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold">
          <input id="v610-adm-badge" type="text" value="${esc(ed?.badgeTitle||'سفير الدفعة')}" placeholder="عنوان الشارة (مثال: سفير الدفعة)" class="px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold">
          <input id="v630-adm-wa" type="tel" value="${esc(ed?.whatsapp||'')}" placeholder="رقم واتساب السفير (مثال: عبر تلغرام @librarynurs)" class="px-3 py-2.5 rounded-xl bg-white border border-emerald-300 text-xs font-bold sm:col-span-3" dir="ltr">
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <select id="v610-adm-fac" class="px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold">
            ${facs.map(f => `<option value="${esc(f.id)}" ${ed && ed.facultyId===f.id ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}
          </select>
          <div class="flex flex-wrap items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-300 text-[11px] font-black">
            <label class="inline-flex items-center gap-1 cursor-pointer"><input id="v610-adm-allyears" type="checkbox" ${ed?.allYears ? 'checked' : ''}> كل السنوات</label>
            ${[1,2,3,4,5].map(y => `<label class="inline-flex items-center gap-1 cursor-pointer"><input class="v610-adm-yr-chk" type="checkbox" value="${y}" ${(ed && Array.isArray(ed.years) && ed.years.includes(y)) || (!ed && y===1) ? 'checked' : ''}> س${y}</label>`).join('')}
          </div>
        </div>
        <div class="flex flex-wrap gap-3 text-[11px] font-black text-slate-800 bg-white p-3 rounded-xl border border-slate-200">
          <label class="inline-flex items-center gap-1.5 cursor-pointer"><input id="v610-adm-p-badge" type="checkbox" ${ed ? (ed.badgeActive!==false?'checked':'') : 'checked'}> 🏅 إظهار شارة السفير (ملفه + المجتمعات)</label>
          <label class="inline-flex items-center gap-1.5 cursor-pointer"><input id="v610-adm-p-sub" type="checkbox" ${ed ? (ed.canAddSubjects!==false?'checked':'') : 'checked'}> إضافة مواد ومحاضرات</label>
          <label class="inline-flex items-center gap-1.5 cursor-pointer"><input id="v610-adm-p-direct" type="checkbox" ${ed?.canDirectPublish ? 'checked' : ''}> ⚡ نشر مباشر دون موافقة</label>
          <label class="inline-flex items-center gap-1.5 cursor-pointer"><input id="v610-adm-p-chat" type="checkbox" ${ed ? (ed.allowStudentChat!==false?'checked':'') : 'checked'}> 📲 السماح بالتواصل عبر تلغرام مع طلاب فرعه</label>
          <label class="inline-flex items-center gap-1.5 cursor-pointer"><input id="v610-adm-p-active" type="checkbox" ${ed ? (ed.active?'checked':'') : 'checked'}> الحساب فعّال</label>
        </div>
        <button type="submit" class="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-l from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-black shadow-sm transition">${ed ? '💾 حفظ تعديلات السفير' : '🏅 حفظ ومنح صلاحية السفير والشارة'}</button>
      </form>

      <div class="space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-sm font-black text-slate-900">📋 قائمة السفراء (${entries.length})</h3>
          <input id="v610-adm-search" type="search" value="${esc(searchQ)}" placeholder="ابحث بالاسم أو الرقم أو الفرع..." class="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold w-full sm:w-64">
        </div>
        ${!filteredAmb.length ? '<div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs font-bold text-slate-500">لا يوجد سفراء مضافون حالياً.</div>' : `<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          ${filteredAmb.map(a => {
            const yrs = a.allYears ? 'كل السنوات' : ((a.years||[]).map(y => 'س'+y).join('، ') || '-');
            const sid = esc(a.studentId);
            return `<div class="p-3.5 rounded-2xl bg-white border ${a.active ? 'border-amber-200' : 'border-slate-200 opacity-70'} shadow-sm space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="text-sm font-black text-slate-900">${esc(a.name)}</span>
                    ${a.badgeActive!==false ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-black">🏅 ${esc(a.badgeTitle||'سفير الدفعة')}</span>` : '<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-black">الشارة مخفية</span>'}
                  </div>
                  <div class="text-[11px] font-bold text-slate-500 mt-0.5">${sid} • ${esc(a.facultyName||'')} • (${yrs})</div>
                </div>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${a.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}">${a.active ? 'فعّال' : 'موقوف'}</span>
              </div>
              <div class="flex flex-wrap gap-1 text-[10px] font-black">
                ${a.canAddSubjects!==false ? '<span class="px-2 py-0.5 rounded-lg bg-sky-50 text-sky-800 border border-sky-200">مواد</span>' : ''}
                ${a.allowStudentChat!==false && a.whatsapp ? `<span class="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">📲 واتساب: ${esc(a.whatsapp)}</span>` : ''}
                ${a.canDirectPublish ? '<span class="px-2 py-0.5 rounded-lg bg-amber-50 text-amber-900 border border-amber-300">⚡ نشر مباشر</span>' : '<span class="px-2 py-0.5 rounded-lg bg-slate-50 text-slate-600 border border-slate-200">مراجعة الإدارة</span>'}
              </div>
              <div class="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100 text-[10px] font-black">
                <button type="button" data-amb-edit="${sid}" class="px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100">تعديل</button>
                <button type="button" data-amb-toggle-badge="${sid}" class="px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100">${a.badgeActive!==false ? 'إخفاء الشارة' : 'منح الشارة'}</button>
                <button type="button" data-amb-toggle-direct="${sid}" class="px-2.5 py-1.5 rounded-lg bg-sky-50 text-sky-800 hover:bg-sky-100">${a.canDirectPublish ? 'تحويل لمراجعة' : 'تفعيل نشر مباشر'}</button>
                <button type="button" data-amb-toggle-active="${sid}" class="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200">${a.active ? 'إيقاف' : 'تفعيل'}</button>
                <button type="button" data-amb-del="${sid}" class="px-2.5 py-1.5 rounded-lg ${delConfirmId===a.studentId ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'}">${delConfirmId===a.studentId ? 'تأكيد الحذف؟' : 'حذف'}</button>
              </div>
            </div>`;
          }).join('')}
        </div>`}
      </div>

      <div class="space-y-2.5 pt-2 border-t border-slate-200">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-sm font-black text-slate-900">📥 طلبات إضافة المواد من السفراء</h3>
          <div class="flex flex-wrap gap-1 text-[10px] font-black">
            ${[['pending','قيد المراجعة'],['approved','منشورة'],['rejected','مرفوضة'],['all','الكل']].map(([k,l]) => `<button type="button" data-amb-sfilter="${k}" class="px-2.5 py-1 rounded-lg ${subFilter===k ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}">${l}</button>`).join('')}
          </div>
        </div>
        ${!filteredSubs.length ? '<div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs font-bold text-slate-500">لا توجد طلبات في هذا التصنيف.</div>' : `<div class="space-y-2">
          ${filteredSubs.map(r => `<div class="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-1.5">
            <div class="flex items-start justify-between gap-2">
              <div class="text-xs sm:text-sm font-black text-slate-900">${esc(r.title)}</div>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${r.status==='approved' ? 'bg-emerald-100 text-emerald-800' : r.status==='rejected' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}">${r.status==='approved' ? 'منشورة ✓' : r.status==='rejected' ? 'مرفوضة' : (r.status==='pending_doctor' ? 'بانتظار تدقيق الدكتور' : 'قيد المراجعة')}</span>
            </div>
            <div class="text-[11px] font-bold text-slate-500">بواسطة: <b>${esc(r.ambassadorName)}</b> (${esc(r.ambassadorId)}) • ${esc(r.facultyName)} • السنة ${YEAR_NAMES[r.year]||r.year} • الفصل ${esc(r.semester)} • ${esc(r.section||'نظري')}</div>
            ${r.description ? `<div class="text-xs font-bold text-slate-700">${esc(r.description)}</div>` : ''}
            ${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" class="inline-block text-[11px] font-black text-sky-700 hover:underline">🔗 معاينة الرابط المرفق</a>` : ''}
            ${r.status==='pending' ? `<div class="flex flex-wrap gap-2 pt-1">
              <button type="button" data-amb-sub-approve="${esc(r.id)}" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black">✅ موافقة ونشر</button>
              <button type="button" data-amb-sub-reject="${esc(r.id)}" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-black">✕ رفض</button>
            </div>` : ''}
          </div>`).join('')}
        </div>`}
      </div>
    </div>`;
  }

  window.__renderAmbassadorsAdmin = renderAmbassadors;

  document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'v610-adm-search') {
      searchQ = e.target.value || '';
      const body = document.getElementById('v290-adm-body');
      if (body && body.querySelector('#v610-adm-amb-root')) renderAmbassadors(body);
    }
  });

  document.addEventListener('submit', async (e) => {
    if (!e.target || e.target.id !== 'v610-adm-amb-form') return;
    e.preventDefault();
    const sid = norm(document.getElementById('v610-adm-sid')?.value);
    const name = (document.getElementById('v610-adm-name')?.value || '').trim();
    const badgeTitle = (document.getElementById('v610-adm-badge')?.value || 'سفير الدفعة').trim() || 'سفير الدفعة';
    const facSel = document.getElementById('v610-adm-fac');
    const facultyId = facSel?.value || 'nursing';
    const facultyName = facSel?.options[facSel.selectedIndex]?.textContent?.trim() || facultyId;
    const allYears = Boolean(document.getElementById('v610-adm-allyears')?.checked);
    const years = Array.from(document.querySelectorAll('.v610-adm-yr-chk:checked')).map(c => Number(c.value));
    if (!sid || !name) { toast('يرجى إدخال الرقم الجامعي واسم الطالب.', 'warning'); return; }
    if (!allYears && !years.length) { toast('اختر سنة دراسية واحدة على الأقل أو فعّل خيار كل السنوات.', 'warning'); return; }

    ambList[sid] = {
      studentId: sid,
      name,
      facultyId,
      facultyName,
      years: allYears ? [1,2,3,4,5] : years,
      allYears,
      badgeTitle,
      whatsapp: (document.getElementById('v630-adm-wa')?.value || '').trim(),
      badgeActive: Boolean(document.getElementById('v610-adm-p-badge')?.checked),
      canAddSubjects: Boolean(document.getElementById('v610-adm-p-sub')?.checked),
      canAddExams: Boolean(document.getElementById('v610-adm-p-exam')?.checked),
      canDirectPublish: Boolean(document.getElementById('v610-adm-p-direct')?.checked),
      allowStudentChat: Boolean(document.getElementById('v610-adm-p-chat')?.checked),
      active: Boolean(document.getElementById('v610-adm-p-active')?.checked),
      grantedAt: ambList[sid]?.grantedAt || Date.now(),
      updatedAt: Date.now()
    };
    const ok = await saveAmbMap();
    if (ok) {
      toast(editingId ? 'تم تحديث صلاحيات السفير بنجاح.' : 'تم منح صلاحية السفير والشارة بنجاح!', 'success');
      editingId = '';
      const body = document.getElementById('v290-adm-body');
      if (body) renderAmbassadors(body);
    }
  });

  document.addEventListener('click', async (e) => {
    const t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-adm-home-open-amb]')) { if (typeof window.__openV290Panel === 'function') window.__openV290Panel('ambassadors'); return; }
    if (t.closest('#btn-v610-adm-cancel-edit')) {
      editingId = '';
      const body = document.getElementById('v290-adm-body');
      if (body) renderAmbassadors(body);
      return;
    }
    const edBtn = t.closest('[data-amb-edit]');
    if (edBtn) {
      editingId = norm(edBtn.getAttribute('data-amb-edit'));
      const body = document.getElementById('v290-adm-body');
      if (body) renderAmbassadors(body);
      return;
    }
    const bBtn = t.closest('[data-amb-toggle-badge]');
    if (bBtn) {
      const id = norm(bBtn.getAttribute('data-amb-toggle-badge'));
      if (ambList[id]) {
        ambList[id].badgeActive = ambList[id].badgeActive === false ? true : false;
        if (await saveAmbMap()) toast(ambList[id].badgeActive ? 'تم منح الشارة للسفير.' : 'تم إخفاء الشارة عن السفير.', 'success');
      }
      return;
    }
    const dBtn = t.closest('[data-amb-toggle-direct]');
    if (dBtn) {
      const id = norm(dBtn.getAttribute('data-amb-toggle-direct'));
      if (ambList[id]) {
        ambList[id].canDirectPublish = !ambList[id].canDirectPublish;
        if (await saveAmbMap()) toast(ambList[id].canDirectPublish ? 'تم تفعيل النشر المباشر للسفير.' : 'تم تحويل إضافات السفير للمراجعة.', 'success');
      }
      return;
    }
    const aBtn = t.closest('[data-amb-toggle-active]');
    if (aBtn) {
      const id = norm(aBtn.getAttribute('data-amb-toggle-active'));
      if (ambList[id]) {
        ambList[id].active = !ambList[id].active;
        if (await saveAmbMap()) toast(ambList[id].active ? 'تم تفعيل السفير.' : 'تم إيقاف السفير مؤقتاً.', 'success');
      }
      return;
    }
    const delBtn = t.closest('[data-amb-del]');
    if (delBtn) {
      const id = norm(delBtn.getAttribute('data-amb-del'));
      if (delConfirmId !== id) {
        delConfirmId = id;
        const body = document.getElementById('v290-adm-body');
        if (body) renderAmbassadors(body);
        setTimeout(() => { if (delConfirmId === id) { delConfirmId = ''; } }, 4000);
        return;
      }
      delConfirmId = '';
      delete ambList[id];
      if (await saveAmbMap()) {
        toast('تمت إزالة السفير من القائمة.', 'info');
        const body = document.getElementById('v290-adm-body');
        if (body) renderAmbassadors(body);
      }
      return;
    }
    const sfBtn = t.closest('[data-amb-sfilter]');
    if (sfBtn) {
      subFilter = sfBtn.getAttribute('data-amb-sfilter') || 'pending';
      const body = document.getElementById('v290-adm-body');
      if (body) renderAmbassadors(body);
      return;
    }
    const appBtn = t.closest('[data-amb-sub-approve]');
    if (appBtn) {
      const id = appBtn.getAttribute('data-amb-sub-approve');
      const r = submissions.find(x => x.id === id);
      if (!r || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      try {
        await firestoreDb.collection('subjects_data').add({
          title: r.title, name: r.title,
          facultyId: r.facultyId || '', facultyName: r.facultyName || '',
          year: Number(r.year || 1), semester: Number(r.semester || 1),
          section: r.section || 'نظري', isExam: Boolean(r.isExam),
          description: r.description || '', driveUrl: r.url || '', link: r.url || '',
          pages: r.url ? [{ title: r.title, url: r.url }] : [],
          addedByAmbassador: true, ambassadorId: r.ambassadorId || '', ambassadorName: r.ambassadorName || '',
          createdAt: Date.now()
        });
        await firestoreDb.collection('ambassador_submissions').doc(id).update({ status: 'approved', updatedAt: Date.now() });
        toast('تمت الموافقة ونشر المادة للطلبة بنجاح!', 'success');
      } catch { toast('تعذر النشر حالياً.', 'error'); }
      return;
    }
    const rejBtn = t.closest('[data-amb-sub-reject]');
    if (rejBtn) {
      const id = rejBtn.getAttribute('data-amb-sub-reject');
      if (typeof firestoreDb === 'undefined' || !firestoreDb) return;
      try {
        await firestoreDb.collection('ambassador_submissions').doc(id).update({ status: 'rejected', updatedAt: Date.now() });
        toast('تم رفض الطلب.', 'info');
      } catch { toast('تعذر تحديث الطلب.', 'error'); }
    }
  });

  setTimeout(startListeners, 1800);
})();
