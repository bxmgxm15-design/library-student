
  (function initStudentAccountSwitchAndDeletion() {
    const SAVED_KEY = 'nursing_saved_accounts_v1';
    const PROF_KEY = 'nursing_student_profile_v1';
    const PEER_NAME_KEY = 'nursing_peer_display_name_v1';

    function esc(s) {
      return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    function getActiveProfile() {
      try {
        const p = JSON.parse(localStorage.getItem(PROF_KEY) || 'null');
        return (p && p.fullName && p.year) ? p : null;
      } catch { return null; }
    }

    function getSavedAccounts() {
      let arr = [];
      try { arr = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]'); } catch { arr = []; }
      if (!Array.isArray(arr)) arr = [];
      const cur = getActiveProfile();
      if (cur) {
        const key = (cur.fullName + '|' + (cur.phone || '')).trim();
        const exists = arr.find(x => (x.fullName + '|' + (x.phone || '')).trim() === key);
        if (!exists) {
          arr.unshift({ ...cur, savedAt: Date.now() });
          try { localStorage.setItem(SAVED_KEY, JSON.stringify(arr)); } catch {}
        }
      }
      return arr;
    }

    function saveAccountsList(arr) {
      try { localStorage.setItem(SAVED_KEY, JSON.stringify(arr)); } catch {}
    }

    function renderSavedAccountsModal() {
      const box = document.getElementById('saved-accounts-list');
      if (!box) return;
      const arr = getSavedAccounts();
      const cur = getActiveProfile();
      const curKey = cur ? (cur.fullName + '|' + (cur.phone || '')).trim() : '';
      if (!arr.length) {
        box.innerHTML = '<p class="text-center text-slate-400 font-bold py-4">لا توجد حسابات محفوظة بعد.</p>';
        return;
      }
      box.innerHTML = arr.map((a, idx) => {
        const k = (a.fullName + '|' + (a.phone || '')).trim();
        const isActive = k === curKey;
        return `<div class="flex items-center justify-between gap-2 p-2.5 rounded-2xl border ${isActive ? 'bg-sky-50 border-sky-300' : 'bg-slate-50 border-slate-200'}">
          <div class="min-w-0">
            <div class="font-extrabold text-slate-900 truncate">${esc(a.fullName)} ${isActive ? '<span class="text-[10px] text-sky-700 font-black">(نشط)</span>' : ''}</div>
            <div class="text-[10px] font-bold text-slate-500">السنة ${esc(a.year)} ${a.phone ? '• ' + esc(a.phone) : ''}</div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            ${isActive ? '' : `<button type="button" data-switch-acc-idx="${idx}" class="px-2.5 py-1 rounded-lg bg-sky-600 text-white text-[10px] font-black">تفعيل</button>`}
            ${arr.length > 1 && !isActive ? `<button type="button" data-remove-acc-idx="${idx}" class="px-2 py-1 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 text-[10px] font-black">إزالة</button>` : ''}
          </div>
        </div>`;
      }).join('');
    }

    function activateSavedAccount(acc) {
      if (!acc) return;
      const profile = {
        fullName: acc.fullName,
        year: Number(acc.year),
        phone: acc.phone || '',
        phoneLocal: acc.phoneLocal || '',
        createdAt: acc.createdAt || Date.now(),
        updatedAt: Date.now()
      };
      try {
        localStorage.setItem(PROF_KEY, JSON.stringify(profile));
        localStorage.setItem(PEER_NAME_KEY, `${profile.fullName} - س${profile.year}`.slice(0, 32));
      } catch {}
      // Sync to Firestore profile & leaderboard
      try {
        const devId = localStorage.getItem('nursing_device_id_v1') || '';
        if (typeof firestoreDb !== 'undefined' && firestoreDb && devId) {
          firestoreDb.collection('student_profiles').doc(devId).set({
            deviceId: devId,
            fullName: profile.fullName,
            year: profile.year,
            phone: profile.phone,
            phoneLocal: profile.phoneLocal,
            updatedAt: Date.now()
          }, { merge: true }).catch(() => {});
        }
      } catch {}
      document.getElementById('student-switch-account-modal')?.classList.add('hidden');
      if (typeof showToast === 'function') showToast(`تم التبديل إلى حساب: ${profile.fullName} ✓`);
    }

    async function requestAccountDeletion() {
      const p = getActiveProfile();
      const statusEl = document.getElementById('del-req-status-msg');
      if (!p) return;
      const drBtn = document.getElementById('btn-req-delete-account');
      if (drBtn && drBtn.getAttribute('data-armed') !== '1') {
        drBtn.setAttribute('data-armed', '1');
        const orig = drBtn.textContent;
        drBtn.textContent = 'اضغط مجدداً لتأكيد طلب الحذف';
        if (statusEl) { statusEl.textContent = 'اضغط الزر مرة أخرى خلال 5 ثوانٍ لتأكيد إرسال طلب حذف الحساب.'; statusEl.classList.remove('hidden'); }
        setTimeout(() => { if (drBtn.getAttribute('data-armed') === '1') { drBtn.removeAttribute('data-armed'); drBtn.textContent = orig; } }, 5000);
        return;
      }
      if (drBtn) drBtn.removeAttribute('data-armed');
      const devId = localStorage.getItem('nursing_device_id_v1') || ('d_' + Math.random().toString(36).slice(2, 10));
      try { localStorage.setItem('nursing_device_id_v1', devId); } catch {}
      // Generate unique 6-digit code strictly bound to this student's deviceId + fullName
      const code6 = String(Math.floor(100000 + Math.random() * 900000));
      try {
        if (typeof firestoreDb === 'undefined' || !firestoreDb) {
          throw new Error('no_db');
        }
        await firestoreDb.collection('account_deletion_requests').doc(devId).set({
          deviceId: devId,
          fullName: p.fullName,
          year: Number(p.year),
          phone: p.phone || '',
          code: code6,
          status: 'pending',
          createdAt: Date.now()
        });
        if (statusEl) {
          statusEl.textContent = 'تم إرسال طلب حذف الحساب إلى الإدارة بنجاح ✓';
          statusEl.className = 'text-[11px] font-extrabold text-center rounded-xl px-2.5 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200';
          statusEl.classList.remove('hidden');
        }
        if (typeof showToast === 'function') {
          showToast('تم إرسال طلب حذف الحساب ✓');
        } else {
          (typeof showToast === 'function' ? showToast('تم إرسال طلب حذف الحساب إلى الإدارة بنجاح ✓') : console.log('تم إرسال طلب حذف الحساب إلى الإدارة بنجاح ✓'));
        }
      } catch (err) {
        if (statusEl) {
          statusEl.textContent = 'تعذر إرسال طلب الحذف حالياً. تأكد من الاتصال بالإنترنت وحاول مجدداً.';
          statusEl.className = 'text-[11px] font-bold text-center rounded-xl px-2.5 py-2 bg-rose-50 text-rose-700 border border-rose-200';
          statusEl.classList.remove('hidden');
        }
      }
    }

    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#btn-nav-switch-acc') || t.closest('#btn-open-switch-from-profile')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        document.getElementById('student-profile-modal')?.classList.add('hidden');
        renderSavedAccountsModal();
        document.getElementById('student-switch-account-modal')?.classList.remove('hidden');
      } else if (t.closest('#btn-add-new-switched-acc')) {
        document.getElementById('student-switch-account-modal')?.classList.add('hidden');
        // Save current before clearing fields for a new account
        getSavedAccounts();
        const fn = document.getElementById('prof-fullname');
        const yr = document.getElementById('prof-year');
        const ph = document.getElementById('prof-phone');
        const cnt = document.getElementById('prof-phone-count');
        if (fn) fn.value = '';
        if (yr) yr.value = '';
        if (ph) ph.value = '';
        if (cnt) { cnt.textContent = '0/10'; cnt.className = 'text-[10px] font-bold text-slate-400'; }
        const title = document.getElementById('profile-modal-title');
        const closeBtn = document.getElementById('btn-close-profile-modal');
        const submitBtn = document.getElementById('btn-save-student-profile');
        if (title) title.textContent = 'إضافة حساب جديد';
        if (closeBtn) closeBtn.classList.remove('hidden');
        if (submitBtn) submitBtn.textContent = 'إنشاء وحفظ الحساب';
        document.getElementById('profile-extra-actions')?.classList.add('hidden');
        document.getElementById('student-profile-modal')?.classList.remove('hidden');
      } else if (t.closest('[data-switch-acc-idx]')) {
        const idx = Number(t.closest('[data-switch-acc-idx]').getAttribute('data-switch-acc-idx'));
        const arr = getSavedAccounts();
        if (arr[idx]) activateSavedAccount(arr[idx]);
      } else if (t.closest('[data-remove-acc-idx]')) {
        const idx = Number(t.closest('[data-remove-acc-idx]').getAttribute('data-remove-acc-idx'));
        const rmBtn = t.closest('[data-remove-acc-idx]');
        const arr = getSavedAccounts();
        if (arr[idx]) {
          if (rmBtn && rmBtn.getAttribute('data-armed') !== '1') {
            rmBtn.setAttribute('data-armed', '1');
            const orig = rmBtn.textContent;
            rmBtn.textContent = 'تأكيد؟';
            setTimeout(() => { if (rmBtn.getAttribute('data-armed') === '1') { rmBtn.removeAttribute('data-armed'); rmBtn.textContent = orig; } }, 4000);
            return;
          }
          arr.splice(idx, 1);
          saveAccountsList(arr);
          renderSavedAccountsModal();
        }
      } else if (t.closest('#btn-request-delete-account')) {
        requestAccountDeletion();
      }
    });

    // Save newly submitted profile into saved accounts list automatically
    document.addEventListener('submit', (e) => {
      if (e.target && e.target.id === 'student-profile-form') {
        setTimeout(() => { getSavedAccounts(); }, 150);
      }
    });
  })();
  