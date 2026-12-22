
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('.btn-adm-toggle-pwd')) {
      const btn = t.closest('.btn-adm-toggle-pwd');
      const span = btn.parentElement?.querySelector('.adm-pwd-cell');
      if (!span) return;
      const shown = span.textContent !== '••••••';
      span.textContent = shown ? '••••••' : (span.getAttribute('data-pwd-val') || '');
      btn.textContent = shown ? 'إظهار' : 'إخفاء';
    } else if (t.closest('.btn-adm-copy-pwd')) {
      const btn = t.closest('.btn-adm-copy-pwd');
      const val = btn.getAttribute('data-copy-pwd') || '';
      if (!val) return;
      try { navigator.clipboard.writeText(val); } catch {}
      btn.textContent = '✓';
      setTimeout(() => { btn.textContent = 'نسخ'; }, 1000);
    }
  });
  