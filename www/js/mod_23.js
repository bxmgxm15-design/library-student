
  (function(){
    let dqItems = [];
    function esc(v){ return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
    function st(msg, err) {
      const el = document.getElementById('adm-dq-status'); if (!el) return;
      el.textContent = msg;
      el.className = 'text-[11px] font-black rounded-xl px-3 py-2 ' + (err ? 'text-rose-700 bg-rose-50 border border-rose-200' : 'text-emerald-700 bg-emerald-50 border border-emerald-200');
      el.classList.remove('hidden');
    }
    function renderList() {
      const box = document.getElementById('adm-dq-list'); if (!box) return;
      if (!dqItems.length) {
        box.innerHTML = '<div class="text-slate-400 font-bold text-center py-3">لا توجد أسئلة مخصّصة بعد — يعمل التطبيق بالأسئلة التلقائية.</div>';
        return;
      }
      box.innerHTML = dqItems.map((it, i) => `
        <div class="p-2.5 rounded-2xl bg-white border border-slate-200 flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="font-black text-slate-900">${esc(it.q)}</div>
            <div class="text-[10px] font-bold text-emerald-700 mt-0.5">✓ ${esc((it.opts || [])[it.ans] || '')}</div>
          </div>
          <button type="button" data-adm-dq-del="${i}" class="px-2 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-black shrink-0">حذف</button>
        </div>`).join('');
    }
    async function load() {
      document.getElementById('adm-dq-status')?.classList.add('hidden');
      try {
        if (typeof firestoreDb === 'undefined' || !firestoreDb) return;
        const snap = await firestoreDb.collection('app_config').doc('daily_questions_config').get();
        if (snap.exists) {
          const d = snap.data() || {};
          dqItems = Array.isArray(d.items) ? d.items : [];
          const m = document.getElementById('adm-dq-mode'); if (m) m.value = d.mode || 'blend';
        }
        renderList();
      } catch { st('تعذّر جلب الأسئلة اليومية حالياً.', true); }
    }
    async function save() {
      const mode = (document.getElementById('adm-dq-mode') || {}).value || 'blend';
      try {
        if (typeof firestoreDb === 'undefined' || !firestoreDb) throw new Error('no-db');
        await firestoreDb.collection('app_config').doc('daily_questions_config').set({ mode, items: dqItems, updatedAt: Date.now() }, { merge: true });
        st('تم حفظ الأسئلة اليومية ومزامنتها مع تطبيق مكتبتي ✅', false);
      } catch { st('تعذّر الحفظ في Firestore — تأكد من الاتصال.', true); }
    }
    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('#btn-nav-admin-dq')) {
        document.getElementById('admin-dq-modal')?.classList.remove('hidden'); load(); return;
      }
      if (t.closest('#btn-close-adm-dq') || t.closest('#btn-close-adm-dq-footer')) {
        document.getElementById('admin-dq-modal')?.classList.add('hidden'); return;
      }
      if (t.closest('#btn-adm-dq-add')) {
        const q = (document.getElementById('adm-dq-q') || {}).value?.trim() || '';
        const opts = [0,1,2,3].map(i => (document.getElementById('adm-dq-o'+i) || {}).value?.trim() || '');
        const ans = Number((document.getElementById('adm-dq-ans') || {}).value || 0);
        const why = (document.getElementById('adm-dq-why') || {}).value?.trim() || '';
        if (!q || opts.some(o => !o)) { st('يرجى إدخال نص السؤال والخيارات الأربعة كاملة.', true); return; }
        dqItems.unshift({ q, opts, ans, why });
        ['adm-dq-q','adm-dq-o0','adm-dq-o1','adm-dq-o2','adm-dq-o3','adm-dq-why'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
        renderList(); save(); return;
      }
      const del = t.closest('[data-adm-dq-del]');
      if (del) {
        dqItems.splice(Number(del.dataset.admDqDel), 1); renderList(); save(); return;
      }
      if (t.closest('#btn-adm-dq-save-mode')) { save(); }
    });
  })();
  