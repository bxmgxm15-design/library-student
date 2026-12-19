
  (function(){
    const SFX_KEY = 'nursing_sfx_enabled_v1';
    let audioCtx = null;
    let correctStreak = 0;
    let toastTimer = null;

    function isSfxOn() {
      try {
        const v = localStorage.getItem(SFX_KEY);
        return v === null ? true : v === '1';
      } catch { return true; }
    }
    function setSfxOn(on) {
      try { localStorage.setItem(SFX_KEY, on ? '1' : '0'); } catch {}
      const btn = document.getElementById('btn-v25-sfx-toggle');
      if (btn) btn.textContent = on ? '🔊' : '🔇';
    }
    function ensureCtx() {
      if (!isSfxOn()) return null;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        return audioCtx;
      } catch { return null; }
    }
    function tone(freq, dur, type, gainVal, delay) {
      const ctx = ensureCtx(); if (!ctx) return;
      try {
        const t0 = ctx.currentTime + (delay || 0);
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(gainVal || 0.08, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(t0); osc.stop(t0 + dur + 0.02);
      } catch {}
    }

    function showToast(msg, isWrong) {
      const el = document.getElementById('v252-combo-toast');
      if (!el) return;
      el.textContent = msg;
      el.classList.toggle('wrong', !!isWrong);
      el.classList.add('show');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove('show'), 1750);
    }

    window.v25Sfx = function(kind, streak) {
      if (kind === 'open') {
        tone(523.25, 0.16, 'sine', 0.055, 0);
        tone(659.25, 0.18, 'sine', 0.055, 0.09);
        tone(783.99, 0.24, 'sine', 0.06, 0.18);
      } else if (kind === 'click') {
        tone(680, 0.055, 'triangle', 0.04, 0);
      } else if (kind === 'nav') {
        tone(440, 0.09, 'sine', 0.038, 0);
        tone(587.33, 0.12, 'sine', 0.04, 0.05);
      } else if (kind === 'complete') {
        tone(523.25, 0.14, 'triangle', 0.075, 0);
        tone(659.25, 0.14, 'triangle', 0.075, 0.08);
        tone(783.99, 0.16, 'triangle', 0.075, 0.16);
        tone(1046.5, 0.32, 'sine', 0.085, 0.24);
      } else if (kind === 'correct') {
        const s = Math.min(8, Math.max(1, streak || 1));
        const base = 523.25 * Math.pow(1.06, s - 1);
        tone(base, 0.11, 'sine', 0.07, 0);
        tone(base * 1.25, 0.18, 'triangle', 0.075, 0.07);
        if (s >= 2) {
          showToast(`🔥 ${s} إجابات صحيحة متتالية!`, false);
        }
        if (s >= 3 && typeof window.v25FireConfetti === 'function') window.v25FireConfetti();
      } else if (kind === 'wrong') {
        tone(280, 0.14, 'sawtooth', 0.045, 0);
        tone(210, 0.22, 'sawtooth', 0.045, 0.1);
        showToast('إجابة غير صحيحة — حاول مجدداً', true);
      }
    };

    // Pin #student-years-bar STRICTLY on main screen (#view-courses) ONLY
    function syncYearsBarVisibility() {
      const bar = document.getElementById('student-years-bar');
      const courses = document.getElementById('view-courses');
      if (!bar || !courses) return;
      const isMain = !courses.classList.contains('hidden') && courses.style.display !== 'none';
      bar.classList.toggle('v252-hidden-bar', !isMain);
    }

    function observeViewsAndModals() {
      // Watch main view visibility for pinned years bar
      const courses = document.getElementById('view-courses');
      if (courses) {
        new MutationObserver(syncYearsBarVisibility).observe(courses, { attributes: true, attributeFilter: ['class', 'style'] });
      }
      // Watch modals opening for gentle transition sound
      document.querySelectorAll('div[id$="-modal"]').forEach(m => {
        let wasHidden = m.classList.contains('hidden');
        new MutationObserver(() => {
          const isHidden = m.classList.contains('hidden');
          if (wasHidden && !isHidden) window.v25Sfx('nav');
          wasHidden = isHidden;
        }).observe(m, { attributes: true, attributeFilter: ['class'] });
      });
    }

    // Non-blocking bubble-phase audio feedback so EVERY button responds instantaneously!
    let openedChimePlayed = false;
    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;

      if (t.closest('#btn-v25-sfx-toggle')) {
        const next = !isSfxOn();
        setSfxOn(next);
        if (next) setTimeout(() => window.v25Sfx('click'), 0);
        return;
      }

      const btn = t.closest('button');
      if (btn && !btn.disabled) {
        const isClaim = btn.matches('[data-claim-task], .btn-claim-task');
        setTimeout(() => {
          if (!openedChimePlayed) { openedChimePlayed = true; ensureCtx(); }
          window.v25Sfx(isClaim ? 'complete' : 'click');
        }, 0);
      }

      // Auto-detect quiz / clinical case right vs wrong feedback asynchronously
      const optEl = t.closest('[data-case-opt], .quiz-opt, [data-opt-idx], [data-ans-idx]');
      if (optEl) {
        setTimeout(() => {
          const cls = (optEl.className || '').toLowerCase();
          if (cls.includes('emerald') || cls.includes('green') || cls.includes('correct') || optEl.dataset.correct === '1') {
            correctStreak++;
            window.v25Sfx('correct', correctStreak);
          } else if (cls.includes('rose') || cls.includes('red') || cls.includes('wrong') || optEl.dataset.wrong === '1') {
            correctStreak = 0;
            optEl.classList.remove('v252-shake');
            void optEl.offsetWidth;
            optEl.classList.add('v252-shake');
            window.v25Sfx('wrong');
          }
        }, 45);
      }
    }, false);

    function init() {
      setSfxOn(isSfxOn());
      syncYearsBarVisibility();
      observeViewsAndModals();
      const card = document.getElementById('v25-greeting-card');
      if (card) card.classList.add('v252-open-anim');
      // Try playing subtle open chime immediately (browsers may require first tap)
      setTimeout(() => { if (!openedChimePlayed) window.v25Sfx('open'); }, 150);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();
  