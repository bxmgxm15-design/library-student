
  (function initStudentEnhancementsV6() {
    // 1. Strict ONLINE-ONLY Audio Reader (TTS) guard
    function syncTtsOnlineState() {
      const online = navigator.onLine !== false;
      const navBtn = null;
      const navLbl = null;
      const playBtn = document.getElementById('btn-tts-play');
      const stEl = document.getElementById('tts-status');
      if (navBtn) {
        navBtn.disabled = !online;
        navBtn.classList.toggle('opacity-45', !online);
      }
      if (navLbl) {
        navLbl.textContent = online ? 'القراءة الصوتية' : 'القراءة الصوتية (غير متصل)';
      }
      if (playBtn) {
        playBtn.disabled = !online;
        playBtn.classList.toggle('opacity-45', !online);
      }
      if (!online) {
        
        if (stEl) stEl.textContent = 'القارئ الصوتي غير متاح بدون اتصال بالإنترنت.';
      }
    }
    syncTtsOnlineState();
    window.addEventListener('online', syncTtsOnlineState);
    window.addEventListener('offline', syncTtsOnlineState);

    // Block opening TTS modal if offline & try Capacitor native TTS when online
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (false) {
        if (navigator.onLine === false) {
          e.preventDefault();
          e.stopPropagation();
          if (typeof showToast === 'function') showToast('القارئ الصوتي متاح فقط عند الاتصال بالإنترنت.');
          return;
        }
      }
      if (t.closest('#btn-tts-play')) {
        if (navigator.onLine === false) {
          e.preventDefault();
          e.stopPropagation();
          const stEl = document.getElementById('tts-status');
          if (stEl) stEl.textContent = 'لا يوجد اتصال بالإنترنت! القارئ غير متاح.';
          return;
        }
        
      }
    }, true);

    // 2. Real-time Announcement Bar from Admin (app_config/announcement)
    function watchAnnouncementBar() {
      if (typeof firestoreDb === 'undefined' || !firestoreDb) {
        setTimeout(watchAnnouncementBar, 1200);
        return;
      }
      firestoreDb.collection('app_config').doc('announcement').get().then((doc) => {
        const data = doc.exists ? (doc.data() || {}) : {};
        let bar = document.getElementById('student-announcement-bar');
        if (!data.enabled || !data.text) {
          if (bar) bar.remove();
          return;
        }
        if (!bar) {
          bar = document.createElement('div');
          bar.id = 'student-announcement-bar';
          bar.className = 'w-full bg-gradient-to-l from-amber-500 to-orange-500 text-white text-xs font-extrabold px-4 py-2 text-center shadow-sm';
          const hdr = document.querySelector('header');
          if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(bar, hdr.nextSibling);
          else document.body.insertBefore(bar, document.body.firstChild);
        }
        bar.textContent = '📢 ' + String(data.text);
      }).catch(() => {});
    }
    watchAnnouncementBar();

    // 3. Interactive GCS Calculator
    function updateGcs() {
      const e = Number(document.getElementById('gcs-eye')?.value || 4);
      const v = Number(document.getElementById('gcs-verbal')?.value || 5);
      const m = Number(document.getElementById('gcs-motor')?.value || 6);
      const sum = e + v + m;
      let sev = 'إصابة خفيفة أو طبيعي';
      if (sum <= 8) sev = 'إصابة شديدة / غيبوبة (≤ 8)';
      else if (sum <= 12) sev = 'إصابة متوسطة (9–12)';
      const out = document.getElementById('pocket-gcs-result');
      if (out) out.textContent = `المجموع: ${sum}/15 — ${sev}`;
    }
    document.addEventListener('change', (e) => {
      if (e.target && ['gcs-eye','gcs-verbal','gcs-motor'].includes(e.target.id)) updateGcs();
    });

    // 4. Open Pocket & Backup modals + Backup Export/Import
    const BACKUP_KEYS = [
      'nursing_student_profile_v1',
      'nursing_saved_accounts_v1',
      'nursing_subject_notes_v1',
      'nursing_wrong_bank_v1',
      'nursing_rank_15d_v2',
      'nursing_streak_v1',
      'nursing_daily_stats_v1',
      'nursing_bookmarks_v1'
    ];
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#btn-nav-pocket')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        updateGcs();
        document.getElementById('student-pocket-modal')?.classList.remove('hidden');
      } else if (t.closest('#btn-nav-backup')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        document.getElementById('student-backup-status')?.classList.add('hidden');
        document.getElementById('student-backup-modal')?.classList.remove('hidden');
      } else if (t.closest('#btn-export-student-backup')) {
        const data = {};
        BACKUP_KEYS.forEach(k => {
          const val = localStorage.getItem(k);
          if (val != null) data[k] = val;
        });
        const blob = new Blob([JSON.stringify({ app: 'مكتبتي', exportedAt: Date.now(), data }, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'my_library_backup_' + new Date().toISOString().slice(0,10) + '.json';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        const stEl = document.getElementById('student-backup-status');
        if (stEl) { stEl.textContent = 'تم تحميل النسخة الاحتياطية بنجاح ✓'; stEl.className = 'text-center text-[11px] font-bold text-emerald-700'; stEl.classList.remove('hidden'); }
      }
    });

    document.addEventListener('change', (e) => {
      if (e.target?.id !== 'input-import-student-backup') return;
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const stEl = document.getElementById('student-backup-status');
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          const payload = parsed.data || {};
          let cnt = 0;
          BACKUP_KEYS.forEach(k => {
            if (typeof payload[k] === 'string') {
              localStorage.setItem(k, payload[k]);
              cnt++;
            }
          });
          if (stEl) { stEl.textContent = `تمت استعادة (${cnt}) عناصر بنجاح! أعد فتح التطبيق لتحديث الشاشة ✓`; stEl.className = 'text-center text-[11px] font-bold text-emerald-700'; stEl.classList.remove('hidden'); }
        } catch {
          if (stEl) { stEl.textContent = 'ملف النسخة الاحتياطية غير صالح.'; stEl.className = 'text-center text-[11px] font-bold text-rose-600'; stEl.classList.remove('hidden'); }
        }
      };
      reader.readAsText(file);
    });
  })();
  