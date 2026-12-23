
  (function(){
    const MAX_MSGS = 30;
    const DIR_CACHE_KEY = 'maktabati_friend_dir_cache_v1';
    const DIR_CACHE_TTL = 6 * 60 * 60 * 1000; // 6 hours persistent cache
    const DIR_FORCE_COOLDOWN = 60 * 1000; // 60s cooldown on manual refresh
    let dirCache = { ts: 0, rows: [] };
    let dirFetchPromise = null;
    let dirLastForceTs = 0;
    let dmSending = false;

    function hydrateDirCache() {
      try {
        const raw = localStorage.getItem(DIR_CACHE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.rows) && parsed.rows.length > 0 && Number(parsed.ts) > 0) {
          dirCache = { ts: Number(parsed.ts), rows: parsed.rows };
        }
      } catch {}
    }

    function persistDirCache(ts, rows) {
      try {
        localStorage.setItem(DIR_CACHE_KEY, JSON.stringify({ ts, rows }));
        return true;
      } catch {
        // Quota fallback: drop heavy inline data-URI photos while keeping names, IDs, branches & years
        try {
          const light = rows.map(r => (
            r.avatarPhoto && String(r.avatarPhoto).startsWith('data:')
              ? Object.assign({}, r, { avatarPhoto: '' })
              : r
          ));
          localStorage.setItem(DIR_CACHE_KEY, JSON.stringify({ ts, rows: light }));
          return true;
        } catch {
          return false;
        }
      }
    }

    function formatCacheAge(ts) {
      if (!ts) return '';
      const diffMin = Math.floor((Date.now() - ts) / 60000);
      if (diffMin < 1) return 'الآن';
      if (diffMin < 60) return 'منذ ' + diffMin + ' د';
      const diffHr = Math.floor(diffMin / 60);
      return 'منذ ' + diffHr + ' س';
    }

    hydrateDirCache();
    let dmLastTs = 0;
    let liveRoomUnsub = null;
    let liveRoomChatId = '';
    let globalSearchTimer = null;

    function normArFast(s) {
      return String(s || '')
        .toLowerCase()
        .replace(/[\u064B-\u065F\u0670]/g, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function escHtml(s) {
      return String(s || '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[c]));
    }

    function showChatToast(msg, isErr) {
      let el = document.getElementById('v260-instant-toast');
      if (!el) return;
      el.textContent = msg;
      el.style.backgroundColor = isErr ? 'rgba(190, 18, 60, 0.94)' : 'rgba(15, 23, 42, 0.92)';
      el.classList.remove('hidden');
      clearTimeout(window.__v260ToastTimer);
      window.__v260ToastTimer = setTimeout(() => {
        el.classList.add('hidden');
        el.style.backgroundColor = '';
      }, 2400);
    }

    function getStableMe() {
      let devId = '';
      try {
        devId = localStorage.getItem('nursing_device_id_v1')
          || localStorage.getItem('nursing_student_device_id')
          || (typeof state !== 'undefined' && state && state.deviceId ? String(state.deviceId) : '')
          || '';
        if (!devId) {
          devId = 'dev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
          localStorage.setItem('nursing_device_id_v1', devId);
        }
      } catch {}
      let name = 'طالب';
      try {
        const p1 = JSON.parse(localStorage.getItem('nursing_student_profile_v1') || 'null');
        const p2 = JSON.parse(localStorage.getItem('nursing_student_profile') || 'null');
        const p = p1 || p2 || {};
        if (p.fullName) name = String(p.fullName).trim();
      } catch {}
      return { devId: String(devId || '').trim(), name };
    }

    function getDb() {
      return (typeof firestoreDb !== 'undefined' && firestoreDb) ? firestoreDb : null;
    }

    // Track activeChatId reliably whenever a chat room is opened
    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      const openBtn = t.closest('[data-open-chat]');
      if (openBtn) {
        const cid = openBtn.getAttribute('data-open-chat') || '';
        const peer = openBtn.getAttribute('data-open-chat-peer') || 'طالب';
        if (cid) {
          window.__v260ActiveChatId = cid;
          window.__v260ActivePeerName = peer;
          setTimeout(() => attachCrossPhoneRoomListener(cid), 120);
        }
        return;
      }
      if (t.closest('#btn-soc-room-back')) {
        if (liveRoomUnsub) { try { liveRoomUnsub(); } catch {} liveRoomUnsub = null; }
        liveRoomChatId = '';
        return;
      }
    }, true);

    // Universal cross-phone real-time listener (uses desc + limit + reverse: zero index failures!)
    function attachCrossPhoneRoomListener(chatId) {
      const db = getDb();
      if (!db || !chatId) return;
      if (liveRoomChatId === chatId && liveRoomUnsub) return;
      if (liveRoomUnsub) { try { liveRoomUnsub(); } catch {} liveRoomUnsub = null; }
      liveRoomChatId = chatId;
      window.__v260ActiveChatId = chatId;
      const me = getStableMe();
      const box = document.getElementById('soc-room-messages');

      try {
        liveRoomUnsub = db.collection('private_chats').doc(chatId).collection('messages')
          .orderBy('createdAt', 'desc')
          .limit(MAX_MSGS)
          .onSnapshot((snap) => {
            if (!box) return;
            if (!snap || snap.empty) {
              box.innerHTML = '<div class="text-center text-slate-400 font-bold py-6">ابدأ المحادثة النصية الآن (حد 300 حرف لكل رسالة).</div>';
              return;
            }
            const docs = [];
            snap.forEach(d => docs.push({ id: d.id, ...(d.data() || {}) }));
            docs.sort((a, b) => (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0));
            box.innerHTML = docs.map(m => {
              const mine = me.devId && m.senderId === me.devId;
              const ts = Number(m.createdAt) || 0;
              const timeStr = ts ? new Date(ts).toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' }) : '';
              return (
                '<div class="flex ' + (mine ? 'justify-start' : 'justify-end') + '">'
                + '<div class="max-w-[82%] px-3 py-2 rounded-2xl shadow-sm '
                + (mine ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-800') + '">'
                + (!mine && m.senderName ? '<div class="text-[9px] font-black text-indigo-600 mb-0.5">' + escHtml(m.senderName) + '</div>' : '')
                + '<div class="font-bold leading-relaxed whitespace-pre-wrap break-words">' + escHtml(m.text || '') + '</div>'
                + (timeStr ? '<div class="text-[9px] mt-1 ' + (mine ? 'text-indigo-200 text-left' : 'text-slate-400 text-right') + '">' + escHtml(timeStr) + '</div>' : '')
                + '</div></div>'
              );
            }).join('');
            box.scrollTop = box.scrollHeight;
          }, (err) => {
            console.warn('[v260 DM snapshot error]', err);
            showChatToast('تعذر تحديث رسائل المحادثة — تحقق من الاتصال.', true);
          });
      } catch (err) {
        console.warn('[v260 DM listener init error]', err);
      }
    }

    // Bulletproof unified send function for Private Chat (works on every Android WebView & browser)
    async function sendPrivateMessageNow(ev) {
      if (ev) {
        ev.preventDefault();
        ev.stopPropagation();
      }
      const now = Date.now();
      if (dmSending || (now - dmLastTs < 350)) return;

      const input = document.getElementById('soc-room-input');
      const sendBtn = document.getElementById('soc-room-send');
      const raw = String(input?.value || '').trim();
      if (!raw) {
        if (input) input.focus();
        return;
      }

      const db = getDb();
      if (!db) {
        showChatToast('لا يوجد اتصال بالخادم حالياً — تحقق من الإنترنت.', true);
        return;
      }

      let chatId = window.__v260ActiveChatId || liveRoomChatId || '';
      if (!chatId) {
        showChatToast('اختر محادثة مفتوحة أولاً ثم أعد المحاولة.', true);
        return;
      }

      const me = getStableMe();
      const text = raw.slice(0, 300);
      dmSending = true;
      dmLastTs = now;
      if (input) input.value = '';
      if (sendBtn) {
        sendBtn.dataset.origTxt = sendBtn.textContent || 'إرسال';
        sendBtn.disabled = true;
        sendBtn.textContent = '⏳';
      }

      try {
        await db.collection('private_chats').doc(chatId).collection('messages').add({
          senderId: me.devId,
          senderName: me.name,
          text: text,
          createdAt: now
        });
        await db.collection('private_chats').doc(chatId).set({
          lastMessage: text,
          updatedAt: now
        }, { merge: true }).catch(() => {});

        // Ensure real-time listener is attached on sender phone too
        attachCrossPhoneRoomListener(chatId);
        // Trim excess > MAX_MSGS cleanly in background
        db.collection('private_chats').doc(chatId).collection('messages')
          .orderBy('createdAt', 'desc').limit(MAX_MSGS + 15).get()
          .then(s => {
            if (s && s.size > MAX_MSGS) {
              const arr = [];
              s.forEach(d => arr.push(d));
              arr.slice(MAX_MSGS).forEach(old => old.ref.delete().catch(() => {}));
            }
          }).catch(() => {});
      } catch (err) {
        if (input) input.value = raw;
        showChatToast('تعذر إرسال الرسالة — تحقق من الاتصال وأعد المحاولة.', true);
        console.warn('[v260 DM send error]', err);
      } finally {
        dmSending = false;
        if (sendBtn) {
          sendBtn.disabled = false;
          sendBtn.textContent = sendBtn.dataset.origTxt || 'إرسال';
        }
        if (input) input.focus();
      }
    }

    // Bind SEND on click, form submit, AND Enter keydown (capture phase so nothing swallows it!)
    document.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('#soc-room-send')) {
        sendPrivateMessageNow(e);
      }
    }, true);

    document.addEventListener('submit', (e) => {
      if (e.target && e.target.id === 'soc-room-form') {
        sendPrivateMessageNow(e);
      }
    }, true);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && e.target && e.target.id === 'soc-room-input') {
        sendPrivateMessageNow(e);
      }
    }, true);

    // Direct Start-DM from Friend Search (works seamlessly across two different phones!)
    document.addEventListener('click', async (e) => {
      const btn = e.target && e.target.closest && e.target.closest('[data-v260-direct-dm]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const peerId = btn.getAttribute('data-v260-direct-dm') || '';
      const peerName = btn.getAttribute('data-v260-direct-name') || 'طالب';
      const db = getDb();
      const me = getStableMe();
      if (!db || !peerId || peerId === me.devId) {
        showChatToast('تعذر فتح المحادثة — تحقق من الاتصال.', true);
        return;
      }
      const pairKey = [me.devId, peerId].sort().join('__');
      btn.disabled = true;
      const oldTxt = btn.textContent;
      btn.textContent = '⏳';
      try {
        const ref = db.collection('private_chats').doc(pairKey);
        const snap = await ref.get();
        if (!snap.exists) {
          await ref.set({
            participants: [me.devId, peerId].sort(),
            participantNames: { [me.devId]: me.name, [peerId]: peerName },
            requesterId: me.devId,
            status: 'accepted',
            lastMessage: '',
            createdAt: Date.now(),
            updatedAt: Date.now()
          });
        } else {
          const d = snap.data() || {};
          if (d.status === 'blocked') {
            showChatToast('هذه المحادثة محظورة حالياً.', true);
            return;
          }
          if (d.status !== 'accepted') {
            await ref.update({ status: 'accepted', updatedAt: Date.now() });
          }
        }
        // Switch straight to room and attach live cross-phone listener
        document.getElementById('student-friends-feed-modal')?.classList.remove('hidden');
        document.querySelectorAll('#student-friends-feed-modal [id^="soc-panel-"]').forEach(p => p.classList.add('hidden'));
        document.getElementById('soc-panel-room')?.classList.remove('hidden');
        const nameEl = document.getElementById('soc-room-peer-name');
        if (nameEl) nameEl.textContent = peerName;
        attachCrossPhoneRoomListener(pairKey);
      } catch (err) {
        showChatToast('تعذر بدء المحادثة — تحقق من الاتصال.', true);
        console.warn('[v260 direct DM error]', err);
      } finally {
        btn.disabled = false;
        btn.textContent = oldTxt;
      }
    }, true);

    // ------------------------------------------------------------------
    // 2. High-Performance Cached & Ranked Friend Search
    // ------------------------------------------------------------------
    async function getIndexedActiveDirectory(force) {
      const now = Date.now();
      if (!dirCache.rows.length) hydrateDirCache();

      if (force && (now - dirLastForceTs < DIR_FORCE_COOLDOWN) && dirCache.rows.length > 0) {
        return dirCache.rows;
      }
      if (!force && dirCache.rows.length > 0 && (now - dirCache.ts < DIR_CACHE_TTL)) {
        return dirCache.rows;
      }
      if (dirFetchPromise) return dirFetchPromise;

      const db = getDb();
      if (!db) return dirCache.rows;
      if (force) dirLastForceTs = now;

      dirFetchPromise = (async () => {
        try {
          // 1-READ FAST PATH: Read unified compact index published by Admin app (app_config/directory_index)
          try {
            const idxDoc = await db.collection('app_config').doc('directory_index').get();
            if (idxDoc && idxDoc.exists) {
              const idata = idxDoc.data() || {};
              const rawRows = Array.isArray(idata.rows) ? idata.rows : [];
              if (rawRows.length > 0) {
                const fastRows = rawRows
                  .map(r => {
                    const devId = String(r.d || r.devId || '').trim();
                    const fullName = String(r.n || r.fullName || '').trim();
                    if (!devId || !fullName) return null;
                    const sid = String(r.s || r.studentId || '').trim();
                    const lastSeen = Number(r.l || r.lastSeenAt || 0);
                    const isOnline = Boolean(r.o === 1 || r.online === true || (lastSeen > 0 && (now - lastSeen) < 5 * 60 * 1000));
                    const _facId = String(r.f || r.faculty || 'nursing').trim();
                    const _facObj = (typeof window.__v290GetFaculties === 'function') ? window.__v290GetFaculties().find(x => x.id === _facId) : null;
                    const _facName = String(r.fn || r.facultyName || (_facObj && _facObj.name) || 'كلية التمريض').trim();
                    return {
                      devId,
                      fullName,
                      faculty: _facId,
                      facultyName: _facName,
                      university: String(r.u || r.university || '').trim(),
                      universityName: String(r.un || r.universityName || '').trim(),
                      studentId: sid,
                      year: String(r.y || r.year || '').trim(),
                      avatarPhoto: String(r.ap || r.avatarPhoto || '').trim(),
                      avatarEmoji: String(r.e || r.avatarEmoji || '').trim(),
                      online: isOnline,
                      _normName: normArFast(fullName),
                      _normId: sid.toLowerCase(),
                      _digitsId: sid.replace(/\D/g, '')
                    };
                  })
                  .filter(Boolean);
                if (fastRows.length > 0) {
                  dirCache = { ts: Date.now(), rows: fastRows };
                  persistDirCache(dirCache.ts, fastRows);
                  return dirCache.rows;
                }
              }
            }
          } catch {}

          // FALLBACK: Full collection scan if unified index hasn't been published yet
          const blockedSet = new Set();
          try {
            const delSnap = await db.collection('deleted_accounts').get();
            delSnap.forEach(d => {
              blockedSet.add(d.id);
              const x = d.data() || {};
              if (x.deviceId) blockedSet.add(String(x.deviceId));
              if (x.studentId) blockedSet.add(String(x.studentId).toLowerCase());
            });
          } catch {}

          const map = new Map();
          const ingest = (colName) => db.collection(colName).get().then(snap => {
            snap.forEach(doc => {
              const d = doc.data() || {};
              const devId = String(d.deviceId || doc.id || '').trim();
              const sid = String(d.studentId || '').trim();
              if (!devId) return;
              if (d.banned || d.deleted || d.disabled || d.archivedByAdmin) return;
              if (blockedSet.has(devId) || (sid && blockedSet.has(sid.toLowerCase()))) return;
              const prev = map.get(devId) || {};
              const fullName = String(d.fullName || prev.fullName || '').trim();
              if (!fullName) return;
              const lastSeen = Number(d.lastSeenAt || d.updatedAt || prev.lastSeen || 0);
              const isOnline = Boolean(d.online === true || (lastSeen > 0 && (now - lastSeen) < 5 * 60 * 1000));
              const _facId = String(d.faculty || prev.faculty || 'nursing').trim();
              const _facObj = (typeof window.__v290GetFaculties === 'function') ? window.__v290GetFaculties().find(x => x.id === _facId) : null;
              const _facName = String(d.facultyName || (_facObj && _facObj.name) || prev.facultyName || 'كلية التمريض').trim();
              map.set(devId, {
                devId,
                fullName,
                faculty: _facId,
                facultyName: _facName,
                studentId: sid || prev.studentId || '',
                year: d.year || prev.year || '',
                avatarPhoto: d.avatarPhoto || prev.avatarPhoto || '',
                avatarEmoji: d.avatarEmoji || prev.avatarEmoji || '',
                online: isOnline,
                _normName: normArFast(fullName),
                _normId: (sid || prev.studentId || '').toLowerCase(),
                _digitsId: (sid || prev.studentId || '').replace(/\D/g, '')
              });
            });
          }).catch(() => {});

          await Promise.all([ingest('public_profiles'), ingest('student_profiles')]);
          const rows = Array.from(map.values());
          if (rows.length > 0) {
            dirCache = { ts: Date.now(), rows };
            persistDirCache(dirCache.ts, rows);
          }
          return dirCache.rows;
        } catch {
          return dirCache.rows;
        } finally {
          dirFetchPromise = null;
        }
      })();

      return dirFetchPromise;
    }

    function scoreFriend(r, qNorm, qRawLower, qDigits) {
      let score = 0;
      if (qDigits.length >= 3) {
        if (r._digitsId === qDigits) score += 200;
        else if (r._digitsId.startsWith(qDigits)) score += 130;
        else if (r._digitsId.includes(qDigits)) score += 80;
      }
      if (qRawLower && r._normId === qRawLower) score += 220;
      else if (qRawLower && r._normId.includes(qRawLower)) score += 90;

      if (qNorm) {
        if (r._normName === qNorm) score += 180;
        else if (r._normName.startsWith(qNorm)) score += 120;
        else {
          const words = r._normName.split(' ');
          if (words.some(w => w.startsWith(qNorm))) score += 95;
          else if (r._normName.includes(qNorm)) score += 60;
        }
      }
      if (score > 0 && r.online) score += 15; // Boost online students slightly
      return score;
    }

    async function runFastFriendSearch(barId, forceRefresh) {
      const qInp = document.querySelector(`[data-v23-friend-q="${barId}"]`);
      const resBox = document.querySelector(`[data-v23-friend-res="${barId}"]`);
      if (!qInp || !resBox) return;
      const rawQ = String(qInp.value || '').trim();
      if (!rawQ) { resBox.classList.add('hidden'); return; }
      resBox.classList.remove('hidden');

      const qNorm = normArFast(rawQ);
      const qLower = rawQ.toLowerCase();
      const qDigits = rawQ.replace(/\D/g, '');
      const myDev = getStableMe().devId;

      if (!dirCache.rows.length || forceRefresh) {
        resBox.innerHTML = '<div class="text-slate-500 font-bold text-center py-2">جارٍ البحث السريع...</div>';
      }

      const rows = await getIndexedActiveDirectory(forceRefresh);
      const scored = [];
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        if (r.devId === myDev) continue;
        const sc = scoreFriend(r, qNorm, qLower, qDigits);
        if (sc > 0) scored.push({ r, sc });
      }
      scored.sort((a, b) => b.sc - a.sc);
      const top = scored.slice(0, 25);

      if (!top.length) {
        resBox.innerHTML = '<div class="text-slate-500 font-bold text-center py-2">لم يُعثر على حساب نشط مطابق.</div>';
        return;
      }

      const cacheLabel = dirCache.ts ? 'مخبأ محلياً • ' + formatCacheAge(dirCache.ts) : 'مباشر';
      resBox.innerHTML = '<div class="flex items-center justify-between gap-2 px-1 mb-0.5">'
        + '<span class="text-[10px] font-black text-sky-700">النتائج المطابقة: ' + top.length + '</span>'
        + '<div class="flex items-center gap-1.5">'
        + '<span class="text-[9.5px] font-bold text-slate-400">' + cacheLabel + '</span>'
        + '<button type="button" data-v23-friend-refresh="' + escHtml(barId) + '" class="px-2 py-0.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 text-[9.5px] font-black transition">↻ تحديث</button>'
        + '</div></div>'
        + top.map(({ r }) => {
          const dotColor = r.online ? '#10b981' : '#ef4444';
          const dotHtml = `<span style="position:absolute;bottom:-1px;left:-1px;width:11px;height:11px;border-radius:9999px;background:${dotColor};border:2px solid #ffffff;box-shadow:0 0 6px ${dotColor};"></span>`;
          const avHtml = `<div style="position:relative;flex-shrink:0;">` + (r.avatarPhoto
            ? `<img src="${escHtml(r.avatarPhoto)}" alt="" class="w-9 h-9 rounded-full object-cover border border-sky-200" />`
            : `<div class="w-9 h-9 rounded-full bg-gradient-to-br from-teal-500 to-sky-600 text-white font-black text-sm flex items-center justify-center">${escHtml(r.avatarEmoji || r.fullName.charAt(0) || 'م')}</div>`) + dotHtml + `</div>`;
          return `<div class="p-2 rounded-xl bg-white/95 border border-sky-200 flex items-center justify-between gap-2 shadow-sm">
            <div class="flex items-center gap-2 min-w-0">
              ${avHtml}
              <div class="min-w-0">
                <div class="font-black text-slate-900 truncate">${escHtml(r.fullName)}</div>
                <div class="text-[10px] font-bold text-teal-700 truncate">🎓 ${escHtml(r.facultyName || 'كلية التمريض')}${r.year ? ' • السنة ' + escHtml(r.year) : ''}</div>
                <div class="text-[9.5px] font-bold text-slate-500 truncate">${escHtml(r.studentId || '')}</div>
              </div>
            </div>
            <button type="button" data-v260-direct-dm="${escHtml(r.devId)}" data-v260-direct-name="${escHtml(r.fullName)}" class="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black shrink-0 transition">💬 محادثة</button>
          </div>`;
        }).join('');
    }

    // Intercept search button & debounced typing for blazing speed!
    let fsTimer = null;
    document.addEventListener('click', (e) => {
      const goBtn = e.target && e.target.closest && e.target.closest('[data-v23-friend-go]');
      const refBtn = e.target && e.target.closest && e.target.closest('[data-v23-friend-refresh]');
      if (refBtn) {
        e.preventDefault();
        e.stopPropagation();
        runFastFriendSearch(refBtn.getAttribute('data-v23-friend-refresh'), true);
        return;
      }
      if (goBtn) {
        e.preventDefault();
        e.stopPropagation();
        runFastFriendSearch(goBtn.getAttribute('data-v23-friend-go'), false);
      }
    }, true);

    document.addEventListener('input', (e) => {
      const t = e.target; if (!t) return;
      if (t.hasAttribute && t.hasAttribute('data-v23-friend-q')) {
        const barId = t.getAttribute('data-v23-friend-q');
        clearTimeout(fsTimer);
        fsTimer = setTimeout(() => runFastFriendSearch(barId, false), 160);
      }
      // Smooth debounce optimization on global search to prevent frame drops
      if (t.id === 'global-search-input') {
        clearTimeout(globalSearchTimer);
        globalSearchTimer = setTimeout(() => {
          if (typeof renderCoursesView === 'function') {
            try { renderCoursesView(); } catch {}
          }
        }, 140);
      }
    }, true);

    // Hydrate local cache silently when Friends modal opens (0 Firestore reads!)
    document.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('#btn-nav-friends-feed')) {
        if (!dirCache.rows.length) hydrateDirCache();
      }
    });
  })();
  