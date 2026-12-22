
  (function(){
    function esc(v) {
      return String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }
    async function loadAdminComms() {
      const box = document.getElementById('admin-comms-list');
      if (!box) return;
      if (!firestoreDb) { box.innerHTML = '<p class="text-center text-rose-500 font-bold py-4">لا يوجد اتصال بـ Firestore.</p>'; return; }
      box.innerHTML = '<p class="text-center text-slate-400 font-bold py-4">جارٍ التحميل...</p>';
      try {
        const snap = await firestoreDb.collection('communities').get();
        const rows = [];
        snap.forEach(d => rows.push({ id: d.id, ...(d.data() || {}) }));
        rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        if (!rows.length) {
          box.innerHTML = '<p class="text-center text-slate-400 font-bold py-6">لا توجد مجتمعات منشأة بعد.</p>';
          return;
        }
        box.innerHTML = rows.map(c => {
          const memCnt = Array.isArray(c.members) ? c.members.length : 0;
          const maxM = Number(c.maxMembers) || 10;
          const isFull = memCnt >= maxM;
          return `
          <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div class="font-extrabold text-slate-900">${esc(c.name || c.id)} <code class="px-1.5 py-0.5 rounded bg-slate-900 text-amber-300 text-[10px]" dir="ltr">${esc(c.id)}</code>${isFull ? ' <span class="px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-extrabold">مكتمل</span>' : ''}</div>
              <div class="text-[11px] text-slate-500 mt-0.5">المنشئ: ${esc(c.creatorName || '—')} • الأعضاء: <span class="${isFull ? 'font-extrabold text-rose-600' : 'font-bold text-slate-700'}">${memCnt}/${maxM}</span></div>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" data-adm-view-comm="${esc(c.id)}" class="px-2.5 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800 text-[11px] font-bold">عرض الرسائل</button>
              <button type="button" data-adm-del-comm="${esc(c.id)}" class="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-extrabold">حذف المجتمع</button>
            </div>
          </div>
        `;
        }).join('');
      } catch (err) {
        box.innerHTML = `<p class="text-center text-rose-600 font-bold py-4">تعذر الجلب: ${esc(err.code || err.message || '')}</p>`;
      }
    }
    async function viewCommMessages(cid) {
      const mBox = document.getElementById('admin-comm-msgs-box');
      if (!mBox || !firestoreDb) return;
      mBox.classList.remove('hidden');
      mBox.innerHTML = '<p class="text-slate-400 font-bold">جارٍ جلب رسائل المجتمع...</p>';
      try {
        const snap = await firestoreDb.collection('communities').doc(cid).collection('messages').orderBy('createdAt', 'desc').limit(50).get();
        const rows = [];
        snap.forEach(d => rows.push({ id: d.id, ...(d.data() || {}) }));
        if (!rows.length) {
          mBox.innerHTML = `<div class="font-extrabold text-slate-700">رسائل ${esc(cid)}:</div><p class="text-slate-400">لا توجد رسائل.</p>`;
          return;
        }
        mBox.innerHTML = `<div class="font-extrabold text-slate-800">رسائل المجتمع (${esc(cid)}):</div>` + rows.map(m => `
          <div class="p-2.5 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-2">
            <div><span class="font-extrabold text-teal-800">${esc(m.senderName || 'طالب')}:</span> ${esc(m.text || '')}</div>
            <button type="button" data-adm-del-cmsg="${esc(cid)}:${esc(m.id)}" class="px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold shrink-0">حذف</button>
          </div>
        `).join('');
      } catch {}
    }

    document.addEventListener('click', async (e) => {
      const t = e.target;
      if (t.closest('#btn-nav-admin-communities')) {
        document.getElementById('admin-nav-menu')?.classList.add('hidden');
        document.getElementById('admin-communities-modal')?.classList.remove('hidden');
        loadAdminComms();
      } else if (t.closest('#btn-close-adm-comms')) {
        document.getElementById('admin-communities-modal')?.classList.add('hidden');
      } else if (t.closest('#btn-adm-refresh-comms')) {
        loadAdminComms();
      } else if (t.closest('[data-adm-view-comm]')) {
        viewCommMessages(t.closest('[data-adm-view-comm]').getAttribute('data-adm-view-comm'));
      } else if (t.closest('[data-adm-del-comm]')) {
        const b = t.closest('[data-adm-del-comm]');
        const cid = b.getAttribute('data-adm-del-comm');
        if (b.getAttribute('data-armed') !== '1') {
          b.setAttribute('data-armed', '1'); b.textContent = 'تأكيد الحذف؟';
          setTimeout(() => { if (b.isConnected) { b.removeAttribute('data-armed'); b.textContent = 'حذف المجتمع'; } }, 4000);
          return;
        }
        try {
          await firestoreDb.collection('communities').doc(cid).delete();
          if (window.logAdminAudit) window.logAdminAudit('حذف مجتمع', cid);
          loadAdminComms();
          document.getElementById('admin-comm-msgs-box')?.classList.add('hidden');
        } catch {}
      } else if (t.closest('[data-adm-del-cmsg]')) {
        const [cid, mid] = (t.closest('[data-adm-del-cmsg]').getAttribute('data-adm-del-cmsg') || '').split(':');
        if (!cid || !mid) return;
        try {
          await firestoreDb.collection('communities').doc(cid).collection('messages').doc(mid).delete();
          viewCommMessages(cid);
        } catch {}
      }
    });
  })();
  