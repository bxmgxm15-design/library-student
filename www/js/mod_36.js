
(function(){
  const TRIVIAL_RE = /(مدرس المادة|أستاذ المادة|استاذ المادة|دكتور المادة|إعداد\s*:|اعداد\s*:|تأليف|اشراف|إشراف|جامعة\s+|كلية\s+|قسم\s+ال|العام الدراسي|السنة الدراسية|الفصل الدراسي|جدول المحتويات|الفهرس|فهرس|صفحة الغلاف|غلاف الكتاب|جميع الحقوق محفوظة|حقوق الطبع|تاريخ النشر|رقم الطبعة|بسم الله الرحمن الرحيم|المملكة|الجمهورية العربية السورية)/i;
  const TOC_RE = /(\.{3,}|…{2,}|فهرس المحتويات|جدول المحتويات|قائمة المحتويات)/i;

  function fixArabicSpelling(str){
    if (!str) return '';
    return String(str)
      .replace(/[ـ]+/g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s+([،؛.:؟!])/g, '$1')
      .replace(/([،؛؟!])([^\s\d])/g, '$1 $2')
      .replace(/الى/g, 'إلى')
      .replace(/التى/g, 'التي')
      .replace(/الذى/g, 'الذي')
      .replace(/هى/g, 'هي')
      .replace(/فى/g, 'في')
      .replace(/مسؤلية/g, 'مسؤولية')
      .replace(/اخطاء/g, 'أخطاء')
      .replace(/ادارة/g, 'إدارة')
      .replace(/اضافة/g, 'إضافة')
      .replace(/ازالة/g, 'إزالة')
      .replace(/إختبار/g, 'اختبار')
      .replace(/إستخدام/g, 'استخدام')
      .replace(/إنتشار/g, 'انتشار')
      .replace(/إرتفاع/g, 'ارتفاع')
      .replace(/إنخفاض/g, 'انخفاض')
      .replace(/إستجابة/g, 'استجابة')
      .replace(/إعتبار/g, 'اعتبار')
      .trim();
  }
  window.__fixArabicSpelling = fixArabicSpelling;
  window.__isTrivialAcademicText = (t) => !t || TRIVIAL_RE.test(String(t)) || TOC_RE.test(String(t));

  function filterAcademicPages(pages){
    if (!Array.isArray(pages) || !pages.length) return [];
    let startIdx = 0;
    for (let i = 0; i < Math.min(pages.length, 6); i++) {
      const txt = typeof pages[i] === 'string' ? pages[i] : String(pages[i]?.text || pages[i]?.content || '');
      if (/(المقدمة|مقدمة|مدخل|تمهيد|الفصل الأول|الوحدة الأولى)/.test(txt)) {
        startIdx = i;
        break;
      }
      if (i === 0 && (TRIVIAL_RE.test(txt) || TOC_RE.test(txt) || txt.trim().length < 220)) {
        startIdx = 1;
      }
    }
    return pages.slice(startIdx).map(p => {
      const raw = typeof p === 'string' ? p : String(p?.text || p?.content || '');
      const cleanLines = raw.split(/\n+/)
        .map(l => fixArabicSpelling(l))
        .filter(l => l.length > 12 && !TRIVIAL_RE.test(l) && !TOC_RE.test(l));
      const joined = cleanLines.join('\n');
      return typeof p === 'string' ? joined : Object.assign({}, p, { text: joined, content: joined });
    }).filter(p => (typeof p === 'string' ? p : p.text).length > 20);
  }
  window.__filterAcademicPages = filterAcademicPages;

  // Wrap existing generator functions automatically after load
  setTimeout(() => {
    if (typeof window.generateScientificSummary === 'function' && !window.__v3110SumWrapped) {
      window.__v3110SumWrapped = true;
      const origSum = window.generateScientificSummary;
      window.generateScientificSummary = function(pages, subjectName, section){
        const filtered = filterAcademicPages(pages);
        return fixArabicSpelling(origSum(filtered.length ? filtered : pages, subjectName, section));
      };
    }
    if (typeof window.generateScientificMCQsFromFile === 'function' && !window.__v3110McqWrapped) {
      window.__v3110McqWrapped = true;
      const origMcq = window.generateScientificMCQsFromFile;
      window.generateScientificMCQsFromFile = function(pages){
        const filtered = filterAcademicPages(pages);
        return (origMcq(filtered.length ? filtered : pages) || [])
          .filter(q => !window.__isTrivialAcademicText(q?.question || q?.q || ''))
          .map(q => Object.assign({}, q, {
            question: fixArabicSpelling(q.question || q.q || ''),
            options: Array.isArray(q.options) ? q.options.map(o => fixArabicSpelling(o)) : q.options,
            explanation: q.explanation ? fixArabicSpelling(q.explanation) : q.explanation
          }));
      };
    }
    if (typeof window.generateScientificPracticalQAFromFile === 'function' && !window.__v3110QaWrapped) {
      window.__v3110QaWrapped = true;
      const origQa = window.generateScientificPracticalQAFromFile;
      window.generateScientificPracticalQAFromFile = function(pages){
        const filtered = filterAcademicPages(pages);
        return (origQa(filtered.length ? filtered : pages) || [])
          .filter(q => !window.__isTrivialAcademicText((q?.question||q?.q||'') + ' ' + (q?.answer||q?.a||'')))
          .map(q => Object.assign({}, q, {
            question: fixArabicSpelling(q.question || q.q || ''),
            answer: fixArabicSpelling(q.answer || q.a || '')
          }));
      };
    }
  }, 800);

  async function wipeCollection(name, progEl){
    let totalDeleted = 0;
    while (true) {
      const snap = await firestoreDb.collection(name).limit(350).get();
      if (snap.empty) break;
      const batch = firestoreDb.batch();
      snap.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
      totalDeleted += snap.size;
      if (progEl) progEl.textContent = `جارٍ حذف ${name}... (${totalDeleted})`;
      if (snap.size < 350) break;
    }
    return totalDeleted;
  }

  async function wipeActivationCodes(progEl){
    let hardDeleted = 0;
    let softWiped = 0;
    try {
      hardDeleted = await wipeCollection('activation_codes', progEl);
      return { hardDeleted, softWiped };
    } catch (err) {
      // Fallback if Firestore rules still have allow delete: if false;
      const snap = await firestoreDb.collection('activation_codes').get();
      if (!snap.empty) {
        let batch = firestoreDb.batch();
        let ops = 0;
        for (const d of snap.docs) {
          batch.set(d.ref, {
            disabled: true,
            archived: true,
            hidden: true,
            wiped: true,
            used: true,
            wipedAt: Date.now()
          }, { merge: true });
          ops++;
          softWiped++;
          if (ops >= 350) {
            await batch.commit();
            batch = firestoreDb.batch();
            ops = 0;
            if (progEl) progEl.textContent = `جارٍ تعطيل وإخفاء الأكواد... (${softWiped})`;
          }
        }
        if (ops > 0) await batch.commit();
      }
      return { hardDeleted, softWiped };
    }
  }

  document.addEventListener('click', async (e) => {
    const t = e.target; if (!t || !t.closest) return;
    if (t.closest('[data-adm-home-reset]')) {
      document.getElementById('v3110-reset-modal')?.classList.remove('hidden');
      const inp = document.getElementById('v3110-reset-confirm-inp');
      if (inp) inp.value = '';
      document.getElementById('v3110-reset-progress')?.classList.add('hidden');
      return;
    }
    if (t.closest('#btn-v3110-reset-close')) {
      document.getElementById('v3110-reset-modal')?.classList.add('hidden');
      return;
    }
    if (t.closest('#btn-v3110-reset-run')) {
      const code = (document.getElementById('v3110-reset-confirm-inp')?.value || '').trim().toUpperCase();
      if (code !== 'RESET') {
        if (typeof showToast === 'function') showToast('اكتب كلمة RESET للتأكيد أولاً.', 'warning');
        return;
      }
      if (typeof firestoreDb === 'undefined' || !firestoreDb) {
        if (typeof showToast === 'function') showToast('لا يوجد اتصال بقاعدة البيانات.', 'error');
        return;
      }
      const keepSubs = Boolean(document.getElementById('v3110-reset-keep-subjects')?.checked);
      const prog = document.getElementById('v3110-reset-progress');
      const btn = document.getElementById('btn-v3110-reset-run');
      if (prog) { prog.classList.remove('hidden'); prog.textContent = 'بدء التصفير الشامل...'; }
      if (btn) btn.disabled = true;
      const cols = [
        'student_profiles', 'public_profiles', 'account_deletion_requests',
        'deleted_accounts', 'banned_accounts', 'suspicious_accounts',
        'students', 'accounts', 'users', 'student_accounts',
        'access_codes', 'codes',
        'ambassador_submissions', 'question_reports', 'student_reports', 'reports',
        'material_requests', 'requests',
        'admin_audit_log', 'admin_audit_logs', 'security_alerts',
        'app_notifications', 'notifications',
        'gift_rewards', 'private_chats', 'social_posts',
        'weekly_leaderboard', 'rank_hall_of_fame'
      ];
      if (!keepSubs) cols.push('subjects_data');
      let grand = 0;
      let codesRes = { hardDeleted: 0, softWiped: 0 };
      let blockedCols = [];
      try {
        try {
          codesRes = await wipeActivationCodes(prog);
          grand += codesRes.hardDeleted + codesRes.softWiped;
        } catch (ce) {
          blockedCols.push('activation_codes');
        }
        for (const c of cols) {
          try { grand += await wipeCollection(c, prog); }
          catch (err) {
            if (err && String(err.code || '').includes('permission')) blockedCols.push(c);
          }
        }
        try { await firestoreDb.collection('app_config').doc('directory_index').delete(); } catch {}
        try { await firestoreDb.collection('app_config').doc('ambassadors').delete(); } catch {}
        try { await firestoreDb.collection('app_config').doc('doctors').delete(); } catch {}
        try {
          if (typeof state !== 'undefined') {
            state.codes = [];
            if (!keepSubs) state.subjects = [];
          }
          localStorage.removeItem('nursing_activation_codes_v1');
          localStorage.clear();
          if (typeof renderAdminCodes === 'function') renderAdminCodes();
          if (typeof renderCodesList === 'function') renderCodesList();
        } catch {}
        let msg = `✅ اكتمل التصفير الشامل! (تمت معالجة ${grand} سجل`;
        if (codesRes.hardDeleted > 0) msg += ` • حُذف ${codesRes.hardDeleted} كود نهائياً`;
        else if (codesRes.softWiped > 0) msg += ` • تم تعطيل وإخفاء ${codesRes.softWiped} كود (انشر firestore.rules الجديدة للحذف النهائي)`;
        msg += ')';
        if (blockedCols.length) msg += ` — صلاحيات مقيدة في: ${blockedCols.join(', ')}`;
        if (prog) prog.textContent = msg;
        if (typeof showToast === 'function') showToast('تم تصفير التطبيق والأكواد بنجاح!', 'success');
      } catch (err) {
        if (prog) prog.textContent = 'حدث خطأ أثناء التصفير، تحقق من صلاحيات Firebase.';
      } finally {
        if (btn) btn.disabled = false;
      }
    }
  });
})();
