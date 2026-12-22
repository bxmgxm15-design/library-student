
  (function(){
    const TOTAL = 10000, BATCH = 20;
    let cfg = { startDate: new Date().toISOString().slice(0,10), customCases: [], editedCases: {} };
    function esc(v){ return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
    function setSt(msg, isErr) {
      const el = document.getElementById('adm-cases-status');
      if (!el) return;
      el.textContent = msg;
      el.className = 'mx-3 mt-2 p-2 rounded-xl border text-xs font-extrabold ' + (isErr ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-emerald-50 border-emerald-200 text-emerald-800');
      el.classList.remove('hidden');
    }
    function renderStats() {
      const today = new Date().toISOString().slice(0,10);
      const a = new Date((cfg.startDate || today) + 'T00:00:00Z').getTime();
      const b = new Date(today + 'T00:00:00Z').getTime();
      const dayIdx = Math.max(0, Math.floor((b - a) / 86400000));
      const shown = Math.min(TOTAL, (dayIdx + 1) * BATCH);
      const rem = Math.max(0, TOTAL - shown);
      const sEl = document.getElementById('adm-cases-shown');
      const rEl = document.getElementById('adm-cases-rem');
      if (sEl) sEl.textContent = shown.toLocaleString('en-US');
      if (rEl) rEl.textContent = rem.toLocaleString('en-US');
      const list = document.getElementById('adm-custom-cases-list');
      if (list) {
        const edits = Object.keys(cfg.editedCases || {});
        const customs = cfg.customCases || [];
        const rows = [
          ...customs.map((c, i) => `<div class="p-2.5 rounded-xl bg-white border border-rose-200 flex items-center justify-between gap-2"><div><span class="font-black text-rose-800">${esc(c.title)}</span> <span class="text-[10px] text-slate-500">(${esc(c.id || 'مخصّصة')})</span></div><button type="button" data-adm-del-custom-case="${i}" class="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 text-[10px] font-extrabold">حذف</button></div>`),
          ...edits.map(k => `<div class="p-2.5 rounded-xl bg-white border border-indigo-200"><div><span class="font-black text-indigo-800">معدّلة: ${esc(k)}</span> — ${esc(cfg.editedCases[k].title || '')}</div></div>`)
        ];
        list.innerHTML = rows.length ? rows.join('') : '<p class="text-center text-slate-400 font-bold py-2">لا توجد قصص معدّلة أو مضافة يدوياً بعد.</p>';
      }
    }
    async function loadCfg() {
      if (typeof firestoreDb !== 'undefined' && firestoreDb) {
        try {
          const doc = await firestoreDb.collection('app_config').doc('clinical_cases_config').get();
          if (doc.exists) {
            const d = doc.data() || {};
            if (d.startDate) cfg.startDate = d.startDate;
            if (Array.isArray(d.customCases)) cfg.customCases = d.customCases;
            if (d.editedCases && typeof d.editedCases === 'object') cfg.editedCases = d.editedCases;
          }
        } catch {}
      }
      renderStats();
    }
    document.addEventListener('click', async (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#btn-nav-admin-cases')) {
        document.getElementById('admin-nav-menu')?.classList.add('hidden');
        document.getElementById('admin-cases-modal')?.classList.remove('hidden');
        loadCfg();
      } else if (t.closest('#btn-adm-save-case')) {
        const cid = (document.getElementById('adm-case-id')?.value || '').trim().toUpperCase();
        const title = (document.getElementById('adm-case-title')?.value || '').trim();
        const vitals = (document.getElementById('adm-case-vitals')?.value || '').trim();
        const desc = (document.getElementById('adm-case-desc')?.value || '').trim();
        const ok = (document.getElementById('adm-case-opt-ok')?.value || '').trim();
        const w1 = (document.getElementById('adm-case-opt-w1')?.value || '').trim();
        const w2 = (document.getElementById('adm-case-opt-w2')?.value || '').trim();
        const why = (document.getElementById('adm-case-why')?.value || '').trim();
        if (!title || !desc || !ok) return setSt('يرجى إدخال عنوان القصة والوصف والإجابة الصحيحة.', true);
        const obj = { id: cid || ('CUST-' + Date.now().toString().slice(-5)), title, vitals, desc, opts: [ok, w1 || 'انتظار بدون تدخل', w2 || 'تأجيل الإجراء'].filter(Boolean), ans: 0, why: why || 'تدخّل تمريضي أولوي.' };
        if (cid && cid.startsWith('CASE-')) cfg.editedCases[cid] = obj;
        else cfg.customCases.unshift(obj);
        try {
          await firestoreDb.collection('app_config').doc('clinical_cases_config').set(cfg, { merge: true });
          setSt('تم حفظ القصة ونشرها لحظياً للطلاب ✓', false);
          renderStats();
        } catch (err) { setSt('تعذر الحفظ: ' + (err.code || err.message || ''), true); }
      } else if (t.closest('#btn-adm-reset-cases-cycle')) {
        cfg.startDate = new Date().toISOString().slice(0,10);
        try {
          await firestoreDb.collection('app_config').doc('clinical_cases_config').set({ startDate: cfg.startDate }, { merge: true });
          setSt('تمت إعادة دورة الـ 10,000 قصة من اليوم الأول ✓', false);
          renderStats();
        } catch {}
      } else if (t.closest('[data-adm-del-custom-case]')) {
        const i = Number(t.closest('[data-adm-del-custom-case]').getAttribute('data-adm-del-custom-case'));
        cfg.customCases.splice(i, 1);
        try { await firestoreDb.collection('app_config').doc('clinical_cases_config').set(cfg, { merge: true }); } catch {}
        renderStats();
      }
    });
  })();
  