
(function(){
  const YEAR_NAMES = {1:'السنة الأولى',2:'السنة الثانية',3:'السنة الثالثة',4:'السنة الرابعة',5:'السنة الخامسة'};
  let ambMap = {};
  let myAmb = null;
  let subUnsub = null;

  function esc(s){ return String(s||'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function norm(s){ return String(s||'').trim().toUpperCase(); }
  function toast(msg, type){
    if (typeof showToast === 'function') showToast(msg, type || 'info');
  }

  function getMyIdentity(){
    let sid = '', name = '', devId = '';
    try { sid = localStorage.getItem('nursing_student_id_v1') || ''; } catch {}
    try { devId = localStorage.getItem('nursing_device_id_v1') || localStorage.getItem('nurs_device_id') || ''; } catch {}
    try {
      const p = JSON.parse(localStorage.getItem('nursing_student_profile_v1') || localStorage.getItem('nursing_student_profile') || '{}');
      name = p.fullName || p.name || '';
      if (!sid && p.studentId) sid = p.studentId;
    } catch {}
    if (!name) {
      const inp = document.getElementById('prof-fullname');
      if (inp && inp.value) name = inp.value.trim();
    }
    return { sid: norm(sid), name: String(name||'').trim(), devId: String(devId||'').trim() };
  }

  function makeBadgeHtml(title){
    const label = esc(title || 'سفير الدفعة');
    return `<span class="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-gradient-to-l from-amber-400 to-amber-500 text-amber-950 border border-amber-600/30 text-[9px] font-black shadow-sm whitespace-nowrap">🏅 ${label}</span>`;
  }

  window.__v610BadgeHtmlFor = function(senderName, senderSid, explicitBadge){
    if (explicitBadge) return makeBadgeHtml(explicitBadge);
    const sId = norm(senderSid);
    const sName = String(senderName || '').trim().toLowerCase();
    for (const k in ambMap) {
      const a = ambMap[k];
      if (!a || !a.active || !a.badgeActive) continue;
      if (sId && norm(a.studentId) === sId) return makeBadgeHtml(a.badgeTitle);
      if (sName && String(a.name || '').trim().toLowerCase() === sName) return makeBadgeHtml(a.badgeTitle);
    }
    return '';
  };

  function resolveMe(){
    const me = getMyIdentity();
    let found = null;
    for (const k in ambMap) {
      const a = ambMap[k];
      if (!a || !a.active) continue;
      if (me.sid && (norm(k) === me.sid || norm(a.studentId) === me.sid)) { found = a; break; }
      if (me.devId && a.deviceId && a.deviceId === me.devId) { found = a; break; }
      if (me.name && a.name && String(a.name).trim().toLowerCase() === me.name.toLowerCase()) { found = a; break; }
    }
    myAmb = found;
    window.__myAmbassador = myAmb; try { if (myAmb) { localStorage.setItem('maktabati_is_ambassador', '1'); if (window.__v670SyncFcmTopics) window.__v670SyncFcmTopics(); } else { localStorage.removeItem('maktabati_is_ambassador'); } } catch {}
    window.__ambassadorsMap = ambMap;
    renderProfileAmbCard();
    renderHomeAmbPill();
    decorateCommunityBadges();
  }

  function renderProfileAmbCard(){
    const form = document.getElementById('student-profile-form');
    if (!form) return;
    let card = document.getElementById('v610-profile-amb-card');
    if (!myAmb || !myAmb.active) {
      if (card) card.remove();
      return;
    }
    if (!card) {
      card = document.createElement('div');
      card.id = 'v610-profile-amb-card';
      form.insertBefore(card, form.firstChild);
    }
    const yrsTxt = myAmb.allYears ? 'كل السنوات' : ((myAmb.years||[]).map(y => YEAR_NAMES[y] || ('سنة '+y)).join('، ') || 'غير محددة');
    card.className = 'mb-3 p-3.5 rounded-2xl bg-gradient-to-l from-amber-50 via-yellow-50 to-orange-50 border border-amber-300 shadow-sm space-y-2';
    card.innerHTML = `
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-2">
          ${myAmb.badgeActive !== false ? makeBadgeHtml(myAmb.badgeTitle) : '<span class="text-xs font-black text-amber-900">سفير الفرع</span>'}
          <span class="text-[11px] font-black text-slate-800">${esc(myAmb.facultyName || '')}</span>
        </div>
        <span class="text-[10px] font-bold text-amber-800">${myAmb.canDirectPublish ? '⚡ نشر مباشر' : '⏳ بإشراف الإدارة'}</span>
      </div>
      <div class="text-[10px] font-bold text-slate-600">النطاق المسموح: ${esc(yrsTxt)}</div>
      <button type="button" id="btn-v610-open-from-profile" class="w-full py-2.5 rounded-xl bg-gradient-to-l from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-black shadow-sm transition active:scale-[0.98]">➕ فتح لوحة السفير لإضافة المواد</button>
    `;
  }

  function renderHomeAmbPill(){
    const anchor = document.getElementById('btn-home-open-faculties');
    if (!anchor || !anchor.parentElement) return;
    let pill = document.getElementById('v610-amb-home-btn');
    if (!myAmb || !myAmb.active) {
      if (pill) pill.remove();
      return;
    }
    if (!pill) {
      pill = document.createElement('button');
      pill.id = 'v610-amb-home-btn';
      pill.type = 'button';
      anchor.parentElement.insertBefore(pill, anchor);
    }
    pill.className = 'mb-2.5 w-full p-3 rounded-2xl bg-gradient-to-l from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-md flex items-center justify-between gap-2 active:scale-[0.985] transition';
    pill.innerHTML = `<div class="flex items-center gap-2 min-w-0"><span class="text-lg">🏅</span><div class="text-right min-w-0"><div class="text-xs font-black truncate">لوحة السفير — ${esc(myAmb.badgeTitle || 'سفير الدفعة')}</div><div class="text-[10px] font-bold text-amber-50 truncate">${esc(myAmb.facultyName || '')} • إضافة مواد ومحاضرات</div></div></div><span class="text-base font-black shrink-0">←</span>`;
  }

  function decorateCommunityBadges(){
    const box = document.getElementById('v290-room-msgs');
    if (!box) return;
    box.querySelectorAll('.text-teal-700').forEach(el => {
      if (el.querySelector('.v610-amb-inline-badge')) return;
      const rawName = (el.textContent || '').trim();
      const b = window.__v610BadgeHtmlFor(rawName, '', '');
      if (b) {
        const span = document.createElement('span');
        span.className = 'v610-amb-inline-badge mr-1';
        span.innerHTML = b;
        el.appendChild(span);
      }
    });
  }

  function openAmbModal(){
    if (!myAmb || !myAmb.active) {
      toast('هذه اللوحة متاحة فقط للسفراء المعتمدين من الإدارة.', 'warning');
      return;
    }
    const m = document.getElementById('v610-amb-modal');
    if (!m) return;
    const sub = document.getElementById('v610-amb-modal-sub');
    if (sub) sub.textContent = `${myAmb.badgeTitle || 'سفير الدفعة'} • ${myAmb.facultyName || ''}`;
    const modePill = document.getElementById('v610-amb-mode-pill');
    if (modePill) modePill.textContent = '🩺 تخضع لتدقيق الدكتور المختص قبل النشر';
    const scopePill = document.getElementById('v610-amb-scope-pill');
    const allowedYears = myAmb.allYears ? [1,2,3,4,5] : (Array.isArray(myAmb.years) && myAmb.years.length ? myAmb.years : [1]);
    if (scopePill) scopePill.textContent = myAmb.allYears ? 'كل السنوات' : allowedYears.map(y => YEAR_NAMES[y]||('سنة '+y)).join('، ');
    const yrSel = document.getElementById('v610-amb-year');
    if (yrSel) yrSel.innerHTML = allowedYears.map(y => `<option value="${y}">${YEAR_NAMES[y] || ('السنة '+y)}</option>`).join('');
    const typeSel = document.getElementById('v610-amb-type');
    if (typeSel) {
      let opts = '';
      if (myAmb.canAddSubjects !== false) opts += '<option value="subject">مادة / محاضرة</option>';
      if (myAmb.canAddExams !== false) opts += '';
      if (!opts) opts = '<option value="subject" disabled>لا توجد صلاحية إضافة حالياً</option>';
      typeSel.innerHTML = opts;
    }
    const btn = document.getElementById('btn-v610-amb-submit');
    if (btn) btn.textContent = '📤 إرسال لتدقيق الدكتور المختص';
    m.classList.remove('hidden');
    loadMySubmissions();
  }

  function loadMySubmissions(){
    const box = document.getElementById('v610-amb-my-list');
    if (!box) return;
    if (typeof firestoreDb === 'undefined' || !firestoreDb || !myAmb) {
      box.textContent = 'تحتاج للاتصال بالإنترنت لعرض إضافاتك.';
      return;
    }
    if (subUnsub) { try { subUnsub(); } catch {} subUnsub = null; }
    subUnsub = firestoreDb.collection('ambassador_submissions')
      .where('ambassadorId', '==', String(myAmb.studentId || ''))
      .limit(30)
      .onSnapshot(snap => {
        const rows = [];
        snap.forEach(d => rows.push({ id: d.id, ...(d.data() || {}) }));
        rows.sort((a,b) => (b.createdAt||0) - (a.createdAt||0));
        if (!rows.length) {
          box.innerHTML = '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center text-[11px] font-bold text-slate-500">لم تقم بإضافة أي مواد بعد.</div>';
          return;
        }
        box.innerHTML = rows.map(r => {
          const stMap = {
            approved: { t:'✅ منشور', c:'bg-emerald-100 text-emerald-800 border-emerald-200' },
            rejected: { t:'❌ مرفوض', c:'bg-rose-100 text-rose-800 border-rose-200' },
            pending:  { t:'⏳ بانتظار تدقيق الدكتور', c:'bg-amber-100 text-amber-800 border-amber-200' },
            pending_doctor: { t:'⏳ بانتظار تدقيق الدكتور المختص', c:'bg-amber-100 text-amber-800 border-amber-200' }
          };
          const stObj = stMap[r.status] || stMap.pending;
          return `<div class="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
            <div class="flex items-start justify-between gap-2">
              <div class="text-xs font-black text-slate-900">${esc(r.title)}</div>
              <span class="px-2 py-0.5 rounded-full border text-[10px] font-black shrink-0 ${stObj.c}">${stObj.t}</span>
            </div>
            <div class="text-[10px] font-bold text-slate-500">${esc(r.facultyName||'')} • ${YEAR_NAMES[r.year]||('سنة '+r.year)} • فصل ${esc(r.semester||1)} • ${esc(r.section||'نظري')}</div>
            ${r.adminNote ? `<div class="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-1 rounded-lg">ملاحظة الإدارة: ${esc(r.adminNote)}</div>` : ''}
          </div>`;
        }).join('');
      }, () => {
        box.textContent = 'تعذر تحميل القائمة حالياً.';
      });
  }

  async function submitMaterial(e){
    e.preventDefault();
    if (!myAmb || !myAmb.active) return;
    if (typeof firestoreDb === 'undefined' || !firestoreDb) {
      toast('لا يوجد اتصال بقاعدة البيانات حالياً.', 'error');
      return;
    }
    const title = (document.getElementById('v610-amb-title')?.value || '').trim();
    const kind = document.getElementById('v610-amb-type')?.value || 'subject';
    const year = Number(document.getElementById('v610-amb-year')?.value || 1);
    const sem = Number(document.getElementById('v610-amb-sem')?.value || 1);
    const sec = document.getElementById('v610-amb-sec')?.value || 'نظري';
    const url = (document.getElementById('v610-amb-url')?.value || '').trim();
    const desc = (document.getElementById('v610-amb-desc')?.value || '').trim();
    if (!title) { toast('يرجى كتابة عنوان المادة أو المحاضرة.', 'warning'); return; }
    if (kind === 'subject' && myAmb.canAddSubjects === false) { toast('ليس لديك صلاحية إضافة مواد.', 'error'); return; }
    

    const btn = document.getElementById('btn-v610-amb-submit');
    if (btn) btn.disabled = true;
    const now = Date.now();
    const direct = false; // Mandatory doctor review before publishing
    const payload = {
      title,
      isExam: kind === 'exam',
      facultyId: myAmb.facultyId || '',
      facultyName: myAmb.facultyName || '',
      year,
      semester: sem,
      section: sec,
      url,
      description: desc,
      ambassadorId: String(myAmb.studentId || ''),
      ambassadorName: String(myAmb.name || ''),
      status: 'pending_doctor',
      adminNote: '',
      createdAt: now,
      updatedAt: now
    };
    try {
      await firestoreDb.collection('ambassador_submissions').add(payload);
      if (direct) {
        await firestoreDb.collection('subjects_data').add({
          title,
          name: title,
          facultyId: payload.facultyId,
          facultyName: payload.facultyName,
          year,
          semester: sem,
          section: sec,
          isExam: payload.isExam,
          description: desc,
          driveUrl: url,
          link: url,
          pages: url ? [{ title, url }] : [],
          addedByAmbassador: true,
          ambassadorId: payload.ambassadorId,
          ambassadorName: payload.ambassadorName,
          createdAt: now
        });
        toast('تم نشر المادة مباشرةً بنجاح!', 'success');
      } else {
        toast('تم إرسال المادة لتدقيق الدكتور المختص — لن تُنشر قبل موافقته.', 'success');
      }
      document.getElementById('v610-amb-form')?.reset();
    } catch (err) {
      toast('حدث خطأ أثناء الإرسال، تحقق من الإنترنت.', 'error');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function startAmbListener(){
    if (typeof firestoreDb === 'undefined' || !firestoreDb) {
      setTimeout(startAmbListener, 1500);
      return;
    }
    try {
      firestoreDb.collection('app_config').doc('ambassadors').onSnapshot(snap => {
        ambMap = (snap && snap.exists && snap.data().list) ? snap.data().list : {};
        resolveMe();
      }, () => {});
    } catch {}
  }

  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#btn-v610-open-from-profile') || t.closest('#v610-amb-home-btn')) openAmbModal();
    if (t.closest('#btn-v610-amb-close')) {
      document.getElementById('v610-amb-modal')?.classList.add('hidden');
      if (subUnsub) { try { subUnsub(); } catch {} subUnsub = null; }
    }
    if (t.closest('#btn-v610-amb-refresh')) loadMySubmissions();
    if (t.closest('#btn-nav-profile') || t.closest('#btn-home-go-profile')) {
      setTimeout(renderProfileAmbCard, 120);
    }
  });
  document.addEventListener('submit', (e) => {
    if (e.target && e.target.id === 'v610-amb-form') submitMaterial(e);
  });

  setTimeout(startAmbListener, 900);
  setInterval(decorateCommunityBadges, 2500);
})();
