
(function () {
  'use strict';
  let workerUrl = '';
  let lastSubSig = '';
  let lastSubAttempt = 0;

  function cleanTopic(raw) {
    return String(raw || '').trim().replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 60);
  }

  function getStudentTopics() {
    const topics = ['all_students'];
    try {
      const fac = cleanTopic(
        localStorage.getItem('nursing_selected_faculty_v1') ||
        localStorage.getItem('maktabati_active_fac') ||
        (window.currentUserProfile && window.currentUserProfile.faculty) ||
        ''
      );
      if (fac) topics.push('fac_' + fac);
      const yr = cleanTopic(
        localStorage.getItem('nursing_selected_year_v1') ||
        (window.currentUserProfile && window.currentUserProfile.year) ||
        ''
      );
      if (fac && yr) topics.push('fac_' + fac + '_y' + yr);
      if (window.__myAmbassador || localStorage.getItem('maktabati_is_ambassador') === '1') {
        topics.push('role_ambassadors');
      }
      if (window.__activeReviewer || localStorage.getItem('maktabati_is_reviewer') === '1') {
        topics.push('role_reviewers');
      }
    } catch {}
    return [...new Set(topics)];
  }

  async function syncTopicsWithWorker(force) {
    if (!workerUrl) return;
    let token = '';
    try { token = localStorage.getItem('nursing_fcm_token_v1') || ''; } catch {}
    if (!token || token.length < 20) return;

    const topics = getStudentTopics();
    const sig = workerUrl + '|' + token.slice(-16) + '|' + topics.join(',');
    const now = Date.now();
    if (!force && sig === lastSubSig && (now - lastSubAttempt) < 3600000) return;
    try {
      if (!force && localStorage.getItem('maktabati_fcm_sub_sig') === sig) {
        lastSubSig = sig;
        return;
      }
    } catch {}

    lastSubAttempt = now;
    try {
      const res = await fetch(workerUrl.replace(/\/+$/, '') + '/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, topics })
      });
      if (res.ok) {
        lastSubSig = sig;
        try { localStorage.setItem('maktabati_fcm_sub_sig', sig); } catch {}
      }
    } catch {}
  }

  function loadWorkerConfig() {
    try {
      const cached = localStorage.getItem('maktabati_fcm_worker_url') || '';
      if (cached && /^https:\/\//.test(cached)) workerUrl = cached;
    } catch {}
    try {
      const db = (typeof firestoreDb !== 'undefined' && firestoreDb) || (window.firebase && firebase.firestore ? firebase.firestore() : null);
      if (!db) return;
      db.collection('app_config').doc('push_worker').onSnapshot((snap) => {
        if (!snap || !snap.exists) return;
        const d = snap.data() || {};
        const u = String(d.workerUrl || '').trim().replace(/\/+$/, '');
        if (/^https:\/\//.test(u)) {
          workerUrl = u;
          window.MAKTABATI_FCM_WORKER_URL = u;
          try { localStorage.setItem('maktabati_fcm_worker_url', u); } catch {}
          syncTopicsWithWorker(false);
        }
      }, () => {});
    } catch {}
  }

  // Expose helper so manual token registration or branch change can trigger topic sync
  window.__v670SyncFcmTopics = () => syncTopicsWithWorker(true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(loadWorkerConfig, 1500);
      setTimeout(() => syncTopicsWithWorker(false), 4500);
    });
  } else {
    setTimeout(loadWorkerConfig, 1500);
    setTimeout(() => syncTopicsWithWorker(false), 4500);
  }
  setInterval(() => syncTopicsWithWorker(false), 180000);
})();
