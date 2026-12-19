
  (function(){
    function showToast(msg) {
      const el = document.getElementById('v260-instant-toast');
      if (!el) return;
      el.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(window.__v260ToastTimer);
      window.__v260ToastTimer = setTimeout(() => el.classList.add('hidden'), 1900);
    }

    function closeAllModalsExceptChangelog() {
      document.querySelectorAll('.fixed.inset-0').forEach(el => {
        if (el.id === 'student-changelog-modal' || el.id === 'v25-anti-leak-wm') return;
        if (!el.classList.contains('hidden')) {
          el.classList.add('hidden');
        }
      });
      document.getElementById('student-nav-menu')?.classList.add('hidden');
    }

    function goHomeClean() {
      closeAllModalsExceptChangelog();
      ['view-courses', 'view-tools', 'view-notifications', 'view-designer'].forEach(id => {
        document.getElementById(id)?.classList.add('hidden');
      });
      const home = document.getElementById('view-home');
      if (home) home.classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function resolveTaskDestFast(text) {
      const t = String(text || '').toLowerCase();
      if (t.includes('اختبار تجريبي') || t.includes('امتحان تجريبي') || t.includes('محاكاة امتحان') || t.includes('اختبار شامل') || t.includes('اجتياز اختبار') || t.includes('اختبار نهائي')) {
        return {
          label: 'الاختبار التجريبي',
          go: () => {
            document.getElementById('btn-nav-tools')?.click();
            setTimeout(() => {
              const tab = document.querySelector('[data-tool-tab="mock"]');
              if (tab) tab.click();
            }, 80);
          }
        };
      }
      if (t.includes('اختبار سريع') || t.includes('كويز') || t.includes('سؤال امتحاني')) {
        return { label: 'اختبار سريع مخصص', go: () => document.getElementById('btn-nav-custom-quiz')?.click() || document.getElementById('btn-nav-10m-rand')?.click() };
      }
      if (t.includes('بطاق') || t.includes('فلاش')) {
        return { label: 'بطاقات المراجعة', go: () => { document.getElementById('btn-nav-tools')?.click(); setTimeout(() => document.querySelector('[data-tool-tab="flashcards"]')?.click(), 80); } };
      }
      if (t.includes('قاموس') || t.includes('مصطلح')) {
        return { label: 'القاموس الطبي', go: () => { document.getElementById('btn-nav-tools')?.click(); setTimeout(() => document.querySelector('[data-tool-tab="glossary"]')?.click(), 80); } };
      }
      if (t.includes('اختصار')) return { label: 'الاختصارات الطبية', go: () => document.getElementById('btn-nav-abbr')?.click() };
      if (t.includes('مخبر') || t.includes('تحاليل') || t.includes('تحليل') || t.includes('قيمة')) return { label: 'القيم المخبرية', go: () => document.getElementById('btn-nav-labs')?.click() };
      if (t.includes('حالة سرير') || t.includes('قصة سرير') || t.includes('حالات')) return { label: 'الحالات السريرية', go: () => document.getElementById('btn-nav-cases')?.click() };
      if (t.includes('دواء') || t.includes('أدوية') || t.includes('إسعاف')) return { label: 'الأدوية الإسعافية', go: () => document.getElementById('btn-nav-emg-meds')?.click() };
      if (t.includes('مهار')) return { label: 'المهارات السريرية', go: () => document.getElementById('btn-nav-skills')?.click() };
      if (t.includes('apgar') || t.includes('وليد')) return { label: 'مقياس APGAR', go: () => document.getElementById('btn-nav-apgar')?.click() };
      if (t.includes('ملاحظ')) return { label: 'ملاحظاتي الخاصة', go: () => document.getElementById('btn-nav-notes')?.click() };
      if (t.includes('أخطاء') || t.includes('خطأ')) return { label: 'بنك أخطائي', go: () => document.getElementById('btn-open-wrong-bank')?.click() };
      if (t.includes('24 ساع') || t.includes('مراجعة سريعة')) return { label: 'مراجعة آخر 24 ساعة', go: () => document.getElementById('btn-nav-cram')?.click() };
      if (t.includes('دليل') || t.includes('جيب') || t.includes('gcs')) return { label: 'أدلة الجيب و GCS', go: () => document.getElementById('btn-nav-pocket')?.click() };
      if (t.includes('مجتمع')) return { label: 'المجتمعات الدراسية', go: () => document.getElementById('btn-nav-communities')?.click() };
      if (t.includes('صديق') || t.includes('أصدقاء')) return { label: 'إنجازات الأصدقاء', go: () => document.getElementById('btn-nav-friends-feed')?.click() };
      if (t.includes('عشوائي') || t.includes('سؤال')) return { label: 'سؤال عشوائي', go: () => document.getElementById('btn-nav-10m-rand')?.click() };
      return { label: 'السنوات الدراسية', go: () => document.getElementById('btn-nav-courses')?.click() };
    }

    // Intercept task clicks in CAPTURE phase so tapping ANY task goes IMMEDIATELY to its target!
    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;

      // Global Home button in header or inside any modal
      if (t.closest('#btn-header-home-icon') || t.closest('[data-v260-go-home]')) {
        e.preventDefault();
        goHomeClean();
        return;
      }

      // Open / close More Hub modal
      if (t.closest('#btn-home-go-more')) {
        document.getElementById('v260-more-hub-modal')?.classList.remove('hidden');
        return;
      }
      if (t.closest('#btn-close-v260-more')) {
        document.getElementById('v260-more-hub-modal')?.classList.add('hidden');
        return;
      }

      // Quick trigger buttons inside More Hub modal
      const trig = t.closest('[data-v260-trigger]');
      if (trig) {
        const sel = trig.dataset.v260Trigger;
        document.getElementById('v260-more-hub-modal')?.classList.add('hidden');
        const target = document.querySelector(sel);
        if (target) {
          if (sel === '#btn-nav-notifs' || sel === '#btn-nav-designer') {
            document.getElementById('view-home')?.classList.add('hidden');
          }
          target.click();
        }
        return;
      }

      // Instant Task Redirect (skip blocking confirmation modal when tapping a task row)
      const taskRow = t.closest('#stu-tasks-list > div, #stu-tasks-list > button, #v259-home-tasks-list [data-v259-ht-item]');
      if (taskRow) {
        // Allow checkboxes/inputs to toggle completion normally without redirecting
        if (t.closest('input[type="checkbox"], [data-task-toggle], .stu-task-check')) return;
        const txt = (taskRow.textContent || '').replace(/\s+/g, ' ').trim();
        if (txt.length >= 4) {
          e.preventDefault();
          e.stopPropagation();
          const dest = resolveTaskDestFast(txt);
          closeAllModalsExceptChangelog();
          document.getElementById('view-home')?.classList.add('hidden');
          try { dest.go(); } catch {}
          showToast('🚀 جارٍ فتح: ' + dest.label);
        }
      }
    }, true);

    // Ensure every modal header has a crisp 🏠 Home button
    function injectModalHomeButtons() {
      document.querySelectorAll('.fixed.inset-0').forEach(modal => {
        if (modal.id === 'student-changelog-modal' || modal.id === 'v25-anti-leak-wm' || modal.id === 'v260-more-hub-modal') return;
        if (modal.dataset.v260HomeAdded === '1') return;
        const closeBtn = modal.querySelector('button[id^="btn-close-"], button[aria-label*="إغلاق"]');
        if (!closeBtn || !closeBtn.parentElement) return;
        if (modal.querySelector('[data-v260-go-home]')) { modal.dataset.v260HomeAdded = '1'; return; }
        const hBtn = document.createElement('button');
        hBtn.type = 'button';
        hBtn.setAttribute('data-v260-go-home', '1');
        hBtn.title = 'العودة للرئيسية';
        hBtn.setAttribute('aria-label', 'العودة للرئيسية');
        hBtn.className = 'v260-modal-home-btn';
        hBtn.textContent = '🏠';
        closeBtn.parentElement.insertBefore(hBtn, closeBtn);
        modal.dataset.v260HomeAdded = '1';
      });
    }

    function init() {
      injectModalHomeButtons();
      if (window.lucide && typeof lucide.createIcons === 'function') {
        try { lucide.createIcons(); } catch {}
      }
      // Re-run whenever new dynamic modals appear
      setTimeout(injectModalHomeButtons, 800);
      setTimeout(injectModalHomeButtons, 2500);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();
  