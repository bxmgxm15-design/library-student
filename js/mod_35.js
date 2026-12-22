
(function(){
  let doctorsMap = {};
  let editingDocId = '';
  let delDocConfirm = '';
  let started = false;

  function esc(s){ return String(s||'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function toast(m,t){ if (typeof showToast === 'function') showToast(m, t||'info'); }

  function nextReviewerId(){
    let maxN = 1000;
    Object.values(doctorsMap).forEach(d => {
      const m = String(d?.reviewerId || d?.id || '').match(/REV-(\d+)/i);
      if (m) maxN = Math.max(maxN, Number(m[1]));
    });
    return 'REV-' + (maxN + 1);
  }
  function getSubjects(){
    try { if (typeof state !== 'undefined' && Array.isArray(state.subjects)) return state.subjects; } catch {}
    return [];
  }

  function start(){
    if (started || typeof firestoreDb === 'undefined' || !firestoreDb) { if (!started) setTimeout(start, 1300); return; }
    started = true;
    firestoreDb.collection('app_config').doc('doctors').onSnapshot(snap => {
      doctorsMap = (snap && snap.exists && snap.data().list) ? snap.data().list : {};
      const body = document.getElementById('v290-adm-body');
      if (body && body.querySelector('#v370-adm-docs-root')) renderDoctors(body);
    }, () => {});
  }

  async function saveDoctors(){
    if (typeof firestoreDb === 'undefined' || !firestoreDb) { toast('لا يوجد اتصال بقاعدة البيانات.', 'error'); return false; }
    try {
      await firestoreDb.collection('app_config').doc('doctors').set({ updatedAt: Date.now(), list: doctorsMap });
      return true;
    } catch { toast('تعذر الحفظ في السحابة.', 'error'); return false; }
  }

  function renderDoctors(body){
    start();
    const docs = Object.values(doctorsMap);
    const subs = getSubjects();
    const ed = editingDocId && doctorsMap[editingDocId] ? doctorsMap[editingDocId] : null;
    const approvedCnt = subs.filter(s => s.doctorReviewStatus === 'approved').length;
    const changesCnt = subs.filter(s => s.doctorReviewStatus === 'changes').length;

    body.innerHTML = `<div id="v370-adm-docs-root" class="space-y-4">
      <div class="grid grid-cols-3 gap-2">
        <div class="p-3 rounded-2xl bg-indigo-50 border border-indigo-200"><div class="text-[10px] font-bold text-indigo-800">الدكاترة</div><div class="text-xl font-black text-indigo-950">${docs.length}</div></div>
        <div class="p-3 rounded-2xl bg-emerald-50 border border-emerald-200"><div class="text-[10px] font-bold text-emerald-800">مواد مدقّقة</div><div class="text-xl font-black text-emerald-950">${approvedCnt}</div></div>
        <div class="p-3 rounded-2xl bg-amber-50 border border-amber-200"><div class="text-[10px] font-bold text-amber-800">بحاجة لتعديل</div><div class="text-xl font-black text-amber-950">${changesCnt}</div></div>
      </div>

      <form id="v370-doc-form" class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
        <div class="flex items-center justify-between">
          <div class="text-sm font-black text-slate-900">${ed ? '✏️ تعديل بيانات الدكتور: ' + esc(ed.name) : '👨‍🏫 إضافة دكتور وتعيين مواده'}</div>
          ${ed ? '<button type="button" id="btn-v370-doc-cancel" class="text-[11px] font-black text-slate-600 hover:underline">إلغاء</button>' : ''}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label class="block text-[11px] font-black text-slate-700 mb-1">اسم الدكتور الكامل *</label>
            <input id="v370-doc-name" type="text" required value="${esc(ed?.name||'')}" placeholder="مثال: أحمد محمد علي" class="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold">
          </div>
          <div>
            <label class="block text-[11px] font-black text-slate-700 mb-1">الاختصاص / القسم العلمي *</label>
            <input id="v370-doc-spec" type="text" required list="v370-spec-list" value="${esc(ed?.specialty||'')}" placeholder="مثال: تمريض باطنية أو كلية الطب" class="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold">
            <datalist id="v370-spec-list">
              <option value="كلية التمريض">
              <option value="تمريض باطنية وجراحة">
              <option value="تمريض أطفال">
              <option value="تمريض عناية مشددة وطوارئ">
              <option value="كلية طب الأسنان">
              <option value="كلية الصيدلة">
              <option value="الهندسة المدنية">
              <option value="الهندسة المعمارية">
              <option value="الهندسة المعلوماتية">
              <option value="الهندسة الكهربائية">
              <option value="الهندسة الزراعية">
              <option value="كلية العلوم">
              <option value="الرياضيات">
              <option value="الكيمياء">
              <option value="الفيزياء">
              <option value="كلية الحقوق">
              <option value="كلية الاقتصاد">
              <option value="اللغة العربية">
              <option value="اللغة الإنجليزية">
              <option value="اللغة الفرنسية">
              <option value="المعهد الطبي">
            </datalist>
          </div>
          <div>
            <label class="block text-[11px] font-black text-slate-700 mb-1">رمز الدخول السري (PIN) *</label>
            <input id="v370-doc-pin" type="text" required value="${esc(ed?.pin||'')}" placeholder="مثال: 445566" class="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-black" dir="ltr">
          </div>
        </div>
        <div class="space-y-1.5">
          <div class="text-[11px] font-black text-slate-700">تعيين المواد التي يدرّسها ويدقّقها (مادة أو عدة مواد):</div>
          <div class="max-h-40 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-2.5 rounded-xl bg-white border border-slate-200">
            ${!subs.length ? '<div class="text-[11px] font-bold text-slate-500">لا توجد مواد مضافة بعد.</div>' : subs.map(s => `<label class="inline-flex items-center gap-2 text-[11px] font-bold text-slate-800 cursor-pointer"><input class="v370-doc-sub-chk" type="checkbox" value="${esc(s.id)}" ${(ed && Array.isArray(ed.subjectIds) && ed.subjectIds.includes(s.id)) ? 'checked' : ''}><span class="truncate">${esc(s.name || s.title || s.id)}</span></label>`).join('')}
          </div>
        </div>
        <button type="submit" class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-sm">${ed ? '💾 حفظ تعديلات الدكتور' : '➕ إضافة الدكتور وحفظ تعيين المواد'}</button>
      </form>

      <div class="space-y-2">
        <h3 class="text-sm font-black text-slate-900">📋 قائمة المدققين والمواد المسؤول عنها كل مدقق (${docs.length})</h3>
        ${!docs.length ? '<div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs font-bold text-slate-500">لم تتم إضافة دكاترة بعد.</div>' : `<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          ${docs.map(d => {
            const sids = Array.isArray(d.subjectIds) ? d.subjectIds : [];
            const sNames = sids.map(id => { const m = subs.find(x => x.id === id); return m ? (m.name || m.title || id) : id; });
            return `<div class="p-3.5 rounded-2xl bg-white border border-indigo-200 shadow-sm space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div class="flex items-center gap-1.5 flex-wrap"><span class="text-sm font-black text-slate-900">د. ${esc(d.name)}</span><span class="px-2 py-0.5 rounded-full bg-slate-900 text-amber-300 text-[10px] font-black" dir="ltr">${esc(d.reviewerId || d.id)}</span></div>
                  <div class="text-[11px] font-bold text-slate-500">${esc(d.specialty||'—')} • رمز الدخول: <b dir="ltr">${esc(d.pin)}</b></div>
                </div>
                <span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-black">${sids.length} مادة</span>
              </div>
              <div class="flex flex-wrap gap-1 pt-1">${sNames.length ? sNames.map(nm => `<span class="px-2 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-800 text-[10px] font-bold">📘 ${esc(nm)}</span>`).join('') : '<span class="text-[10px] font-bold text-slate-400">لا توجد مواد معيّنة بعد</span>'}</div>
              <div class="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100 text-[10px] font-black">
                <button type="button" data-v370-doc-edit="${esc(d.id)}" class="px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700">تعديل والمواد</button>
                <button type="button" data-v370-doc-del="${esc(d.id)}" class="px-2.5 py-1.5 rounded-lg ${delDocConfirm===d.id?'bg-rose-600 text-white':'bg-rose-50 text-rose-700'}">${delDocConfirm===d.id?'تأكيد الحذف؟':'حذف'}</button>
              </div>
            </div>`;
          }).join('')}
        </div>`}
      </div>

      <div class="space-y-2 pt-2 border-t border-slate-200">
        <h3 class="text-sm font-black text-slate-900">✅ حالة تدقيق المواد</h3>
        <div class="space-y-1.5">
          ${subs.filter(s => s.doctorReviewStatus || s.doctorName).map(s => `<div class="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2 text-xs">
            <div class="min-w-0">
              <div class="font-black text-slate-900 truncate">${esc(s.name || s.title)}</div>
              <div class="text-[10px] font-bold text-slate-500">د. ${esc(s.doctorName||'—')}${s.doctorNote ? ' • ' + esc(s.doctorNote) : ''}</div>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${s.doctorReviewStatus==='approved'?'bg-emerald-100 text-emerald-800':s.doctorReviewStatus==='changes'?'bg-amber-100 text-amber-800':'bg-slate-200 text-slate-700'}">${s.doctorReviewStatus==='approved'?'مدقّقة ✓':s.doctorReviewStatus==='changes'?'بحاجة تعديل':'بانتظار التدقيق'}</span>
          </div>`).join('') || '<div class="text-xs font-bold text-slate-500 p-3 rounded-xl bg-slate-50">لا توجد تقارير تدقيق من الدكاترة بعد.</div>'}
        </div>
      </div>
    </div>`;
  }

  window.__renderDoctorsAdmin = renderDoctors;

  document.addEventListener('click', async (e) => {
    const t = e.target; if (!t || !t.closest) return;
    if (t.closest('[data-adm-home-open-docs]')) {
      if (typeof window.__openV290Panel === 'function') window.__openV290Panel('doctors');
      return;
    }
    if (t.closest('#btn-v370-doc-cancel')) {
      editingDocId = '';
      const b = document.getElementById('v290-adm-body'); if (b) renderDoctors(b);
      return;
    }
    const ed = t.closest('[data-v370-doc-edit]');
    if (ed) {
      editingDocId = ed.getAttribute('data-v370-doc-edit');
      const b = document.getElementById('v290-adm-body'); if (b) renderDoctors(b);
      return;
    }
    const dl = t.closest('[data-v370-doc-del]');
    if (dl) {
      const id = dl.getAttribute('data-v370-doc-del');
      if (delDocConfirm !== id) {
        delDocConfirm = id;
        const b = document.getElementById('v290-adm-body'); if (b) renderDoctors(b);
        setTimeout(() => { if (delDocConfirm === id) delDocConfirm = ''; }, 4000);
        return;
      }
      delDocConfirm = '';
      delete doctorsMap[id];
      if (await saveDoctors()) toast('تم حذف الدكتور.', 'info');
    }
  });

  document.addEventListener('submit', async (e) => {
    if (!e.target || e.target.id !== 'v370-doc-form') return;
    e.preventDefault();
    const name = (document.getElementById('v370-doc-name')?.value || '').trim();
    const specialty = (document.getElementById('v370-doc-spec')?.value || '').trim();
    const pin = (document.getElementById('v370-doc-pin')?.value || '').trim();
    const subjectIds = Array.from(document.querySelectorAll('.v370-doc-sub-chk:checked')).map(c => c.value);
    if (!name || !specialty || !pin) { toast('يرجى إدخال اسم الدكتور واختصاصه ورمز الدخول.', 'warning'); return; }
    const id = editingDocId || nextReviewerId();
    const reviewerId = (editingDocId && doctorsMap[editingDocId]?.reviewerId) || (id.startsWith('REV-') ? id : nextReviewerId());
    doctorsMap[id] = { id, reviewerId, name, specialty, pin, subjectIds, active: true, updatedAt: Date.now() };
    if (await saveDoctors()) {
      // Sync doctorId/doctorName onto selected subjects for instant attribution
      for (const sid of subjectIds) {
        try { await firestoreDb.collection('subjects_data').doc(sid).set({ doctorId: id, doctorName: name }, { merge: true }); } catch {}
      }
      toast(editingDocId ? 'تم تحديث بيانات الدكتور.' : 'تمت إضافة الدكتور وتعيين مواده بنجاح!', 'success');
      editingDocId = '';
      const b = document.getElementById('v290-adm-body'); if (b) renderDoctors(b);
    }
  });

  setTimeout(start, 1500);
})();
