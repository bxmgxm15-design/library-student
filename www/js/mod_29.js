
  (function(){
    const EMOJI_KEY = 'nursing_avatar_emoji_v1';
    const PHOTO_KEY = 'nursing_avatar_photo_v1';

    function getMyDevId() {
      try { return localStorage.getItem('nursing_device_id_v1') || localStorage.getItem('nursing_student_device_id') || ''; } catch { return ''; }
    }
    function getMyName() {
      const inp = document.getElementById('prof-fullname');
      if (inp && inp.value && inp.value.trim()) return inp.value.trim();
      try {
        for (const k of ['nursing_student_profile_v1', 'nursing_student_profile', 'student_profile']) {
          const raw = localStorage.getItem(k);
          if (!raw) continue;
          const obj = JSON.parse(raw);
          const nm = obj && (obj.fullName || obj.name || obj.studentName);
          if (nm) return String(nm).trim();
        }
      } catch {}
      return 'طالب التمريض';
    }
    function getMyYear() {
      const sel = document.getElementById('prof-year');
      if (sel && sel.value) return sel.value;
      try {
        const raw = localStorage.getItem('nursing_student_profile_v1') || localStorage.getItem('nursing_student_profile');
        if (raw) { const o = JSON.parse(raw); if (o && o.year) return o.year; }
      } catch {}
      return '';
    }
    function getMySid() {
      try { return localStorage.getItem('nursing_student_id_v1') || 'NRS-100000'; } catch { return 'NRS-100000'; }
    }

    function renderMyAvatarEverywhere() {
      const photo = (() => { try { return localStorage.getItem(PHOTO_KEY) || ''; } catch { return ''; } })();
      const emoji = (() => { try { return localStorage.getItem(EMOJI_KEY) || ''; } catch { return ''; } })();
      const initial = (getMyName().charAt(0) || 'م');
      ['v25-greeting-avatar', 'v256-prof-avatar-preview'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        if (photo) {
          el.innerHTML = `<img src="${photo}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:9999px;" />`;
        } else {
          el.textContent = emoji || initial;
        }
      });
    }

    function syncPublicProfile() {
      const devId = getMyDevId();
      const fullName = getMyName();
      if (!devId || !fullName || fullName === 'طالب التمريض') return;
      const payload = {
        fullName,
        studentId: getMySid(),
        year: getMyYear(),
        avatarEmoji: (() => { try { return localStorage.getItem(EMOJI_KEY) || ''; } catch { return ''; } })(),
        avatarPhoto: (() => { try { return localStorage.getItem(PHOTO_KEY) || ''; } catch { return ''; } })(),
        isOnline: document.visibilityState !== 'hidden',
        lastSeen: Date.now(),
        updatedAt: Date.now()
      };
      try {
        if (typeof firestoreDb !== 'undefined' && firestoreDb) {
          firestoreDb.collection('public_profiles').doc(devId).set(payload, { merge: true }).catch(() => {});
          firestoreDb.collection('student_profiles').doc(devId).set({
            avatarEmoji: payload.avatarEmoji,
            avatarPhoto: payload.avatarPhoto
          }, { merge: true }).catch(() => {});
        }
      } catch {}
    }

    // Compress uploaded image client-side to 112x112 JPEG (~5-10 KB, 100% Spark-free!)
    function compressAvatarFile(file, cb) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const cv = document.createElement('canvas');
          const size = 112;
          cv.width = size; cv.height = size;
          const ctx = cv.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          const dataUrl = cv.toDataURL('image/jpeg', 0.72);
          cb(dataUrl);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }

    document.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'v256-avatar-file' && e.target.files && e.target.files[0]) {
        compressAvatarFile(e.target.files[0], (dataUrl) => {
          try { localStorage.setItem(PHOTO_KEY, dataUrl); } catch {}
          renderMyAvatarEverywhere();
          syncPublicProfile();
          if (typeof window.v25FireConfetti === 'function') window.v25FireConfetti();
        });
      }
    });

    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      const em = t.closest('#v256-emoji-picker button[data-emoji]');
      if (em) {
        try {
          localStorage.setItem(EMOJI_KEY, em.dataset.emoji);
          localStorage.removeItem(PHOTO_KEY);
        } catch {}
        renderMyAvatarEverywhere();
        syncPublicProfile();
        return;
      }
      if (t.closest('#btn-v256-clear-avatar')) {
        try { localStorage.removeItem(PHOTO_KEY); localStorage.removeItem(EMOJI_KEY); } catch {}
        renderMyAvatarEverywhere();
        syncPublicProfile();
        return;
      }
      if (t.closest('#btn-v257-save-profile-look')) {
        // Save ONLY visual profile customizations (avatar, emoji, frame, theme) — NEVER touches the 1-year account lock!
        renderMyAvatarEverywhere();
        syncPublicProfile();
        const msg = document.getElementById('v257-save-look-msg');
        if (msg) {
          msg.textContent = 'تم حفظ تعديلات البروفايل بنجاح ومزامنتها ✅';
          msg.classList.remove('hidden');
          setTimeout(() => msg.classList.add('hidden'), 2600);
        }
        if (typeof window.v25FireConfetti === 'function') window.v25FireConfetti();
        if (typeof window.v25Sfx === 'function') setTimeout(() => window.v25Sfx('complete'), 0);
      }
    });

    function init() {
      renderMyAvatarEverywhere();
      setTimeout(syncPublicProfile, 2200);
      setInterval(() => { if (document.visibilityState === 'visible') syncPublicProfile(); }, 90 * 1000);
      const setOfflinePub = () => {
        const dId = getMyDevId(); if (!dId) return;
        try { if (typeof firestoreDb !== 'undefined' && firestoreDb) firestoreDb.collection('public_profiles').doc(dId).set({ isOnline: false, lastSeen: Date.now() }, { merge: true }).catch(() => {}); } catch {}
      };
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') setOfflinePub(); else syncPublicProfile(); });
      window.addEventListener('pagehide', setOfflinePub);
      window.addEventListener('beforeunload', setOfflinePub);
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        try { window.lucide.createIcons(); } catch {}
      }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();
  