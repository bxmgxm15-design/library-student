
  (function initAdminAccountDeletionSystem() {
    let deletionReqMap = {}; // deviceId -> { deviceId, fullName, year, phone, code, status, createdAt }
    let unlockedDeleteDevices = new Set();

    function notifyBanner(pendingItems) {
      let bar = document.getElementById('admin-del-notif-banner');
      if (!pendingItems.length) {
        if (bar) bar.remove();
        return;
      }
      if (!bar) {
        const main = document.querySelector('main') || document.body;
        bar = document.createElement('div');
        bar.id = 'admin-del-notif-banner';
        bar.className = 'max-w-5xl mx-auto mb-3 p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-300 shadow-sm space-y-2 text-xs';
        main.insertBefore(bar, main.firstChild);
      }
      bar.innerHTML = `
        <div class="font-black text-rose-800 flex items-center justify-between gap-2">
          <span>⚠️ إشعارات طلبات حذف الحساب (${pendingItems.length})</span>
          <span class="text-[10px] font-bold text-rose-600">كل رمز خاص بصاحب الحساب فقط</span>
        </div>
        <div class="space-y-1.5">
          ${pendingItems.map(r => `
            <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-rose-200">
              <div class="font-bold text-slate-800">
                الطالب/ة <span class="font-black text-slate-900">${escapeHtml(r.fullName || 'طالب')}</span>
                (السنة ${escapeHtml(r.year || '-')}) يريد حذف الحساب
              </div>
              <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-600 text-white font-mono font-black text-xs tracking-widest" dir="ltr">
                <span>${escapeHtml(r.code || '')}</span>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    function renderDeletionPanelInsideAccounts() {
      const panel = document.getElementById('panel-admin-accounts');
      if (!panel) return;
      let box = document.getElementById('admin-del-verify-panel');
      if (!box) {
        box = document.createElement('div');
        box.id = 'admin-del-verify-panel';
        box.className = 'p-4 rounded-2xl bg-rose-50/60 border border-rose-200 space-y-2.5 text-xs';
        panel.appendChild(box);
      }
      const items = Object.values(deletionReqMap).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      if (!items.length) {
        box.innerHTML = '<div class="font-extrabold text-rose-800">🗑️ طلبات حذف الحسابات (0)</div><p class="text-[11px] font-bold text-slate-500">لا توجد طلبات حذف حسابات حالياً. عند طلب أي طالب حذف حسابه سيصل إشعار هنا مع رمز التحقق المكون من 6 خانات.</p>';
        return;
      }
      box.innerHTML = `
        <div class="font-extrabold text-rose-800">🗑️ التحقق من طلبات حذف الحسابات (${items.length})</div>
        <p class="text-[11px] font-bold text-slate-600">أدخل الرمز المكون من 6 خانات الخاص بكل حساب بجانب اسمه؛ لن يظهر خيار الحذف النهائي إلا بعد تطابق الرمز تماماً مع نفس الاسم.</p>
        <div class="space-y-2">
          ${items.map(r => {
            const dev = r.deviceId;
            const isUnlocked = unlockedDeleteDevices.has(dev);
            return `<div class="p-3 rounded-xl bg-white border border-rose-200 space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span class="font-black text-slate-900">${escapeHtml(r.fullName || 'طالب')}</span>
                  <span class="text-[11px] font-bold text-slate-500 mr-1">(السنة ${escapeHtml(r.year || '-')} • ${escapeHtml(r.phone || '')})</span>
                </div>
                <span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">الرمز بالإشعار أعلاه</span>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <input type="tel" inputmode="numeric" maxlength="6" dir="ltr" data-del-code-input="${escapeHtml(dev)}" placeholder="أدخل 6 خانات" class="w-32 px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 font-mono font-black text-center tracking-widest outline-none focus:border-rose-500" />
                <button type="button" data-verify-del-code="${escapeHtml(dev)}" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black">تأكيد الرمز</button>
                ${isUnlocked ? `<button type="button" data-exec-del-account="${escapeHtml(dev)}" class="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black shadow-sm">حذف الحساب نهائياً</button>` : `<span class="text-[10px] font-bold text-slate-400">الحذف مقفول لحين إدخال الرمز الصحيح</span>`}
              </div>
              <div data-del-err="${escapeHtml(dev)}" class="hidden text-[11px] font-extrabold text-rose-600"></div>
            </div>`;
          }).join('')}
        </div>
      `;
    }

    function watchDeletionRequests() {
      if (typeof firestoreDb === 'undefined' || !firestoreDb) {
        setTimeout(watchDeletionRequests, 1000);
        return;
      }
      let first = true;
      firestoreDb.collection('account_deletion_requests').onSnapshot((snap) => {
        const nextMap = {};
        const pending = [];
        snap.forEach(doc => {
          const d = doc.data() || {};
          if (d.status !== 'deleted') {
            const item = { deviceId: doc.id, ...d };
            nextMap[doc.id] = item;
            pending.push(item);
          }
        });
        const prevCount = Object.keys(deletionReqMap).length;
        deletionReqMap = nextMap;
        notifyBanner(pending);
        renderDeletionPanelInsideAccounts();
        // Browser notifications removed; Android FCM native notifications only.
        first = false;
      }, () => {});
    }

    document.addEventListener('click', async (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#tab-admin-accounts') || t.closest('#btn-refresh-accounts')) {
        setTimeout(renderDeletionPanelInsideAccounts, 120);
      } else if (t.closest('[data-verify-del-code]')) {
        const dev = t.closest('[data-verify-del-code]').getAttribute('data-verify-del-code');
        const req = deletionReqMap[dev];
        const inp = document.querySelector(`[data-del-code-input="${dev}"]`);
        const err = document.querySelector(`[data-del-err="${dev}"]`);
        const entered = String(inp ? inp.value : '').replace(/\D/g, '').trim();
        if (!req || !entered || entered.length !== 6) {
          if (err) { err.textContent = 'يرجى إدخال رمز مكوّن من 6 خانات.'; err.classList.remove('hidden'); }
          return;
        }
        if (entered !== String(req.code)) {
          if (err) { err.textContent = 'الرمز غير مطابق لهذا الحساب! لا يمكن استخدام رمز حساب آخر.'; err.classList.remove('hidden'); }
          return;
        }
        unlockedDeleteDevices.add(dev);
        renderDeletionPanelInsideAccounts();
      } else if (t.closest('[data-exec-del-account]')) {
        const dev = t.closest('[data-exec-del-account]').getAttribute('data-exec-del-account');
        const req = deletionReqMap[dev];
        if (!unlockedDeleteDevices.has(dev)) return;
        const name = (req && req.fullName) || 'هذا الطالب';
        const _fdBtn = t.closest('[data-exec-del-account]');
        if (_fdBtn && _fdBtn.getAttribute('data-armed') !== '1') {
          _fdBtn.setAttribute('data-armed', '1');
          const _o = _fdBtn.textContent;
          _fdBtn.textContent = 'اضغط مجدداً لتأكيد الحذف النهائي';
          setTimeout(() => { if (_fdBtn.getAttribute('data-armed') === '1') { _fdBtn.removeAttribute('data-armed'); _fdBtn.textContent = _o; } }, 5000);
          return;
        }
        if (_fdBtn) _fdBtn.removeAttribute('data-armed');
        try {
          await firestoreDb.collection('student_profiles').doc(dev).set({ deleted: true, deletedAt: Date.now() }, { merge: true }).catch(() => {});
          await firestoreDb.collection('student_profiles').doc(dev).delete();
          await firestoreDb.collection('account_deletion_requests').doc(dev).delete();
          unlockedDeleteDevices.delete(dev);
          // Refresh accounts list immediately
          document.getElementById('btn-refresh-accounts')?.click();
          (typeof showToast === 'function' ? showToast(`تم حذف حساب "${name}" نهائياً بنجاح ✓`) : console.log(`تم حذف حساب "${name}" نهائياً بنجاح ✓`));
        } catch (err) {
          (typeof showToast === 'function' ? showToast('تعذر حذف الحساب: ' + (err.code || err.message)) : console.log('تعذر حذف الحساب: ' + (err.code || err.message)));
        }
      }
    });

    watchDeletionRequests();
  })();
  