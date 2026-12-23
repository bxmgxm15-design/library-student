
  (function fixOrderBugClicksStudent() {
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      // 1. Close Wrong Answers Bank modal (was ORDER BUG)
      if (t.closest('#btn-close-wrong-bank')) {
        document.getElementById('wrong-bank-modal')?.classList.add('hidden');
        return;
      }
      // 2. Clear Wrong Answers Bank (was ORDER BUG)
      if (t.closest('#btn-clear-wrong-bank')) {
        const cwBtn = t.closest('#btn-clear-wrong-bank');
        if (cwBtn.getAttribute('data-armed') !== '1') {
          cwBtn.setAttribute('data-armed', '1');
          const origTxt = cwBtn.textContent;
          cwBtn.setAttribute('data-orig-txt', origTxt);
          cwBtn.textContent = 'تأكيد مسح بنك الأخطاء؟';
          setTimeout(() => { if (cwBtn.getAttribute('data-armed') === '1') { cwBtn.removeAttribute('data-armed'); cwBtn.textContent = origTxt; } }, 4500);
          return;
        }
        cwBtn.removeAttribute('data-armed');
        if (cwBtn.getAttribute('data-orig-txt')) cwBtn.textContent = cwBtn.getAttribute('data-orig-txt');
        {
          try { localStorage.setItem('nursing_wrong_bank_v1', '[]'); } catch {}
          if (typeof window.renderWrongBank === 'function') window.renderWrongBank();
          const list = document.getElementById('wrong-bank-list');
          if (list) list.innerHTML = '<p class="text-center text-slate-400 font-bold py-6">تم مسح بنك الأخطاء بنجاح.</p>';
          const badge = document.getElementById('wrong-bank-count-badge');
          if (badge) badge.textContent = '0';
        }
        return;
      }
      // 3. Close Welcome Activation modal (was ORDER BUG)
      if (t.closest('#btn-close-welcome-activate')) {
        document.getElementById('welcome-activate-modal')?.classList.add('hidden');
        return;
      }
      // 4. Close student nav menu whenever ANY button inside it is clicked
      if (t.closest('#student-nav-menu button')) {
        setTimeout(() => document.getElementById('student-nav-menu')?.classList.add('hidden'), 10);
      }
    });
  })();
  