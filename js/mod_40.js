
  (function(){
    const FAC_STATUS_KEY = 'nursing_faculties_status_v1';
    const DELTA_TS_KEY = 'nursing_delta_ts_v1';
    const LAST_SUBJ_KEY = 'nursing_last_opened_subject_v1';
    const SHOW_ALL_TOOLS_KEY = 'nursing_show_all_tools_v1';
    const MEDICAL_CATS = new Set(['medical', 'institutes']);
    const MEDICAL_IDS = new Set(['nursing', 'dentistry', 'pharmacy', 'med_inst']);
    const YEAR_NAMES = ['', 'السنة الأولى', 'السنة الثانية', 'السنة الثالثة', 'السنة الرابعة', 'السنة الخامسة'];

    let activeTab = 'drill';
    let roomUnsub = null;
    let drillState = { items: [], idx: 0, correct: 0, answered: false, done: false };

    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
    }
    function getDevId() {
      try { return localStorage.getItem('nursing_device_id_v1') || localStorage.getItem('nurs_device_id') || ''; } catch { return ''; }
    }
    function getProfile() {
      try { return JSON.parse(localStorage.getItem('nursing_student_profile_v1') || '{}') || {}; } catch { return {}; }
    }
    function getActiveFac() {
      const id = (() => {
        try { return localStorage.getItem('nursing_selected_faculty_v1') || getProfile().faculty || 'nursing'; } catch { return 'nursing'; }
      })();
      const list = (typeof window.__v290GetFaculties === 'function') ? window.__v290GetFaculties() : [];
      return list.find(x => x.id === id) || { id: 'nursing', name: 'كلية التمريض', category: 'medical', years: 4 };
    }
    function getActiveYear() {
      if (typeof state !== 'undefined' && state.selectedYear) return Number(state.selectedYear);
      return Number(getProfile().year || 1) || 1;
    }

    // 1. Customize Home Grid by Student Faculty
    function applyHomeCustomization() {
      const fac = getActiveFac();
      const isMed = MEDICAL_IDS.has(fac.id);
      const bar = document.getElementById('v290-fac-custom-bar');
      const lbl = document.getElementById('v290-fac-custom-label');
      const tgl = document.getElementById('btn-v290-toggle-med-tools');
      const casesTile = document.getElementById('btn-home-go-cases');
      const toolsTile = document.getElementById('btn-home-go-tools');
      const showAll = localStorage.getItem(SHOW_ALL_TOOLS_KEY) === '1';

      // Always keep medical/nursing procedures & calculators removed from Home (moved inside College of Nursing)
      if (casesTile) casesTile.classList.add('hidden');
      if (toolsTile) toolsTile.classList.add('hidden');
      if (bar) bar.classList.add('hidden');
    }

    // 2. Year & Semester Progress Indicator inside #view-courses
    function injectCourseProgressBanner() {
      const vc = document.getElementById('view-courses');
      if (!vc) return;
      let box = document.getElementById('v290-year-progress-bar');
      if (!box) {
        box = document.createElement('div');
        box.id = 'v290-year-progress-bar';
        box.className = 'p-3.5 rounded-2xl bg-white/95 border border-teal-200/80 shadow-sm space-y-2';
        const backBtn = document.getElementById('v259-back-to-years');
        if (backBtn && backBtn.parentNode) backBtn.parentNode.insertBefore(box, backBtn.nextSibling);
        else vc.prepend(box);
      }
      const yr = getActiveYear();
      const subjects = (typeof state !== 'undefined' && Array.isArray(state.subjects)) ? state.subjects.filter(s => Number(s.year) === yr) : [];
      let progMap = {};
      try { progMap = JSON.parse(localStorage.getItem('nursing_subject_progress_v1') || '{}') || {}; } catch {}
      const total = subjects.length;
      const done = subjects.filter(s => Number(progMap[s.id] || 0) >= 80).length;
      const pct = total ? Math.round((done / total) * 100) : 0;
      const s1 = subjects.filter(s => String(s.semester) === '1').length;
      const s2 = subjects.filter(s => String(s.semester) === '2').length;
      const ex = subjects.filter(s => String(s.semester) === 'exams').length;
      let last = null;
      try { last = JSON.parse(localStorage.getItem(LAST_SUBJ_KEY) || 'null'); } catch {}

      box.innerHTML = `<div class="flex flex-wrap items-center justify-between gap-2 text-xs font-black text-slate-800">
        <span>📊 تقدّمك في ${YEAR_NAMES[yr] || 'السنة الحالية'}: <span class="text-teal-700">${pct}%</span> (${done}/${total} مادة)</span>
        <span class="text-[10px] font-bold text-slate-500">ف1: ${s1} • ف2: ${s2}</span>
      </div>
      <div class="h-2 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-gradient-to-l from-teal-500 to-sky-500 transition-all" style="width:${pct}%"></div></div>
      ${last && last.title ? `<div class="flex items-center justify-between gap-2 pt-0.5 text-[11px] font-bold text-slate-600"><span class="truncate">آخر مادة فتحتها: <b>${esc(last.title)}</b></span><button type="button" id="btn-v290-resume-last" class="px-2.5 py-1 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 font-black text-[10px] shrink-0">متابعة ←</button></div>` : ''}`;
    }

    // Track last opened subject when clicking subject cards
    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      const card = t.closest('[data-subject-id]');
      if (card) {
        const sid = card.getAttribute('data-subject-id');
        const sub = (typeof state !== 'undefined' && Array.isArray(state.subjects)) ? state.subjects.find(x => x.id === sid) : null;
        if (sub) {
          try { localStorage.setItem(LAST_SUBJ_KEY, JSON.stringify({ id: sub.id, title: sub.name || sub.title || '', year: sub.year })); } catch {}
          setTimeout(injectCourseProgressBanner, 250);
        }
      }
      if (t.closest('#btn-v290-resume-last')) {
        try {
          const last = JSON.parse(localStorage.getItem(LAST_SUBJ_KEY) || 'null');
          if (last && last.id && typeof state !== 'undefined') {
            state.selectedYear = Number(last.year || state.selectedYear || 1);
            state.selectedSubjectId = last.id;
            if (typeof renderCoursesView === 'function') renderCoursesView();
          }
        } catch {}
      }
    });

    // 3. Quick Exam Drill (from wrong bank + saved bookmarks)
    function loadDrillPool(limit) {
      let wrong = [], saved = [];
      try { wrong = JSON.parse(localStorage.getItem('nursing_wrong_bank_v1') || '[]') || []; } catch {}
      try { saved = JSON.parse(localStorage.getItem('nursing_saved_questions_v1') || '[]') || []; } catch {}
      const pool = [...wrong, ...saved].filter(x => x && (x.q || x.question));
      const seen = new Set();
      const uniq = [];
      for (const item of pool) {
        const qTxt = String(item.q || item.question || '').trim();
        if (!qTxt || seen.has(qTxt)) continue;
        seen.add(qTxt);
        uniq.push({
          q: qTxt,
          opts: Array.isArray(item.opts || item.options) ? (item.opts || item.options) : [],
          ans: item.ans != null ? Number(item.ans) : (item.answer != null ? Number(item.answer) : -1),
          why: item.why || item.explanation || '',
          fromWrong: wrong.some(w => String(w.q || w.question || '').trim() === qTxt)
        });
      }
      return uniq.slice(0, limit);
    }

    function renderDrillTab(body) {
      if (!drillState.items.length || drillState.done) {
        const allCount = loadDrillPool(100).length;
        const summary = drillState.done ? `<div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-900 text-center">أنهيت الجولة! نتيجتك: ${drillState.correct} / ${drillState.items.length}</div>` : '';
        body.innerHTML = `${summary}
        <div class="p-4 rounded-2xl bg-indigo-50/80 border border-indigo-200 space-y-2">
          <div class="font-black text-sm text-indigo-900">🎯 وضع المراجعة السريعة قبل الامتحان</div>
          <p class="text-xs font-bold text-slate-600 leading-relaxed">يجمع الأسئلة التي أخطأت فيها والأسئلة المحفوظة لديك في جولة واحدة مركّزة. المتاح حالياً: <b>${allCount}</b> سؤال.</p>
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button type="button" data-v290-start-drill="10" class="py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-black active:scale-95 transition">بدء 10 أسئلة</button>
            <button type="button" data-v290-start-drill="20" class="py-2.5 rounded-xl bg-violet-600 text-white text-xs font-black active:scale-95 transition">بدء 20 سؤالاً</button>
          </div>
        </div>
        ${allCount === 0 ? `<div class="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900 text-center">لا توجد أسئلة محفوظة أو في بنك الأخطاء بعد. احفظ أسئلة أثناء الدراسة لتظهر هنا فوراً.</div>` : ''}`;
        return;
      }
      const cur = drillState.items[drillState.idx];
      const hasOpts = Array.isArray(cur.opts) && cur.opts.length >= 2 && cur.ans >= 0;
      body.innerHTML = `<div class="space-y-3">
        <div class="flex items-center justify-between text-[11px] font-black text-slate-600">
          <span>سؤال ${drillState.idx + 1} من ${drillState.items.length}</span>
          <span class="text-emerald-700">الصح: ${drillState.correct}</span>
        </div>
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-black text-slate-900 leading-relaxed">${esc(cur.q)}</div>
        ${hasOpts ? `<div class="space-y-2">${cur.opts.map((o, i) => `<button type="button" data-v290-drill-opt="${i}" class="w-full p-3 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 text-xs font-bold text-right transition">${esc(o)}</button>`).join('')}</div>` : `<div class="p-3 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600">${cur.why ? esc(cur.why) : 'راجع هذا السؤال المحفوظ ثم انتقل للتالي.'}</div>`}
        <div id="v290-drill-fb" class="hidden p-3 rounded-xl text-xs font-bold"></div>
        <div class="flex items-center justify-between gap-2">
          <button type="button" id="btn-v290-drill-next" class="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-black">السؤال التالي ←</button>
          <button type="button" id="btn-v290-drill-report" class="px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-black">🚩 تبليغ</button>
        </div>
      </div>`;
    }

    // 4. Scoped Faculty + Year Discussion Room with Pinned Banner
    function stopRoom() {
      if (typeof roomUnsub === 'function') { try { roomUnsub(); } catch {} roomUnsub = null; }
    }
    function renderRoomTab(body) {
      stopRoom();
      const fac = getActiveFac();
      const yr = getActiveYear();
      const roomId = `${fac.id}_y${yr}`;
      body.innerHTML = `<div class="space-y-3">
        <div class="p-3 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-between gap-2">
          <div class="text-xs font-black text-teal-900">💬 غرفة ${esc(fac.name)} — ${YEAR_NAMES[yr] || 'السنة ' + yr}</div>
          <span class="px-2 py-0.5 rounded-full bg-white text-[10px] font-black text-teal-700 border border-teal-200">مباشر</span>
        </div>
        <div id="v290-room-pinned" class="hidden p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-[11px] font-bold text-amber-900"></div>
        <div id="v290-room-msgs" class="max-h-60 overflow-y-auto space-y-2 p-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-500 text-center">جارٍ تحميل رسائل فرعك...</div>
        <form id="v290-room-form" class="flex gap-2">
          <input id="v290-room-inp" type="text" maxlength="280" placeholder="اكتب سؤالاً أو ملاحظة لزملاء فرعك..." class="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold outline-none focus:border-teal-500" />
          <button type="submit" class="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-black shrink-0">إرسال</button>
        </form>
      </div>`;

      if (typeof firestoreDb === 'undefined' || !firestoreDb) {
        const box = document.getElementById('v290-room-msgs');
        if (box) box.textContent = 'تحتاج للاتصال بالإنترنت لعرض رسائل الغرفة المباشرة.';
        return;
      }
      // Listen for pinned announcement
      firestoreDb.collection('faculty_rooms').doc(roomId).onSnapshot(snap => {
        const pin = document.getElementById('v290-room-pinned');
        if (!pin) return;
        const msg = snap && snap.exists ? String((snap.data() || {}).pinnedMsg || '').trim() : '';
        if (msg) { pin.textContent = '📌 إعلان مثبت: ' + msg; pin.classList.remove('hidden'); }
        else pin.classList.add('hidden');
      }, () => {});
      // Listen for messages
      roomUnsub = firestoreDb.collection('faculty_rooms').doc(roomId).collection('messages')
        .orderBy('createdAt', 'desc').limit(40)
        .onSnapshot(snap => {
          const box = document.getElementById('v290-room-msgs');
          if (!box) return;
          const rows = [];
          snap.forEach(d => rows.push(d.data() || {}));
          rows.reverse();
          if (!rows.length) { box.textContent = 'لا توجد رسائل بعد. كن أول من يبدأ النقاش مع زملاء فرعك!'; return; }
          box.className = 'max-h-60 overflow-y-auto space-y-2 p-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-right';
          box.innerHTML = rows.map(r => `<div class="p-2.5 rounded-xl bg-white border border-slate-200/80 space-y-0.5">
            <div class="text-[10px] font-black text-teal-700 flex items-center gap-1.5 flex-wrap"><span>${esc(r.name || 'طالب')}</span>${(window.__v610BadgeHtmlFor ? window.__v610BadgeHtmlFor(r.name, r.studentId, r.ambassadorBadge) : '')}</div>
            <div class="text-xs font-bold text-slate-800 leading-relaxed">${esc(r.text || '')}</div>
          </div>`).join('');
          box.scrollTop = box.scrollHeight;
        }, () => {
          const box = document.getElementById('v290-room-msgs');
          if (box) box.textContent = 'تعذر تحميل الرسائل مؤقتاً.';
        });
    }

    // 5. Offline Year Pack + Cache Manager + Cloud Sync + Delta Sync
    function calcStorageKB() {
      let bytes = 0;
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i) || '';
          const v = localStorage.getItem(k) || '';
          bytes += (k.length + v.length) * 2;
        }
      } catch {}
      return (bytes / 1024).toFixed(1);
    }
    function renderOfflineTab(body) {
      const yr = getActiveYear();
      const kb = calcStorageKB();
      const hasYearPack = Boolean(localStorage.getItem(`nursing_offline_year_v${yr}`));
      const lastSync = Number(localStorage.getItem(DELTA_TS_KEY) || 0);
      const syncTxt = lastSync ? new Date(lastSync).toLocaleString('ar-SY') : 'لم تتم المزامنة بعد';
      body.innerHTML = `<div class="space-y-3">
        <div class="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 space-y-2">
          <div class="font-black text-sm text-sky-900">📶 تنزيل السنة كاملة دون إنترنت</div>
          <div class="text-[11px] font-bold text-slate-600">حالة ${YEAR_NAMES[yr] || 'السنة الحالية'}: <b>${hasYearPack ? 'محفوظة بالكامل ✓' : 'غير محفوظة بعد'}</b></div>
          <button type="button" id="btn-v290-save-year-offline" class="w-full py-2.5 rounded-xl bg-sky-600 text-white text-xs font-black">⬇️ تنزيل وحفظ ${YEAR_NAMES[yr] || 'السنة'} أوفلاين</button>
        </div>
        <div class="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-2">
          <div class="font-black text-sm text-indigo-900">☁️ مزامنة الملاحظات والمحفوظات</div>
          <div class="text-[11px] font-bold text-slate-600">تحفظ ملاحظاتك وأسئلتك المحفوظة وبنك أخطائك في حسابك لتستعيدها على أي هاتف.</div>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" id="btn-v290-sync-push" class="py-2 rounded-xl bg-indigo-600 text-white text-[11px] font-black">رفع للسحابة ⬆️</button>
            <button type="button" id="btn-v290-sync-pull" class="py-2 rounded-xl bg-white border border-indigo-300 text-indigo-700 text-[11px] font-black">استعادة ⬇️</button>
          </div>
          <div class="text-[10px] font-bold text-slate-500">آخر مزامنة (Delta Sync): ${esc(syncTxt)}</div>
        </div>
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
          <div class="text-[11px] font-bold text-slate-700">الذاكرة المستخدمة: <b>${kb} KB</b></div>
          <button type="button" id="btn-v290-clear-cache" class="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-black">تنظيف المؤقت</button>
        </div>
      </div>`;
    }

    // 6. Question Error Report Tab
    function renderReportTab(body, prefillQ) {
      const fac = getActiveFac();
      const subj = (() => {
        try { return (JSON.parse(localStorage.getItem(LAST_SUBJ_KEY) || '{}') || {}).title || ''; } catch { return ''; }
      })();
      body.innerHTML = `<form id="v290-report-form" class="space-y-3">
        <div class="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-900">🚩 أرسل بلاغاً عن أي خطأ علمي أو إملائي في سؤال ليصل مباشرة إلى لوحة الإدارة وتصحيحه فوراً.</div>
        <div>
          <label class="block text-[11px] font-black text-slate-700 mb-1">اسم المادة</label>
          <input id="v290-rep-subj" type="text" value="${esc(subj)}" placeholder="مثال: التشريح / علم الأدوية" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold outline-none" required />
        </div>
        <div>
          <label class="block text-[11px] font-black text-slate-700 mb-1">نص السؤال أو رقمه</label>
          <textarea id="v290-rep-q" rows="2" placeholder="انسخ نص السؤال أو اذكر رقمه..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold outline-none" required>${esc(prefillQ || '')}</textarea>
        </div>
        <div>
          <label class="block text-[11px] font-black text-slate-700 mb-1">وصف الخطأ والتصحيح المقترح</label>
          <textarea id="v290-rep-note" rows="2" placeholder="اكتب ما الخطأ الموجود في السؤال أو الإجابة..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold outline-none" required></textarea>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-rose-600 text-white text-xs font-black">إرسال البلاغ للإدارة</button>
        <div id="v290-rep-msg" class="hidden text-center text-xs font-black"></div>
      </form>`;
    }

    function openSuite(tab, prefillQ) {
      activeTab = tab || activeTab || 'drill';
      document.querySelectorAll('[data-v290-tab]').forEach(b => {
        const on = b.getAttribute('data-v290-tab') === activeTab;
        b.className = 'py-2 rounded-xl transition ' + (on ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600');
      });
      const body = document.getElementById('v290-suite-body');
      if (body) {
        if (activeTab === 'drill') { stopRoom(); renderDrillTab(body); }
        else if (activeTab === 'room') renderRoomTab(body);
        else if (activeTab === 'offline') { stopRoom(); renderOfflineTab(body); }
        else if (activeTab === 'report') { stopRoom(); renderReportTab(body, prefillQ); }
      }
      document.getElementById('v290-suite-modal')?.classList.remove('hidden');
    }

    // Cloud Sync helpers (Spark-friendly single doc per student)
    async function pushStudentSync() {
      const devId = getDevId();
      if (!devId || typeof firestoreDb === 'undefined' || !firestoreDb) return false;
      const payload = {
        savedQuestions: (() => { try { return JSON.parse(localStorage.getItem('nursing_saved_questions_v1') || '[]'); } catch { return []; } })(),
        wrongBank: (() => { try { return JSON.parse(localStorage.getItem('nursing_wrong_bank_v1') || '[]'); } catch { return []; } })(),
        subjectProgress: (() => { try { return JSON.parse(localStorage.getItem('nursing_subject_progress_v1') || '{}'); } catch { return {}; } })(),
        notes: localStorage.getItem('nursing_personal_notes_v1') || '',
        updatedAt: Date.now()
      };
      await firestoreDb.collection('student_sync').doc(devId).set(payload, { merge: true });
      localStorage.setItem(DELTA_TS_KEY, String(Date.now()));
      return true;
    }
    async function pullStudentSync() {
      const devId = getDevId();
      if (!devId || typeof firestoreDb === 'undefined' || !firestoreDb) return false;
      const snap = await firestoreDb.collection('student_sync').doc(devId).get();
      if (!snap.exists) return false;
      const d = snap.data() || {};
      if (Array.isArray(d.savedQuestions)) localStorage.setItem('nursing_saved_questions_v1', JSON.stringify(d.savedQuestions));
      if (Array.isArray(d.wrongBank)) localStorage.setItem('nursing_wrong_bank_v1', JSON.stringify(d.wrongBank));
      if (d.subjectProgress && typeof d.subjectProgress === 'object') localStorage.setItem('nursing_subject_progress_v1', JSON.stringify(d.subjectProgress));
      if (typeof d.notes === 'string') localStorage.setItem('nursing_personal_notes_v1', d.notes);
      localStorage.setItem(DELTA_TS_KEY, String(d.updatedAt || Date.now()));
      return true;
    }

    // Real-time Firestore listener for Dynamic Faculties Status + Delta Sync Meta
    function attachLiveListeners() {
      if (window.__v290Synced) return;
      if (typeof firestoreDb === 'undefined' || !firestoreDb) return;
      window.__v290Synced = true;
      firestoreDb.collection('app_config').doc('faculties_status').onSnapshot(snap => {
        if (snap && snap.exists && typeof window.__v290ApplyFacStatus === 'function') {
          window.__v290ApplyFacStatus(snap.data() || {});
        }
      }, () => {});
      firestoreDb.collection('app_config').doc('sync_meta').onSnapshot(snap => {
        if (!snap || !snap.exists) return;
        const remoteTs = Number((snap.data() || {}).updatedAt || 0);
        const localTs = Number(localStorage.getItem(DELTA_TS_KEY) || 0);
        if (remoteTs > localTs) {
          localStorage.setItem(DELTA_TS_KEY, String(remoteTs));
          if (typeof renderCoursesView === 'function') { try { renderCoursesView(); } catch {} }
        }
      }, () => {});
    }

    // Event Delegation
    document.addEventListener('click', async (e) => {
      const t = e.target; if (!t || !t.closest) return;
      const nOpen = t.closest('[data-v290-nursing-open]');
      if (nOpen) {
        const mode = nOpen.getAttribute('data-v290-nursing-open');
        document.getElementById('v280-faculties-modal')?.classList.add('hidden');
        if (mode === 'cases') document.getElementById('btn-home-go-cases')?.click();
        else if (mode === 'tools') document.getElementById('btn-home-go-tools')?.click();
        return;
      }
      if (t.closest('#btn-home-open-v290-suite')) { openSuite('drill'); return; }
      if (t.closest('#btn-close-v290-suite')) { stopRoom(); document.getElementById('v290-suite-modal')?.classList.add('hidden'); return; }
      if (t.closest('#btn-v290-toggle-med-tools')) {
        const cur = localStorage.getItem(SHOW_ALL_TOOLS_KEY) === '1';
        localStorage.setItem(SHOW_ALL_TOOLS_KEY, cur ? '0' : '1');
        applyHomeCustomization();
        return;
      }
      const tabBtn = t.closest('[data-v290-tab]');
      if (tabBtn) { openSuite(tabBtn.getAttribute('data-v290-tab')); return; }

      const startDrill = t.closest('[data-v290-start-drill]');
      if (startDrill) {
        const limit = Number(startDrill.getAttribute('data-v290-start-drill') || 10);
        const pool = loadDrillPool(limit);
        if (!pool.length) { if (typeof showToast === 'function') showToast('لا توجد أسئلة محفوظة أو أخطاء للمراجعة بعد'); return; }
        drillState = { items: pool, idx: 0, correct: 0, answered: false, done: false };
        renderDrillTab(document.getElementById('v290-suite-body'));
        return;
      }
      const optBtn = t.closest('[data-v290-drill-opt]');
      if (optBtn && !drillState.answered) {
        drillState.answered = true;
        const pick = Number(optBtn.getAttribute('data-v290-drill-opt'));
        const cur = drillState.items[drillState.idx];
        const ok = pick === cur.ans;
        if (ok) drillState.correct++;
        optBtn.className = 'w-full p-3 rounded-xl border text-xs font-black text-right ' + (ok ? 'bg-emerald-50 border-emerald-400 text-emerald-900' : 'bg-rose-50 border-rose-400 text-rose-900');
        const fb = document.getElementById('v290-drill-fb');
        if (fb) {
          fb.className = 'p-3 rounded-xl text-xs font-bold border ' + (ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900');
          fb.textContent = (ok ? '✓ إجابة صحيحة! ' : '✗ إجابة غير صحيحة. ') + (cur.why || '');
          fb.classList.remove('hidden');
        }
        return;
      }
      if (t.closest('#btn-v290-drill-next')) {
        if (drillState.idx + 1 < drillState.items.length) {
          drillState.idx++;
          drillState.answered = false;
        } else {
          drillState.done = true;
        }
        renderDrillTab(document.getElementById('v290-suite-body'));
        return;
      }
      if (t.closest('#btn-v290-drill-report')) {
        const cur = drillState.items[drillState.idx];
        openSuite('report', cur ? cur.q : '');
        return;
      }
      if (t.closest('#btn-v290-save-year-offline')) {
        const yr = getActiveYear();
        const subjects = (typeof state !== 'undefined' && Array.isArray(state.subjects)) ? state.subjects.filter(s => Number(s.year) === yr) : [];
        try {
          localStorage.setItem(`nursing_offline_year_v${yr}`, JSON.stringify({ savedAt: Date.now(), subjects }));
          if (typeof showToast === 'function') showToast(`تم حفظ ${YEAR_NAMES[yr] || 'السنة'} للاتصال مباشر لحظي ✓`);
        } catch {
          if (typeof showToast === 'function') showToast('المساحة التخزينية ممتلئة، نظّف المؤقت أولاً');
        }
        renderOfflineTab(document.getElementById('v290-suite-body'));
        return;
      }
      if (t.closest('#btn-v290-sync-push')) {
        try {
          const ok = await pushStudentSync();
          if (typeof showToast === 'function') showToast(ok ? 'تم رفع ملاحظاتك ومحفوظاتك للسحابة ✓' : 'تأكد من الاتصال بالإنترنت');
        } catch { if (typeof showToast === 'function') showToast('تعذر الرفع حالياً'); }
        renderOfflineTab(document.getElementById('v290-suite-body'));
        return;
      }
      if (t.closest('#btn-v290-sync-pull')) {
        try {
          const ok = await pullStudentSync();
          if (typeof showToast === 'function') showToast(ok ? 'تمت استعادة ملاحظاتك ومحفوظاتك ✓' : 'لا توجد نسخة سحابية محفوظة بعد');
        } catch { if (typeof showToast === 'function') showToast('تعذرت الاستعادة حالياً'); }
        renderOfflineTab(document.getElementById('v290-suite-body'));
        return;
      }
      if (t.closest('#btn-v290-clear-cache')) {
        const b = t.closest('#btn-v290-clear-cache');
        if (b.getAttribute('data-armed') !== '1') {
          b.setAttribute('data-armed', '1');
          b.textContent = 'تأكيد التنظيف؟';
          setTimeout(() => { if (b.getAttribute('data-armed') === '1') { b.removeAttribute('data-armed'); b.textContent = 'تنظيف المؤقت'; } }, 4000);
          return;
        }
        ['nursing_offline_year_v1','nursing_offline_year_v2','nursing_offline_year_v3','nursing_offline_year_v4','nursing_offline_year_v5'].forEach(k => localStorage.removeItem(k));
        if (typeof showToast === 'function') showToast('تم تنظيف الملفات المؤقتة مع حفظ بياناتك ✓');
        renderOfflineTab(document.getElementById('v290-suite-body'));
        return;
      }
      if (t.closest('[data-v280-pick-year]')) {
        setTimeout(() => { applyHomeCustomization(); injectCourseProgressBanner(); }, 180);
      }
    });

    document.addEventListener('submit', async (e) => {
      if (e.target && e.target.id === 'v290-room-form') {
        e.preventDefault();
        const inp = document.getElementById('v290-room-inp');
        const txt = (inp?.value || '').trim();
        if (!txt || typeof firestoreDb === 'undefined' || !firestoreDb) return;
        const fac = getActiveFac();
        const yr = getActiveYear();
        const roomId = `${fac.id}_y${yr}`;
        const prof = getProfile();
        inp.value = '';
        await firestoreDb.collection('faculty_rooms').doc(roomId).collection('messages').add({
          text: txt,
          name: prof.fullName || 'طالب',
          faculty: fac.id,
          year: yr,
          createdAt: Date.now()
        });
      }
      if (e.target && e.target.id === 'v290-report-form') {
        e.preventDefault();
        const msgEl = document.getElementById('v290-rep-msg');
        const subj = (document.getElementById('v290-rep-subj')?.value || '').trim();
        const q = (document.getElementById('v290-rep-q')?.value || '').trim();
        const note = (document.getElementById('v290-rep-note')?.value || '').trim();
        const fac = getActiveFac();
        const prof = getProfile();
        try {
          if (typeof firestoreDb === 'undefined' || !firestoreDb) throw new Error('offline');
          await firestoreDb.collection('question_reports').add({
            faculty: fac.id,
            facultyName: fac.name,
            year: getActiveYear(),
            subject: subj,
            question: q,
            note: note,
            studentName: prof.fullName || 'طالب',
            deviceId: getDevId(),
            status: 'pending',
            createdAt: Date.now()
          });
          if (msgEl) { msgEl.className = 'text-center text-xs font-black text-emerald-700'; msgEl.textContent = 'تم إرسال البلاغ للإدارة بنجاح ✓'; msgEl.classList.remove('hidden'); }
          e.target.reset();
        } catch {
          if (msgEl) { msgEl.className = 'text-center text-xs font-black text-rose-700'; msgEl.textContent = 'تعذر الإرسال، تحقق من اتصال الإنترنت.'; msgEl.classList.remove('hidden'); }
        }
      }
    });

    setTimeout(() => { applyHomeCustomization(); injectCourseProgressBanner(); attachLiveListeners(); }, 800);
    setTimeout(attachLiveListeners, 2500);
  })();
  