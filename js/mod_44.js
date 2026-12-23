
  (function(){
    function escH(s){ return String(s||'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
    document.addEventListener('click', (e) => {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('#btn-v500-fb-close')) {
        document.getElementById('v500-free-browse-modal')?.classList.add('hidden');
        return;
      }
      if (e.target.closest('#btn-v500-free-browse')) {
        const subId = (typeof state !== 'undefined') ? state.selectedSubjectId : null;
        const sub = (typeof state !== 'undefined' && Array.isArray(state.subjects)) ? state.subjects.find(x => x.id === subId) : null;
        if (!sub) return;
        const titleEl = document.getElementById('v500-fb-title');
        const bodyEl = document.getElementById('v500-fb-body');
        if (titleEl) titleEl.textContent = '📖 ' + (sub.name || sub.title || 'تصفح المادة');
        if (bodyEl) {
          const pages = Array.isArray(sub.pages) ? sub.pages : [];
          if (!pages.length) {
            bodyEl.innerHTML = `<div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 font-bold text-slate-600 text-center">${escH(sub.desc || 'لا توجد صفحات نصية مرفوعة لهذه المادة بعد.')}</div>`;
          } else {
            bodyEl.innerHTML = (sub.desc ? `<div class="p-3 rounded-2xl bg-sky-50 border border-sky-200 text-xs font-bold text-sky-900">${escH(sub.desc)}</div>` : '')
              + pages.map((pg, i) => `<div class="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1.5">
                <div class="text-xs font-black text-teal-700">الصفحة ${pg.pageNumber || (i+1)}</div>
                <div class="whitespace-pre-wrap text-sm font-medium text-slate-800">${escH(pg.content || '')}</div>
              </div>`).join('');
          }
        }
        document.getElementById('v500-free-browse-modal')?.classList.remove('hidden');
      }
    });
  })();
  