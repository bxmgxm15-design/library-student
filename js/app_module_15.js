
  (function(){
    // (1 & 10) Back button returns to main screen (browser + Android Capacitor)
    function closeTopModalOrHome() {
      const openModals = Array.from(document.querySelectorAll('.fixed.inset-0')).filter(el => !el.classList.contains('hidden') && el.id);
      if (openModals.length) {
        const top = openModals[openModals.length - 1];
        top.classList.add('hidden');
        return true;
      }
      const nav = document.getElementById('student-nav-menu');
      if (nav && !nav.classList.contains('hidden')) { nav.classList.add('hidden'); return true; }
      const backBtn = document.getElementById('btn-back-to-subjects');
      if (backBtn && !backBtn.classList.contains('hidden')) { backBtn.click(); return true; }
      return false;
    }
    try {
      history.pushState({ stuHome: true }, '');
      window.addEventListener('popstate', () => {
        if (closeTopModalOrHome()) {
          try { history.pushState({ stuHome: true }, ''); } catch {}
        }
      });
      if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
        window.Capacitor.Plugins.App.addListener('backButton', () => {
          closeTopModalOrHome();
        });
      }
    } catch {}

    // Close code disabled modal
    document.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('#btn-close-code-disabled')) {
        document.getElementById('code-disabled-modal')?.classList.add('hidden');
      }
      // Close bookmarks menu item cleanly & open bookmarks panel
      if (e.target && e.target.closest && e.target.closest('#btn-toggle-bookmarks')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
      }
      // (11) Pediatric weight-based dose calculator inside Nursing Calculators
      if (e.target && e.target.closest && e.target.closest('#btn-calc-ped-dose')) {
        const wt = parseFloat(document.getElementById('dos-wt')?.value || '0');
        const mgkg = parseFloat(document.getElementById('dos-mgkg')?.value || '0');
        const doses = Math.max(1, parseInt(document.getElementById('dos-doses')?.value || '1', 10));
        const res = document.getElementById('dos-result');
        if (!res) return;
        if (!(wt > 0 && mgkg > 0)) {
          res.textContent = 'يرجى إدخال وزن الطفل وقيمة mg/kg/يوم بشكل صحيح.';
          res.classList.remove('hidden');
          return;
        }
        const daily = Math.round(wt * mgkg * 10) / 10;
        const single = Math.round((daily / doses) * 10) / 10;
        res.textContent = `الجرعة اليومية الكلية: ${daily} mg/يوم — الجرعة الواحدة: ${single} mg (كل ${Math.round(24 / doses)} ساعة)`;
        res.classList.remove('hidden');
      }
    });

    // (8) Achievement unlock notification + synced into «إنجازاتي»
    const NOTIF_BADGES_KEY = 'nursing_notified_badges_v1';
    function checkAchievementUnlocks() {
      let prog = {};
      try { prog = JSON.parse(localStorage.getItem('nursing_student_progress_v1') || '{}') || {}; } catch {}
      const solved = Number(prog.totalSolved || prog.solved || 0);
      const correct = Number(prog.totalCorrect || prog.correct || 0);
      const streak = Number(localStorage.getItem('nursing_correct_streak_v1') || '0');
      const badges = [
        { id: 'b_first', title: 'أول خطوة 🎯', ok: solved >= 1 },
        { id: 'b_50', title: 'نشيط تمريضي 🔥', ok: solved >= 50 },
        { id: 'b_100', title: 'بطل المراجعة 🏅', ok: correct >= 100 },
        { id: 'b_streak10', title: 'سلسلة ذكية ⚡', ok: streak >= 10 },
      ];
      let notified = [];
      try { notified = JSON.parse(localStorage.getItem(NOTIF_BADGES_KEY) || '[]') || []; } catch {}
      const newly = [];
      badges.forEach(b => {
        if (b.ok && !notified.includes(b.id)) {
          notified.push(b.id);
          newly.push(b.title);
        }
      });
      if (newly.length) {
        try { localStorage.setItem(NOTIF_BADGES_KEY, JSON.stringify(notified)); } catch {}
        const msg = `🎉 مبروك! أنجزت شارة جديدة: ${newly.join('، ')} — أصبحت متاحة في «إنجازاتي».`;
        try { if (typeof showToast === 'function') showToast(msg); } catch {}
      }
    }
    setInterval(checkAchievementUnlocks, 12000);
    setTimeout(checkAchievementUnlocks, 3000);
  })();
  