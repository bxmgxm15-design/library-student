
  (function(){
    // Subtle dynamic moving anti-leak watermark (student name + ID)
    function initWatermark() {
      if (document.getElementById('v25-anti-leak-wm')) return;
      const wm = document.createElement('div');
      wm.id = 'v25-anti-leak-wm';
      wm.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:99998;overflow:hidden;opacity:0.065;user-select:none;';
      document.body.appendChild(wm);

      function renderWm() {
        let prof = null;
        try { prof = JSON.parse(localStorage.getItem('nursing_student_profile_v1') || 'null'); } catch {}
        const sid = localStorage.getItem('nursing_student_id_v1') || '';
        const name = (prof && prof.fullName) ? prof.fullName : '';
        if (!sid && !name) { wm.innerHTML = ''; return; }
        const label = [name, sid].filter(Boolean).join(' • ');
        const topPct = 12 + Math.floor(Math.random() * 72);
        const rightPct = 6 + Math.floor(Math.random() * 45);
        wm.innerHTML = `<div style="position:absolute;top:${topPct}%;right:${rightPct}%;transform:rotate(-22deg);font-size:13px;font-weight:900;color:#0f172a;white-space:nowrap;font-family:monospace,sans-serif;">${label.replace(/</g,'&lt;')}</div>`;
      }
      renderWm();
      setInterval(renderWm, 25000);
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => setTimeout(initWatermark, 1200));
    } else {
      setTimeout(initWatermark, 1200);
    }
  })();
  