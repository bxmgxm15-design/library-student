
  (function initAdminEnhancementsV6() {
    function injectAnnouncementBox() {
      const panel = document.getElementById('panel-admin-notifs');
      if (!panel || document.getElementById('admin-announcement-box')) return;
      const box = document.createElement('div');
      box.id = 'admin-announcement-box';
      box.className = 'mt-4 p-4 rounded-2xl bg-amber-50/70 border border-amber-300 space-y-2.5 text-xs';
      box.innerHTML = `
        <div class="font-extrabold text-amber-900">📢 شريط الإعلان العاجل أعلى تطبيق الطالب (مكتبتي)</div>
        <input id="admin-ann-text" type="text" maxlength="160" placeholder="مثال: تبدأ امتحانات الفصل الأول يوم الأحد — بالتوفيق لجميع الطلبة!" class="w-full px-3.5 py-2.5 rounded-xl border border-amber-300 bg-white font-bold outline-none focus:border-amber-500" />
        <div class="flex flex-wrap items-center justify-between gap-2">
          <label class="inline-flex items-center gap-2 font-extrabold text-amber-900 cursor-pointer">
            <input id="admin-ann-enabled" type="checkbox" class="w-4 h-4 accent-amber-600" />
            <span>إظهار الشريط حالياً للطلبة</span>
          </label>
          <button id="btn-save-announcement" type="button" class="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black">حفظ الشريط</button>
        </div>
        <p id="admin-ann-status" class="hidden text-[11px] font-bold text-emerald-700"></p>
      `;
      panel.appendChild(box);
      // Load existing announcement
      if (typeof firestoreDb !== 'undefined' && firestoreDb) {
        firestoreDb.collection('app_config').doc('announcement').get().then(d => {
          if (!d.exists) return;
          const data = d.data() || {};
          const ti = document.getElementById('admin-ann-text');
          const cb = document.getElementById('admin-ann-enabled');
          if (ti) ti.value = data.text || '';
          if (cb) cb.checked = !!data.enabled;
        }).catch(() => {});
      }
    }

    async function renderHardestQuestions() {
      const panel = document.getElementById('panel-admin-analytics') || document.getElementById('panel-admin-codes');
      if (!panel || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      let box = document.getElementById('admin-hardest-questions-box');
      if (!box) {
        box = document.createElement('div');
        box.id = 'admin-hardest-questions-box';
        box.className = 'mt-4 p-4 rounded-2xl bg-rose-50/60 border border-rose-200 space-y-2.5 text-xs';
        panel.appendChild(box);
      }
      try {
        const snap = await firestoreDb.collection('hardest_questions').orderBy('wrongCount', 'desc').limit(10).get();
        const rows = [];
        snap.forEach(d => rows.push(d.data() || {}));
        box.innerHTML = `<div class="font-extrabold text-rose-900">🔥 أصعب 10 أسئلة يخطئ فيها الطلبة</div>` +
          (rows.length ? rows.map((r, i) => `
            <div class="flex items-start justify-between gap-2 p-2.5 rounded-xl bg-white border border-rose-100">
              <div class="font-bold text-slate-800">${i + 1}. ${escapeHtml(r.question || '')}</div>
              <span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-black shrink-0">${Number(r.wrongCount || 0)} خطأ</span>
            </div>
          `).join('') : '<p class="text-slate-400 font-bold">لا توجد بيانات أخطاء كافية بعد.</p>');
      } catch {
        box.innerHTML = '<div class="font-extrabold text-rose-900">🔥 أصعب الأسئلة</div><p class="text-slate-400 font-bold">لا توجد بيانات بعد.</p>';
      }
    }

    document.addEventListener('click', async (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#tab-admin-notifs')) {
        setTimeout(injectAnnouncementBox, 150);
      } else if (t.closest('#tab-admin-analytics') || t.closest('#tab-admin-codes')) {
        setTimeout(renderHardestQuestions, 220);
      } else if (t.closest('#btn-save-announcement')) {
        const text = (document.getElementById('admin-ann-text')?.value || '').trim();
        const enabled = !!document.getElementById('admin-ann-enabled')?.checked;
        const stEl = document.getElementById('admin-ann-status');
        try {
          await firestoreDb.collection('app_config').doc('announcement').set({
            text, enabled, updatedAt: Date.now()
          });
          if (stEl) { stEl.textContent = enabled ? 'تم نشر شريط الإعلان للطلبة بنجاح ✓' : 'تم إخفاء شريط الإعلان بنجاح ✓'; stEl.classList.remove('hidden'); }
          if (window.logAdminAudit) window.logAdminAudit('تحديث شريط الإعلان', enabled ? text : 'إخفاء');
        } catch (err) {
          (typeof showToast === 'function' ? showToast('تعذر حفظ الشريط: ' + (err.code || err.message)) : console.log('تعذر حفظ الشريط: ' + (err.code || err.message)));
        }
      }
    });

    setTimeout(injectAnnouncementBox, 600);
  })();
  