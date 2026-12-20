
  (function(){
    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
    }

    function openUnifiedBookmarksModal() {
      const more = document.getElementById('v260-more-hub-modal');
      if (more) more.classList.add('hidden');
      const modal = document.getElementById('v264-saved-q-modal');
      const list = document.getElementById('v264-sq-list');
      if (!modal || !list) return;

      // Combine v264 saved questions AND classic state.bookmarks
      let savedQ = [];
      try { savedQ = JSON.parse(localStorage.getItem('nursing_saved_questions_v1') || '[]') || []; } catch {}
      let classicBm = [];
      try {
        if (typeof state !== 'undefined' && Array.isArray(state.bookmarks)) classicBm = state.bookmarks;
      } catch {}

      const items = [];
      savedQ.forEach((q, idx) => items.push({ kind: 'sq', idx, title: q.q || q.text || 'سؤال محفوظ', sub: q.src || 'الأسئلة' }));
      classicBm.forEach(b => items.push({ kind: 'bm', id: b.id, title: b.question || 'سؤال محفوظ', sub: b.subName || 'المواد', ans: b.answer || '' }));

      if (!items.length) {
        list.innerHTML = '<div class="text-center text-slate-400 font-bold text-xs py-10">لا توجد أسئلة أو إشارات مرجعية محفوظة بعد. اضغط على أيقونة 🔖 بجانب أي سؤال لحفظه هنا.</div>';
      } else {
        list.innerHTML = items.map(it => `
          <div class="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-1.5 text-xs">
            <div class="flex items-start justify-between gap-2">
              <div class="font-bold text-slate-900 leading-relaxed flex-1">${esc(it.title)}</div>
              <button type="button" ${it.kind === 'sq' ? `data-v264-del-sq="${it.idx}"` : `data-v272-del-bm="${esc(it.id)}"`} class="px-2 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-[10px] font-black shrink-0">حذف</button>
            </div>
            ${it.ans ? `<div class="text-[11px] font-bold text-emerald-700">الإجابة: ${esc(it.ans)}</div>` : ''}
            <div class="text-[10px] font-bold text-amber-700">${esc(it.sub)}</div>
          </div>
        `).join('');
      }
      modal.classList.remove('hidden');
    }
    window.__openUnifiedBookmarksModal = openUnifiedBookmarksModal;

    async function recheckBanLive(btn) {
      let devId = '';
      try { devId = localStorage.getItem('nursing_device_id_v1') || localStorage.getItem('nursing_student_device_id') || ''; } catch {}
      if (!devId || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      if (btn) { btn.disabled = true; btn.textContent = 'جارٍ التحقق...'; }
      try {
        const [sp, pp] = await Promise.allSettled([
          firestoreDb.collection('student_profiles').doc(devId).get(),
          firestoreDb.collection('public_profiles').doc(devId).get()
        ]);
        const spBanned = sp.status === 'fulfilled' && sp.value.exists && sp.value.data()?.banned === true;
        const ppBanned = pp.status === 'fulfilled' && pp.value.exists && pp.value.data()?.banned === true;
        const ov = document.getElementById('v264-ban-overlay');
        if (!spBanned && !ppBanned) {
          try {
            localStorage.removeItem('nursing_auto_banned_v1');
            localStorage.setItem('nursing_sec_score_v1', '0');
          } catch {}
          if (ov) ov.classList.add('hidden');
          if (typeof showToast === 'function') showToast('تم التحقق: حسابك نشط الآن ✓');
        } else {
          if (typeof showToast === 'function') showToast('الحساب لا يزال محظوراً من قِبل الإدارة.');
        }
      } catch {
        if (typeof showToast === 'function') showToast('تحقق من الاتصال بالإنترنت وأعد المحاولة.');
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '🔄 التحقق من حالة الحساب'; }
      }
    }

    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('#btn-v272-open-all-bookmarks')) {
        e.preventDefault(); e.stopPropagation();
        openUnifiedBookmarksModal();
        return;
      }
      if (t.closest('#btn-v264-open-saved-q')) {
        // Also let unified opener render both classic bookmarks & saved questions cleanly
        setTimeout(openUnifiedBookmarksModal, 10);
        return;
      }
      const delBm = t.closest('[data-v272-del-bm]');
      if (delBm) {
        const id = delBm.getAttribute('data-v272-del-bm');
        try {
          if (typeof state !== 'undefined' && Array.isArray(state.bookmarks)) {
            state.bookmarks = state.bookmarks.filter(x => x.id !== id);
            if (typeof saveState === 'function') saveState();
            if (typeof updateBookmarksBadge === 'function') updateBookmarksBadge();
          }
        } catch {}
        openUnifiedBookmarksModal();
        return;
      }
      if (t.closest('#btn-v272-recheck-ban')) {
        recheckBanLive(t.closest('#btn-v272-recheck-ban'));
        return;
      }
    }, true);

    // Re-check live ban status on reconnect or returning to foreground
    window.addEventListener('online', () => recheckBanLive(null));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') recheckBanLive(null);
    });
  })();
  