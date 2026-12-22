
  (function(){
    function extractDriveId(raw) {
      const s = String(raw || '').trim();
      let m = s.match(/\/file\/d\/([a-zA-Z0-9_-]{15,})/);
      if (m) return m[1];
      m = s.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
      if (m) return m[1];
      m = s.match(/\/d\/([a-zA-Z0-9_-]{15,})/);
      if (m) return m[1];
      return '';
    }
    function convertLink() {
      const rawEl = document.getElementById('gdrive-raw-link');
      const urlEl = document.getElementById('sub-storage-url');
      const stEl = document.getElementById('storage-upload-status');
      const raw = (rawEl?.value || '').trim();
      if (!raw) {
        if (stEl) { stEl.textContent = 'الصق رابط Google Drive أولاً.'; stEl.className = 'text-[10px] font-bold text-rose-600'; }
        return;
      }
      const id = extractDriveId(raw);
      if (id) {
        const direct = `https://drive.google.com/uc?export=download&id=${id}`;
        if (urlEl) urlEl.value = direct;
        if (stEl) { stEl.textContent = 'تم تحويل الرابط بنجاح ✓'; stEl.className = 'text-[10px] font-bold text-emerald-700'; }
        if (typeof showToast === 'function') showToast('تم تحويل رابط Google Drive إلى رابط مباشر ✓');
      } else if (/^https?:\/\//i.test(raw)) {
        if (urlEl) urlEl.value = raw;
        if (stEl) { stEl.textContent = 'تم اعتماد الرابط المباشر ✓'; stEl.className = 'text-[10px] font-bold text-emerald-700'; }
      } else {
        if (stEl) { stEl.textContent = 'الرابط غير صالح — تأكد من نسخه كاملاً.'; stEl.className = 'text-[10px] font-bold text-rose-600'; }
      }
    }
    document.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('#btn-convert-gdrive')) convertLink();
    });
    document.addEventListener('paste', (e) => {
      if (e.target && e.target.id === 'gdrive-raw-link') setTimeout(convertLink, 60);
    });
  })();
  