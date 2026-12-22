
  (function(){
    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
    }
    let cachedLogs = [];

    function renderAuditView() {
      const box = document.getElementById('audit-panel-list');
      const cnt = document.getElementById('audit-panel-count');
      const q = String(document.getElementById('audit-search-input')?.value || '').trim().toLowerCase();
      if (cnt) cnt.textContent = String(cachedLogs.length);
      if (!box) return;

      const filtered = q ? cachedLogs.filter(l => (`${l.action || ''} ${l.detail || ''}`).toLowerCase().includes(q)) : cachedLogs;
      if (!filtered.length) {
        box.innerHTML = '<div class="text-center text-slate-400 font-bold text-xs py-8">لا توجد عمليات مسجلة مطابقة حالياً.</div>';
        return;
      }

      box.innerHTML = filtered.map(l => {
        const action = String(l.action || 'عملية إدارية');
        const detail = String(l.detail || '');
        const isBad = /حذف|مسح|حظر/.test(action) && !/فك|إلغاء/.test(action);
        const isGood = /فك|إلغاء حظر|إرجاع|استعادة|توثيق/.test(action);
        const badgeCls = isBad ? 'bg-rose-100 text-rose-700' : (isGood ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-700');
        const when = l.ts ? new Date(l.ts).toLocaleString('ar-SY', { dateStyle: 'short', timeStyle: 'short' }) : '';
        return `<div class="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
          <div class="flex flex-wrap items-center gap-2 min-w-0">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${badgeCls}">${esc(action)}</span>
            <span class="font-bold text-slate-800 break-words">${esc(detail)}</span>
          </div>
          <span class="text-[10px] font-bold text-slate-400 shrink-0">${esc(when)}</span>
        </div>`;
      }).join('');
    }

    async function loadAuditLogsView() {
      if (typeof firestoreDb === 'undefined' || !firestoreDb) {
        const box = document.getElementById('audit-panel-list');
        if (box && !cachedLogs.length) box.innerHTML = '<div class="text-center text-amber-700 font-bold text-xs py-8">جارٍ الاتصال بقاعدة البيانات...</div>';
        return;
      }
      try {
        const snap = await firestoreDb.collection('admin_audit_log').orderBy('ts', 'desc').limit(100).get();
        const rows = [];
        snap.forEach(d => rows.push(d.data() || {}));
        cachedLogs = rows;
        renderAuditView();
      } catch (e) {
        const box = document.getElementById('audit-panel-list');
        if (box) box.innerHTML = `<div class="text-center text-rose-600 font-bold text-xs py-8">تعذر تحميل السجل (${esc(e?.code || 'error')}).</div>`;
      }
    }
    window.loadAuditLogsView = loadAuditLogsView;

    function openAuditPanel() {
      document.querySelectorAll('main > section').forEach(sec => sec.classList.add('hidden'));
      document.getElementById('admin-home-dashboard')?.classList.add('hidden');
      document.getElementById('admin-home-pinned-banner')?.classList.add('hidden');
      document.getElementById('admin-nav-menu')?.classList.add('hidden');
      document.body.classList.remove('admin-showing-home');
      document.body.classList.remove('adm-home-active');
      document.getElementById('panel-admin-audit')?.classList.remove('hidden');
      const lbl = document.getElementById('admin-active-section-name');
      if (lbl) lbl.textContent = 'سجل عمليات الإدارة';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      loadAuditLogsView();
    }

    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('#btn-nav-admin-audit')) { openAuditPanel(); return; }
      if (t.closest('#btn-refresh-audit')) { loadAuditLogsView(); return; }
    });

    document.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'audit-search-input') renderAuditView();
    });

    let _audRt = false;
    function startAuditRealtime() {
      if (_audRt || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      _audRt = true;
      try {
        firestoreDb.collection('admin_audit_log').orderBy('ts', 'desc').limit(100).onSnapshot(snap => {
          const rows = [];
          snap.forEach(d => rows.push(d.data() || {}));
          cachedLogs = rows;
          renderAuditView();
        }, () => {});
      } catch {}
    }

    const _audInt = setInterval(() => {
      if (typeof firestoreDb !== 'undefined' && firestoreDb) {
        startAuditRealtime();
        loadAuditLogsView();
        clearInterval(_audInt);
      }
    }, 700);
    setTimeout(() => clearInterval(_audInt), 30000);
  })();
  