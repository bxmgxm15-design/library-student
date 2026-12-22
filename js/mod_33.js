
(function(){
  const CAT_MAP = {
    'الكليات الطبية':       { key:'medical',     icon:'🩺', color:'#0f766e', bg:'#f0fdfa', border:'#99f6e4' },
    'الكليات الهندسية':     { key:'engineering', icon:'📐', color:'#1d4ed8', bg:'#eff6ff', border:'#bfdbfe' },
    'الكليات العلمية':      { key:'science',     icon:'🔬', color:'#7e22ce', bg:'#faf5ff', border:'#e9d5ff' },
    'الكليات الأدبية والإنسانية': { key:'literary', icon:'📚', color:'#b45309', bg:'#fffbeb', border:'#fde68a' },
    'المعاهد التقانية':     { key:'institutes',  icon:'🏛️', color:'#334155', bg:'#f8fafc', border:'#cbd5e1' }
  };
  let customFacs = [];
  let delConfirm = '';
  let started = false;

  function esc(s){ return String(s||'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function toast(m,t){ if (typeof showToast === 'function') showToast(m, t||'info'); }

  function syncSelects(){
    const sel = document.getElementById('sub-faculty');
    if (!sel) return;
    const prevVal = sel.value;
    sel.querySelectorAll('option[data-custom-fac="1"]').forEach(o => o.remove());
    customFacs.forEach(f => {
      if (!f || !f.id || !f.name) return;
      if (sel.querySelector(`option[value="${f.id}"]`)) return;
      const opt = document.createElement('option');
      opt.value = f.id;
      opt.textContent = f.name;
      opt.setAttribute('data-years', String(Number(f.years) || 4));
      opt.setAttribute('data-custom-fac', '1');
      sel.appendChild(opt);
    });
    if (prevVal && sel.querySelector(`option[value="${prevVal}"]`)) sel.value = prevVal;
  }

  function applyCustomFacs(){
    if (typeof window.__v364AddOrUpdateFacList === 'function') window.__v364AddOrUpdateFacList(customFacs);
    syncSelects();
  }

  function injectAddCard(){
    const body = document.getElementById('v290-adm-body');
    if (!body) return;
    // Only show inside the الفروع tab (detected by data-v290-toggle-fac buttons)
    const isFacsTab = Boolean(body.querySelector('[data-v290-toggle-fac]'));
    if (!isFacsTab) return;
    if (body.querySelector('#v364-add-fac-box')) return;

    const wrap = document.createElement('div');
    wrap.id = 'v364-add-fac-box';
    wrap.className = 'mb-4 p-4 rounded-2xl bg-indigo-50/80 border border-indigo-200 space-y-3';
    wrap.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <div class="text-sm font-black text-indigo-950">➕ إضافة كلية أو معهد أو فرع جديد</div>
        <button type="button" id="btn-v364-toggle-form" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black transition">+ إضافة جديدة</button>
      </div>
      <form id="v364-add-fac-form" class="hidden grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-indigo-200/70">
        <input id="v364-fac-name" type="text" required placeholder="اسم الكلية أو المعهد (مثال: كلية الطب البشري)" class="px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold">
        <select id="v364-fac-cat" class="px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold">
          ${Object.keys(CAT_MAP).map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
        </select>
        <div class="px-3 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-600 flex items-center justify-between gap-2"><span>بادئة الرقم الجامعي (تلقائية):</span><span id="v364-fac-prefix-preview" class="font-black text-indigo-700" dir="ltr">AUTO-</span></div>
        <div class="flex items-center gap-2">
          <select id="v364-fac-years" class="flex-1 px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold">
            <option value="2">سنتان</option>
            <option value="3">3 سنوات</option>
            <option value="4" selected>4 سنوات</option>
            <option value="5">5 سنوات</option>
          </select>
          <label class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-300 text-[11px] font-black cursor-pointer shrink-0">
            <input id="v364-fac-live" type="checkbox" checked> متاح فوراً
          </label>
        </div>
        <button type="submit" class="sm:col-span-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-sm transition">💾 حفظ وإضافة الفرع (يظهر فوراً في مكتبتي)</button>
      </form>
      ${customFacs.length ? `<div class="pt-2 border-t border-indigo-200/70 space-y-1.5">
        <div class="text-[11px] font-black text-slate-700">الفروع المضافة يدوياً (${customFacs.length}):</div>
        <div class="flex flex-wrap gap-1.5">${customFacs.map(f => `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white border border-indigo-200 text-[11px] font-black text-slate-800">${esc(f.name)} <button type="button" data-v364-del-fac="${esc(f.id)}" class="text-rose-600 hover:text-rose-800 font-black">${delConfirm===f.id?'تأكيد؟':'✕'}</button></span>`).join('')}</div>
      </div>` : ''}
    `;
    body.insertBefore(wrap, body.firstChild);
  }

  function startListener(){
    if (started || typeof firestoreDb === 'undefined' || !firestoreDb) {
      if (!started) document.addEventListener('input', (e) => { if (e.target && e.target.id === 'v364-fac-name') { const p = document.getElementById('v364-fac-prefix-preview'); if (p) p.textContent = autoGenPrefix(e.target.value) + '-'; } });
  setTimeout(startListener, 1200);
      return;
    }
    started = true;
    firestoreDb.collection('app_config').doc('custom_faculties').onSnapshot(snap => {
      customFacs = (snap && snap.exists && Array.isArray(snap.data().items)) ? snap.data().items : [];
      applyCustomFacs();
      const box = document.getElementById('v364-add-fac-box');
      if (box) box.remove();
      injectAddCard();
    }, () => {});
  }

  async function saveCustomFacs(){
    if (typeof firestoreDb === 'undefined' || !firestoreDb) { toast('لا يوجد اتصال بقاعدة البيانات.', 'error'); return false; }
    try {
      await firestoreDb.collection('app_config').doc('custom_faculties').set({ updatedAt: Date.now(), items: customFacs });
      return true;
    } catch { toast('تعذر الحفظ في السحابة.', 'error'); return false; }
  }

  document.addEventListener('click', async (e) => {
    const t = e.target; if (!t || !t.closest) return;
    if (t.closest('#btn-v364-toggle-form')) {
      document.getElementById('v364-add-fac-form')?.classList.toggle('hidden');
      return;
    }
    const delBtn = t.closest('[data-v364-del-fac]');
    if (delBtn) {
      const id = delBtn.getAttribute('data-v364-del-fac');
      if (delConfirm !== id) {
        delConfirm = id;
        const box = document.getElementById('v364-add-fac-box');
        if (box) box.remove();
        injectAddCard();
        setTimeout(() => { if (delConfirm === id) delConfirm = ''; }, 4000);
        return;
      }
      delConfirm = '';
      customFacs = customFacs.filter(x => x.id !== id);
      if (await saveCustomFacs()) {
        toast('تم حذف الفرع المضاف.', 'info');
        applyCustomFacs();
      }
    }
  });

  document.addEventListener('submit', async (e) => {
    if (!e.target || e.target.id !== 'v364-add-fac-form') return;
    e.preventDefault();
    const name = (document.getElementById('v364-fac-name')?.value || '').trim();
    const cat = document.getElementById('v364-fac-cat')?.value || 'الكليات الطبية';
    const rawPre = autoGenPrefix(name);
    const years = Number(document.getElementById('v364-fac-years')?.value || 4);
    const live = Boolean(document.getElementById('v364-fac-live')?.checked);
    if (!name) { toast('يرجى إدخال اسم الكلية أو المعهد.', 'warning'); return; }
    const meta = CAT_MAP[cat] || CAT_MAP['الكليات الطبية'];
    const id = 'fac_' + rawPre.toLowerCase() + '_' + Date.now().toString(36).slice(-4);
    customFacs.push({
      id, cat, category: meta.key, name, years, defLive: live, live,
      prefix: rawPre + '-', icon: meta.icon, color: meta.color, bg: meta.bg, border: meta.border,
      createdAt: Date.now()
    });
    if (await saveCustomFacs()) {
      toast(`تمت إضافة «${name}» بنجاح وستظهر فوراً في مكتبتي!`, 'success');
      applyCustomFacs();
      try { await firestoreDb.collection('app_config').doc('faculties_status').set({ [id]: live }, { merge: true }); } catch {}
    }
  });

  setTimeout(startListener, 1200);
  setInterval(injectAddCard, 900);
})();
