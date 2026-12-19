
  (function(){
    const MY_COMMS_KEY = 'nursing_my_communities_v1';
    const MAX_COMM_MEMBERS = 10;
    let activeCommId = null;
    let activeCommUnsub = null;
    let lastMsgSentAt = 0;

    function esc(v) {
      return String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }
    function getMe() {
      let p = null;
      try { p = JSON.parse(localStorage.getItem('nursing_student_profile_v1') || 'null'); } catch {}
      const devId = localStorage.getItem('nursing_device_id_v1') || ('dev_' + Date.now());
      localStorage.setItem('nursing_device_id_v1', devId);
      return {
        devId,
        name: (p && p.fullName) ? p.fullName : 'طالب تمريض',
        year: (p && p.year) ? Number(p.year) : 1
      };
    }
    function getMyComms() {
      try { return JSON.parse(localStorage.getItem(MY_COMMS_KEY) || '[]') || []; } catch { return []; }
    }
    function saveMyComms(list) {
      try { localStorage.setItem(MY_COMMS_KEY, JSON.stringify(list)); } catch {}
    }
    function genCommId() {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let out = 'GRP-';
      for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
      return out;
    }
    function setCommTab(mode) {
      const isJoin = mode === 'join';
      document.getElementById('comm-join-panel')?.classList.toggle('hidden', !isJoin);
      document.getElementById('comm-create-panel')?.classList.toggle('hidden', isJoin);
      const tJ = document.getElementById('comm-tab-join');
      const tC = document.getElementById('comm-tab-create');
      if (tJ) tJ.className = isJoin ? 'py-2.5 rounded-2xl font-extrabold border bg-teal-600 text-white border-teal-600' : 'py-2.5 rounded-2xl font-extrabold border bg-slate-50 text-slate-700 border-slate-200';
      if (tC) tC.className = !isJoin ? 'py-2.5 rounded-2xl font-extrabold border bg-indigo-600 text-white border-indigo-600' : 'py-2.5 rounded-2xl font-extrabold border bg-slate-50 text-slate-700 border-slate-200';
    }
    function renderMyComms() {
      const box = document.getElementById('comm-my-list');
      if (!box) return;
      const list = getMyComms();
      if (!list.length) {
        box.innerHTML = '<p class="text-center text-slate-400 font-bold py-4">لم تنضم لأي مجتمع بعد.</p>';
        return;
      }
      box.innerHTML = list.map(c => `
        <div class="p-3 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="font-extrabold text-slate-900 truncate">${esc(c.name)}</div>
            <div class="flex items-center gap-1.5 mt-0.5">
              <code class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold" dir="ltr">${esc(c.id)}</code>
              <button type="button" data-comm-copy="${esc(c.id)}" class="text-[10px] font-extrabold text-teal-700">نسخ ID</button>
            </div>
          </div>
          <button type="button" data-comm-open="${esc(c.id)}" class="px-3.5 py-1.5 rounded-xl bg-teal-600 text-white text-[11px] font-extrabold shrink-0">دخول</button>
        </div>
      `).join('');
    }
    function closeRoomListener() {
      if (activeCommUnsub) { try { activeCommUnsub(); } catch {} activeCommUnsub = null; }
      activeCommId = null;
    }
    async function openCommunityRoom(id) {
      if (!id) return;
      closeRoomListener();
      activeCommId = id;
      const me = getMe();
      const myItem = getMyComms().find(x => x.id === id) || { id, name: id };
      document.getElementById('comm-home-view')?.classList.add('hidden');
      document.getElementById('comm-room-view')?.classList.remove('hidden');
      document.getElementById('comm-modal-title').textContent = myItem.name || id;
      document.getElementById('comm-modal-sub').textContent = 'شارك إنجازاتك ودردش مع أعضاء المجتمع';
      document.getElementById('comm-room-id-badge').textContent = id;
      const msgBox = document.getElementById('comm-messages-list');
      if (msgBox) msgBox.innerHTML = '<p class="text-center text-slate-400 py-6 font-bold">جارٍ تحميل الرسائل...</p>';

      if (!firestoreDb) {
        if (msgBox) msgBox.innerHTML = '<p class="text-center text-rose-600 py-6 font-bold">تحتاج للاتصال بالإنترنت لعرض محادثة المجتمع.</p>';
        return;
      }
      try {
        const meta = await firestoreDb.collection('communities').doc(id).get();
        if (meta.exists) {
          const d = meta.data() || {};
          document.getElementById('comm-modal-title').textContent = d.name || id;
          const cnt = Array.isArray(d.members) ? d.members.length : 1;
          const maxM = Number(d.maxMembers) || MAX_COMM_MEMBERS;
          const cntEl = document.getElementById('comm-room-members-cnt');
          if (cntEl) {
            cntEl.textContent = `${cnt}/${maxM} أعضاء`;
            cntEl.className = cnt >= maxM ? 'font-extrabold text-rose-600' : 'font-bold text-slate-600';
          }
        }
      } catch {}

      try {
        activeCommUnsub = firestoreDb.collection('communities').doc(id).collection('messages')
          .orderBy('createdAt', 'desc').limit(50)
          .onSnapshot((snap) => {
            const rows = [];
            snap.forEach(doc => rows.push({ id: doc.id, ...doc.data() }));
            rows.reverse();
            if (!rows.length) {
              if (msgBox) msgBox.innerHTML = '<p class="text-center text-slate-400 py-8 font-bold">لا توجد رسائل بعد — ابدأ المحادثة أو شارك إنجازك!</p>';
              return;
            }
            if (msgBox) {
              msgBox.innerHTML = rows.map(m => {
                const isMe = m.senderId === me.devId;
                const timeStr = m.createdAt ? new Date(m.createdAt).toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' }) : '';
                if (m.type === 'achievement') {
                  return `<div class="p-3 rounded-2xl bg-amber-50 border border-amber-300 text-center space-y-0.5">
                    <div class="text-[11px] font-black text-amber-900">🏆 إنجاز جديد — ${esc(m.senderName)}</div>
                    <div class="text-[11px] font-bold text-slate-800">${esc(m.text)}</div>
                    <div class="text-[9px] text-amber-700">${esc(timeStr)}</div>
                  </div>`;
                }
                return `<div class="flex flex-col ${isMe ? 'items-start' : 'items-end'}">
                  <div class="max-w-[85%] px-3 py-2 rounded-2xl ${isMe ? 'bg-teal-600 text-white' : 'bg-white border border-slate-200 text-slate-800'}">
                    <div class="text-[10px] font-extrabold ${isMe ? 'text-teal-100' : 'text-teal-700'} mb-0.5">${esc(m.senderName)} (س${m.senderYear || 1})</div>
                    <div class="font-bold leading-relaxed break-words">${esc(m.text)}</div>
                    <div class="flex items-center justify-between gap-2 mt-1 text-[9px] ${isMe ? 'text-teal-100' : 'text-slate-400'}">
                      <span>${esc(timeStr)}</span>
                      ${!isMe ? `<button type="button" data-comm-report="${esc(m.id)}" data-comm-rtxt="${esc(m.text)}" class="underline">إبلاغ</button>` : ''}
                    </div>
                  </div>
                </div>`;
              }).join('');
              msgBox.scrollTop = msgBox.scrollHeight;
            }
          }, () => {
            if (msgBox) msgBox.innerHTML = '<p class="text-center text-rose-500 py-6 font-bold">تعذر تحميل الرسائل حالياً.</p>';
          });
      } catch {}
    }

    function backToHome() {
      closeRoomListener();
      document.getElementById('comm-room-view')?.classList.add('hidden');
      document.getElementById('comm-home-view')?.classList.remove('hidden');
      document.getElementById('comm-modal-title').textContent = 'المجتمعات الدراسية';
      document.getElementById('comm-modal-sub').textContent = 'انضم أو أنشئ مجتمعاً لمشاركة التقدم والدردشة مع أصدقائك';
      renderMyComms();
    }

    async function sendCommMessage(text, type) {
      if (!activeCommId || !firestoreDb) return;
      const now = Date.now();
      if (now - lastMsgSentAt < 2000) {
        if (typeof showToast === 'function') showToast('انتظر ثانيتين قبل إرسال رسالة أخرى.');
        return;
      }
      const clean = String(text || '').trim().slice(0, 300);
      if (!clean) return;
      lastMsgSentAt = now;
      const me = getMe();
      try {
        await firestoreDb.collection('communities').doc(activeCommId).collection('messages').add({
          senderId: me.devId,
          senderName: me.name,
          senderYear: me.year,
          text: clean,
          type: type || 'chat',
          createdAt: now
        });
      } catch {
        if (typeof showToast === 'function') showToast('تعذر إرسال الرسالة، تحقق من الاتصال.');
      }
    }

    document.addEventListener('click', async (e) => {
      const t = e.target;
      if (t.closest('#btn-nav-communities')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        document.getElementById('student-communities-modal')?.classList.remove('hidden');
        backToHome();
      } else if (t.closest('#btn-close-communities')) {
        closeRoomListener();
        document.getElementById('student-communities-modal')?.classList.add('hidden');
      } else if (t.closest('#comm-tab-join')) setCommTab('join');
      else if (t.closest('#comm-tab-create')) setCommTab('create');
      else if (t.closest('#btn-comm-back')) backToHome();
      else if (t.closest('[data-comm-open]')) {
        openCommunityRoom(t.closest('[data-comm-open]').getAttribute('data-comm-open'));
      } else if (t.closest('[data-comm-copy]') || t.closest('#btn-comm-copy-id')) {
        const cid = t.closest('[data-comm-copy]')?.getAttribute('data-comm-copy') || activeCommId || '';
        if (cid) {
          try { navigator.clipboard.writeText(cid); } catch {}
          if (typeof showToast === 'function') showToast(`تم نسخ رمز المجتمع: ${cid} ✓`);
        }
      } else if (t.closest('#btn-comm-create-submit')) {
        const name = (document.getElementById('comm-create-name')?.value || '').trim();
        const desc = (document.getElementById('comm-create-desc')?.value || '').trim();
        const err = document.getElementById('comm-create-err');
        if (err) err.classList.add('hidden');
        if (name.length < 3) {
          if (err) { err.textContent = 'يرجى كتابة اسم مجتمع واضح (3 أحرف على الأقل).'; err.classList.remove('hidden'); }
          return;
        }
        if (!firestoreDb) {
          if (err) { err.textContent = 'تحتاج للاتصال بالإنترنت لإنشاء مجتمع.'; err.classList.remove('hidden'); }
          return;
        }
        const me = getMe();
        const cid = genCommId();
        try {
          await firestoreDb.collection('communities').doc(cid).set({
            id: cid, name, desc,
            creatorId: me.devId, creatorName: me.name,
            members: [me.devId],
            maxMembers: MAX_COMM_MEMBERS,
            createdAt: Date.now()
          });
          const list = getMyComms().filter(x => x.id !== cid);
          list.unshift({ id: cid, name });
          saveMyComms(list);
          document.getElementById('comm-create-name').value = '';
          document.getElementById('comm-create-desc').value = '';
          if (typeof showToast === 'function') showToast(`تم إنشاء المجتمع! رمز الانضمام: ${cid} ✓`);
          openCommunityRoom(cid);
        } catch {
          if (err) { err.textContent = 'تعذر إنشاء المجتمع، تحقق من قواعد Firestore والاتصال.'; err.classList.remove('hidden'); }
        }
      } else if (t.closest('#btn-comm-join-submit')) {
        const cid = (document.getElementById('comm-join-id')?.value || '').trim().toUpperCase();
        const err = document.getElementById('comm-join-err');
        if (err) err.classList.add('hidden');
        if (!cid) {
          if (err) { err.textContent = 'يرجى إدخال رمز المجتمع (مثال: GRP-4829).'; err.classList.remove('hidden'); }
          return;
        }
        if (!firestoreDb) {
          if (err) { err.textContent = 'تحتاج للاتصال بالإنترنت للانضمام إلى مجتمع.'; err.classList.remove('hidden'); }
          return;
        }
        try {
          const ref = firestoreDb.collection('communities').doc(cid);
          const me = getMe();
          let joinedName = cid;
          const result = typeof firestoreDb.runTransaction === 'function'
            ? await firestoreDb.runTransaction(async (tx) => {
                const snap = await tx.get(ref);
                if (!snap.exists) return { ok: false, reason: 'not_found' };
                const d = snap.data() || {};
                const mems = Array.isArray(d.members) ? [...d.members] : [];
                const maxM = Number(d.maxMembers) || MAX_COMM_MEMBERS;
                if (!mems.includes(me.devId)) {
                  if (mems.length >= maxM) return { ok: false, reason: 'full', maxM, count: mems.length };
                  mems.push(me.devId);
                  tx.update(ref, { members: mems, maxMembers: maxM });
                }
                return { ok: true, name: d.name || cid };
              })
            : await (async () => {
                const snap = await ref.get();
                if (!snap.exists) return { ok: false, reason: 'not_found' };
                const d = snap.data() || {};
                const mems = Array.isArray(d.members) ? [...d.members] : [];
                const maxM = Number(d.maxMembers) || MAX_COMM_MEMBERS;
                if (!mems.includes(me.devId)) {
                  if (mems.length >= maxM) return { ok: false, reason: 'full', maxM, count: mems.length };
                  mems.push(me.devId);
                  await ref.update({ members: mems, maxMembers: maxM });
                }
                return { ok: true, name: d.name || cid };
              })();

          if (!result.ok) {
            if (err) {
              err.textContent = result.reason === 'full'
                ? `عذراً، هذا المجتمع مكتمل (${result.count}/${result.maxM} أعضاء). الحد الأقصى هو ${result.maxM} أفراد.`
                : 'لم يُعثر على مجتمع بهذا الرمز. تأكد من الـ ID.';
              err.classList.remove('hidden');
            }
            return;
          }
          joinedName = result.name || cid;
          const list = getMyComms().filter(x => x.id !== cid);
          list.unshift({ id: cid, name: joinedName });
          saveMyComms(list);
          document.getElementById('comm-join-id').value = '';
          if (typeof showToast === 'function') showToast(`تم انضمامك إلى «${joinedName}» ✓`);
          openCommunityRoom(cid);
        } catch {
          if (err) { err.textContent = 'تعذر الانضمام، تحقق من الاتصال وقواعد Firestore.'; err.classList.remove('hidden'); }
        }
      } else if (t.closest('#btn-comm-leave')) {
        if (!activeCommId) return;
        const cid = activeCommId;
        saveMyComms(getMyComms().filter(x => x.id !== cid));
        if (typeof showToast === 'function') showToast('تمت مغادرة المجتمع.');
        backToHome();
      } else if (t.closest('#btn-comm-share-ach')) {
        let solved = 0, correct = 0;
        try {
          const st = JSON.parse(localStorage.getItem('nursing_daily_stats_v1') || '{}');
          Object.values(st).forEach(v => { solved += Number(v.solved || 0); correct += Number(v.correct || 0); });
        } catch {}
        const pct = solved > 0 ? Math.round((correct / solved) * 100) : 0;
        const msg = `حللت ${solved} سؤالاً بنسبة دقة ${pct}% (${correct} إجابة صحيحة) — واصلوا التقدّم! 💪`;
        sendCommMessage(msg, 'achievement');
      } else if (t.closest('[data-comm-report]')) {
        const b = t.closest('[data-comm-report]');
        const rtxt = b.getAttribute('data-comm-rtxt') || '';
        if (firestoreDb) {
          const me = getMe();
          firestoreDb.collection('student_reports').add({
            type: 'community_report',
            message: `بلاغ في المجتمع ${activeCommId}: ${rtxt}`,
            deviceId: me.devId,
            createdAt: Date.now()
          }).catch(() => {});
        }
        if (typeof showToast === 'function') showToast('تم إرسال البلاغ للإدارة بنجاح ✓');
      }
    });

    document.addEventListener('submit', (e) => {
      if (e.target && e.target.id === 'comm-chat-form') {
        e.preventDefault();
        const inp = document.getElementById('comm-chat-input');
        const txt = (inp?.value || '').trim();
        if (!txt) return;
        inp.value = '';
        sendCommMessage(txt, 'chat');
      }
    });
  })();
  