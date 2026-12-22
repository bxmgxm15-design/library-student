
  (function(){
    let secAlerts = [];
    let unsubSec = null;
    let firstLoad = true;

    function esc(s) {
      return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
    }

    function ensureNavButton() {
      if (document.getElementById('btn-nav-admin-sec')) return;
      const anchor = document.getElementById('btn-nav-admin-dq') || document.getElementById('btn-nav-admin-greetings');
      if (!anchor || !anchor.parentElement) return;
      const btn = document.createElement('button');
      btn.id = 'btn-nav-admin-sec';
      btn.type = 'button';
      btn.className = anchor.className.replace(/bg-[a-z]+-\d+/g, 'bg-rose-50').replace(/text-[a-z]+-\d+/g, 'text-rose-800');
      btn.innerHTML = '🛡️ تنبيهات الحماية والحظر (<span id="admin-sec-nav-badge">0</span>)';
      anchor.parentElement.insertBefore(btn, anchor.nextSibling);
    }

    function renderAlerts() {
      const unread = secAlerts.filter(a => a.status !== 'read').length;
      const cntEl = document.getElementById('admin-sec-cnt');
      const badgeEl = document.getElementById('admin-sec-nav-badge');
      const list = document.getElementById('admin-sec-list');
      if (cntEl) cntEl.textContent = String(secAlerts.length);
      if (badgeEl) badgeEl.textContent = String(unread);
      if (!list) return;
      if (!secAlerts.length) {
        list.innerHTML = '<div class="text-center text-slate-400 font-bold py-8">لا توجد تنبيهات حظر تلقائي حالياً.</div>';
        return;
      }
      list.innerHTML = secAlerts.map(a => {
        const dt = a.createdAt ? new Date(Number(a.createdAt)).toLocaleString('ar-SY') : '';
        const name = a.studentName || 'طالب غير معروف';
        return `<div class="p-3 rounded-2xl border ${a.status !== 'read' ? 'bg-rose-50 border-rose-300' : 'bg-slate-50 border-slate-200'} space-y-1.5">
          <div class="font-black text-rose-800">🚨 قام النظام بحظر حساب الطالب (${esc(name)})</div>
          <div class="text-[11px] font-bold text-slate-700">السبب: ${esc(a.reason || 'نشاط مشبوه')}</div>
          <div class="text-[10px] font-bold text-slate-500">ID: ${esc(a.studentId || a.deviceId || '—')} • ${esc(dt)}</div>
          <div class="flex items-center gap-1.5 pt-1">
            ${a.deviceId ? `<button type="button" data-sec-unban="${esc(a.deviceId)}" data-sec-alert="${esc(a.id)}" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-black">✅ فك الحظر</button>` : ''}
            ${a.status !== 'read' ? `<button type="button" data-sec-read="${esc(a.id)}" class="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 text-[10px] font-black">تمت القراءة</button>` : '<span class="text-[10px] text-emerald-700 font-black">✓ مقروء</span>'}
          </div>
        </div>`;
      }).join('');
    }

    function startListener() {
      if (unsubSec || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      try {
        unsubSec = firestoreDb.collection('security_alerts')
          .orderBy('createdAt', 'desc')
          .limit(50)
          .onSnapshot(snap => {
            const rows = [];
            snap.forEach(d => rows.push({ id: d.id, ...(d.data() || {}) }));
            secAlerts = rows;
            renderAlerts();
            if (!firstLoad && rows.length > 0 && rows[0].status !== 'read') {
              const latest = rows[0];
              const msg = `قام النظام بحظر حساب الطالب (${latest.studentName || 'طالب'}) بسبب نشاط مشبوه`;
              const bMsg = document.getElementById('admin-sec-banner-msg');
              if (bMsg) bMsg.textContent = msg;
              document.getElementById('admin-sec-banner')?.classList.remove('hidden');
            }
            firstLoad = false;
          }, () => {});
      } catch {}
    }

    document.addEventListener('click', async (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('#btn-nav-admin-sec') || t.closest('#btn-admin-open-sec-modal')) {
        document.getElementById('admin-sec-banner')?.classList.add('hidden');
        renderAlerts();
        document.getElementById('admin-sec-alerts-modal')?.classList.remove('hidden');
        return;
      }
      if (t.closest('#btn-close-admin-sec')) {
        document.getElementById('admin-sec-alerts-modal')?.classList.add('hidden');
        return;
      }
      if (t.closest('#btn-admin-hide-sec-banner')) {
        document.getElementById('admin-sec-banner')?.classList.add('hidden');
        return;
      }
      const rd = t.closest('[data-sec-read]');
      if (rd && typeof firestoreDb !== 'undefined' && firestoreDb) {
        const id = rd.getAttribute('data-sec-read');
        await firestoreDb.collection('security_alerts').doc(id).update({ status: 'read' }).catch(() => {});
        return;
      }
      const ub = t.closest('[data-sec-unban]');
      if (ub && typeof firestoreDb !== 'undefined' && firestoreDb) {
        const dev = ub.getAttribute('data-sec-unban');
        const aid = ub.getAttribute('data-sec-alert');
        await firestoreDb.collection('student_profiles').doc(dev).set({ banned: false, banReason: '' }, { merge: true }).catch(() => {});
        await firestoreDb.collection('public_profiles').doc(dev).set({ banned: false }, { merge: true }).catch(() => {});
        if (aid) await firestoreDb.collection('security_alerts').doc(aid).update({ status: 'read' }).catch(() => {});
        return;
      }
    });

    function init() {
      ensureNavButton();
      setTimeout(() => { ensureNavButton(); startListener(); }, 1200);
      setTimeout(() => { ensureNavButton(); startListener(); }, 3500);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();
  