
  (function(){
    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
    }
    function notify(msg, isErr) {
      if (typeof window.__adminShowBanToast === 'function') window.__adminShowBanToast(msg, isErr);
    }

    let cachedAllProfiles = [];
    let cachedDeletedSet = new Set();
    let cachedAlertsByDev = {};
    let cachedDupPhones = new Set();

    function hideAllMainPanels() {
      document.querySelectorAll('main > section').forEach(sec => sec.classList.add('hidden'));
      document.getElementById('admin-home-dashboard')?.classList.add('hidden');
      document.getElementById('admin-home-pinned-banner')?.classList.add('hidden');
      document.getElementById('admin-nav-menu')?.classList.add('hidden');
    }

    function openAdminPanel(panelId, titleText) {
      hideAllMainPanels();
      const target = document.getElementById(panelId);
      if (target) target.classList.remove('hidden');
      const lbl = document.getElementById('admin-active-section-name');
      if (lbl) lbl.textContent = titleText;
      document.body.classList.remove('admin-showing-home');
      document.body.classList.remove('adm-home-active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      loadSuspAndBannedData();
    }

    function isBadName(name) {
      const n = String(name || '').trim();
      if (!n) return false;
      if (n.length < 3) return true;
      if (/(.)\1{3,}/.test(n)) return true;
      if (/^(test|aaa|bbb|xxx|asdf|qwerty|123)/i.test(n)) return true;
      return false;
    }

    function getSuspiciousReasons(a) {
      const reasons = [];
      const devKey = String(a.deviceId || a.docId || '').trim();
      const ph = String(a.phone || '').replace(/\D/g, '');
      if (a.flaggedSuspicious === true) {
        reasons.push(a.suspiciousReason ? String(a.suspiciousReason) : 'نشاط مشبوه مُبلَّغ');
      }
      if (devKey && cachedAlertsByDev[devKey] && cachedAlertsByDev[devKey].length) {
        const msg = cachedAlertsByDev[devKey][0].reason || 'تنبيه حماية';
        if (!reasons.includes(msg)) reasons.push(msg);
      }
      if (ph && cachedDupPhones.has(ph)) reasons.push('رقم هاتف مكرر');
      if (isBadName(a.fullName)) reasons.push('اسم غير معتاد');
      return reasons;
    }

    function renderHomeBadges(suspCount, bannedCount) {
      const sb = document.getElementById('home-badge-suspicious');
      if (sb) { sb.textContent = String(suspCount); sb.classList.toggle('hidden', suspCount <= 0); }
      const bb = document.getElementById('home-badge-banned');
      if (bb) { bb.textContent = String(bannedCount); bb.classList.toggle('hidden', bannedCount <= 0); }
    }

    function renderSuspiciousList() {
      const box = document.getElementById('susp-accounts-list');
      const cntEl = document.getElementById('susp-panel-count');
      const q = String(document.getElementById('susp-search-input')?.value || '').trim().toLowerCase();

      const list = [];
      cachedAllProfiles.forEach(a => {
        const reasons = getSuspiciousReasons(a);
        if (!reasons.length) return;
        list.push({ acc: a, reasons });
      });

      if (cntEl) cntEl.textContent = String(list.length);
      if (!box) return;

      const filtered = q ? list.filter(x => {
        const hay = `${x.acc.fullName || ''} ${x.acc.phone || ''} ${x.acc.year || ''} ${x.reasons.join(' ')}`.toLowerCase();
        return hay.includes(q);
      }) : list;

      if (!filtered.length) {
        box.innerHTML = '<div class="text-center text-slate-400 font-bold text-xs py-8">لا توجد حسابات مشبوهة حالياً ✓</div>';
        return;
      }

      box.innerHTML = filtered.map(({ acc: a, reasons }) => {
        const dev = String(a.deviceId || a.docId || '').trim();
        const isBanned = Boolean(a.banned === true || a.disabled === true);
        const yearLbl = a.year ? `السنة ${esc(a.year)}` : 'سنة غير محددة';
        const tagsHtml = reasons.map(r => `<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black">${esc(r)}</span>`).join(' ');
        const banBadge = isBanned ? '<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-black">محظور</span>' : '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-black">نشط</span>';
        return `<div class="p-3.5 rounded-2xl bg-amber-50/40 border ${isBanned ? 'border-rose-200' : 'border-amber-200'} space-y-2.5 text-xs">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="font-black text-slate-900 flex flex-wrap items-center gap-1.5">${esc(a.fullName || 'طالب بدون اسم')} ${banBadge}</div>
              <div class="text-[11px] font-bold text-slate-500 mt-0.5">${yearLbl} • <span dir="ltr" class="font-mono">${esc(a.phone || 'بلا هاتف')}</span></div>
            </div>
          </div>
          <div class="flex flex-wrap gap-1.5">${tagsHtml}</div>
          <div class="grid ${isBanned ? 'grid-cols-3' : 'grid-cols-3'} gap-1.5 pt-1">
            <button type="button" data-sb-unban="${esc(dev)}" class="py-2 px-2 rounded-xl text-[11px] font-black text-center bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 transition">فك الحظر</button>
            <button type="button" data-sb-delete="${esc(dev)}" class="py-2 px-2 rounded-xl text-[11px] font-black text-center bg-rose-600 text-white hover:bg-rose-700 active:scale-95 transition">حذف الحساب</button>
            <button type="button" data-sb-clear="${esc(dev)}" class="py-2 px-2 rounded-xl text-[11px] font-black text-center bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 active:scale-95 transition">${isBanned ? 'إزالة الشبهة' : 'تجاهل الشبهة'}</button>
          </div>
        </div>`;
      }).join('');
    }

    function renderBannedList() {
      const box = document.getElementById('banned-accounts-list');
      const cntEl = document.getElementById('banned-panel-count');
      const q = String(document.getElementById('banned-search-input')?.value || '').trim().toLowerCase();

      const list = cachedAllProfiles.filter(a => Boolean(a.banned === true || a.disabled === true));
      if (cntEl) cntEl.textContent = String(list.length);
      if (!box) return;

      const filtered = q ? list.filter(a => {
        const hay = `${a.fullName || ''} ${a.phone || ''} ${a.year || ''} ${a.banReason || ''}`.toLowerCase();
        return hay.includes(q);
      }) : list;

      if (!filtered.length) {
        box.innerHTML = '<div class="text-center text-slate-400 font-bold text-xs py-8">لا توجد حسابات محظورة حالياً ✓</div>';
        return;
      }

      box.innerHTML = filtered.map(a => {
        const dev = String(a.deviceId || a.docId || '').trim();
        const yearLbl = a.year ? `السنة ${esc(a.year)}` : 'سنة غير محددة';
        const reasonTxt = a.banReason ? esc(a.banReason) : 'حظر من قِبل الإدارة';
        const whenTxt = (a.bannedAt || a.updatedAt) ? new Date(a.bannedAt || a.updatedAt).toLocaleString('ar-SY', { dateStyle: 'short', timeStyle: 'short' }) : '';
        return `<div class="p-3.5 rounded-2xl bg-rose-50/40 border border-rose-200 space-y-2.5 text-xs">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="font-black text-slate-900 flex flex-wrap items-center gap-1.5">${esc(a.fullName || 'طالب بدون اسم')} <span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-black">محظور</span></div>
              <div class="text-[11px] font-bold text-slate-500 mt-0.5">${yearLbl} • <span dir="ltr" class="font-mono">${esc(a.phone || 'بلا هاتف')}</span>${whenTxt ? ` • ${esc(whenTxt)}` : ''}</div>
              <div class="text-[11px] font-bold text-rose-700 mt-1">السبب: ${reasonTxt}</div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button type="button" data-sb-unban="${esc(dev)}" class="py-2 px-3 rounded-xl text-[11px] font-black text-center bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 transition">✅ فك الحظر</button>
            <button type="button" data-sb-delete="${esc(dev)}" class="py-2 px-3 rounded-xl text-[11px] font-black text-center bg-rose-600 text-white hover:bg-rose-700 active:scale-95 transition">🗑️ حذف الحساب</button>
          </div>
        </div>`;
      }).join('');
    }

    async function loadSuspAndBannedData() {
      if (typeof firestoreDb === 'undefined' || !firestoreDb) {
        const msg = '<div class="text-center text-amber-700 font-bold text-xs py-8">جارٍ الاتصال بقاعدة البيانات...</div>';
        const sBox = document.getElementById('susp-accounts-list');
        const bBox = document.getElementById('banned-accounts-list');
        if (sBox && !cachedAllProfiles.length) sBox.innerHTML = msg;
        if (bBox && !cachedAllProfiles.length) bBox.innerHTML = msg;
        return;
      }
      try {
        const [profSnap, delSnap, alertSnap] = await Promise.all([
          firestoreDb.collection('student_profiles').get(),
          firestoreDb.collection('deleted_accounts').get().catch(() => null),
          firestoreDb.collection('security_alerts').get().catch(() => null)
        ]);

        const delSet = new Set();
        if (delSnap && delSnap.forEach) {
          delSnap.forEach(d => {
            delSet.add(d.id);
            const xd = d.data() || {};
            if (xd.deviceId) delSet.add(String(xd.deviceId));
            if (xd.studentId) delSet.add(String(xd.studentId).toLowerCase());
          });
        }
        cachedDeletedSet = delSet;

        const alertsMap = {};
        if (alertSnap && alertSnap.forEach) {
          alertSnap.forEach(d => {
            const ad = d.data() || {};
            if (ad.status === 'dismissed') return;
            const k = String(ad.deviceId || '').trim();
            if (!k) return;
            if (!alertsMap[k]) alertsMap[k] = [];
            alertsMap[k].push({ id: d.id, ...ad });
          });
        }
        cachedAlertsByDev = alertsMap;

        const activeAndBanned = [];
        const phoneCount = {};
        profSnap.forEach(d => {
          const dd = d.data() || {};
          const devKey = String(dd.deviceId || d.id || '').trim();
          const sidKey = String(dd.studentId || '').trim().toLowerCase();
          const isDeleted = Boolean(dd.deleted === true || dd.archivedByAdmin === true || delSet.has(d.id) || (devKey && delSet.has(devKey)) || (sidKey && delSet.has(sidKey)));
          if (isDeleted) return;
          activeAndBanned.push({ docId: d.id, ...dd });
          const ph = String(dd.phone || '').replace(/\D/g, '');
          if (ph) phoneCount[ph] = (phoneCount[ph] || 0) + 1;
        });

        cachedDupPhones = new Set(Object.keys(phoneCount).filter(ph => phoneCount[ph] > 1));
        activeAndBanned.sort((a, b) => (b.suspiciousAt || b.bannedAt || b.updatedAt || 0) - (a.suspiciousAt || a.bannedAt || a.updatedAt || 0));
        cachedAllProfiles = activeAndBanned;

        renderSuspiciousList();
        renderBannedList();

        const suspCnt = cachedAllProfiles.filter(a => getSuspiciousReasons(a).length > 0).length;
        const banCnt = cachedAllProfiles.filter(a => Boolean(a.banned === true || a.disabled === true)).length;
        renderHomeBadges(suspCnt, banCnt);
      } catch (e) {
        notify('تعذر تحميل البيانات: ' + (e?.code || e?.message || 'خطأ في الاتصال'), true);
      }
    }
    window.loadSuspAndBannedData = loadSuspAndBannedData;

    function armButton(btn, label) {
      if (btn.getAttribute('data-armed') === '1') {
        clearTimeout(btn._armTimer);
        btn.removeAttribute('data-armed');
        return true;
      }
      btn.setAttribute('data-armed', '1');
      const origText = btn.textContent;
      btn.textContent = label;
      clearTimeout(btn._armTimer);
      btn._armTimer = setTimeout(() => {
        if (btn.isConnected) {
          btn.removeAttribute('data-armed');
          btn.textContent = origText;
        }
      }, 4500);
      return false;
    }

    async function doUnban(dev, btn) {
      if (!dev || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      if (!armButton(btn, 'تأكيد فك الحظر؟')) return;
      btn.disabled = true;
      btn.textContent = 'جارٍ الفك...';
      try {
        const now = Date.now();
        await Promise.allSettled([
          firestoreDb.collection('student_profiles').doc(dev).set({ banned: false, disabled: false, banReason: '', updatedAt: now }, { merge: true }),
          firestoreDb.collection('public_profiles').doc(dev).set({ banned: false, updatedAt: now }, { merge: true })
        ]);
        cachedAllProfiles = cachedAllProfiles.map(x => (String(x.deviceId || x.docId || '').trim() === dev) ? { ...x, banned: false, disabled: false, banReason: '' } : x);
        renderBannedList();
        renderSuspiciousList();
        if (window.logAdminAudit) window.logAdminAudit('فك حظر حساب', dev);
        notify('تم فك الحظر وإرجاع الحساب فوراً إلى قائمة النشطين والتوثيق ✓', false);
        await Promise.allSettled([
          loadSuspAndBannedData(),
          window._loadRegisteredAccountsInner ? window._loadRegisteredAccountsInner() : Promise.resolve(),
          window.refreshAccountControls ? window.refreshAccountControls() : Promise.resolve(),
          window.renderVerifyAndDupPanel ? window.renderVerifyAndDupPanel() : Promise.resolve()
        ]);
      } catch (err) {
        btn.disabled = false;
        btn.textContent = 'فك الحظر';
        notify('تعذر فك الحظر: ' + (err?.code || err?.message || 'خطأ'), true);
      }
    }

    async function doDelete(dev, btn) {
      if (!dev || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      if (!armButton(btn, 'تأكيد الحذف؟')) return;
      btn.disabled = true;
      btn.textContent = 'جارٍ الحذف...';
      try {
        const snap = await firestoreDb.collection('student_profiles').doc(dev).get();
        const data = snap.exists ? (snap.data() || {}) : { deviceId: dev };
        const deletedAt = Date.now();
        await firestoreDb.collection('deleted_accounts').doc(dev).set({ deviceId: dev, deleted: true, deletedAt, profile: { ...data, deviceId: dev }, codesSnapshot: [], leaderboardSnapshot: [], giftSnapshot: null }, { merge: true });
        await Promise.allSettled([
          firestoreDb.collection('student_profiles').doc(dev).set({ deleted: true, deletedAt }, { merge: true }),
          firestoreDb.collection('public_profiles').doc(dev).delete()
        ]);
        await firestoreDb.collection('student_profiles').doc(dev).delete().catch(() => {});
        if (window.logAdminAudit) window.logAdminAudit('حذف حساب', data.fullName || dev);
        cachedAllProfiles = cachedAllProfiles.filter(x => String(x.deviceId || x.docId || '').trim() !== dev);
        renderBannedList();
        renderSuspiciousList();
        if (window.__removeAccFromActiveCache) window.__removeAccFromActiveCache(dev);
        notify('تم حذف الحساب ونقله فوراً إلى واجهة الحسابات المحذوفة ✓', false);
        await Promise.allSettled([
          loadSuspAndBannedData(),
          window._loadRegisteredAccountsInner ? window._loadRegisteredAccountsInner() : Promise.resolve(),
          window.refreshAccountControls ? window.refreshAccountControls() : Promise.resolve(),
          window.renderVerifyAndDupPanel ? window.renderVerifyAndDupPanel() : Promise.resolve()
        ]);
      } catch (err) {
        btn.disabled = false;
        btn.textContent = 'حذف الحساب';
        notify('تعذر الحذف: ' + (err?.code || err?.message || 'خطأ'), true);
      }
    }

    async function doClearSuspicion(dev, btn) {
      if (!dev || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      btn.disabled = true;
      try {
        await firestoreDb.collection('student_profiles').doc(dev).set({
          flaggedSuspicious: false,
          suspiciousReason: '',
          updatedAt: Date.now()
        }, { merge: true });
        const alerts = cachedAlertsByDev[dev] || [];
        await Promise.allSettled(alerts.map(al => firestoreDb.collection('security_alerts').doc(al.id).set({ status: 'dismissed' }, { merge: true })));
        notify('تمت إزالة الحساب من قائمة المشبوهة ✓', false);
        await loadSuspAndBannedData();
      } catch (err) {
        btn.disabled = false;
        notify('تعذر التنفيذ: ' + (err?.code || err?.message || 'خطأ'), true);
      }
    }

    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('#btn-nav-admin-suspicious')) {
        openAdminPanel('panel-admin-suspicious', 'الحسابات المشبوهة');
        return;
      }
      if (t.closest('#btn-nav-admin-banned')) {
        openAdminPanel('panel-admin-banned', 'قائمة الحسابات المحظورة');
        return;
      }
      if (t.closest('#btn-refresh-suspicious') || t.closest('#btn-refresh-banned')) {
        loadSuspAndBannedData();
        return;
      }
      const ub = t.closest('[data-sb-unban]');
      if (ub) { doUnban(ub.getAttribute('data-sb-unban'), ub); return; }
      const dl = t.closest('[data-sb-delete]');
      if (dl) { doDelete(dl.getAttribute('data-sb-delete'), dl); return; }
      const cl = t.closest('[data-sb-clear]');
      if (cl) { doClearSuspicion(cl.getAttribute('data-sb-clear'), cl); return; }
    });

    document.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'susp-search-input') renderSuspiciousList();
      if (e.target && e.target.id === 'banned-search-input') renderBannedList();
    });

    // Real-time sync for suspicious, banned, and home badge counts
    let _sbRt = false;
    function startSbRealtime() {
      if (_sbRt || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      _sbRt = true;
      let timer = null;
      const trig = () => { clearTimeout(timer); timer = setTimeout(loadSuspAndBannedData, 320); };
      try { firestoreDb.collection('student_profiles').onSnapshot(trig, () => {}); } catch {}
      try { firestoreDb.collection('deleted_accounts').onSnapshot(trig, () => {}); } catch {}
      try { firestoreDb.collection('security_alerts').onSnapshot(trig, () => {}); } catch {}
    }

    const _sbInt = setInterval(() => {
      if (typeof firestoreDb !== 'undefined' && firestoreDb) {
        startSbRealtime();
        loadSuspAndBannedData();
        clearInterval(_sbInt);
      }
    }, 700);
    setTimeout(() => clearInterval(_sbInt), 30000);
  })();
  