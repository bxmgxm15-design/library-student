
  (function () {
    const MAX_CHAT_MSGS = 30;
    const MAX_POSTS = 40;
    const COOLDOWN_MS = 2000;
    let unsubFeed = null;
    let unsubChats = null;
    let unsubRoom = null;
    let activeChatId = '';
    let activePeerName = '';
    let lastMsgTs = 0;
    let cachedAllChats = [];

    function esc(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function getMe() {
      let devId = '';
      try { devId = localStorage.getItem('nursing_device_id_v1') || ''; } catch {}
      let prof = {};
      try { prof = JSON.parse(localStorage.getItem('nursing_student_profile_v1') || '{}') || {}; } catch {}
      const name = String(prof.fullName || prof.name || ('طالب ' + (devId.slice(-4) || 'جديد'))).trim();
      const year = Number(prof.year || 1);
      return { devId, name, year };
    }

    function getProgress() {
      let prog = {};
      try { prog = JSON.parse(localStorage.getItem('nursing_student_progress_v1') || '{}') || {}; } catch {}
      const streakObj = (() => { try { return JSON.parse(localStorage.getItem('nursing_streak_v1') || '{}') || {}; } catch { return {}; } })();
      const totalAnswered = Number(prog.totalAnswered || 0);
      const totalCorrect = Number(prog.totalCorrect || 0);
      const acc = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
      const streak = Number(streakObj.count || streakObj.streak || streakObj.days || 0);
      return { totalAnswered, totalCorrect, acc, streak };
    }

    function setFeedStatus(msg, isErr) {
      const el = document.getElementById('soc-feed-status');
      if (!el) return;
      el.textContent = msg;
      el.className = 'text-[10px] font-extrabold text-center ' + (isErr ? 'text-rose-600' : 'text-emerald-700');
      el.classList.remove('hidden');
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.add('hidden'), 3500);
    }

    function switchTab(tab) {
      if (unsubRoom) { unsubRoom(); unsubRoom = null; }
      activeChatId = '';
      ['feed', 'requests', 'chats', 'room'].forEach(p => {
        document.getElementById('soc-panel-' + p)?.classList.toggle('hidden', p !== tab);
      });
      document.querySelectorAll('.soc-tab-btn').forEach(b => {
        const active = b.getAttribute('data-soc-tab') === tab;
        b.className = 'soc-tab-btn py-2 rounded-xl ' + (active ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600');
      });
    }

    function startListeners() {
      if (typeof firestoreDb === 'undefined' || !firestoreDb) {
        const fl = document.getElementById('soc-feed-list');
        if (fl) fl.innerHTML = '<div class="text-center text-rose-500 font-bold py-6">لا يوجد اتصال بـ Firestore حالياً.</div>';
        return;
      }
      const me = getMe();

      if (!unsubFeed) {
        unsubFeed = firestoreDb.collection('social_posts')
          .orderBy('createdAt', 'desc')
          .limit(MAX_POSTS)
          .onSnapshot((snap) => {
            const list = document.getElementById('soc-feed-list');
            if (!list) return;
            if (snap.empty) {
              list.innerHTML = '<div class="text-center text-slate-400 font-bold py-6">لا توجد منشورات بعد — كن أول من ينشر إنجازه أو مجتمعه!</div>';
              return;
            }
            const items = [];
            snap.forEach(doc => {
              const p = doc.data() || {};
              const dt = p.createdAt ? new Date(p.createdAt).toLocaleDateString('ar-SY') : '';
              const likedByArr = Array.isArray(p.likedBy) ? p.likedBy : [];
              const likes = Number(p.likes || 0);
              const isMine = me.devId && p.authorDeviceId === me.devId;
              const hasLiked = me.devId && likedByArr.includes(me.devId);
              const isComm = p.type === 'community';
              items.push(
                '<div class="p-3 rounded-2xl bg-white border ' + (isComm ? 'border-violet-200' : 'border-slate-200') + ' shadow-sm space-y-2">'
                + '<div class="flex items-center justify-between gap-2">'
                + '<div class="min-w-0">'
                + '<div class="font-black text-slate-900 truncate">' + esc(p.authorName || 'طالب') + '</div>'
                + '<div class="text-[10px] font-bold text-slate-400">السنة ' + esc(p.authorYear || 1) + (dt ? ' · ' + esc(dt) : '') + '</div>'
                + '</div>'
                + '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold whitespace-nowrap ' + (isComm ? 'bg-violet-100 text-violet-800' : 'bg-indigo-50 text-indigo-700') + '">' + (isComm ? '👥 مجتمع' : '🏆 إنجاز') + '</span>'
                + '</div>'
                + '<div class="text-slate-700 font-bold leading-relaxed whitespace-pre-wrap break-words">' + esc(p.text || '') + '</div>'
                + (isComm && p.communityId
                  ? '<div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-violet-50 border border-violet-200">'
                    + '<span class="font-mono font-black text-violet-900 text-[11px]" dir="ltr">' + esc(p.communityId) + '</span>'
                    + '<button type="button" data-copy-soc-comm="' + esc(p.communityId) + '" class="px-2.5 py-1 rounded-lg bg-violet-600 text-white text-[10px] font-black">نسخ ID</button>'
                    + '</div>'
                  : '')
                + '<div class="flex items-center justify-between gap-1.5 pt-1 border-t border-slate-100">'
                + (isMine
                  ? '<span class="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-500 text-[10px] font-extrabold cursor-default select-none" title="لا يمكنك تشجيع إنجازك الخاص">👏 التشجيعات (' + likes + ')</span>'
                  : hasLiked
                    ? '<button type="button" disabled class="px-2.5 py-1 rounded-lg bg-slate-200 border border-slate-300 text-slate-500 text-[10px] font-extrabold cursor-not-allowed select-none opacity-80">✓ تم التشجيع (' + likes + ')</button>'
                    : '<button type="button" data-like-post="' + esc(doc.id) + '" data-author-dev="' + esc(p.authorDeviceId || '') + '" class="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-extrabold hover:bg-amber-100 transition">👏 تشجيع (' + likes + ')</button>')
                + (!isMine && p.authorDeviceId
                  ? '<button type="button" data-req-chat-dev="' + esc(p.authorDeviceId) + '" data-req-chat-name="' + esc(p.authorName || 'طالب') + '" class="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-extrabold">💬 طلب محادثة</button>'
                  : '')
                + '</div>'
                + '</div>'
              );
            });
            list.innerHTML = items.join('');
          }, () => {
            const list = document.getElementById('soc-feed-list');
            if (list) list.innerHTML = '<div class="text-center text-rose-500 font-bold py-6">تأكد من نشر قاعدة social_posts في Firestore Rules.</div>';
          });
      }

      if (!unsubChats && me.devId) {
        unsubChats = firestoreDb.collection('private_chats')
          .where('participants', 'array-contains', me.devId)
          .onSnapshot((snap) => {
            const rows = [];
            snap.forEach(d => rows.push({ id: d.id, ...(d.data() || {}) }));
            rows.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
            cachedAllChats = rows;

            const reqs = rows.filter(r => r.status === 'pending');
            const active = rows.filter(r => r.status === 'accepted');
            const reqCnt = document.getElementById('soc-req-cnt');
            const chatCnt = document.getElementById('soc-chat-cnt');
            if (reqCnt) reqCnt.textContent = String(reqs.length);
            if (chatCnt) chatCnt.textContent = String(active.length);

            const reqPanel = document.getElementById('soc-panel-requests');
            if (reqPanel) {
              if (!reqs.length) {
                reqPanel.innerHTML = '<div class="text-center text-slate-400 font-bold py-8">لا توجد طلبات محادثة حالياً.</div>';
              } else {
                reqPanel.innerHTML = reqs.map(r => {
                  const isIncoming = r.requesterId !== me.devId;
                  const peerName = (r.participantNames && r.participantNames[r.participants.find(x => x !== me.devId)]) || 'طالب';
                  return '<div class="p-3 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between gap-2">'
                    + '<div class="min-w-0">'
                    + '<div class="font-black text-slate-900 truncate">' + esc(peerName) + '</div>'
                    + '<div class="text-[10px] font-bold text-slate-500">' + (isIncoming ? 'طلب محادثة وارد — بانتظار موافقتك' : 'بانتظار موافقة الطرف الآخر...') + '</div>'
                    + '</div>'
                    + (isIncoming
                      ? '<div class="flex gap-1 shrink-0">'
                        + '<button type="button" data-accept-chat="' + esc(r.id) + '" class="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-[10px] font-black">قبول</button>'
                        + '<button type="button" data-reject-chat="' + esc(r.id) + '" class="px-2.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-black">رفض</button>'
                        + '</div>'
                      : '<span class="px-2 py-1 rounded-lg bg-amber-50 text-amber-800 text-[10px] font-bold shrink-0">معلّق</span>')
                    + '</div>';
                }).join('');
              }
            }

            const chatPanel = document.getElementById('soc-panel-chats');
            if (chatPanel) {
              if (!active.length) {
                chatPanel.innerHTML = '<div class="text-center text-slate-400 font-bold py-8">لا توجد محادثات مفعّلة بعد — أرسل طلب محادثة من تبويب «الإنجازات».</div>';
              } else {
                chatPanel.innerHTML = active.map(r => {
                  const peerId = (r.participants || []).find(x => x !== me.devId) || '';
                  const peerName = (r.participantNames && r.participantNames[peerId]) || 'طالب';
                  return '<div class="p-3 rounded-2xl bg-white border border-indigo-100 shadow-sm flex items-center justify-between gap-2">'
                    + '<div class="min-w-0">'
                    + '<div class="font-black text-slate-900 truncate">' + esc(peerName) + '</div>'
                    + '<div class="text-[10px] font-bold text-slate-500 truncate">' + esc(r.lastMessage || 'اضغط لبدء المحادثة النصية') + '</div>'
                    + '</div>'
                    + '<button type="button" data-open-chat="' + esc(r.id) + '" data-open-chat-peer="' + esc(peerName) + '" class="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-[10px] font-black shrink-0">فتح</button>'
                    + '</div>';
                }).join('');
              }
            }
          }, () => {});
      }
    }

    function openChatRoom(chatId, peerName) {
      if (!firestoreDb || !chatId) return;
      activeChatId = chatId;
      activePeerName = peerName || 'طالب';
      const me = getMe();
      const nameEl = document.getElementById('soc-room-peer-name');
      if (nameEl) nameEl.textContent = activePeerName;
      switchTab('room');
      const box = document.getElementById('soc-room-messages');
      if (box) box.innerHTML = '<div class="text-center text-slate-400 font-bold py-6">جارٍ تحميل الرسائل...</div>';
      if (unsubRoom) { unsubRoom(); unsubRoom = null; }
      unsubRoom = firestoreDb.collection('private_chats').doc(chatId).collection('messages')
        .orderBy('createdAt', 'asc')
        .limitToLast(MAX_CHAT_MSGS)
        .onSnapshot((snap) => {
          if (!box) return;
          if (snap.empty) {
            box.innerHTML = '<div class="text-center text-slate-400 font-bold py-6">ابدأ المحادثة النصية الآن (حد 300 حرف لكل رسالة، بدون صور أو ملفات).</div>';
            return;
          }
          const html = [];
          snap.forEach(d => {
            const m = d.data() || {};
            const mine = me.devId && m.senderId === me.devId;
            html.push(
              '<div class="flex ' + (mine ? 'justify-start' : 'justify-end') + '">'
              + '<div class="max-w-[82%] px-3 py-2 rounded-2xl font-bold leading-relaxed whitespace-pre-wrap break-words '
              + (mine ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-800') + '">'
              + esc(m.text || '')
              + '</div></div>'
            );
          });
          box.innerHTML = html.join('');
          box.scrollTop = box.scrollHeight;
        }, () => {
          if (box) box.innerHTML = '<div class="text-center text-rose-500 font-bold py-6">تعذر تحميل الرسائل.</div>';
        });
    }

    async function enforceMsgCap(chatId) {
      try {
        const snap = await firestoreDb.collection('private_chats').doc(chatId).collection('messages')
          .orderBy('createdAt', 'asc').get();
        const excess = snap.size - MAX_CHAT_MSGS;
        if (excess > 0) {
          const jobs = [];
          for (let i = 0; i < excess; i++) {
            jobs.push(snap.docs[i].ref.delete().catch(() => {}));
          }
          await Promise.all(jobs);
        }
      } catch {}
    }

    document.addEventListener('click', async (e) => {
      const t = e.target;
      if (!t || !t.closest) return;

      if (t.closest('#btn-nav-friends-feed')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        switchTab('feed');
        startListeners();
        document.getElementById('student-friends-feed-modal')?.classList.remove('hidden');
      } else if (t.closest('.soc-tab-btn')) {
        const tab = t.closest('.soc-tab-btn').getAttribute('data-soc-tab');
        if (tab) switchTab(tab);
      } else if (t.closest('#btn-soc-toggle-comm')) {
        document.getElementById('soc-comm-form')?.classList.toggle('hidden');
      } else if (t.closest('#btn-soc-post-ach')) {
        const form = document.getElementById('soc-ach-form');
        const txt = document.getElementById('soc-ach-text');
        document.getElementById('soc-comm-form')?.classList.add('hidden');
        if (form && txt) {
          const isHidden = form.classList.contains('hidden');
          form.classList.toggle('hidden');
          if (isHidden && !txt.value.trim()) {
            const st = getProgress();
            txt.value = `أنجزت ${st.totalCorrect} إجابة صحيحة من أصل ${st.totalAnswered} سؤال (الدقة ${st.acc}%) · سلسلة دراسة ${st.streak} يوم 🔥`;
          }
        }
      } else if (t.closest('#btn-soc-cancel-ach')) {
        document.getElementById('soc-ach-form')?.classList.add('hidden');
      } else if (t.closest('#btn-soc-confirm-ach')) {
        if (!firestoreDb) return setFeedStatus('لا يوجد اتصال بـ Firestore.', true);
        const text = (document.getElementById('soc-ach-text')?.value || '').trim();
        if (!text) return setFeedStatus('اكتب نص الإنجاز أولاً.', true);
        const me = getMe();
        try {
          await firestoreDb.collection('social_posts').add({
            type: 'achievement',
            authorDeviceId: me.devId,
            authorName: me.name,
            authorYear: me.year,
            text: text.slice(0, 250),
            likes: 0,
            createdAt: Date.now()
          });
          document.getElementById('soc-ach-text').value = '';
          document.getElementById('soc-ach-form')?.classList.add('hidden');
          setFeedStatus('تم نشر إنجازك يدوياً بنجاح ✓', false);
        } catch {
          setFeedStatus('تعذر النشر — تأكد من نشر قواعد social_posts في Firestore.', true);
        }
      } else if (t.closest('#btn-soc-publish-comm')) {
        if (!firestoreDb) return setFeedStatus('لا يوجد اتصال بـ Firestore.', true);
        const cName = (document.getElementById('soc-comm-name')?.value || '').trim();
        const cId = (document.getElementById('soc-comm-id')?.value || '').trim().toUpperCase();
        if (!cName || !cId) return setFeedStatus('يرجى كتابة اسم المجتمع ومعرّف GRP-XXXX.', true);
        const me = getMe();
        try {
          await firestoreDb.collection('social_posts').add({
            type: 'community',
            authorDeviceId: me.devId,
            authorName: me.name,
            authorYear: me.year,
            text: `انضموا إلى مجتمعنا الدراسي «${cName}» للمذاكرة وتبادل الإنجازات!`,
            communityName: cName,
            communityId: cId,
            likes: 0,
            createdAt: Date.now()
          });
          document.getElementById('soc-comm-name').value = '';
          document.getElementById('soc-comm-id').value = '';
          document.getElementById('soc-comm-form')?.classList.add('hidden');
          setFeedStatus('تم نشر مجتمعك الدراسي بنجاح ✓', false);
        } catch {
          setFeedStatus('تعذر النشر الآن.', true);
        }
      } else if (t.closest('[data-copy-soc-comm]')) {
        const cid = t.closest('[data-copy-soc-comm]').getAttribute('data-copy-soc-comm');
        try { await navigator.clipboard.writeText(cid); } catch {}
        setFeedStatus(`تم نسخ معرّف المجتمع ${cid} ✓`, false);
      } else if (t.closest('[data-like-post]')) {
        if (!firestoreDb) return setFeedStatus('لا يوجد اتصال بـ Firestore حالياً.', true);
        const btn = t.closest('[data-like-post]');
        const pid = btn.getAttribute('data-like-post');
        const authorDev = btn.getAttribute('data-author-dev') || '';
        const me = getMe();
        if (me.devId && authorDev && authorDev === me.devId) {
          return setFeedStatus('لا يمكنك تشجيع إنجازك الخاص.', true);
        }
        if (btn.disabled) return;
        const origClass = btn.className;
        const origText = btn.textContent;
        btn.disabled = true;
        btn.className = 'px-2.5 py-1 rounded-lg bg-slate-200 border border-slate-300 text-slate-500 text-[10px] font-extrabold cursor-not-allowed select-none opacity-80';
        try {
          const ref = firestoreDb.collection('social_posts').doc(pid);
          const runLike = async (tx) => {
            const snap = tx ? await tx.get(ref) : await ref.get();
            if (!snap.exists) return 'missing';
            const d = snap.data() || {};
            if (me.devId && d.authorDeviceId === me.devId) return 'self';
            const likedBy = Array.isArray(d.likedBy) ? [...d.likedBy] : [];
            if (me.devId && likedBy.includes(me.devId)) return 'already';
            if (me.devId) likedBy.push(me.devId);
            const payload = { likes: Number(d.likes || 0) + 1, likedBy };
            if (tx) tx.update(ref, payload);
            else await ref.update(payload);
            return 'ok';
          };
          const res = typeof firestoreDb.runTransaction === 'function'
            ? await firestoreDb.runTransaction((tx) => runLike(tx))
            : await runLike(null);
          if (res === 'self') {
            btn.disabled = false;
            btn.className = origClass;
            setFeedStatus('لا يمكنك تشجيع إنجازك الخاص.', true);
          } else if (res === 'already') {
            setFeedStatus('لقد قمت بتشجيع هذا الإنجاز مسبقاً ✓', false);
          } else if (res !== 'ok') {
            btn.disabled = false;
            btn.className = origClass;
            btn.textContent = origText;
          }
        } catch {
          btn.disabled = false;
          btn.className = origClass;
          btn.textContent = origText;
          setFeedStatus('تعذر تسجيل التشجيع، تحقق من الاتصال.', true);
        }
      } else if (t.closest('[data-req-chat-dev]')) {
        if (!firestoreDb) return setFeedStatus('لا يوجد اتصال بـ Firestore.', true);
        const btn = t.closest('[data-req-chat-dev]');
        const peerId = btn.getAttribute('data-req-chat-dev');
        const peerName = btn.getAttribute('data-req-chat-name') || 'طالب';
        const me = getMe();
        if (!me.devId || !peerId || peerId === me.devId) return;
        const pairKey = [me.devId, peerId].sort().join('__');
        try {
          const docRef = firestoreDb.collection('private_chats').doc(pairKey);
          const existing = await docRef.get();
          if (existing.exists) {
            const d = existing.data() || {};
            if (d.status === 'accepted') {
              openChatRoom(pairKey, peerName);
              return;
            }
            if (d.status === 'blocked') {
              setFeedStatus('هذه المحادثة محظورة حالياً.', true);
              return;
            }
            setFeedStatus('يوجد طلب محادثة معلّق بالفعل.', false);
            return;
          }
          await docRef.set({
            participants: [me.devId, peerId].sort(),
            participantNames: { [me.devId]: me.name, [peerId]: peerName },
            requesterId: me.devId,
            status: 'pending',
            lastMessage: '',
            createdAt: Date.now(),
            updatedAt: Date.now()
          });
          setFeedStatus(`تم إرسال طلب محادثة إلى «${peerName}» ✓`, false);
        } catch {
          setFeedStatus('تعذر إرسال الطلب — تأكد من نشر قواعد private_chats.', true);
        }
      } else if (t.closest('[data-accept-chat]')) {
        const cid = t.closest('[data-accept-chat]').getAttribute('data-accept-chat');
        try {
          await firestoreDb.collection('private_chats').doc(cid).update({ status: 'accepted', updatedAt: Date.now() });
          switchTab('chats');
        } catch {}
      } else if (t.closest('[data-reject-chat]')) {
        const cid = t.closest('[data-reject-chat]').getAttribute('data-reject-chat');
        try {
          await firestoreDb.collection('private_chats').doc(cid).delete();
        } catch {}
      } else if (t.closest('[data-open-chat]')) {
        const b = t.closest('[data-open-chat]');
        openChatRoom(b.getAttribute('data-open-chat'), b.getAttribute('data-open-chat-peer'));
      } else if (t.closest('#btn-soc-room-back')) {
        switchTab('chats');
      } else if (t.closest('#btn-soc-room-block')) {
        const b = t.closest('#btn-soc-room-block');
        if (b.dataset.armed !== '1') {
          b.dataset.armed = '1'; b.textContent = 'تأكيد الحظر؟';
          setTimeout(() => { if (b.isConnected) { b.dataset.armed = '0'; b.textContent = 'حظر'; } }, 3500);
          return;
        }
        b.dataset.armed = '0'; b.textContent = 'حظر';
        if (activeChatId && firestoreDb) {
          await firestoreDb.collection('private_chats').doc(activeChatId).update({ status: 'blocked', updatedAt: Date.now() }).catch(() => {});
        }
        switchTab('chats');
      }
    });

    document.addEventListener('submit', async (e) => {
      if (!e.target || e.target.id !== 'soc-room-form') return;
      e.preventDefault();
      if (!firestoreDb || !activeChatId) return;
      const input = document.getElementById('soc-room-input');
      const raw = String(input?.value || '').trim();
      if (!raw) return;
      const now = Date.now();
      if (now - lastMsgTs < COOLDOWN_MS) return;
      lastMsgTs = now;
      const text = raw.slice(0, 300);
      const me = getMe();
      if (input) input.value = '';
      try {
        await firestoreDb.collection('private_chats').doc(activeChatId).collection('messages').add({
          senderId: me.devId,
          senderName: me.name,
          text,
          createdAt: now
        });
        await firestoreDb.collection('private_chats').doc(activeChatId).update({
          lastMessage: text,
          updatedAt: now
        }).catch(() => {});
        enforceMsgCap(activeChatId);
      } catch {}
    });
  })();
  