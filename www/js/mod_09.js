
  (function(){
    function parseCsvLine(line) {
      const sep = line.includes(';') && !line.includes(',') ? ';' : ',';
      const out = [];
      let cur = '', inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') { inQ = !inQ; continue; }
        if (ch === sep && !inQ) { out.push(cur.trim()); cur = ''; continue; }
        cur += ch;
      }
      out.push(cur.trim());
      return out;
    }
    document.addEventListener('click', (e) => {
      if (e.target.closest('#btn-import-csv-qa')) {
        document.getElementById('admin-csv-import-modal')?.classList.remove('hidden');
      } else if (e.target.closest('#btn-close-csv-import')) {
        document.getElementById('admin-csv-import-modal')?.classList.add('hidden');
      } else if (e.target.closest('#btn-run-csv-import')) {
        const txt = (document.getElementById('csv-qa-textarea')?.value || '').trim();
        if (!txt) return;
        const lines = txt.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        let added = 0;
        if (typeof state !== 'undefined' && Array.isArray(state.draftQA)) {
          lines.forEach(line => {
            const cols = parseCsvLine(line);
            if (cols.length < 5) return;
            const q = cols[0];
            const opts = cols.slice(1, 5);
            const rawIdx = parseInt(cols[5] || '1', 10);
            const correctIndex = (rawIdx >= 1 && rawIdx <= 4) ? rawIdx - 1 : 0;
            if (!q || opts.some(o => !o)) return;
            state.draftQA.push({ question: q, options: opts, correctIndex, page: 1 });
            added++;
          });
          if (typeof renderDraftQA === 'function') renderDraftQA();
          document.getElementById('admin-csv-import-modal')?.classList.add('hidden');
          document.getElementById('csv-qa-textarea').value = '';
          if (typeof showToast === 'function') showToast(`تم استيراد ${added} سؤال بنجاح ✓`);
        }
      }
    });
    document.getElementById('csv-qa-file-input')?.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        const ta = document.getElementById('csv-qa-textarea');
        if (ta) ta.value = String(r.result || '');
      };
      r.readAsText(f, 'utf-8');
    });
  })();
  