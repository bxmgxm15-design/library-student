
  (function(){
    let tgtExpiring = [], tgtInactive = [];
    async function computeTargetedGroups() {
      const now = Date.now();
      tgtExpiring = []; tgtInactive = [];
      try {
        const codes = (typeof state !== 'undefined' && Array.isArray(state.codes)) ? state.codes : [];
        codes.forEach(c => {
          if (c.used && !c.disabled && c.usedByDevice && c.expiresAt) {
            const diff = c.expiresAt - now;
            if (diff > 0 && diff <= 3 * 86400000) tgtExpiring.push(c.usedByDevice);
          }
        });
        tgtExpiring = Array.from(new Set(tgtExpiring));
        if (typeof firestoreDb !== 'undefined' && firestoreDb) {
          const snap = await firestoreDb.collection('student_profiles').get();
          snap.forEach(doc => {
            const d = doc.data() || {};
            const last = d.updatedAt || d.createdAt || 0;
            if (last && (now - last) >= 7 * 86400000) tgtInactive.push(doc.id);
          });
        }
      } catch {}
      const eEl = document.getElementById('tgt-expiring-count');
      const iEl = document.getElementById('tgt-inactive-count');
      if (eEl) eEl.textContent = tgtExpiring.length;
      if (iEl) iEl.textContent = tgtInactive.length;
    }

    async function exportAdminJson() {
      const payload = {
        app: 'مكتبة الطلبة',
        exportedAt: new Date().toISOString(),
        subjects: (typeof state !== 'undefined' && state.subjects) || [],
        codes: (typeof state !== 'undefined' && state.codes) || [],
      };
      const jsonStr = JSON.stringify(payload, null, 2);
      const fname = `nursing_admin_backup_${new Date().toISOString().slice(0,10)}.json`;
      try {
        const file = new File([jsonStr], fname, { type: 'application/json' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: fname });
          return;
        }
      } catch {}
      try {
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        a.remove();
        if (typeof showToast === 'function') showToast('تم تصدير النسخة الاحتياطية JSON ✓');
      } catch {
        (typeof showToast === 'function' ? showToast('تعذر التنزيل التلقائي، جرّب من متصفح آخر.') : console.log('تعذر التنزيل التلقائي، جرّب من متصفح آخر.'));
      }
    }

    document.addEventListener('click', async (e) => {
      const t = e.target;
      if (t.closest('#btn-nav-targeted-notif')) {
        document.getElementById('admin-nav-menu')?.classList.add('hidden');
        document.getElementById('admin-targeted-notif-modal')?.classList.remove('hidden');
        computeTargetedGroups();
      } else if (t.closest('#btn-close-targeted-notif')) {
        document.getElementById('admin-targeted-notif-modal')?.classList.add('hidden');
      } else if (t.closest('#btn-send-targeted-notif')) {
        const grp = document.getElementById('tgt-notif-group')?.value || 'expiring';
        const title = (document.getElementById('tgt-notif-title')?.value || '').trim();
        const body = (document.getElementById('tgt-notif-body')?.value || '').trim();
        const targets = grp === 'expiring' ? tgtExpiring : tgtInactive;
        if (!title || !body) { (typeof showToast === 'function' ? showToast('يرجى كتابة العنوان ونص الرسالة.') : console.log('يرجى كتابة العنوان ونص الرسالة.')); return; }
        if (!targets.length) { (typeof showToast === 'function' ? showToast('لا يوجد طلبة في هذه الفئة حالياً.') : console.log('لا يوجد طلبة في هذه الفئة حالياً.')); return; }
        try {
          await firestoreDb.collection('app_notifications').add({
            title, body, type: 'targeted', targetDeviceIds: targets, createdAt: Date.now()
          });
          if (window.logAdminAudit) window.logAdminAudit('إشعار موجّه', `${grp}: ${targets.length}`);
          document.getElementById('admin-targeted-notif-modal')?.classList.add('hidden');
          if (typeof showToast === 'function') showToast(`تم إرسال الإشعار لـ ${targets.length} طالب ✓`);
        } catch (err) {
          (typeof showToast === 'function' ? showToast('تعذر الإرسال: ' + (err.code || err.message || 'خطأ')) : console.log('تعذر الإرسال: ' + (err.code || err.message || 'خطأ')));
        }
      } else if (t.closest('#btn-nav-admin-json-backup')) {
        document.getElementById('admin-nav-menu')?.classList.add('hidden');
        document.getElementById('admin-json-backup-modal')?.classList.remove('hidden');
      } else if (t.closest('#btn-close-admin-json')) {
        document.getElementById('admin-json-backup-modal')?.classList.add('hidden');
      } else if (t.closest('#btn-export-admin-json')) {
        exportAdminJson();
      }
    });

    document.getElementById('admin-json-import-file')?.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const data = JSON.parse(String(r.result || '{}'));
          if (typeof state !== 'undefined') {
            if (Array.isArray(data.subjects)) state.subjects = data.subjects;
            if (Array.isArray(data.codes)) state.codes = data.codes;
            if (typeof saveState === 'function') saveState();
            if (typeof renderAll === 'function') renderAll();
          }
          document.getElementById('admin-json-backup-modal')?.classList.add('hidden');
          if (typeof showToast === 'function') showToast('تم استيراد النسخة الاحتياطية JSON ✓');
        } catch {
          (typeof showToast === 'function' ? showToast('ملف JSON غير صالح.') : console.log('ملف JSON غير صالح.'));
        }
      };
      r.readAsText(f, 'utf-8');
    });
  })();
  