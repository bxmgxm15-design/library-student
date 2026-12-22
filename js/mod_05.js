
  (function initAdminEnhancementsV5() {
    const NOTIF_TEMPLATES = {
      daily: { title: 'تذكير بالاختبار اليومي 🎯', body: 'لا تنسَ حل سؤالك اليومي اليوم للحفاظ على سلسلتك الدراسية والتقدم في التصنيف!' },
      exam: { title: 'تمت إضافة أسئلة دورة جديدة 📚', body: 'تمت إضافة ملفات ومواد جديدة داخل قسم المواد. تصفّحها الآن!' },
      rank: { title: 'تنبيه: قرب انتهاء دورة الـ 15 يوماً ⏳', body: 'اقترب موعد انتهاء التصنيف الحالي. نافس على المراكز الثلاثة الأولى للحصول على أكواد الهدايا!' },
      wish: { title: 'تمنياتنا لكم بالتوفيق والنجاح 🌟', body: 'بالتوفيق لجميع طلبة التمريض في امتحاناتكم! تذكّروا مراجعة بنك أخطائكم وملاحظاتكم الخاصة.' }
    };

    window.logAdminAudit = function(action, detail) {
      try {
        if (typeof firestoreDb === 'undefined' || !firestoreDb) return;
        firestoreDb.collection('admin_audit_log').add({
          action: String(action || ''),
          detail: String(detail || ''),
          ts: Date.now()
        }).catch(() => {});
      } catch {}
    };

    async function renderVerifyAndDupPanel() {
      window.renderVerifyAndDupPanel = renderVerifyAndDupPanel;
      const panel = document.getElementById('panel-admin-accounts');
      if (!panel || typeof firestoreDb === 'undefined' || !firestoreDb) return;

      let dupBox = document.getElementById('admin-dup-phone-alert');
      if (!dupBox) {
        dupBox = document.createElement('div');
        dupBox.id = 'admin-dup-phone-alert';
        dupBox.className = 'hidden p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-xs space-y-1';
        panel.insertBefore(dupBox, panel.firstChild.nextSibling || null);
      }

      let verBox = document.getElementById('admin-verify-accounts-box');
      if (!verBox) {
        verBox = document.createElement('div');
        verBox.id = 'admin-verify-accounts-box';
        verBox.className = 'p-3.5 rounded-2xl bg-sky-50/60 border border-sky-200 space-y-2 text-xs';
        panel.appendChild(verBox);
      }

      // سجل عمليات الإدارة تم نقله إلى واجهة مخصصة (#panel-admin-audit)

      try {
        const [snap, delSnap] = await Promise.all([
          firestoreDb.collection('student_profiles').get(),
          firestoreDb.collection('deleted_accounts').get().catch(() => null)
        ]);
        const deletedIds = new Set();
        if (delSnap && delSnap.forEach) {
          delSnap.forEach(dd => {
            deletedIds.add(dd.id);
            const xd = dd.data() || {};
            if (xd.deviceId) deletedIds.add(String(xd.deviceId));
            if (xd.studentId) deletedIds.add(String(xd.studentId).toLowerCase());
          });
        }
        const rows = [];
        const byPhone = {};
        snap.forEach(d => {
          const r = { docId: d.id, ...(d.data() || {}) };
          const devKey = String(r.deviceId || r.docId || '').trim();
          const sidKey = String(r.studentId || '').trim().toLowerCase();
          const isDeleted = Boolean(r.deleted === true || r.archivedByAdmin === true || deletedIds.has(r.docId) || (devKey && deletedIds.has(devKey)) || (sidKey && deletedIds.has(sidKey)));
          const isBanned = Boolean(r.banned === true || r.disabled === true);
          if (isDeleted || isBanned) return; // إظهار الحسابات المسجلة النشطة فقط في قائمة التوثيق
          if (!String(r.fullName || '').trim()) return;
          rows.push(r);
          const ph = String(r.phone || '').replace(/\D/g, '');
          if (ph) {
            if (!byPhone[ph]) byPhone[ph] = [];
            byPhone[ph].push(r.fullName || 'طالب');
          }
        });
        const dups = Object.entries(byPhone).filter(([, names]) => names.length > 1);
        if (dups.length) {
          dupBox.classList.remove('hidden');
          dupBox.innerHTML = `<div class="font-black text-amber-900">⚠️ تنبيه: تم رصد أرقام هواتف مكررة (${dups.length})</div>` +
            dups.map(([ph, names]) => `<div class="font-bold text-amber-800">الرقم <span class="font-mono" dir="ltr">+${escapeHtml(ph)}</span>: ${names.map(escapeHtml).join(' ، ')}</div>`).join('');
        } else {
          dupBox.classList.add('hidden');
        }

        verBox.innerHTML = `<div class="font-extrabold text-sky-900">✓ توثيق الحسابات المسجلة النشطة (${rows.length}) — الشارة الزرقاء</div>` +
          (rows.length ? rows.map(a => {
            const dev = a.deviceId || a.docId;
            return `<div class="flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-white border border-sky-100">
              <div class="font-extrabold text-slate-900">${escapeHtml(a.fullName || 'طالب')} ${a.verified ? '<span class="text-sky-600 font-black">✓ موثّق</span>' : ''}</div>
              <button type="button" data-toggle-verify="${escapeHtml(dev)}" data-ver-val="${a.verified ? '0' : '1'}" data-ver-name="${escapeHtml(a.fullName || '')}" class="px-2.5 py-1 rounded-lg text-[10px] font-black ${a.verified ? 'bg-slate-200 text-slate-700' : 'bg-sky-600 text-white'}">${a.verified ? 'إلغاء التوثيق' : 'توثيق ✓'}</button>
            </div>`;
          }).join('') : '<p class="text-slate-400 font-bold">لا توجد حسابات بعد.</p>');

      } catch (e) {
        verBox.innerHTML = `<p class="text-rose-600 font-bold">تعذر تحميل قائمة التوثيق (${escapeHtml(e.code || 'error')}).</p>`;
      }
    }
    window.renderVerifyAndDupPanel = renderVerifyAndDupPanel;

    async function renderMonthlyRevenueChart() {
      const panel = document.getElementById('panel-admin-analytics') || document.getElementById('panel-admin-codes');
      if (!panel || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      let box = document.getElementById('admin-monthly-rev-chart');
      if (!box) {
        box = document.createElement('div');
        box.id = 'admin-monthly-rev-chart';
        box.className = 'mt-4 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 text-xs';
        panel.appendChild(box);
      }
      try {
        const snap = await firestoreDb.collection('activation_codes').get();
        const counts = {};
        snap.forEach(d => {
          const c = d.data() || {};
          if (!c.usedAt) return;
          const dt = new Date(c.usedAt);
          const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
          counts[key] = (counts[key] || 0) + 1;
        });
        const months = Object.keys(counts).sort().slice(-6);
        if (!months.length) {
          box.innerHTML = '<div class="font-extrabold text-slate-800">📈 إحصائية الأكواد المفعّلة شهرياً</div><p class="text-slate-400 font-bold">لا توجد أكواد مفعّلة بعد لعرض المخطط الشهري.</p>';
          return;
        }
        const maxC = Math.max(1, ...months.map(m => counts[m]));
        box.innerHTML = `<div class="font-extrabold text-slate-800">📈 إحصائية الأكواد المفعّلة شهرياً (آخر 6 أشهر)</div>
          <div class="flex items-end justify-between gap-2 h-32 pt-3 border-b border-slate-200">
            ${months.map(m => {
              const v = counts[m];
              const h = Math.max(10, Math.round((v / maxC) * 100));
              return `<div class="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <span class="text-[10px] font-black text-teal-700">${v}</span>
                <div class="w-full max-w-[36px] rounded-t-lg bg-gradient-to-t from-teal-600 to-emerald-400" style="height:${h}%"></div>
                <span class="text-[10px] font-bold text-slate-500" dir="ltr">${m}</span>
              </div>`;
            }).join('')}
          </div>`;
      } catch {}
    }

    document.addEventListener('click', async (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      const tplBtn = t.closest('[data-notif-tpl]');
      if (tplBtn) {
        const tpl = NOTIF_TEMPLATES[tplBtn.getAttribute('data-notif-tpl')];
        if (tpl) {
          const ti = document.getElementById('admin-notif-title');
          const bo = document.getElementById('admin-notif-body');
          if (ti) ti.value = tpl.title;
          if (bo) bo.value = tpl.body;
        }
        return;
      }
      if (t.closest('#tab-admin-accounts') || t.closest('#btn-refresh-accounts')) {
        setTimeout(renderVerifyAndDupPanel, 220);
      } else if (t.closest('#tab-admin-analytics') || t.closest('#tab-admin-codes')) {
        setTimeout(renderMonthlyRevenueChart, 220);
      } else if (t.closest('[data-toggle-verify]')) {
        const b = t.closest('[data-toggle-verify]');
        const dev = b.getAttribute('data-toggle-verify');
        const val = b.getAttribute('data-ver-val') === '1';
        const nm = b.getAttribute('data-ver-name') || dev;
        b.disabled = true;
        b.textContent = val ? 'تم التوثيق ✓' : 'جارٍ الإلغاء...';
        await firestoreDb.collection('student_profiles').doc(dev).set({ verified: val, verifiedAt: val ? Date.now() : null }, { merge: true });
        window.logAdminAudit(val ? 'توثيق حساب' : 'إلغاء توثيق', nm);
        if (typeof showToast === 'function') showToast(val ? `تم توثيق حساب «${nm}» لحظياً ✓` : `تم إلغاء توثيق حساب «${nm}»`);
        renderVerifyAndDupPanel();

      } else if (t.closest('[data-exec-del-account]')) {
        const dev = t.closest('[data-exec-del-account]').getAttribute('data-exec-del-account');
        window.logAdminAudit('حذف حساب نهائياً', dev);
      }
    });
  })();
  