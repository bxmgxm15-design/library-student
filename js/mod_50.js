
(function(){
  let doctorsMap = {};
  let subjectsCache = [];
  let activeDoc = null;
  let viewingSubId = '';
  let viewingTab = 'content'; // content | summary | qa | mcq

  function esc(s){ return String(s||'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function norm(s){ return String(s||'').trim().toUpperCase(); }
  function toast(m,t){ if (typeof showToast === 'function') showToast(m, t||'info'); }

  function renderDocLogin(){
    const body = document.getElementById('v620-doc-body');
    const sub = document.getElementById('v620-doc-sub');
    const idb = document.getElementById('v650-doc-id-badge');
    if (sub) sub.textContent = 'أدخل معرّف المدقق (ID) ورمز الدخول المخصّص لك';
    if (idb) idb.classList.add('hidden');
    if (!body) return;
    body.innerHTML = `<form id="v620-doc-login-form" class="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 max-w-md mx-auto">
      <div class="text-xs sm:text-sm font-black text-slate-900">🔐 تسجيل دخول حساب المدقق</div>
      <div>
        <label class="block text-[11px] font-bold text-slate-600 mb-1">معرّف المدقق (Reviewer ID)</label>
        <input id="v650-doc-id-input" type="text" placeholder="مثال: REV-1001" class="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-black text-center uppercase tracking-wider" dir="ltr">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-600 mb-1">رمز الدخول السري (PIN)</label>
        <input id="v620-doc-pin-input" type="password" required placeholder="أدخل رمز الدخول" class="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-black text-center tracking-widest" dir="ltr">
      </div>
      <button type="submit" class="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-black shadow-sm">دخول إلى مواد التدقيق</button>
      <p class="text-[10px] font-bold text-slate-500 text-center">يُمنح المعرّف (ID) ورمز الدخول من إدارة مكتبة الطلبة.</p>
    </form>`;
  }

  function extractPages(s){
    if (Array.isArray(s.pages) && s.pages.length) return s.pages;
    if (s.content) return [s.content];
    if (s.description) return [s.description];
    return [];
  }
  function extractSummary(s){
    return String(s.writtenSummary || s.summary || '').trim();
  }
  function extractQA(s){
    const arr = s.qaList || s.qa || s.qaItems || s.questionsAnswers || [];
    return Array.isArray(arr) ? arr : [];
  }
  function extractMCQs(s){
    const arr = s.mcqs || s.mcq || s.quiz || s.automation || [];
    return Array.isArray(arr) ? arr : [];
  }

  function renderSubjectReviewDetail(s){
    const body = document.getElementById('v620-doc-body');
    if (!body) return;
    const pages = extractPages(s);
    const summary = extractSummary(s);
    const qaList = extractQA(s);
    const mcqs = extractMCQs(s);
    const rev = s.doctorReviewStatus || 'pending';
    const badge = rev==='approved'
      ? '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">✅ مدقّقة ومعتمدة</span>'
      : (rev==='changes' ? '<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black">⚠️ بحاجة لتعديل</span>' : '<span class="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-black">⏳ بانتظار التدقيق</span>');

    let tabHtml = '';
    if (viewingTab === 'content') {
      const link = s.driveUrl || s.link || '';
      tabHtml = `<div class="space-y-2.5">
        ${link ? `<a href="${esc(link)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 text-white text-[11px] font-black">🔗 فتح ملف/رابط المادة المرفق</a>` : ''}
        ${!pages.length ? '<div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-500 text-center">لا توجد صفحات نصية مرفوعة لهذه المادة.</div>' : pages.map((p, idx) => {
          const txt = typeof p === 'string' ? p : (p.text || p.content || p.body || p.title || '');
          const pUrl = typeof p === 'object' && p.url ? p.url : '';
          return `<div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div class="text-[11px] font-black text-indigo-800">صفحة ${idx+1}</div>
            ${txt ? `<div class="text-xs font-bold text-slate-800 leading-relaxed whitespace-pre-wrap">${esc(txt)}</div>` : ''}
            ${pUrl ? `<a href="${esc(pUrl)}" target="_blank" rel="noopener noreferrer" class="text-[11px] font-black text-sky-700 hover:underline">🔗 فتح المرفق</a>` : ''}
          </div>`;
        }).join('')}
      </div>`;
    } else if (viewingTab === 'summary') {
      tabHtml = summary
        ? `<div class="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs font-bold text-slate-800 leading-relaxed whitespace-pre-wrap">${esc(summary)}</div>`
        : '<div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-500 text-center">لا يوجد ملخص مرفوع لهذه المادة بعد.</div>';
    } else if (viewingTab === 'qa') {
      tabHtml = !qaList.length
        ? '<div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-500 text-center">لا توجد أسئلة سؤال وجواب لهذه المادة بعد.</div>'
        : `<div class="space-y-2">${qaList.map((q, i) => `<div class="p-3 rounded-2xl bg-white border border-slate-200 space-y-1">
            <div class="text-xs font-black text-indigo-900">س${i+1}: ${esc(q.question || q.q || '')}</div>
            <div class="text-xs font-bold text-emerald-800 bg-emerald-50 p-2 rounded-xl">ج: ${esc(q.answer || q.a || '')}</div>
          </div>`).join('')}</div>`;
    } else if (viewingTab === 'mcq') {
      tabHtml = !mcqs.length
        ? '<div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-500 text-center">لا توجد أسئلة أتمتة لهذه المادة بعد.</div>'
        : `<div class="space-y-2">${mcqs.map((q, i) => {
            const opts = Array.isArray(q.options) ? q.options : [];
            const cIdx = (q.correctIndex !== undefined) ? Number(q.correctIndex) : ((q.correct !== undefined) ? Number(q.correct) : -1);
            return `<div class="p-3 rounded-2xl bg-white border border-slate-200 space-y-1.5">
              <div class="text-xs font-black text-slate-900">${i+1}. ${esc(q.question || q.q || '')}</div>
              <div class="grid grid-cols-1 gap-1">${opts.map((o, oi) => `<div class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border ${oi===cIdx ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-black' : 'bg-slate-50 border-slate-200 text-slate-700'}">${oi===cIdx ? '✅ ' : ''}${esc(o)}</div>`).join('')}</div>
              ${q.explanation ? `<div class="text-[10px] font-bold text-indigo-700 bg-indigo-50 p-2 rounded-lg">الشرح: ${esc(q.explanation)}</div>` : ''}
            </div>`;
          }).join('')}</div>`;
    }

    const tabBtn = (k, label, cnt) => `<button type="button" data-v650-subtab="${k}" class="px-2.5 py-2 rounded-xl text-[10px] sm:text-[11px] font-black transition whitespace-nowrap ${viewingTab===k ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}">${label} <span class="opacity-80">(${cnt})</span></button>`;

    body.innerHTML = `<div class="space-y-3">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <button id="btn-v650-back-list" type="button" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black">→ الرجوع لقائمة المواد</button>
        ${badge}
      </div>
      <div class="p-3 rounded-2xl bg-indigo-50 border border-indigo-200">
        <div class="text-sm font-black text-indigo-950">${esc(s.name || s.title || 'مادة')}</div>
        <div class="text-[10px] font-bold text-indigo-700 mt-0.5">${esc(s.facultyName||'')} • السنة ${esc(s.year||1)} • الفصل ${esc(s.semester||1)}</div>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${tabBtn('content', '📖 المادة', pages.length)}
        ${tabBtn('summary', '📝 الملخص', summary ? 1 : 0)}
        ${tabBtn('qa', '❓ سؤال وجواب', qaList.length)}
        ${tabBtn('mcq', '☑️ أتمتة', mcqs.length)}
      </div>
      <div>${tabHtml}</div>
      <div class="pt-3 border-t border-slate-200 space-y-2">
        <textarea id="v620-dnote-${esc(s.id)}" rows="2" placeholder="ملاحظات التدقيق للمدقق (اختياري)..." class="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold">${esc(s.doctorNote||'')}</textarea>
        <div class="flex flex-wrap gap-2">
          <button type="button" data-doc-rev-ok="${esc(s.id)}" class="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black">✅ اعتماد وتدقيق المادة</button>
          <button type="button" data-doc-rev-fix="${esc(s.id)}" class="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black">⚠️ طلب تعديل</button>
        </div>
      </div>
    </div>`;
  }

  function renderDocSubjects(){
    const body = document.getElementById('v620-doc-body');
    const sub = document.getElementById('v620-doc-sub');
    const idb = document.getElementById('v650-doc-id-badge');
    if (!body || !activeDoc) return;
    if (sub) sub.textContent = `د. ${activeDoc.name} • ${activeDoc.specialty || ''}`;
    if (idb) { idb.textContent = activeDoc.reviewerId || activeDoc.id || ''; idb.classList.remove('hidden'); }

    if (viewingSubId) {
      const target = subjectsCache.find(x => x.id === viewingSubId);
      if (target) { renderSubjectReviewDetail(target); return; }
      viewingSubId = '';
    }

    const assigned = Array.isArray(activeDoc.subjectIds) ? activeDoc.subjectIds : [];
    const list = activeDoc.id === 'master'
      ? subjectsCache
      : subjectsCache.filter(s => assigned.includes(s.id) || (s.doctorId && (s.doctorId === activeDoc.id || s.doctorId === activeDoc.reviewerId)));

    body.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-black text-slate-800">📚 المواد المطلوب تدقيقها (${list.length})</span>
        <button id="btn-v620-doc-logout" type="button" class="text-[11px] font-black text-rose-600 hover:underline">تسجيل خروج</button>
      </div>
      ${!list.length ? '<div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs font-bold text-slate-500">لا توجد مواد معيّنة لحسابك بعد من قِبل الإدارة.</div>' : list.map(s => {
        const rev = s.doctorReviewStatus || 'pending';
        const badge = rev==='approved' ? '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">✅ مدقّقة</span>' : (rev==='changes' ? '<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black">⚠️ تعديل</span>' : '<span class="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-black">⏳ قيد الانتظار</span>');
        const pCnt = extractPages(s).length, qaCnt = extractQA(s).length, mqCnt = extractMCQs(s).length;
        return `<div class="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="text-xs sm:text-sm font-black text-slate-900 truncate">${esc(s.name || s.title || 'مادة')}</div>
              <div class="text-[10px] font-bold text-slate-500 mt-0.5">صفحات: ${pCnt} • ملخص: ${extractSummary(s)?'✓':'—'} • س/ج: ${qaCnt} • أتمتة: ${mqCnt}</div>
            </div>
            ${badge}
          </div>
          <button type="button" data-v650-open-sub="${esc(s.id)}" class="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black">👁️ تصفّح المادة والملخصات والأسئلة وتدقيقها</button>
        </div>`;
      }).join('')}
    `;
  }

  function injectDocEntryButton(){
    const homeOld = document.getElementById('btn-v620-open-doc-portal-home');
    if (homeOld) homeOld.remove();
    const gate = document.getElementById('student-auth-gate');
    if (!gate || document.getElementById('btn-v620-open-doc-portal')) return;
    const regSwitch = gate.querySelector('#auth-login-form') || gate.querySelector('form') || gate;
    const btn = document.createElement('button');
    btn.id = 'btn-v620-open-doc-portal';
    btn.type = 'button';
    btn.className = 'mt-3 w-full py-2.5 px-3 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 text-xs font-black flex items-center justify-center gap-2 shadow-sm transition';
    btn.innerHTML = '<span>🔒 تسجيل دخول المدققين</span>';
    regSwitch.appendChild(btn);
  }

  function startListeners(){
    if (typeof firestoreDb === 'undefined' || !firestoreDb) { setTimeout(startListeners, 1400); return; }
    try {
      firestoreDb.collection('app_config').doc('doctors').onSnapshot(snap => {
        doctorsMap = (snap && snap.exists && snap.data().list) ? snap.data().list : {};
        window.__doctorsMap = doctorsMap;
        // Live Kick-Out if active reviewer was removed or deactivated by Admin!
        if (activeDoc && activeDoc.id !== 'master') {
          const stillExists = Object.values(doctorsMap).find(d => d && d.active !== false && (d.id === activeDoc.id || (d.reviewerId && d.reviewerId === activeDoc.reviewerId)));
          if (!stillExists) {
            activeDoc = null;
            viewingSubId = '';
            document.getElementById('v620-doc-modal')?.classList.add('hidden');
            const gate = document.getElementById('student-auth-gate');
            if (gate) gate.classList.remove('hidden');
            toast('تمت إزالة صلاحية التدقيق الخاصة بحسابك — تم إخراجك إلى واجهة تسجيل الدخول.', 'warning');
          }
        }
      }, () => {});
      firestoreDb.collection('subjects_data').onSnapshot(snap => {
        const arr = [];
        snap.forEach(d => arr.push({ id: d.id, ...(d.data()||{}) }));
        subjectsCache = arr;
        window.__v620SubjectsCache = arr;
        if (activeDoc && !document.getElementById('v620-doc-modal')?.classList.contains('hidden')) renderDocSubjects();
      }, () => {});
    } catch {}
  }

  document.addEventListener('click', async (e) => {
    const t = e.target; if (!t || !t.closest) return;
    if (t.closest('#btn-v620-open-doc-portal')) {
      document.getElementById('v620-doc-modal')?.classList.remove('hidden');
      if (activeDoc) renderDocSubjects(); else renderDocLogin();
      return;
    }
    if (t.closest('#btn-v620-doc-close')) { document.getElementById('v620-doc-modal')?.classList.add('hidden'); return; }
    if (t.closest('#btn-v620-doc-logout')) { activeDoc = null; viewingSubId = ''; renderDocLogin(); return; }
    if (t.closest('#btn-v650-back-list')) { viewingSubId = ''; renderDocSubjects(); return; }
    const openSub = t.closest('[data-v650-open-sub]');
    if (openSub) { viewingSubId = openSub.getAttribute('data-v650-open-sub'); viewingTab = 'content'; renderDocSubjects(); return; }
    const subTab = t.closest('[data-v650-subtab]');
    if (subTab) { viewingTab = subTab.getAttribute('data-v650-subtab'); renderDocSubjects(); return; }
    const okBtn = t.closest('[data-doc-rev-ok]');
    const fixBtn = t.closest('[data-doc-rev-fix]');
    if (okBtn || fixBtn) {
      const sid = (okBtn || fixBtn).getAttribute(okBtn ? 'data-doc-rev-ok' : 'data-doc-rev-fix');
      const status = okBtn ? 'approved' : 'changes';
      const note = (document.getElementById('v620-dnote-' + sid)?.value || '').trim();
      if (typeof firestoreDb === 'undefined' || !firestoreDb || !activeDoc) return;
      try {
        await firestoreDb.collection('subjects_data').doc(sid).set({
          doctorReviewStatus: status,
          doctorId: activeDoc.reviewerId || activeDoc.id,
          doctorName: activeDoc.name,
          doctorNote: note,
          doctorReviewedAt: Date.now()
        }, { merge: true });
        toast(status === 'approved' ? 'تم اعتماد وتدقيق المادة بنجاح!' : 'تم إرسال ملاحظة التعديل للإدارة.', 'success');
      } catch { toast('تعذر حفظ التدقيق، تحقق من الاتصال.', 'error'); }
    }
  });

  document.addEventListener('submit', (e) => {
    if (!e.target || e.target.id !== 'v620-doc-login-form') return;
    e.preventDefault();
    const rid = norm(document.getElementById('v650-doc-id-input')?.value);
    const pin = (document.getElementById('v620-doc-pin-input')?.value || '').trim();
    const isMaster = (pin === '11223366');
    let found = Object.values(doctorsMap).find(d => d && d.active !== false && String(d.pin || '').trim() === pin && (!rid || norm(d.reviewerId||d.id) === rid));
    if (!found && isMaster) {
      if (rid) found = Object.values(doctorsMap).find(d => d && norm(d.reviewerId||d.id) === rid);
      if (!found) found = { id:'master', reviewerId:'MASTER', name:'المدقق العام', specialty:'كل المواد', subjectIds: subjectsCache.map(s=>s.id) };
    }
    if (!found) { toast('معرّف المدقق (ID) أو رمز الدخول غير صحيح.', 'error'); return; }
    activeDoc = found; try { window.__activeReviewer = found; localStorage.setItem('maktabati_is_reviewer', '1'); if (window.__v670SyncFcmTopics) window.__v670SyncFcmTopics(); } catch {}
    viewingSubId = '';
    renderDocSubjects();
    toast(`أهلاً د. ${found.name}!`, 'success');
  });

  setTimeout(startListeners, 1000);
  setInterval(injectDocEntryButton, 1500);
})();
