
  (function(){
    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
    }
    function notify(msg, isErr) {
      if (typeof window.__adminShowBanToast === 'function') window.__adminShowBanToast(msg, isErr);
    }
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

    let cachedDelDocs = [];

    function updateDeletedBadge(count) {
      const b = document.getElementById('home-badge-deleted');
      if (b) { b.textContent = String(count); b.classList.toggle('hidden', count <= 0); }
      const p = document.getElementById('deleted-panel-count');
      if (p) p.textContent = String(count);
    }

    function renderDeletedList() {
      const box = document.getElementById('deleted-accounts-list');
      const q = String(document.getElementById('deleted-search-input')?.value || '').trim().toLowerCase();
      updateDeletedBadge(cachedDelDocs.length);
      if (!box) return;

      const filtered = q ? cachedDelDocs.filter(rec => {
        const p = (rec.profile && typeof rec.profile === 'object') ? rec.profile : rec;
        const hay = `${p.fullName || ''} ${p.phone || ''} ${p.year || ''}`.toLowerCase();
        return hay.includes(q);
      }) : cachedDelDocs;

      if (!filtered.length) {
        box.innerHTML = '<div class="text-center text-slate-400 font-bold text-xs py-8">لا توجد حسابات محذوفة حالياً ✓</div>';
        return;
      }

      box.innerHTML = filtered.map(rec => {
        const dev = String(rec.deviceId || rec.docId || '').trim();
        const p = (rec.profile && typeof rec.profile === 'object') ? rec.profile : rec;
        const name = p.fullName || 'طالب بدون اسم';
        const yearLbl = p.year ? `السنة ${esc(p.year)}` : 'سنة غير محددة';
        const phoneLbl = p.phone || 'بلا هاتف';
        const whenTxt = rec.deletedAt ? new Date(rec.deletedAt).toLocaleString('ar-SY', { dateStyle: 'short', timeStyle: 'short' }) : '';
        const codesCnt = Array.isArray(rec.codesSnapshot) ? rec.codesSnapshot.length : 0;
        return `<div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
          <div class="min-w-0">
            <div class="font-black text-slate-900 flex flex-wrap items-center gap-1.5">
              ${esc(name)}
              <span class="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-black">محذوف</span>
              ${codesCnt > 0 ? `<span class="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 text-[10px] font-black">${codesCnt} كود محفوظ</span>` : ''}
            </div>
            <div class="text-[11px] font-bold text-slate-500 mt-0.5">${yearLbl} • <span dir="ltr" class="font-mono">${esc(phoneLbl)}</span>${whenTxt ? ` • ${esc(whenTxt)}` : ''}</div>
          </div>
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button type="button" data-delview-restore="${esc(dev)}" data-delview-name="${esc(name)}" class="py-2 px-3 rounded-xl text-[11px] font-black text-center bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 transition">✅ استعادة الحساب</button>
            <button type="button" data-delview-purge="${esc(dev)}" data-delview-name="${esc(name)}" class="py-2 px-3 rounded-xl text-[11px] font-black text-center bg-rose-600 text-white hover:bg-rose-700 active:scale-95 transition">🗑️ حذف نهائي</button>
          </div>
        </div>`;
      }).join('');
    }

    async function loadDeletedAccountsView() {
      if (typeof firestoreDb === 'undefined' || !firestoreDb) {
        const box = document.getElementById('deleted-accounts-list');
        if (box && !cachedDelDocs.length) box.innerHTML = '<div class="text-center text-amber-700 font-bold text-xs py-8">جارٍ الاتصال بقاعدة البيانات...</div>';
        return;
      }
      try {
        const snap = await firestoreDb.collection('deleted_accounts').get();
        const rows = [];
        snap.forEach(d => rows.push({ docId: d.id, ...(d.data() || {}) }));
        rows.sort((a, b) => (b.deletedAt || 0) - (a.deletedAt || 0));
        cachedDelDocs = rows;
        renderDeletedList();
      } catch (e) {
        notify('تعذر تحميل الحسابات المحذوفة: ' + (e?.code || e?.message || 'خطأ'), true);
      }
    }
    window.loadDeletedAccountsView = loadDeletedAccountsView;

    function openDeletedPanel() {
      document.querySelectorAll('main > section').forEach(sec => sec.classList.add('hidden'));
      document.getElementById('admin-home-dashboard')?.classList.add('hidden');
      document.getElementById('admin-home-pinned-banner')?.classList.add('hidden');
      document.getElementById('admin-nav-menu')?.classList.add('hidden');
      document.body.classList.remove('admin-showing-home');
      document.body.classList.remove('adm-home-active');
      document.getElementById('panel-admin-deleted')?.classList.remove('hidden');
      const lbl = document.getElementById('admin-active-section-name');
      if (lbl) lbl.textContent = 'الحسابات المحذوفة';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      loadDeletedAccountsView();
    }

    async function doRestoreFromView(dev, name, btn) {
      if (!dev || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      if (!armButton(btn, 'تأكيد الاستعادة؟')) return;
      btn.disabled = true;
      btn.textContent = 'جارٍ الاستعادة...';
      try {
        const rec = cachedDelDocs.find(x => String(x.deviceId || x.docId || '').trim() === dev);
        if (!rec) throw new Error('لم يُعثر على سجل الحساب');
        const baseProf = (rec.profile && typeof rec.profile === 'object') ? rec.profile : rec;
        const prof = { ...baseProf };
        delete prof.deleted; delete prof.deletedAt; delete prof.archivedByAdmin;
        delete prof.codesSnapshot; delete prof.leaderboardSnapshot; delete prof.giftSnapshot; delete prof.profile;
        const nowTs = Date.now();
        prof.deviceId = prof.deviceId || dev;
        prof.banned = false; prof.disabled = false; prof.banReason = '';
        prof.restoredAt = nowTs; prof.updatedAt = nowTs;
        prof.sessionActive = false; prof.activeDeviceId = '';

        await firestoreDb.collection('student_profiles').doc(dev).set(prof, { merge: false });
        await firestoreDb.collection('public_profiles').doc(dev).set({
          fullName: prof.fullName || name,
          year: prof.year || 1,
          studentId: prof.studentId || '',
          deviceId: dev,
          banned: false,
          updatedAt: nowTs
        }, { merge: true }).catch(() => {});

        for (const cs of (rec.codesSnapshot || [])) {
          if (cs && cs.id && cs.previous) {
            await firestoreDb.collection('activation_codes').doc(cs.id).update({ ...cs.previous, disabledReason: null }).catch(() => {});
          }
        }
        for (const ls of (rec.leaderboardSnapshot || [])) {
          if (ls && ls.id && ls.data) {
            await firestoreDb.collection('weekly_leaderboard').doc(ls.id).set(ls.data, { merge: true }).catch(() => {});
          }
        }
        if (rec.giftSnapshot) {
          await firestoreDb.collection('gift_rewards').doc(dev).set(rec.giftSnapshot, { merge: true }).catch(() => {});
        }
        await firestoreDb.collection('deleted_accounts').doc(dev).delete();

        cachedDelDocs = cachedDelDocs.filter(x => String(x.deviceId || x.docId || '').trim() !== dev);
        renderDeletedList();
        if (window.logAdminAudit) window.logAdminAudit('إرجاع حساب محذوف', name);
        notify(`تمت استعادة حساب «${name}» وإرجاعه فوراً إلى الحسابات النشطة والتوثيق ✓`, false);
        await Promise.allSettled([
          window._loadRegisteredAccountsInner ? window._loadRegisteredAccountsInner() : Promise.resolve(),
          window.refreshAccountControls ? window.refreshAccountControls() : Promise.resolve(),
          window.renderVerifyAndDupPanel ? window.renderVerifyAndDupPanel() : Promise.resolve(),
          window.loadSuspAndBannedData ? window.loadSuspAndBannedData() : Promise.resolve()
        ]);
      } catch (err) {
        btn.disabled = false;
        btn.textContent = '✅ استعادة الحساب';
        notify('تعذر استعادة الحساب: ' + (err?.code || err?.message || 'خطأ'), true);
      }
    }

    async function doPurgeFromView(dev, name, btn) {
      if (!dev || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      if (!armButton(btn, 'تأكيد الحذف النهائي؟')) return;
      btn.disabled = true;
      btn.textContent = 'جارٍ الحذف...';
      try {
        await firestoreDb.collection('deleted_accounts').doc(dev).delete();
        cachedDelDocs = cachedDelDocs.filter(x => String(x.deviceId || x.docId || '').trim() !== dev);
        renderDeletedList();
        if (window.logAdminAudit) window.logAdminAudit('حذف نهائي من سجل المحذوفات', name);
        notify(`تم حذف حساب «${name}» نهائياً ✓`, false);
      } catch (err) {
        btn.disabled = false;
        btn.textContent = '🗑️ حذف نهائي';
        notify('تعذر الحذف النهائي: ' + (err?.code || err?.message || 'خطأ'), true);
      }
    }

    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('#btn-nav-admin-deleted')) { openDeletedPanel(); return; }
      if (t.closest('#btn-refresh-deleted')) { loadDeletedAccountsView(); return; }
      const rb = t.closest('[data-delview-restore]');
      if (rb) { doRestoreFromView(rb.getAttribute('data-delview-restore'), rb.getAttribute('data-delview-name') || 'الطالب', rb); return; }
      const pb = t.closest('[data-delview-purge]');
      if (pb) { doPurgeFromView(pb.getAttribute('data-delview-purge'), pb.getAttribute('data-delview-name') || 'الطالب', pb); return; }
    });

    document.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'deleted-search-input') renderDeletedList();
    });

    let _delRt = false;
    function startDelRealtime() {
      if (_delRt || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      _delRt = true;
      try {
        firestoreDb.collection('deleted_accounts').onSnapshot(snap => {
          const rows = [];
          snap.forEach(d => rows.push({ docId: d.id, ...(d.data() || {}) }));
          rows.sort((a, b) => (b.deletedAt || 0) - (a.deletedAt || 0));
          cachedDelDocs = rows;
          renderDeletedList();
        }, () => {});
      } catch {}
    }

    const _delInt = setInterval(() => {
      if (typeof firestoreDb !== 'undefined' && firestoreDb) {
        startDelRealtime();
        loadDeletedAccountsView();
        clearInterval(_delInt);
      }
    }, 700);
    setTimeout(() => clearInterval(_delInt), 30000);
  })();
  