
  (function () {
    let activeChatId = '';
    let activeChatStatus = 'accepted';

    function esc(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function setSt(msg, isErr) {
      const el = document.getElementById('adm-soc-status');
      if (!el) return;
      el.textContent = msg;
      el.className = 'mx-3 mt-2 rounded-xl border px-3 py-2 text-xs font-extrabold ' + (isErr ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-800');
      el.classList.remove('hidden');
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.add('hidden'), 3500);
    }

    function switchTab(tab) {
      ['posts', 'chats', 'msgs'].forEach(p => {
        document.getElementById('adm-soc-panel-' + p)?.classList.toggle('hidden', p !== tab);
      });
      document.querySelectorAll('.adm-soc-tab').forEach(b => {
        const active = b.getAttribute('data-adm-soc-tab') === tab;
        b.className = 'adm-soc-tab py-2 rounded-xl ' + (active ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600');
      });
    }

    async function loadPosts() {
      const box = document.getElementById('adm-soc-panel-posts');
      if (!box) return;
      if (!firestoreDb) { box.innerHTML = '<div class="text-center text-rose-500 font-bold py-6">لا يوجد اتصال بـ Firestore.</div>'; return; }
      box.innerHTML = '<div class="text-center text-slate-400 font-bold py-6">جارٍ التحميل...</div>';
      try {
        const snap = await firestoreDb.collection('social_posts').orderBy('createdAt', 'desc').limit(80).get();
        const cntEl = document.getElementById('adm-soc-posts-cnt');
        if (cntEl) cntEl.textContent = String(snap.size);
        if (snap.empty) { box.innerHTML = '<div class="text-center text-slate-400 font-bold py-6">لا توجد منشورات حالياً.</div>'; return; }
        const rows = [];
        snap.forEach(d => {
          const p = d.data() || {};
          const dt = p.createdAt ? new Date(p.createdAt).toLocaleDateString('ar-SY') : '';
          rows.push(
            '<div class="p-3 rounded-2xl bg-white border border-slate-200 flex items-start justify-between gap-2">'
            + '<div class="min-w-0 flex-1 space-y-1">'
            + '<div class="font-black text-slate-900">' + esc(p.authorName || 'طالب') + ' <span class="text-[10px] font-bold text-slate-400">· السنة ' + esc(p.authorYear || '-') + (dt ? ' · ' + esc(dt) : '') + '</span></div>'
            + '<div class="text-slate-700 font-bold whitespace-pre-wrap break-words">' + esc(p.text || '') + '</div>'
            + (p.communityId ? '<div class="text-[10px] font-mono font-black text-violet-700" dir="ltr">' + esc(p.communityId) + '</div>' : '')
            + '</div>'
            + '<button type="button" data-adm-del-post="' + esc(d.id) + '" class="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-extrabold shrink-0">حذف</button>'
            + '</div>'
          );
        });
        box.innerHTML = rows.join('');
      } catch {
        box.innerHTML = '<div class="text-center text-rose-500 font-bold py-6">تعذر تحميل المنشورات (تأكد من قواعد social_posts).</div>';
      }
    }

    async function loadChats() {
      const box = document.getElementById('adm-soc-panel-chats');
      if (!box) return;
      if (!firestoreDb) { box.innerHTML = '<div class="text-center text-rose-500 font-bold py-6">لا يوجد اتصال بـ Firestore.</div>'; return; }
      box.innerHTML = '<div class="text-center text-slate-400 font-bold py-6">جارٍ التحميل...</div>';
      try {
        const snap = await firestoreDb.collection('private_chats').get();
        const cntEl = document.getElementById('adm-soc-chats-cnt');
        if (cntEl) cntEl.textContent = String(snap.size);
        if (snap.empty) { box.innerHTML = '<div class="text-center text-slate-400 font-bold py-6">لا توجد محادثات خاصة حالياً.</div>'; return; }
        const items = [];
        snap.forEach(d => items.push({ id: d.id, ...(d.data() || {}) }));
        items.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        box.innerHTML = items.map(c => {
          const names = c.participantNames ? Object.values(c.participantNames).join(' ↔ ') : 'طالبان';
          const badge = c.status === 'accepted'
            ? '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">نشطة</span>'
            : (c.status === 'blocked'
              ? '<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-extrabold">محظورة</span>'
              : '<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold">طلب معلّق</span>');
          return '<div class="p-3 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-2">'
            + '<div class="min-w-0 flex-1 space-y-0.5">'
            + '<div class="flex items-center gap-1.5 flex-wrap"><span class="font-black text-slate-900">' + esc(names) + '</span>' + badge + '</div>'
            + '<div class="text-[10px] font-bold text-slate-500 truncate">' + esc(c.lastMessage || 'لا توجد رسائل بعد') + '</div>'
            + '</div>'
            + '<button type="button" data-adm-open-chat="' + esc(c.id) + '" data-adm-chat-names="' + esc(names) + '" data-adm-chat-status="' + esc(c.status || 'pending') + '" class="px-2.5 py-1.5 rounded-xl bg-indigo-600 text-white text-[10px] font-black shrink-0">مراقبة</button>'
            + '</div>';
        }).join('');
      } catch {
        box.innerHTML = '<div class="text-center text-rose-500 font-bold py-6">تعذر تحميل المحادثات (تأكد من قواعد private_chats).</div>';
      }
    }

    async function openChatMsgs(chatId, names, status) {
      activeChatId = chatId;
      activeChatStatus = status || 'accepted';
      document.getElementById('adm-soc-msgs-title').textContent = names || 'محادثة';
      const blkBtn = document.getElementById('btn-adm-soc-toggle-block');
      if (blkBtn) blkBtn.textContent = activeChatStatus === 'blocked' ? 'فك الحظر' : 'حظر';
      switchTab('msgs');
      const box = document.getElementById('adm-soc-msgs-list');
      if (!box) return;
      box.innerHTML = '<div class="text-center text-slate-400 font-bold py-6">جارٍ تحميل الرسائل...</div>';
      try {
        const snap = await firestoreDb.collection('private_chats').doc(chatId).collection('messages').orderBy('createdAt', 'asc').get();
        if (snap.empty) { box.innerHTML = '<div class="text-center text-slate-400 font-bold py-6">لا توجد رسائل داخل هذه المحادثة.</div>'; return; }
        const rows = [];
        snap.forEach(d => {
          const m = d.data() || {};
          rows.push(
            '<div class="p-2.5 rounded-2xl bg-white border border-slate-200 flex items-start justify-between gap-2">'
            + '<div class="min-w-0 flex-1">'
            + '<div class="text-[10px] font-black text-indigo-700">' + esc(m.senderName || 'طالب') + '</div>'
            + '<div class="text-slate-800 font-bold whitespace-pre-wrap break-words">' + esc(m.text || '') + '</div>'
            + '</div>'
            + '<button type="button" data-adm-del-msg="' + esc(d.id) + '" class="px-2 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-black shrink-0">حذف</button>'
            + '</div>'
          );
        });
        box.innerHTML = rows.join('');
      } catch {
        box.innerHTML = '<div class="text-center text-rose-500 font-bold py-6">تعذر تحميل الرسائل.</div>';
      }
    }

    function armButton(btn, confirmTxt, origTxt) {
      if (btn.dataset.armed !== '1') {
        btn.dataset.armed = '1'; btn.textContent = confirmTxt;
        clearTimeout(btn._t);
        btn._t = setTimeout(() => { if (btn.isConnected) { btn.dataset.armed = '0'; btn.textContent = origTxt; } }, 3500);
        return false;
      }
      clearTimeout(btn._t); btn.dataset.armed = '0'; btn.textContent = origTxt;
      return true;
    }

    document.addEventListener('click', async (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#btn-nav-admin-social')) {
        document.getElementById('admin-nav-menu')?.classList.add('hidden');
        switchTab('posts');
        document.getElementById('admin-social-modal')?.classList.remove('hidden');
        loadPosts();
        loadChats();
      } else if (t.closest('.adm-soc-tab')) {
        const tab = t.closest('.adm-soc-tab').getAttribute('data-adm-soc-tab');
        switchTab(tab);
        if (tab === 'posts') loadPosts();
        else if (tab === 'chats') loadChats();
      } else if (t.closest('[data-adm-del-post]')) {
        const b = t.closest('[data-adm-del-post]');
        if (!armButton(b, 'تأكيد؟', 'حذف')) return;
        const pid = b.getAttribute('data-adm-del-post');
        try {
          await firestoreDb.collection('social_posts').doc(pid).delete();
          setSt('تم حذف المنشور بنجاح ✓', false);
          loadPosts();
        } catch { setSt('تعذر حذف المنشور.', true); }
      } else if (t.closest('[data-adm-open-chat]')) {
        const b = t.closest('[data-adm-open-chat]');
        openChatMsgs(b.getAttribute('data-adm-open-chat'), b.getAttribute('data-adm-chat-names'), b.getAttribute('data-adm-chat-status'));
      } else if (t.closest('#btn-adm-soc-back')) {
        switchTab('chats');
        loadChats();
      } else if (t.closest('[data-adm-del-msg]')) {
        const b = t.closest('[data-adm-del-msg]');
        if (!armButton(b, 'تأكيد؟', 'حذف')) return;
        const mid = b.getAttribute('data-adm-del-msg');
        try {
          await firestoreDb.collection('private_chats').doc(activeChatId).collection('messages').doc(mid).delete();
          setSt('تم حذف الرسالة ✓', false);
          openChatMsgs(activeChatId, document.getElementById('adm-soc-msgs-title')?.textContent || '', activeChatStatus);
        } catch { setSt('تعذر حذف الرسالة.', true); }
      } else if (t.closest('#btn-adm-soc-toggle-block')) {
        if (!activeChatId || !firestoreDb) return;
        const nextStatus = activeChatStatus === 'blocked' ? 'accepted' : 'blocked';
        try {
          await firestoreDb.collection('private_chats').doc(activeChatId).update({ status: nextStatus, updatedAt: Date.now() });
          activeChatStatus = nextStatus;
          t.closest('#btn-adm-soc-toggle-block').textContent = nextStatus === 'blocked' ? 'فك الحظر' : 'حظر';
          setSt(nextStatus === 'blocked' ? 'تم حظر المحادثة ✓' : 'تم فك الحظر عن المحادثة ✓', false);
        } catch { setSt('تعذر تحديث حالة المحادثة.', true); }
      } else if (t.closest('#btn-adm-soc-del-chat')) {
        const b = t.closest('#btn-adm-soc-del-chat');
        if (!armButton(b, 'تأكيد الحذف؟', 'حذف المحادثة')) return;
        if (!activeChatId || !firestoreDb) return;
        try {
          const snap = await firestoreDb.collection('private_chats').doc(activeChatId).collection('messages').get();
          await Promise.all(snap.docs.map(d => d.ref.delete().catch(() => {})));
          await firestoreDb.collection('private_chats').doc(activeChatId).delete();
          setSt('تم حذف المحادثة وجميع رسائلها ✓', false);
          switchTab('chats');
          loadChats();
        } catch { setSt('تعذر حذف المحادثة.', true); }
      }
    });
  })();
  