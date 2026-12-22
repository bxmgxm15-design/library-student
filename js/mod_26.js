
  (function(){
    const PIN = '11223366';
    function checkEntry() {
      const inp = document.getElementById('admin-v2-entry-pin');
      const err = document.getElementById('admin-v2-entry-err');
      if (String(inp?.value || '').trim() === PIN) {
        if (err) err.classList.add('hidden');
        document.getElementById('admin-v2-entry-lock')?.classList.add('hidden');
        if (inp) inp.value = '';
      } else {
        if (err) err.classList.remove('hidden');
        if (inp) { inp.value = ''; inp.focus(); }
      }
    }
    function showEntryLock() {
      const ov = document.getElementById('admin-v2-entry-lock');
      const inp = document.getElementById('admin-v2-entry-pin');
      const err = document.getElementById('admin-v2-entry-err');
      if (err) err.classList.add('hidden');
      if (inp) inp.value = '';
      if (ov) ov.classList.remove('hidden');
      setTimeout(() => inp?.focus(), 60);
    }
    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('#btn-admin-v2-entry-go')) {
        e.preventDefault(); e.stopPropagation();
        checkEntry();
      } else if (t.closest('#btn-lock-admin-app')) {
        showEntryLock();
      }
    }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target && e.target.id === 'admin-v2-entry-pin') {
        e.preventDefault();
        checkEntry();
      }
    }, true);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showEntryLock);
    else showEntryLock();
  })();
  