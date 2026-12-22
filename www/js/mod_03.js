
  (function initAdminEnhancementsV3() {
    function showCsvExportModal(filename, csvText) {
      let m = document.getElementById('csv-export-fallback-modal');
      if (!m) {
        m = document.createElement('div');
        m.id = 'csv-export-fallback-modal';
        m.className = 'fixed inset-0 z-[9998] bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4';
        m.innerHTML = `<div class="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
          <div class="px-5 py-3.5 bg-emerald-600 text-white flex items-center justify-between">
            <h3 class="text-sm font-black">تصدير ملف البيانات (CSV / Excel)</h3>
            <button type="button" id="btn-close-csv-modal" class="p-1 rounded-lg hover:bg-white/20 font-black">✕</button>
          </div>
          <div class="p-4 space-y-3 text-xs">
            <p class="font-bold text-slate-600">في تطبيق الأندرويد يمكنك مشاركة الملف أو نسخ محتواه مباشرة ولصقه في Excel أو الملاحظات:</p>
            <textarea id="csv-fallback-textarea" rows="7" dir="ltr" readonly class="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 font-mono text-[10px]"></textarea>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" id="btn-csv-copy" class="py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-black">نسخ الكل</button>
              <button type="button" id="btn-csv-share" class="py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black">مشاركة النص</button>
            </div>
            <p id="csv-copy-msg" class="hidden text-center text-[11px] font-extrabold text-emerald-700"></p>
          </div>
        </div>`;
        document.body.appendChild(m);
        document.getElementById('btn-close-csv-modal')?.addEventListener('click', () => m.classList.add('hidden'));
        document.getElementById('btn-csv-copy')?.addEventListener('click', async () => {
          const ta = document.getElementById('csv-fallback-textarea');
          const msg = document.getElementById('csv-copy-msg');
          try {
            if (navigator.clipboard) await navigator.clipboard.writeText(ta.value);
            else { ta.select(); document.execCommand('copy'); }
            if (msg) { msg.textContent = 'تم نسخ بيانات CSV بنجاح ✓'; msg.classList.remove('hidden'); }
          } catch {
            ta.select(); document.execCommand('copy');
            if (msg) { msg.textContent = 'تم النسخ ✓'; msg.classList.remove('hidden'); }
          }
        });
        document.getElementById('btn-csv-share')?.addEventListener('click', async () => {
          const ta = document.getElementById('csv-fallback-textarea');
          if (navigator.share) {
            try { await navigator.share({ title: filename, text: ta.value }); } catch {}
          }
        });
      }
      const ta = document.getElementById('csv-fallback-textarea');
      if (ta) ta.value = csvText;
      document.getElementById('csv-copy-msg')?.classList.add('hidden');
      m.classList.remove('hidden');
    }

    function downloadCsv(filename, rows) {
      const rawCsv = rows.map(r => r.map(v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
      const csvWithBom = '\uFEFF' + rawCsv;
      const isNative = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
      if (isNative) {
        // Inside Android APK WebView, blob downloads are ignored -> use Share / Copy modal
        try {
          const file = new File([csvWithBom], filename, { type: 'text/csv' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file], title: filename }).catch(() => showCsvExportModal(filename, rawCsv));
            return;
          }
        } catch {}
        showCsvExportModal(filename, rawCsv);
        return;
      }
      try {
        const blob = new Blob([csvWithBom], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = filename;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch {
        showCsvExportModal(filename, rawCsv);
      }
    }

    async function loadMaterialRequests() {
      const box = document.getElementById('admin-requests-list');
      const badge = document.getElementById('admin-requests-badge');
      if (!box || !firestoreDb) return;
      try {
        const snap = await firestoreDb.collection('material_requests').orderBy('createdAt', 'desc').limit(50).get();
        const items = [];
        snap.forEach(d => items.push({ id: d.id, ...(d.data() || {}) }));
        const pending = items.filter(x => x.status !== 'done').length;
        if (badge) {
          badge.textContent = pending;
          badge.classList.toggle('hidden', pending === 0);
        }
        if (!items.length) {
          box.innerHTML = '<p class="text-center text-slate-400 py-6 font-bold">لا توجد طلبات مواد حالياً.</p>';
          return;
        }
        box.innerHTML = items.map(r => `
          <div class="p-3.5 rounded-2xl border ${r.status === 'done' ? 'bg-slate-50 border-slate-200 opacity-75' : 'bg-emerald-50/50 border-emerald-200'} space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="font-extrabold text-slate-900">${escapeHtml(r.title || '')}</div>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-white border border-slate-200">السنة ${r.year || '-'}</span>
            </div>
            ${r.note ? `<p class="text-slate-600 font-bold">${escapeHtml(r.note)}</p>` : ''}
            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span class="text-[11px] text-slate-500 font-bold">الطالب: ${escapeHtml(r.studentName || 'طالب')} ${r.studentPhone ? '• ' + escapeHtml(r.studentPhone) : ''}</span>
              <div class="flex gap-1.5">
                <button type="button" data-toggle-req="${r.id}" data-req-status="${r.status === 'done' ? 'pending' : 'done'}" class="px-2.5 py-1 rounded-lg text-[11px] font-black ${r.status === 'done' ? 'bg-slate-200 text-slate-700' : 'bg-emerald-600 text-white'}">${r.status === 'done' ? 'إعادة فتح' : 'تمت الإضافة ✓'}</button>
                <button type="button" data-del-req="${r.id}" class="px-2.5 py-1 rounded-lg text-[11px] font-black bg-rose-50 text-rose-600 border border-rose-200">حذف</button>
              </div>
            </div>
          </div>
        `).join('');
      } catch (e) {
        box.innerHTML = `<p class="text-center text-rose-600 py-4 font-bold">تعذر جلب الطلبات (${escapeHtml(e.code || 'error')}).</p>`;
      }
    }

    async function exportAccountsCsv() {
      const btn = document.getElementById('btn-export-accounts-csv');
      const orig = btn ? btn.textContent : 'تصدير Excel/CSV';
      if (!firestoreDb) {
        (typeof showToast === 'function' ? showToast('لا يوجد اتصال بقاعدة البيانات حالياً. تأكد من الإنترنت وأعد المحاولة.') : console.log('لا يوجد اتصال بقاعدة البيانات حالياً. تأكد من الإنترنت وأعد المحاولة.'));
        return;
      }
      if (btn) { btn.disabled = true; btn.textContent = 'جارٍ التصدير...'; }
      try {
        const [accRes, codeRes] = await Promise.allSettled([
          firestoreDb.collection('student_profiles').get(),
          firestoreDb.collection('activation_codes').get()
        ]);
        if (accRes.status !== 'fulfilled') {
          throw accRes.reason || new Error('فشل جلب الحسابات');
        }
        const byDev = {};
        if (codeRes.status === 'fulfilled' && codeRes.value) {
          codeRes.value.forEach(d => {
            const c = d.data() || {};
            if (c.usedByDevice) byDev[c.usedByDevice] = { id: d.id, ...c };
          });
        }
        const rows = [['الاسم الثلاثي', 'السنة', 'رقم الهاتف', 'الحالة', 'كود التفعيل', 'تاريخ التفعيل', 'تاريخ الانتهاء', 'الأيام المتبقية']];
        const now = Date.now();
        accRes.value.forEach(d => {
          const a = d.data() || {};
          const dev = a.deviceId || d.id;
          const code = byDev[dev] || null;
          const usedAt = code && code.usedAt ? new Date(code.usedAt).toLocaleDateString('ar-SY') : '';
          const expAt = code && code.expiresAt ? new Date(code.expiresAt).toLocaleDateString('ar-SY') : '';
          const rem = code && code.expiresAt ? Math.max(0, Math.ceil((code.expiresAt - now) / 86400000)) : '';
          rows.push([a.fullName || '', a.year || '', a.phone || '', a.password || '', a.banned ? 'محظور' : 'نشط', code ? code.id : '', usedAt, expAt, rem]);
        });
        if (rows.length <= 1) {
          (typeof showToast === 'function' ? showToast('لا توجد حسابات مسجلة لتصديرها حالياً.') : console.log('لا توجد حسابات مسجلة لتصديرها حالياً.'));
          return;
        }
        downloadCsv('student_accounts_' + new Date().toISOString().slice(0,10) + '.csv', rows);
      } catch (err) {
        (typeof showToast === 'function' ? showToast('تعذر تصدير الحسابات: ' + (err.code || err.message || 'تحقق من الاتصال')) : console.log('تعذر تصدير الحسابات: ' + (err.code || err.message || 'تحقق من الاتصال')));
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = orig; }
      }
    }

    async function exportCodesCsv() {
      const btn = document.getElementById('btn-export-codes-csv');
      const orig = btn ? btn.textContent : 'تصدير CSV';
      if (!firestoreDb) {
        (typeof showToast === 'function' ? showToast('لا يوجد اتصال بقاعدة البيانات حالياً.') : console.log('لا يوجد اتصال بقاعدة البيانات حالياً.'));
        return;
      }
      if (btn) { btn.disabled = true; btn.textContent = 'جارٍ التصدير...'; }
      try {
        const snap = await firestoreDb.collection('activation_codes').get();
        const rows = [['الكود', 'النطاق', 'المدة (يوم)', 'الحالة', 'الجهاز المرتبط', 'تاريخ التفعيل', 'ملاحظة']];
        snap.forEach(d => {
          const c = d.data() || {};
          rows.push([
            d.id,
            c.scope || 'all',
            c.durationDays || 'مفتوح',
            c.disabled ? 'معطل' : (c.used ? 'مستخدم' : 'متاح'),
            c.usedByDevice || '',
            c.usedAt ? new Date(c.usedAt).toLocaleDateString('ar-SY') : '',
            c.note || ''
          ]);
        });
        if (rows.length <= 1) { (typeof showToast === 'function' ? showToast('لا توجد أكواد لتصديرها.') : console.log('لا توجد أكواد لتصديرها.')); return; }
        downloadCsv('activation_codes_' + new Date().toISOString().slice(0,10) + '.csv', rows);
      } catch (err) {
        (typeof showToast === 'function' ? showToast('تعذر تصدير الأكواد: ' + (err.code || err.message || 'تحقق من الاتصال')) : console.log('تعذر تصدير الأكواد: ' + (err.code || err.message || 'تحقق من الاتصال')));
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = orig; }
      }
    }

    async function injectAccountActionsBar() {
      const panel = document.getElementById('panel-admin-accounts');
      if (!panel || document.getElementById('admin-acc-controls-box')) return;
      const wrap = document.createElement('div');
      wrap.id = 'admin-acc-controls-box';
      wrap.className = 'p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs';
      wrap.innerHTML = '<div class="font-extrabold text-slate-800">🛡️ إدارة الحظر، فك ربط الأجهزة، وتنبيهات قرب انتهاء الكود</div><div id="admin-acc-controls-list" class="space-y-1.5 max-h-64 overflow-y-auto"><p class="text-slate-400 font-bold">اضغط «تحديث ↻» لعرض حالة الأجهزة والأكواد.</p></div>';
      panel.appendChild(wrap);
    }

    async function refreshAccountControls() {
      window.refreshAccountControls = refreshAccountControls;
      await injectAccountActionsBar();
      const box = document.getElementById('admin-acc-controls-list');
      if (!box || !firestoreDb) return;
      try {
        const [accSnap, codeSnap, delSnap] = await Promise.all([
          firestoreDb.collection('student_profiles').get(),
          firestoreDb.collection('activation_codes').get(),
          firestoreDb.collection('deleted_accounts').get().catch(() => null)
        ]);
        const delIds = new Set();
        if (delSnap && delSnap.forEach) {
          delSnap.forEach(dd => {
            delIds.add(dd.id);
            const xd = dd.data() || {};
            if (xd.deviceId) delIds.add(String(xd.deviceId));
            if (xd.studentId) delIds.add(String(xd.studentId).toLowerCase());
          });
        }
        const codeByDev = {};
        codeSnap.forEach(d => {
          const c = d.data() || {};
          if (c.usedByDevice) codeByDev[c.usedByDevice] = { id: d.id, ...c };
        });
        const now = Date.now();
        const items = [];
        accSnap.forEach(d => {
          const dd = d.data() || {};
          const devKey = String(dd.deviceId || d.id || '').trim();
          const sidKey = String(dd.studentId || '').trim().toLowerCase();
          const isDeleted = Boolean(dd.deleted === true || dd.archivedByAdmin === true || delIds.has(d.id) || (devKey && delIds.has(devKey)) || (sidKey && delIds.has(sidKey)));
          const isBanned = Boolean(dd.banned === true || dd.disabled === true);
          if (isDeleted || isBanned) return; // الحسابات النشطة فقط
          items.push({ docId: d.id, ...dd });
        });
        items.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        if (!items.length) { box.innerHTML = '<p class="text-slate-400 font-bold">لا توجد حسابات بعد.</p>'; return; }
        box.innerHTML = items.map(a => {
          const devId = a.deviceId || a.docId;
          const code = codeByDev[devId] || null;
          const remDays = (code && code.expiresAt) ? Math.ceil((code.expiresAt - now) / 86400000) : null;
          const soon = remDays !== null && remDays >= 0 && remDays <= 3;
          const pDigits = String(a.phone || '').replace(/\D/g, '');
          const wa = pDigits.startsWith('9630') ? '963' + pDigits.slice(4) : (pDigits.startsWith('963') ? pDigits : (pDigits.startsWith('0') ? '963' + pDigits.slice(1) : '963' + pDigits));
          return `<div class="flex flex-col gap-2.5 p-3 rounded-xl bg-white border ${soon ? 'border-amber-300' : 'border-slate-200'}">
            <div class="min-w-0">
              <div class="font-extrabold text-slate-900 flex flex-wrap items-center gap-1.5">${escapeHtml(a.fullName || 'طالب')} ${a.banned ? '<span class="px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-black">محظور</span>' : ''}</div>
              <div class="text-[10px] font-bold text-slate-500 mt-0.5">
                ${code ? `الكود: <span class="font-mono" dir="ltr">${escapeHtml(code.id)}</span>` : 'بلا كود مفعّل'}
                ${remDays !== null ? ` • متبقي: <span class="${soon ? 'text-amber-700 font-black' : ''}">${Math.max(0, remDays)} يوم</span>` : ''}
                ${soon ? ` • <a href="https://wa.me/${wa}?text=${encodeURIComponent('مرحباً، نود تذكيرك بأن اشتراكك في تطبيق مكتبتي قارب على الانتهاء. هل ترغب بتجديده؟')}" target="_blank" class="text-emerald-700 underline">تذكير واتساب</a>` : ''}
              </div>
            </div>
            <div class="grid ${code ? 'grid-cols-3' : 'grid-cols-2'} gap-1.5 w-full">
              <button type="button" data-ban-dev="${escapeHtml(devId)}" data-ban-val="${a.banned ? '0' : '1'}" class="w-full py-2 px-1.5 rounded-xl text-[10px] font-black text-center whitespace-nowrap transition active:scale-95 ${a.banned ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100'}">${a.banned ? 'إلغاء الحظر' : 'حظر'}</button>
              <button type="button" data-reset-score="${escapeHtml(devId)}" class="w-full py-2 px-1.5 rounded-xl text-[10px] font-black text-center whitespace-nowrap transition active:scale-95 bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100">تصفير النقاط</button>
              ${code ? `<button type="button" data-unlink-code="${escapeHtml(code.id)}" class="w-full py-2 px-1.5 rounded-xl text-[10px] font-black text-center whitespace-nowrap transition active:scale-95 bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100">فك الربط</button>` : ''}
            </div>
          </div>`;
        }).join('');
      } catch (e) {
        box.innerHTML = `<p class="text-rose-600 font-bold">تعذر التحميل (${escapeHtml(e.code || 'error')}).</p>`;
      }
    }
    window.refreshAccountControls = refreshAccountControls;

    async function archiveHallOfFame() {
      if (!firestoreDb) return;
      const _archBtn = document.getElementById('btn-archive-hof');
      if (_archBtn && _archBtn.getAttribute('data-armed') !== '1') {
        _archBtn.setAttribute('data-armed', '1');
        const _o = _archBtn.textContent;
        _archBtn.textContent = 'تأكيد الأرشفة؟';
        setTimeout(() => { if (_archBtn.getAttribute('data-armed') === '1') { _archBtn.removeAttribute('data-armed'); _archBtn.textContent = _o; } }, 4500);
        return;
      }
      if (_archBtn) _archBtn.removeAttribute('data-armed');
      try {
        const wk = (() => {
          const x = new Date();
          const mon = new Date(x);
          mon.setDate(x.getDate() - ((x.getDay() + 6) % 7));
          return mon.toISOString().slice(0, 10);
        })();
        const snap = await firestoreDb.collection('weekly_leaderboard').where('weekId', '==', wk).get();
        const rows = [];
        snap.forEach(d => rows.push(d.data() || {}));
        rows.sort((a, b) => (b.correct || 0) - (a.correct || 0));
        const top3 = rows.slice(0, 3).map(r => ({ name: r.name || 'طالب', correct: r.correct || 0 }));
        if (!top3.length) { (typeof showToast === 'function' ? showToast('لا يوجد متصدرون لأرشفتهم في هذه الدورة.') : console.log('لا يوجد متصدرون لأرشفتهم في هذه الدورة.')); return; }
        await firestoreDb.collection('rank_hall_of_fame').add({
          weekId: wk,
          top3,
          archivedAt: Date.now()
        });
        (typeof showToast === 'function' ? showToast('تمت أرشفة الأبطال في لوحة الشرف بنجاح ✓') : console.log('تمت أرشفة الأبطال في لوحة الشرف بنجاح ✓'));
      } catch (e) {
        (typeof showToast === 'function' ? showToast('تعذر الأرشفة: ' + (e.code || e.message)) : console.log('تعذر الأرشفة: ' + (e.code || e.message)));
      }
    }

    document.addEventListener('click', async (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#tab-admin-requests')) {
        document.querySelectorAll('main > section[id^="panel-admin-"], #panel-admin-requests').forEach(p => p.classList.add('hidden'));
        document.getElementById('panel-admin-requests')?.classList.remove('hidden');
        document.getElementById('admin-nav-menu')?.classList.add('hidden');
        loadMaterialRequests();
      } else if (t.closest('#btn-refresh-requests')) {
        loadMaterialRequests();
      } else if (t.closest('#tab-admin-accounts') || t.closest('#btn-refresh-accounts')) {
        setTimeout(refreshAccountControls, 150);
      } else if (t.closest('#btn-export-accounts-csv')) {
        exportAccountsCsv();
      } else if (t.closest('#btn-export-codes-csv')) {
        exportCodesCsv();
      } else if (t.closest('#btn-archive-hall-of-fame')) {
        archiveHallOfFame();
      } else if (t.closest('[data-batch-count]')) {
        const val = t.closest('[data-batch-count]').getAttribute('data-batch-count');
        const inp = document.getElementById('code-count');
        if (inp) inp.value = val;
      } else if (t.closest('[data-toggle-req]')) {
        const b = t.closest('[data-toggle-req]');
        await firestoreDb.collection('material_requests').doc(b.getAttribute('data-toggle-req')).update({ status: b.getAttribute('data-req-status') });
        loadMaterialRequests();
      } else if (t.closest('[data-del-req]')) {
        const _drBtn = t.closest('[data-del-req]');
        const id = _drBtn.getAttribute('data-del-req');
        if (_drBtn.getAttribute('data-armed') !== '1') {
          _drBtn.setAttribute('data-armed', '1');
          const _o = _drBtn.textContent;
          _drBtn.textContent = 'تأكيد؟';
          setTimeout(() => { if (_drBtn.getAttribute('data-armed') === '1') { _drBtn.removeAttribute('data-armed'); _drBtn.textContent = _o; } }, 4000);
          return;
        }
        await firestoreDb.collection('material_requests').doc(id).delete();
        loadMaterialRequests();
      } else if (t.closest('[data-ban-dev]')) {
        const b = t.closest('[data-ban-dev]');
        const dev = (b.getAttribute('data-ban-dev') || '').trim();
        const ban = b.getAttribute('data-ban-val') === '1';
        if (!dev) return;
        if (!firestoreDb) {
          if (window.__adminShowBanToast) window.__adminShowBanToast('لا يوجد اتصال بقاعدة البيانات حالياً.', true);
          return;
        }
        if (b.getAttribute('data-armed') !== '1') {
          b.setAttribute('data-armed', '1');
          b.dataset.origLabel = b.textContent;
          b.dataset.origClass = b.className;
          b.textContent = ban ? 'تأكيد الحظر؟' : 'تأكيد الفك؟';
          b.className = 'w-full py-2 px-1.5 rounded-xl text-[10px] font-black text-center whitespace-nowrap transition active:scale-95 bg-rose-600 text-white border border-rose-700 shadow-sm';
          clearTimeout(b._armTimer);
          b._armTimer = setTimeout(() => {
            if (b.isConnected) {
              b.removeAttribute('data-armed');
              b.textContent = b.dataset.origLabel || (ban ? 'حظر' : 'إلغاء الحظر');
              if (b.dataset.origClass) b.className = b.dataset.origClass;
            }
          }, 4500);
          return;
        }
        clearTimeout(b._armTimer);
        b.removeAttribute('data-armed');
        b.disabled = true;
        b.textContent = ban ? 'جارٍ الحظر...' : 'جارٍ الفك...';
        try {
          const now = Date.now();
          const payload = {
            banned: ban,
            banReason: ban ? 'تم الحظر من قبل الإدارة' : '',
            updatedAt: now
          };
          const [profRes] = await Promise.allSettled([
            firestoreDb.collection('student_profiles').doc(dev).set(payload, { merge: true }),
            firestoreDb.collection('public_profiles').doc(dev).set({ banned: ban, updatedAt: now }, { merge: true })
          ]);
          if (profRes.status !== 'fulfilled') throw profRes.reason || new Error('write_failed');
          if (ban && window.__removeAccFromActiveCache) window.__removeAccFromActiveCache(dev);
          if (window.logAdminAudit) window.logAdminAudit(ban ? 'حظر حساب' : 'إلغاء حظر حساب', dev);
          if (window.__adminShowBanToast) window.__adminShowBanToast(ban ? 'تم حظر الحساب ونقله فوراً إلى قائمة الحسابات المحظورة ✓' : 'تم إلغاء الحظر وإرجاعه فوراً إلى الحسابات النشطة والتوثيق ✓', false);
          await Promise.allSettled([
            refreshAccountControls(),
            window._loadRegisteredAccountsInner ? window._loadRegisteredAccountsInner() : Promise.resolve(),
            window.renderVerifyAndDupPanel ? window.renderVerifyAndDupPanel() : Promise.resolve(),
            window.loadSuspAndBannedData ? window.loadSuspAndBannedData() : Promise.resolve()
          ]);
        } catch (err) {
          b.disabled = false;
          b.textContent = ban ? 'حظر' : 'إلغاء الحظر';
          if (b.dataset.origClass) b.className = b.dataset.origClass;
          if (window.__adminShowBanToast) window.__adminShowBanToast('تعذر تنفيذ العملية: ' + (err?.code || err?.message || 'خطأ في الاتصال'), true);
        }
      } else if (t.closest('[data-unlink-code]')) {
        const b = t.closest('[data-unlink-code]');
        const codeId = b.getAttribute('data-unlink-code');
        if (b.getAttribute('data-armed') !== '1') {
          b.setAttribute('data-armed', '1');
          const _o = b.textContent;
          b.textContent = 'تأكيد فك الربط؟';
          setTimeout(() => { if (b.getAttribute('data-armed') === '1') { b.removeAttribute('data-armed'); b.textContent = _o; } }, 4500);
          return;
        }
        b.removeAttribute('data-armed');
        b.disabled = true;
        try {
          await firestoreDb.collection('activation_codes').doc(codeId).update({ used: false, usedByDevice: null, usedByName: null, usedByPhone: null, usedDevices: [], usedNames: [], usedPhones: [], usedAccounts: [] });
          if (window.logAdminAudit) window.logAdminAudit('فك ربط جهاز', codeId);
          await refreshAccountControls();
          (typeof showToast === 'function' ? showToast(`تم فك ربط الكود ${codeId} بنجاح ✓`) : console.log(`تم فك ربط الكود ${codeId} بنجاح ✓`));
        } catch (err) {
          (typeof showToast === 'function' ? showToast('تعذر فك الربط: ' + (err.code || err.message || 'خطأ في الاتصال')) : console.log('تعذر فك الربط: ' + (err.code || err.message || 'خطأ في الاتصال')));
          b.disabled = false;
        }
      } else if (t.closest('[data-reset-score]')) {
        const b = t.closest('[data-reset-score]');
        const dev = (b.getAttribute('data-reset-score') || '').trim();
        if (!dev) return;
        if (b.getAttribute('data-armed') !== '1') {
          b.setAttribute('data-armed', '1');
          b.dataset.origLabel = b.textContent;
          b.textContent = 'تأكيد التصفير؟';
          clearTimeout(b._armTimer);
          b._armTimer = setTimeout(() => {
            if (b.isConnected) {
              b.removeAttribute('data-armed');
              b.textContent = b.dataset.origLabel || 'تصفير النقاط';
            }
          }, 4000);
          return;
        }
        clearTimeout(b._armTimer);
        b.removeAttribute('data-armed');
        b.disabled = true;
        b.textContent = 'جارٍ التصفير...';
        try {
          const now = Date.now();
          const wk = (() => {
            const x = new Date();
            const mon = new Date(x);
            mon.setDate(x.getDate() - ((x.getDay() + 6) % 7));
            return mon.toISOString().slice(0, 10);
          })();
          // 1) Zero current week doc + ALL historical leaderboard docs for this device
          await firestoreDb.collection('weekly_leaderboard').doc(`${wk}_${dev}`).set({ deviceId: dev, weekId: wk, correct: 0, score: 0, updatedAt: now }, { merge: true });
          const lbSnap = await firestoreDb.collection('weekly_leaderboard').get().catch(() => null);
          if (lbSnap) {
            const jobs = [];
            lbSnap.forEach(doc => {
              const d = doc.data() || {};
              if (d.deviceId === dev || doc.id.endsWith('_' + dev)) {
                jobs.push(firestoreDb.collection('weekly_leaderboard').doc(doc.id).set({ correct: 0, score: 0, updatedAt: now }, { merge: true }).catch(() => {}));
              }
            });
            await Promise.all(jobs);
          }
          // 2) Signal student app to clear its local score counters immediately
          await firestoreDb.collection('student_profiles').doc(dev).set({ resetScoreAt: now, updatedAt: now }, { merge: true }).catch(() => {});
          if (window.logAdminAudit) window.logAdminAudit('تصفير نقاط', dev);
          if (typeof showToast === 'function') showToast('تم تصفير نقاط الطالب بالكامل ✓');
          await refreshAccountControls();
        } catch (err) {
          (typeof showToast === 'function' ? showToast('تعذر تصفير النقاط: ' + (err.code || err.message || 'خطأ في الاتصال')) : console.log('تعذر تصفير النقاط: ' + (err.code || err.message || 'خطأ في الاتصال')));
        } finally {
          b.disabled = false;
          b.textContent = b.dataset.origLabel || 'تصفير النقاط';
        }
      } else if (t.closest('[id^="tab-admin-"]:not(#tab-admin-requests)')) {
        document.getElementById('panel-admin-requests')?.classList.add('hidden');
      }
    });
  })();
  