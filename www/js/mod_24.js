
  (function(){
    const DESIGNER_WA = 'https://t.me/librarynurs';
    const ONE_YEAR_MS = 30 * 24 * 60 * 60 * 1000; // 30 days (once per month)
    const BADGE_SVG = `<span class="v23-verified-badge" title="حساب موثّق"><svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#0284c7"/><path d="M8 12.4l2.7 2.7 5.3-5.7" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;

    // Global caches for verified status & studentId
    window.__v23VerifiedByName = {};
    window.__v23VerifiedByDev = {};
    window.__v23StudentsCache = [];

    function esc(v){ return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

    function getDevId() {
      try {
        return localStorage.getItem('nursing_device_id_v1') || localStorage.getItem('nursing_student_device_id') || '';
      } catch { return ''; }
    }

    window.__v665RegisterFacPrefix = function(id, rawPrefix){
      if (!id || !rawPrefix) return;
      const clean = String(rawPrefix).replace(/-+$/g, '').toUpperCase().slice(0, 4);
      if (clean && typeof FACULTY_ID_PREFIX === 'object') FACULTY_ID_PREFIX[id] = clean;
    };
    const FACULTY_ID_PREFIX = {
      nursing: 'NRS', dentistry: 'DNT', pharmacy: 'PHR',
      agri_eng: 'AGE', civil_eng: 'CIV', arch_eng: 'ARC', it_eng: 'ITE', elec_eng: 'ELC',
      science: 'SCI', math: 'MTH', chemistry: 'CHM', physics: 'PHY',
      arabic: 'ARB', law: 'LAW', economics: 'ECN', history: 'HST', geography: 'GEO', philosophy: 'PHL', counseling: 'PSY', english: 'ENG', french: 'FRN',
      med_inst: 'MDI', bus_inst: 'BUS', agri_inst: 'AGI', dental_tech: 'DTC'
    };
    window.__getFacultyIdPrefix = function(facId) {
      return FACULTY_ID_PREFIX[facId] || 'STD';
    };
    function getActiveFacultyForId() {
      try {
        const p = JSON.parse(localStorage.getItem('nursing_student_profile_v1') || '{}') || {};
        return p.faculty || localStorage.getItem('nursing_selected_faculty_v1') || 'nursing';
      } catch { return 'nursing'; }
    }

    function generateStudentId(seed, facultyId) {
      const fid = facultyId || getActiveFacultyForId();
      const prefix = FACULTY_ID_PREFIX[fid] || 'STD';
      const s = String(seed || (Date.now() + '' + Math.random())) + '|' + fid;
      let h = 2166136261 >>> 0;
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }
      const num = String((h % 899999) + 100000);
      return prefix + '-' + num;
    }

    function getMyStudentId() {
      try {
        const fid = getActiveFacultyForId();
        const expectedPrefix = (FACULTY_ID_PREFIX[fid] || 'STD') + '-';
        let sid = localStorage.getItem('nursing_student_id_v1');
        if (!sid || !sid.startsWith(expectedPrefix)) {
          const dev = getDevId() || ('local_' + Date.now());
          sid = generateStudentId(dev, fid);
          localStorage.setItem('nursing_student_id_v1', sid);
        }
        return sid;
      } catch { return 'NRS-100000'; }
    }

    function getMyFollowing() {
      try { return new Set(JSON.parse(localStorage.getItem('nursing_following_ids_v1') || '[]') || []); } catch { return new Set(); }
    }
    function saveMyFollowing(set) {
      try { localStorage.setItem('nursing_following_ids_v1', JSON.stringify(Array.from(set))); } catch {}
      const dev = getDevId();
      if (dev && typeof firestoreDb !== 'undefined' && firestoreDb) {
        firestoreDb.collection('student_profiles').doc(dev).set({
          followingIds: Array.from(set),
          updatedAt: Date.now()
        }, { merge: true }).catch(() => {});
      }
    }

    // Backfill unique studentId for current student (old & new accounts)
    function ensureMyProfileStudentId() {
      const dev = getDevId();
      if (!dev || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      firestoreDb.collection('student_profiles').doc(dev).get().then((doc) => {
        if (!doc.exists) return;
        const d = doc.data() || {};
        const facId = d.faculty || getActiveFacultyForId();
        const expPfx = (FACULTY_ID_PREFIX[facId] || 'STD') + '-';
        if (!d.studentId || !String(d.studentId).startsWith(expPfx)) {
          const sid = generateStudentId(dev, facId);
          try { localStorage.setItem('nursing_student_id_v1', sid); } catch {}
          firestoreDb.collection('student_profiles').doc(dev).set({ studentId: sid }, { merge: true }).catch(() => {});
        } else {
          try { localStorage.setItem('nursing_student_id_v1', String(d.studentId)); } catch {}
        }
        if (d.lastProfileEditAt) {
          try { localStorage.setItem('nursing_last_profile_edit_v1', String(d.lastProfileEditAt)); } catch {}
        }
        if (Array.isArray(d.followingIds)) {
          try { localStorage.setItem('nursing_following_ids_v1', JSON.stringify(d.followingIds)); } catch {}
        }
        updateProfileIdAndLockUI(d);
      }).catch(() => {});
    }

    // Load student directory cache for verified badges & friend search
    let profilesLoadedAt = 0;
    function normAr(s) {
      return String(s || '')
        .toLowerCase()
        .replace(/[\u064B-\u065F\u0670]/g, '')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .replace(/\s+/g, ' ')
        .trim();
    }

    async function loadStudentsDirectory(force) {
      if (!force && Date.now() - profilesLoadedAt < 15000 && window.__v23StudentsCache.length) return window.__v23StudentsCache;
      if (typeof firestoreDb === 'undefined' || !firestoreDb) return window.__v23StudentsCache;

      const blockedIds = new Set();
      const blockedNames = new Set();
      const byDev = new Map();

      const markBlocked = (devId, d) => {
        if (devId) blockedIds.add(String(devId));
        if (d) {
          if (d.deviceId) blockedIds.add(String(d.deviceId));
          const nm = normAr(d.fullName || d.name || '');
          if (nm) blockedNames.add(nm);
        }
      };

      const isInactiveDoc = (d) => {
        if (!d) return false;
        return Boolean(
          d.banned === true ||
          d.deleted === true ||
          d.disabled === true ||
          d.archivedByAdmin === true ||
          d.isDeleted === true ||
          d.status === 'banned' ||
          d.status === 'deleted'
        );
      };

      const now = Date.now();
      const ingest = (devId, d) => {
        if (!devId || !d) return;
        const idStr = String(devId);
        if (isInactiveDoc(d)) { markBlocked(idStr, d); byDev.delete(idStr); return; }
        const fullName = String(d.fullName || d.name || d.authorName || '').trim();
        if (!fullName) return;
        const prev = byDev.get(idStr) || {};
        const sid = String(d.studentId || prev.studentId || generateStudentId(idStr, d.faculty || prev.faculty || 'nursing'));
        const verified = !!(d.verified || prev.verified);
        const lastSeen = Math.max(Number(d.lastSeen || 0), Number(prev.lastSeen || 0));
        const isOnlineFlag = (d.isOnline === true) || (prev.isOnlineFlag === true && d.isOnline !== false);
        const online = !!isOnlineFlag && (now - lastSeen) < 5 * 60 * 1000;
        window.__v23VerifiedByDev[idStr] = verified;
        window.__v23VerifiedByName[normAr(fullName)] = verified;
        window.__v23VerifiedByName[fullName.toLowerCase()] = verified;
        byDev.set(idStr, {
          devId: idStr,
          fullName,
          studentId: sid,
          year: d.year || prev.year || '',
          verified,
          avatarEmoji: d.avatarEmoji || prev.avatarEmoji || '',
          avatarPhoto: d.avatarPhoto || prev.avatarPhoto || '',
          lastSeen,
          isOnlineFlag,
          online
        });
      };

      // 0) Fetch deleted_accounts FIRST so deleted users are strictly hidden
      try {
        const delSnap = await firestoreDb.collection('deleted_accounts').limit(500).get();
        delSnap.forEach((doc) => markBlocked(doc.id, doc.data() || {}));
      } catch {}

      // 1) Primary: public_profiles (privacy-safe, readable by all students, contains avatars & presence)
      try {
        const snap = await firestoreDb.collection('public_profiles').limit(400).get();
        snap.forEach((doc) => ingest(doc.id, doc.data()));
      } catch {}

      // 2) Enrich & check banned/disabled flags from student_profiles
      try {
        const snap = await firestoreDb.collection('student_profiles').limit(400).get();
        snap.forEach((doc) => ingest(doc.id, doc.data()));
      } catch {}

      // 3) Fallback/enrich: weekly_leaderboard & rank_hall_of_fame & social_posts
      for (const coll of ['weekly_leaderboard', 'rank_hall_of_fame']) {
        try {
          const snap = await firestoreDb.collection(coll).limit(200).get();
          snap.forEach((doc) => {
            const d = doc.data() || {};
            ingest(d.deviceId || doc.id, d);
          });
        } catch {}
      }
      try {
        const snap = await firestoreDb.collection('social_posts').limit(200).get();
        snap.forEach((doc) => {
          const d = doc.data() || {};
          if (d.deviceId && (d.authorName || d.fullName)) {
            ingest(d.deviceId, { fullName: d.authorName || d.fullName, year: d.year, verified: d.verified, studentId: d.studentId, avatarEmoji: d.avatarEmoji, avatarPhoto: d.avatarPhoto, isOnline: d.isOnline, lastSeen: d.lastSeen });
          }
        });
      } catch {}

      // Strictly filter out any deleted or banned account
      const rows = Array.from(byDev.values()).filter(r => {
        if (blockedIds.has(r.devId)) return false;
        if (blockedNames.has(normAr(r.fullName)) && blockedIds.size > 0 && !byDev.get(r.devId)?.online) return false;
        return true;
      });
      window.__v23StudentsCache = rows;
      profilesLoadedAt = Date.now();
      decorateVerifiedBadges();
      return rows;
    }

    // Decorate verified badges in Communities, Friends Feed, and Private Chat
    function decorateVerifiedBadges() {
      const targets = [
        '#comm-messages-list .font-black, #comm-messages-list .font-extrabold',
        '#soc-feed-list .font-black, #soc-feed-list .font-extrabold',
        '#soc-room-peer-name',
        '#soc-panel-chats .font-black, #soc-panel-chats .font-extrabold',
        '#soc-room-messages .font-black'
      ];
      targets.forEach((sel) => {
        document.querySelectorAll(sel).forEach((el) => {
          if (el.getAttribute('data-v23-badged') === '1') return;
          const txt = (el.textContent || '').trim().replace(/\s+/g, ' ').toLowerCase();
          if (!txt || txt.length < 3 || txt.length > 60) return;
          let isVer = window.__v23VerifiedByName[txt];
          if (isVer === undefined) {
            // Try partial match for "name • time" style labels
            const firstPart = txt.split('•')[0].split('-')[0].trim();
            if (window.__v23VerifiedByName[firstPart]) isVer = true;
          }
          if (isVer) {
            el.insertAdjacentHTML('beforeend', BADGE_SVG);
            el.setAttribute('data-v23-badged', '1');
          }
        });
      });
    }

    // Watch DOM changes in social, communities, and chat lists to attach verified badges immediately
    function startBadgeObserver() {
      const ids = ['comm-messages-list', 'soc-feed-list', 'soc-room-peer-name', 'soc-panel-chats', 'soc-room-messages'];
      const obs = new MutationObserver(() => {
        clearTimeout(window.__v23BadgeT);
        window.__v23BadgeT = setTimeout(decorateVerifiedBadges, 80);
      });
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el) obs.observe(el, { childList: true, subtree: true, characterData: true });
      });
    }

    // Render Unique ID Card + Once-Per-Year Edit Lock inside #student-profile-modal
    function updateProfileIdAndLockUI(profileData) {
      const form = document.getElementById('student-profile-form');
      if (!form) return;
      const sid = (profileData && profileData.studentId) ? String(profileData.studentId) : getMyStudentId();

      // 1) Student ID Box
      let idBox = document.getElementById('v23-student-id-box');
      if (!idBox) {
        idBox = document.createElement('div');
        idBox.id = 'v23-student-id-box';
        idBox.className = 'mb-3 p-3 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-between gap-2 text-xs';
        form.insertBefore(idBox, form.firstChild);
      }
      idBox.innerHTML = `
        <div>
          <div class="text-[10px] font-bold text-sky-700">معرّف الطالب الفريد (ID)</div>
          <div class="font-mono text-sm font-black text-sky-900" dir="ltr">${esc(sid)}</div>
        </div>
        <button type="button" id="btn-v23-copy-id" class="px-3 py-1.5 rounded-xl bg-white border border-sky-300 text-sky-800 font-black hover:bg-sky-100 shrink-0">نسخ ID</button>
      `;

      // 2) Once-per-year edit lock check
      let lastEdit = 0;
      if (profileData && profileData.lastProfileEditAt) {
        lastEdit = Number(profileData.lastProfileEditAt) || 0;
      } else {
        try { lastEdit = Number(localStorage.getItem('nursing_last_profile_edit_v1') || 0) || 0; } catch {}
      }
      const elapsed = Date.now() - lastEdit;
      const isLocked = lastEdit > 0 && elapsed < ONE_YEAR_MS;

      let lockBox = document.getElementById('v23-edit-lock-box');
      if (!lockBox) {
        lockBox = document.createElement('div');
        lockBox.id = 'v23-edit-lock-box';
        lockBox.className = 'hidden mb-3 p-3 rounded-2xl bg-amber-50 border border-amber-300 text-xs space-y-2';
        idBox.insertAdjacentElement('afterend', lockBox);
      }

      const inputs = ['prof-fullname', 'prof-year', 'prof-phone'].map(id => document.getElementById(id)).filter(Boolean);
      const saveBtn = document.getElementById('btn-save-student-profile');

      if (isLocked) {
        const remDays = Math.max(1, Math.ceil((ONE_YEAR_MS - elapsed) / (24 * 60 * 60 * 1000)));
        lockBox.innerHTML = `
          <div class="font-black text-amber-900">🔒 يحق تعديل معلومات الحساب مرة واحدة فقط بالسنة</div>
          <div class="text-[11px] font-bold text-amber-800 leading-snug">يتاح التعديل القادم بعد <strong>${remDays} يوم</strong>. في حال وجود خطأ بمعلوماتك، يمكنك مراسلة المصمم لتعديلها فوراً.</div>
          <a href="${DESIGNER_WA}?text=${encodeURIComponent('مرحباً، أرجو المساعدة في تعديل معلومات حسابي في تطبيق مكتبتي. معرّفي: ' + sid)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[11px]">
            <span>✈️ مراسلة الإدارة عبر تلغرام لتعديل المعلومات</span>
          </a>
        `;
        lockBox.classList.remove('hidden');
        inputs.forEach(inp => { inp.disabled = true; inp.classList.add('opacity-70', 'bg-slate-100'); });
        if (saveBtn) { saveBtn.disabled = true; saveBtn.classList.add('opacity-50', 'pointer-events-none'); }
      } else {
        lockBox.classList.add('hidden');
        inputs.forEach(inp => { inp.disabled = false; inp.classList.remove('opacity-70', 'bg-slate-100'); });
        if (saveBtn) { saveBtn.disabled = false; saveBtn.classList.remove('opacity-50', 'pointer-events-none'); }
      }
    }

    // Intercept profile form submit to enforce 1-year rule & save studentId + lastProfileEditAt
    document.addEventListener('submit', (e) => {
      if (!e.target || e.target.id !== 'student-profile-form') return;
      let lastEdit = 0;
      try { lastEdit = Number(localStorage.getItem('nursing_last_profile_edit_v1') || 0) || 0; } catch {}
      if (lastEdit > 0 && (Date.now() - lastEdit) < ONE_YEAR_MS) {
        e.preventDefault();
        e.stopImmediatePropagation();
        updateProfileIdAndLockUI({ lastProfileEditAt: lastEdit });
        return false;
      }
      // Schedule saving studentId + lastProfileEditAt right after the original submit handler saves
      const sid = getMyStudentId();
      setTimeout(() => {
        const errEl = document.getElementById('prof-form-err');
        if (errEl && !errEl.classList.contains('hidden')) return; // validation failed
        const now = Date.now();
        try { localStorage.setItem('nursing_last_profile_edit_v1', String(now)); } catch {}
        const dev = getDevId();
        if (dev && typeof firestoreDb !== 'undefined' && firestoreDb) {
          firestoreDb.collection('student_profiles').doc(dev).set({
            studentId: sid,
            lastProfileEditAt: now
          }, { merge: true }).catch(() => {});
        }
        updateProfileIdAndLockUI({ studentId: sid, lastProfileEditAt: now });
      }, 600);
    }, true);

    // Inject Friend Search & Follow bar inside Friends Feed & Chats modal
    function injectFriendSearchUI() {
      const targetContainers = [
        { id: 'soc-panel-feed', barId: 'v23-friend-search-feed' },
        { id: 'soc-panel-chats', barId: 'v23-friend-search-chats' }
      ];
      targetContainers.forEach(({ id, barId }) => {
        const panel = document.getElementById(id);
        if (!panel || document.getElementById(barId)) return;
        const wrap = document.createElement('div');
        wrap.id = barId;
        wrap.className = 'mb-3 p-2.5 rounded-2xl bg-sky-50 border border-sky-200 space-y-2 text-xs';
        wrap.innerHTML = `
          <div class="font-black text-sky-900">🔎 البحث عن صديق ومتابعته (بالاسم أو ID الطالب)</div>
          <div class="flex gap-1.5">
            <input type="text" data-v23-friend-q="${barId}" placeholder="اكتب اسم الطالب أو NRS-XXXXXX..." class="flex-1 min-w-0 px-3 py-1.5 rounded-xl border border-sky-300 bg-white font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500" />
            <button type="button" data-v23-friend-go="${barId}" class="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-black shrink-0">بحث</button>
          </div>
          <div data-v23-friend-res="${barId}" class="hidden space-y-1.5 max-h-48 overflow-y-auto"></div>
        `;
        panel.insertBefore(wrap, panel.firstChild);
      });
    }

    async function runFriendSearch(barId) {
      const qInp = document.querySelector(`[data-v23-friend-q="${barId}"]`);
      const resBox = document.querySelector(`[data-v23-friend-res="${barId}"]`);
      if (!qInp || !resBox) return;
      const rawQ = (qInp.value || '').trim();
      if (!rawQ) { resBox.classList.add('hidden'); return; }
      const q = normAr(rawQ);
      const qDigits = rawQ.replace(/\D/g, '');
      resBox.classList.remove('hidden');
      resBox.innerHTML = '<div class="text-slate-500 font-bold text-center py-2">جارٍ البحث...</div>';
      const rows = await loadStudentsDirectory(true);
      const myDev = getDevId();
      const following = getMyFollowing();
      const matches = rows.filter(r => {
        if (!r || !r.fullName) return false;
        const nm = normAr(r.fullName);
        const sid = String(r.studentId || '').toLowerCase();
        const sidDigits = sid.replace(/\D/g, '');
        const hitName = q && nm.includes(q);
        const hitId = sid.includes(rawQ.toLowerCase()) || (qDigits.length >= 3 && sidDigits.includes(qDigits));
        return (hitName || hitId) && r.devId !== myDev;
      }).slice(0, 25);
      if (!matches.length) {
        resBox.innerHTML = '<div class="text-slate-500 font-bold text-center py-2">لم يُعثر على طالب مطابق للاسم أو الـ ID.</div>';
        return;
      }
      resBox.innerHTML = matches.map(m => {
        const isFol = following.has(m.devId);
        const dotColor = m.online ? '#10b981' : '#ef4444';
        const dotLabel = m.online ? 'متصل' : 'غير متصل';
        const dotHtml = `<span title="${dotLabel}" aria-label="${dotLabel}" style="position:absolute;bottom:-1px;left:-1px;width:11px;height:11px;border-radius:9999px;background:${dotColor};border:2px solid #ffffff;box-shadow:0 0 6px ${dotColor};"></span>`;
        const avHtml = `<div style="position:relative;flex-shrink:0;">` + (m.avatarPhoto
          ? `<img src="${esc(m.avatarPhoto)}" alt="" class="w-9 h-9 rounded-full object-cover border border-sky-200" />`
          : `<div class="w-9 h-9 rounded-full bg-gradient-to-br from-teal-500 to-sky-600 text-white font-black text-sm flex items-center justify-center">${esc(m.avatarEmoji || (m.fullName.charAt(0) || 'م'))}</div>`) + dotHtml + `</div>`;
        return `<div class="p-2 rounded-xl bg-white border border-sky-200 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            ${avHtml}
            <div class="min-w-0">
              <div class="font-black text-slate-900 flex items-center flex-wrap">${esc(m.fullName)}${m.verified ? BADGE_SVG : ''}</div>
              <div class="text-[10px] font-mono font-bold text-sky-700" dir="ltr">${esc(m.studentId)}${m.year ? ' • السنة ' + esc(m.year) : ''}</div>
            </div>
          </div>
          <button type="button" data-v23-follow="${esc(m.devId)}" class="px-2.5 py-1 rounded-xl text-[10px] font-black shrink-0 transition ${isFol ? 'bg-slate-200 text-slate-700' : 'bg-sky-600 text-white hover:bg-sky-700'}">
            ${isFol ? '✓ متابَع' : '+ متابعة'}
          </button>
        </div>`;
      }).join('');
    }

    // Live search while typing (debounced)
    let __v256SearchT = null;
    document.addEventListener('input', (e) => {
      const el = e.target;
      if (el && el.hasAttribute && el.hasAttribute('data-v23-friend-q')) {
        const barId = el.getAttribute('data-v23-friend-q');
        clearTimeout(__v256SearchT);
        __v256SearchT = setTimeout(() => runFriendSearch(barId), 220);
      }
    });

    // Strict Back Button Handler (ALWAYS returns to main screen, never exits app)
    function v23CloseTopOrHome() {
      const navMenu = document.getElementById('student-nav-menu');
      if (navMenu && !navMenu.classList.contains('hidden')) { navMenu.classList.add('hidden'); return true; }
      const modals = Array.from(document.querySelectorAll('div[id*="modal"].fixed, div[id*="modal"]:not(.hidden)')).filter(m =>
        m.id && m.id.includes('modal') && !m.classList.contains('hidden') && m.offsetParent !== null
      );
      if (modals.length) {
        const top = modals[modals.length - 1];
        const closeBtn = top.querySelector('[data-close-modal], button[id*="close"]');
        if (closeBtn) closeBtn.click();
        else top.classList.add('hidden');
        return true;
      }
      const backBtn = document.getElementById('btn-back-to-subjects');
      if (backBtn && !backBtn.classList.contains('hidden')) { backBtn.click(); return true; }
      return false;
    }

    try {
      history.pushState({ v23Root: true }, '');
      window.addEventListener('popstate', () => {
        v23CloseTopOrHome();
        try { history.pushState({ v23Root: true }, ''); } catch {}
      });
      if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
        window.Capacitor.Plugins.App.addListener('backButton', () => {
          v23CloseTopOrHome();
        });
      }
    } catch {}

    // Event bindings
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#btn-nav-profile')) {
        setTimeout(() => { updateProfileIdAndLockUI(null); ensureMyProfileStudentId(); }, 150);
      } else if (t.closest('#btn-v23-copy-id')) {
        const sid = getMyStudentId();
        navigator.clipboard?.writeText(sid).catch(() => {});
        const b = t.closest('#btn-v23-copy-id');
        if (b) { b.textContent = 'تم النسخ ✓'; setTimeout(() => { if (b.isConnected) b.textContent = 'نسخ ID'; }, 1800); }
      } else if (t.closest('#btn-nav-friends-feed') || t.closest('#btn-nav-communities')) {
        setTimeout(() => { injectFriendSearchUI(); loadStudentsDirectory(false); decorateVerifiedBadges(); }, 250);
      } else if (t.closest('[data-v23-friend-go]')) {
        runFriendSearch(t.closest('[data-v23-friend-go]').getAttribute('data-v23-friend-go'));
      } else if (t.closest('[data-v23-follow]')) {
        const btn = t.closest('[data-v23-follow]');
        const fid = btn.getAttribute('data-v23-follow');
        const set = getMyFollowing();
        if (set.has(fid)) {
          set.delete(fid);
          btn.textContent = '+ متابعة';
          btn.className = 'px-2.5 py-1 rounded-xl text-[10px] font-black shrink-0 transition bg-sky-600 text-white hover:bg-sky-700';
        } else {
          set.add(fid);
          btn.textContent = '✓ متابَع';
          btn.className = 'px-2.5 py-1 rounded-xl text-[10px] font-black shrink-0 transition bg-slate-200 text-slate-700';
        }
        saveMyFollowing(set);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target && e.target.hasAttribute && e.target.hasAttribute('data-v23-friend-q')) {
        e.preventDefault();
        runFriendSearch(e.target.getAttribute('data-v23-friend-q'));
      }
    });

    setTimeout(() => {
      ensureMyProfileStudentId();
      loadStudentsDirectory(true);
      startBadgeObserver();
      injectFriendSearchUI();
    }, 1800);
  })();
  