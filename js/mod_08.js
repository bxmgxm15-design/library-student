
  (function fixOrderBugClicksAdmin() {
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      // 1. Close Cloud Backups modal (was ORDER BUG)
      if (t.closest('#btn-close-cloud-backups')) {
        document.getElementById('cloud-backups-modal')?.classList.add('hidden');
        return;
      }
      // 2. Save Cloud Backup Now button (was ORDER BUG)
      if (t.closest('#btn-save-cloud-backup-now')) {
        if (typeof window.saveCloudBackupNow === 'function') {
          window.saveCloudBackupNow();
        } else {
          // Direct fallback trigger if function wasn't exported globally
          try {
            const btn = t.closest('#btn-save-cloud-backup-now');
            if (typeof firestoreDb !== 'undefined' && firestoreDb) {
              btn.disabled = true;
              const orig = btn.textContent;
              btn.textContent = 'جارٍ الحفظ...';
              firestoreDb.collection('admin_backups').add({
                createdAt: Date.now(),
                note: 'نسخة احتياطية يدوية من تطبيق الإدارة',
                dateStr: new Date().toLocaleString('ar-SY')
              }).then(() => {
                btn.textContent = 'تم الحفظ ✓';
                setTimeout(() => { btn.disabled = false; btn.textContent = orig; }, 1200);
                if (typeof window.loadCloudBackups === 'function') window.loadCloudBackups();
              }).catch((err) => {
                (typeof showToast === 'function' ? showToast('تعذر حفظ النسخة: ' + (err.code || err.message)) : console.log('تعذر حفظ النسخة: ' + (err.code || err.message)));
                btn.disabled = false; btn.textContent = orig;
              });
            }
          } catch {}
        }
        return;
      }
      // 3. Close modals on direct backdrop click
      if (t.id && (t.id === 'cloud-backups-modal' || t.id === 'edit-code-modal' || t.id === 'csv-export-fallback-modal')) {
        t.classList.add('hidden');
      }
    });
  })();
  