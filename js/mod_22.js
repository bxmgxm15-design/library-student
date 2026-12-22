
  (function(){
    function showSt(msg, isErr) {
      const el = document.getElementById('adm-gr-status');
      if (!el) return;
      el.textContent = msg;
      el.className = 'text-[11px] font-black rounded-xl px-3 py-2 ' + (isErr ? 'text-rose-700 bg-rose-50 border border-rose-200' : 'text-emerald-700 bg-emerald-50 border border-emerald-200');
      el.classList.remove('hidden');
    }
    function parseLines(id) {
      const el = document.getElementById(id);
      if (!el) return [];
      return el.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    }
    async function loadCfg() {
      const elSt = document.getElementById('adm-gr-status');
      if (elSt) elSt.classList.add('hidden');
      try {
        if (typeof firestoreDb === 'undefined' || !firestoreDb) return;
        const snap = await firestoreDb.collection('app_config').doc('greetings_config').get();
        if (!snap.exists) return;
        const d = snap.data() || {};
        const setVal = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
        setVal('adm-gr-mode', d.mode || 'auto');
        setVal('adm-gr-morning', (d.morning || []).join('\n'));
        setVal('adm-gr-afternoon', (d.afternoon || []).join('\n'));
        setVal('adm-gr-evening', (d.evening || []).join('\n'));
        setVal('adm-gr-night', (d.night || []).join('\n'));
      } catch (e) {
        showSt('تعذّر جلب التحيات المحفوظة حالياً.', true);
      }
    }
    async function saveCfg() {
      const payload = {
        mode: (document.getElementById('adm-gr-mode') || {}).value || 'auto',
        morning: parseLines('adm-gr-morning'),
        afternoon: parseLines('adm-gr-afternoon'),
        evening: parseLines('adm-gr-evening'),
        night: parseLines('adm-gr-night'),
        updatedAt: Date.now()
      };
      try {
        if (typeof firestoreDb === 'undefined' || !firestoreDb) throw new Error('no-db');
        await firestoreDb.collection('app_config').doc('greetings_config').set(payload, { merge: true });
        showSt('تم حفظ التحيات ومزامنتها مع تطبيق مكتبتي بنجاح ✅', false);
      } catch (e) {
        showSt('تعذّر الحفظ في Firestore — تأكد من الاتصال بالإنترنت.', true);
      }
    }
    async function resetCfg() {
      ['adm-gr-morning', 'adm-gr-afternoon', 'adm-gr-evening', 'adm-gr-night'].forEach(id => {
        const e = document.getElementById(id); if (e) e.value = '';
      });
      const m = document.getElementById('adm-gr-mode'); if (m) m.value = 'auto';
      await saveCfg();
    }
    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('#btn-nav-admin-greetings')) {
        document.getElementById('admin-greetings-modal')?.classList.remove('hidden');
        loadCfg();
      } else if (t.closest('#btn-close-adm-greetings')) {
        document.getElementById('admin-greetings-modal')?.classList.add('hidden');
      } else if (t.closest('#btn-adm-gr-save')) {
        saveCfg();
      } else if (t.closest('#btn-adm-gr-reset')) {
        resetCfg();
      }
    });
  })();
  