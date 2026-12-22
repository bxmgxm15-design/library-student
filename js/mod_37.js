
(function(){
  async function loadCurrentVersion() {
    const curEl = document.getElementById('v3115-upd-current');
    if (typeof firestoreDb === 'undefined' || !firestoreDb) {
      if (curEl) curEl.textContent = 'لا يوجد اتصال بقاعدة البيانات حالياً.';
      return;
    }
    try {
      const snap = await firestoreDb.collection('app_config').doc('version').get();
      if (!snap.exists) {
        if (curEl) curEl.textContent = 'لا يوجد إشعار تحديث منشور حالياً (نسخة الطلبة: v6.6.6)';
        const urlIn = document.getElementById('v3115-upd-url');
        if (urlIn && !urlIn.value) urlIn.value = 'https://t.me/librarynurs';
        return;
      }
      const d = snap.data() || {};
      const activeTxt = d.active === false ? 'موقوف' : (d.forceUpdate ? 'مفعّل (إجباري)' : 'مفعّل (اختياري)');
      if (curEl) curEl.textContent = `المنشور حالياً: v${d.latestVersion || '—'} • ${activeTxt}`;
      const vIn = document.getElementById('v3115-upd-ver');
      const uIn = document.getElementById('v3115-upd-url');
      const nIn = document.getElementById('v3115-upd-notes');
      const fIn = document.getElementById('v3115-upd-force');
      if (vIn && d.latestVersion) vIn.value = d.latestVersion;
      if (uIn) uIn.value = d.downloadUrl || d.updateUrl || 'https://t.me/librarynurs';
      if (nIn && d.notes) nIn.value = d.notes;
      if (fIn) fIn.checked = Boolean(d.forceUpdate);
    } catch {
      if (curEl) curEl.textContent = 'تعذر قراءة بيانات الإصدار من السحابة.';
    }
  }
  function setStatus(msg, ok) {
    const el = document.getElementById('v3115-upd-status');
    if (!el) return;
    el.classList.remove('hidden', 'bg-emerald-50', 'text-emerald-800', 'border-emerald-200', 'bg-rose-50', 'text-rose-800', 'border-rose-200');
    el.classList.add(ok ? 'bg-emerald-50' : 'bg-rose-50', ok ? 'text-emerald-800' : 'text-rose-800', ok ? 'border-emerald-200' : 'border-rose-200');
    el.textContent = msg;
  }
  document.addEventListener('click', async (e) => {
    const t = e.target; if (!t || !t.closest) return;
    if (t.closest('[data-adm-home-app-update]')) {
      document.getElementById('v3115-app-update-modal')?.classList.remove('hidden');
      document.getElementById('v3115-upd-status')?.classList.add('hidden');
      loadCurrentVersion();
      return;
    }
    if (t.closest('#btn-v3115-upd-close')) {
      document.getElementById('v3115-app-update-modal')?.classList.add('hidden');
      return;
    }
    if (t.closest('#btn-v3115-upd-disable')) {
      if (typeof firestoreDb === 'undefined' || !firestoreDb) return;
      try {
        await firestoreDb.collection('app_config').doc('version').set({ active: false, updatedAt: Date.now() }, { merge: true });
        setStatus('تم إيقاف وإخفاء إشعار التحديث عن الطلبة.', true);
        loadCurrentVersion();
      } catch { setStatus('تعذر التحديث، تحقق من صلاحيات Firebase.', false); }
    }
  });
  document.addEventListener('submit', async (e) => {
    if (!e.target || e.target.id !== 'v3115-upd-form') return;
    e.preventDefault();
    const ver = (document.getElementById('v3115-upd-ver')?.value || '').trim().replace(/^v/i, '');
    const url = (document.getElementById('v3115-upd-url')?.value || '').trim();
    const notes = (document.getElementById('v3115-upd-notes')?.value || '').trim() || 'تحسينات في الأداء وإصلاحات عامة.';
    const forceUpdate = Boolean(document.getElementById('v3115-upd-force')?.checked);
    if (!/^[0-9]+(\.[0-9]+){1,2}$/.test(ver)) {
      setStatus('أدخل رقم إصدار صحيح مثل 6.6.7', false);
      return;
    }
    if (!/^https:\/\//i.test(url)) {
      setStatus('يجب أن يبدأ الرابط بـ https://', false);
      return;
    }
    if (typeof firestoreDb === 'undefined' || !firestoreDb) {
      setStatus('لا يوجد اتصال بقاعدة البيانات.', false);
      return;
    }
    try {
      await firestoreDb.collection('app_config').doc('version').set({
        latestVersion: ver,
        downloadUrl: url,
        updateUrl: url,
        notes,
        forceUpdate,
        active: true,
        updatedAt: Date.now()
      }, { merge: true });
      setStatus(`✅ تم نشر إشعار التحديث v${ver} بنجاح وسيظهر فوراً لجميع الطلبة!`, true);
      if (typeof showToast === 'function') showToast(`تم نشر إشعار التحديث v${ver}`, 'success');
      loadCurrentVersion();
    } catch {
      setStatus('حدث خطأ أثناء النشر، تحقق من الاتصال وصلاحيات Firebase.', false);
    }
  });
})();
