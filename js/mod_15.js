
  (function(){
    const PROF_KEY = 'nursing_student_profile_v1';
    const SAVED_KEY = 'nursing_saved_accounts_v1';
    const PEER_KEY = 'nursing_peer_display_name_v1';

    function normDigits(raw) {
      return String(raw || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '').slice(0, 10);
    }
    function validateSyPhone(digits) {
      if (!/^09[345689]\d{7}$/.test(digits)) return 'الرقم السوري يجب أن يكون حصرياً 10 خانات ويبدأ بـ 093 أو 094 أو 095 أو 096 أو 098 أو 099.';
      if (/^09\d(\d)\1{6}$/.test(digits)) return 'رقم الهاتف غير صالح (أرقام مكررة).';
      return '';
    }
    function validateNameBasic(raw) {
      const clean = String(raw || '').trim().replace(/\s+/g, ' ');
      if (!clean) return 'يرجى إدخال الاسم الثلاثي الحقيقي.';
      if (!/^[\u0621-\u064A\u0671\s]+$/.test(clean)) return 'يرجى كتابة الاسم بالأحرف العربية فقط.';
      const parts = clean.split(' ').filter(Boolean);
      if (parts.length < 3 || parts.length > 4) return 'يرجى إدخال الاسم الثلاثي كاملاً (الاسم + الأب + الكنية).';
      const norm = w => w.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
      if (new Set(parts.map(norm)).size < parts.length) return 'لا يمكن تكرار نفس الاسم أكثر من مرة.';
      for (const w of parts) {
        if (w.length < 2 || /(.)\1{2,}/.test(w)) return 'يرجى إدخال اسم ثلاثي حقيقي صحيح.';
      }
      return '';
    }
    function setAuthTab(mode) {
      const isLogin = mode === 'login';
      document.getElementById('auth-login-form')?.classList.toggle('hidden', !isLogin);
      document.getElementById('auth-reg-form')?.classList.toggle('hidden', isLogin);
      const tL = document.getElementById('auth-tab-login');
      const tR = document.getElementById('auth-tab-register');
      if (tL) tL.className = isLogin ? 'py-2 rounded-xl text-xs font-extrabold bg-white text-teal-700 shadow-sm' : 'py-2 rounded-xl text-xs font-extrabold text-slate-600';
      if (tR) tR.className = !isLogin ? 'py-2 rounded-xl text-xs font-extrabold bg-white text-emerald-700 shadow-sm' : 'py-2 rounded-xl text-xs font-extrabold text-slate-600';
    }
    function togglePwd(inpId, btnId) {
      const inp = document.getElementById(inpId);
      const btn = document.getElementById(btnId);
      if (!inp) return;
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      if (btn) btn.textContent = show ? 'إخفاء' : 'إظهار';
    }
    function saveLocalSession(profile) {
      try {
        localStorage.setItem(PROF_KEY, JSON.stringify(profile));
        localStorage.setItem(PEER_KEY, `${profile.fullName} - س${profile.year}`.slice(0, 32));
        const list = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
        const arr = Array.isArray(list) ? list.filter(x => normDigits(x.phoneLocal || x.phone) !== normDigits(profile.phoneLocal || profile.phone)) : [];
        arr.unshift(profile);
        localStorage.setItem(SAVED_KEY, JSON.stringify(arr.slice(0, 8)));
      } catch {}
      try {
        if (typeof firestoreDb !== 'undefined' && firestoreDb) {
          const devId = localStorage.getItem('nursing_device_id_v1') || ('dev_' + Date.now());
          localStorage.setItem('nursing_device_id_v1', devId);
          firestoreDb.collection('student_profiles').doc(devId).set({
            deviceId: devId,
            activeDeviceId: devId,
            sessionActive: true,
            lastLoginAt: Date.now(),
            fullName: profile.fullName,
            year: Number(profile.year),
            phone: profile.phone,
            phoneLocal: profile.phoneLocal,
            password: profile.password || '',
            updatedAt: Date.now(),
            createdAt: profile.createdAt || Date.now()
          }, { merge: true }).catch(() => {});
          try { localStorage.setItem('nursing_profile_synced_once_v1', '1'); } catch {}
        }
      } catch {}
    }

    // Add logout button inside #profile-extra-actions if not present
    setTimeout(() => {
      const box = document.getElementById('profile-extra-actions');
      if (box && !document.getElementById('btn-prof-logout')) {
        const b = document.createElement('button');
        b.id = 'btn-prof-logout';
        b.type = 'button';
        b.className = 'w-full py-2 rounded-xl bg-slate-100 border border-slate-300 text-slate-700 text-xs font-extrabold mt-2';
        b.textContent = 'تسجيل الخروج والعودة للبداية';
        box.appendChild(b);
      }
    }, 1000);

    document.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('#auth-tab-login') || t.closest('#btn-switch-to-login')) setAuthTab('login');
      else if (t.closest('#auth-tab-register') || t.closest('#btn-switch-to-reg')) setAuthTab('register');
      else if (t.closest('#btn-auth-toggle-login-pwd')) togglePwd('auth-login-pwd', 'btn-auth-toggle-login-pwd');
      else if (t.closest('#btn-auth-toggle-reg-pwd')) togglePwd('auth-reg-pwd', 'btn-auth-toggle-reg-pwd');
      else if (t.closest('#btn-toggle-prof-pwd')) togglePwd('prof-password', 'btn-toggle-prof-pwd');
            else if (t.closest('#btn-forgot-pwd-wa')) {
        const ident = (document.getElementById('auth-login-phone')?.value || '').trim();
        const msg = `مرحباً، نسيت كلمة المرور الخاصة بحسابي في تطبيق مكتبتي.\nالاسم أو الرقم: ${ident || 'لم يُكتب بعد'}\nيرجى مساعدتي في استعادتها.`;
        window.open(`https://wa.me/963938666608?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      }
      else if (t.closest('#btn-prof-logout') || t.closest('#btn-nav-logout')) {
        const btn = t.closest('#btn-prof-logout') || t.closest('#btn-nav-logout');
        if (btn.dataset.confirmLogout !== '1') {
          btn.dataset.confirmLogout = '1';
          const orig = btn.innerHTML;
          btn.dataset.origHtml = orig;
          btn.innerHTML = '<span>اضغط مرة أخرى لتأكيد الخروج</span>';
          setTimeout(() => {
            if (btn.dataset.confirmLogout === '1') {
              btn.dataset.confirmLogout = '0';
              if (btn.dataset.origHtml) btn.innerHTML = btn.dataset.origHtml;
            }
          }, 3500);
          return;
        }
        btn.dataset.confirmLogout = '0';
        if (btn.dataset.origHtml) btn.innerHTML = btn.dataset.origHtml;
        try {
          const devId = localStorage.getItem('nursing_device_id_v1') || '';
          if (devId && typeof firestoreDb !== 'undefined' && firestoreDb) {
            firestoreDb.collection('student_profiles').doc(devId).set({
              sessionActive: false,
              activeDeviceId: '',
              lastLogoutAt: Date.now()
            }, { merge: true }).catch(() => {});
          }
        } catch {}
        try { localStorage.removeItem(PROF_KEY); } catch {}
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        document.getElementById('student-profile-modal')?.classList.add('hidden');
        setAuthTab('login');
        document.getElementById('student-auth-gate')?.classList.remove('hidden');
      }
    });


    // Strict real-time 10-digit Syrian phone enforcement in Auth Gate
    document.addEventListener('input', (e) => {
      const el = e.target;
      if (!el) return;
      if (el.id === 'auth-reg-phone') {
        const clean = normDigits(el.value);
        if (el.value !== clean) el.value = clean;
        const cnt = document.getElementById('auth-reg-phone-count');
        if (cnt) {
          const valid = /^09[345689]\d{7}$/.test(clean);
          cnt.textContent = `${clean.length}/10`;
          cnt.className = 'text-[10px] font-extrabold ' + (valid ? 'text-emerald-600' : (clean.length === 10 ? 'text-rose-600' : 'text-slate-400'));
        }
      } else if (el.id === 'auth-login-phone') {
        const val = String(el.value || '');
        const cnt = document.getElementById('auth-login-phone-count');
        if (/^[0-9٠-٩+]/.test(val.trim())) {
          const clean = normDigits(val);
          if (el.value !== clean) el.value = clean;
          if (cnt) {
            cnt.classList.remove('hidden');
            const valid = /^09[345689]\d{7}$/.test(clean);
            cnt.textContent = `${clean.length}/10`;
            cnt.className = 'text-[10px] font-extrabold ' + (valid ? 'text-emerald-600' : (clean.length === 10 ? 'text-rose-600' : 'text-slate-400'));
          }
        } else {
          if (cnt) cnt.classList.add('hidden');
        }
      }
    });

    // Live password strength indicator
    document.addEventListener('input', (e) => {
      if (!e.target || e.target.id !== 'auth-reg-pwd') return;
      const v = String(e.target.value || '');
      const bar = document.getElementById('auth-pwd-strength-bar');
      const txt = document.getElementById('auth-pwd-strength-txt');
      if (!bar || !txt) return;
      let sc = 0;
      if (v.length >= 6) sc += 1;
      if (v.length >= 8) sc += 1;
      if (/[0-9]/.test(v) && /[a-zA-Z\u0621-\u064A]/.test(v)) sc += 1;
      if (sc <= 1) { bar.style.width = '33%'; bar.style.backgroundColor = '#e11d48'; txt.textContent = 'ضعيفة'; }
      else if (sc === 2) { bar.style.width = '66%'; bar.style.backgroundColor = '#d97706'; txt.textContent = 'متوسطة'; }
      else { bar.style.width = '100%'; bar.style.backgroundColor = '#059669'; txt.textContent = 'قوية ✓'; }
    });

    // Handle Login Submit
    document.addEventListener('submit', async (e) => {
      if (e.target && e.target.id === 'auth-login-form') {
        e.preventDefault();
        const err = document.getElementById('auth-login-err');
        const fail = (m) => { if (err) { err.textContent = m; err.classList.remove('hidden'); } };
        if (err) err.classList.add('hidden');
        const ident = (document.getElementById('auth-login-phone')?.value || '').trim().replace(/\s+/g, ' ');
        const pwd = (document.getElementById('auth-login-pwd')?.value || '').trim();
        if (!ident) return fail('يرجى إدخال الاسم الثلاثي أو رقم الهاتف.');
        if (!pwd) return fail('يرجى إدخال كلمة المرور.');
        const normName = (v) => String(v || '').trim().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ');
        const isPhoneInput = /^[+\d٠-٩\s-]+$/.test(ident);
        const digits = isPhoneInput ? normDigits(ident) : '';
        if (isPhoneInput) {
          const pErr = validateSyPhone(digits);
          if (pErr) return fail(pErr);
        }
        const intl = isPhoneInput ? ('+963' + digits.slice(1)) : '';
        const btn = document.getElementById('btn-auth-login-submit');
        if (btn) { btn.disabled = true; btn.textContent = 'جارٍ التحقق...'; }

        let matched = null;
        let wrongPwdFound = false;
        try {
          const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
          if (Array.isArray(saved)) {
            matched = saved.find(x => {
              const idMatch = isPhoneInput
                ? normDigits(x.phoneLocal || x.phone) === digits
                : normName(x.fullName) === normName(ident);
              return idMatch && String(x.password || '') === pwd;
            }) || null;
          }
        } catch {}
        if (!matched && typeof firestoreDb !== 'undefined' && firestoreDb) {
          try {
            let docs = [];
            if (isPhoneInput) {
              const snap = await firestoreDb.collection('student_profiles').where('phone', '==', intl).limit(1).get();
              docs = snap.docs;
            } else {
              const snap = await firestoreDb.collection('student_profiles').get();
              docs = snap.docs.filter(doc => normName((doc.data() || {}).fullName) === normName(ident));
            }
            if (docs.length) {
              const d = docs[0].data() || {};
              if (d.banned) {
                if (btn) { btn.disabled = false; btn.textContent = 'دخول إلى مكتبتي'; }
                return fail('هذا الحساب محظور حالياً من قِبل الإدارة.');
              }
              const myDevId = localStorage.getItem('nursing_device_id_v1') || '';
              const activeDev = String(d.activeDeviceId || '').trim();
              const isOtherPhoneActive = Boolean(d.sessionActive && activeDev && myDevId && activeDev !== myDevId);
              if (String(d.password || '') === pwd) {
                if (isOtherPhoneActive) {
                  if (btn) { btn.disabled = false; btn.textContent = 'دخول إلى مكتبتي'; }
                  return fail('الحساب مفعّل على هاتف آخر، يرجى تسجيل الخروج من الجلسة السابقة ثم تسجيل الدخول من جديد.');
                }
                const phLoc = normDigits(d.phoneLocal || d.phone || '');
                matched = { fullName: d.fullName, year: Number(d.year) || 1, phone: d.phone || ('+963' + phLoc.slice(1)), phoneLocal: phLoc, password: pwd, createdAt: d.createdAt || Date.now(), updatedAt: Date.now() };
              } else {
                wrongPwdFound = true;
              }
            }
          } catch {}
        }
        if (btn) { btn.disabled = false; btn.textContent = 'دخول إلى مكتبتي'; }
        if (wrongPwdFound) return fail('كلمة المرور غير صحيحة. اضغط «نسيت كلمة المرور؟ تواصل مع المصمم» لاستعادتها.');
        if (!matched) return fail('لم يُعثر على حساب مطابق لهذا الاسم/الهاتف وكلمة المرور.');
        saveLocalSession(matched);
        document.getElementById('student-auth-gate')?.classList.add('hidden');
        if (typeof showToast === 'function') showToast(`أهلاً بعودتك يا ${matched.fullName} ✓`);
      } else if (e.target && e.target.id === 'auth-reg-form') {
        e.preventDefault();
        const err = document.getElementById('auth-reg-err');
        const fail = (m) => { if (err) { err.textContent = m; err.classList.remove('hidden'); } };
        if (err) err.classList.add('hidden');
        const fullName = (document.getElementById('auth-reg-name')?.value || '').trim().replace(/\s+/g, ' ');
        const facSel = document.getElementById('auth-reg-faculty');
        const faculty = (facSel?.value || '').trim();
        const facultyName = faculty && facSel ? (facSel.options[facSel.selectedIndex]?.text || '').replace(/\s*\(.*?\)\s*$/, '').trim() : '';
        if (faculty) { try { localStorage.setItem('nursing_registered_faculty_v1', faculty); localStorage.setItem('nursing_selected_faculty_v1', faculty); } catch {} }
        const year = (document.getElementById('auth-reg-year')?.value || '').trim();
        if (year) { try { const _yn = parseInt(String(year).replace(/[^0-9]/g,''), 10) || ({'الأولى':1,'الثانية':2,'الثالثة':3,'الرابعة':4,'الخامسة':5}[year] || 0); if (_yn >= 1) localStorage.setItem('nursing_registered_year_v1', String(_yn)); } catch {} }
        const digits = normDigits(document.getElementById('auth-reg-phone')?.value);
        const pwd = (document.getElementById('auth-reg-pwd')?.value || '').trim();
        const pwd2 = (document.getElementById('auth-reg-pwd2')?.value || '').trim();
        const nErr = validateNameBasic(fullName);
        if (nErr) return fail(nErr);
        if (!faculty) return fail('يرجى اختيار الفرع / الكلية.');
        if (!year) return fail('يرجى اختيار السنة الدراسية.');
        const pErr = validateSyPhone(digits);
        if (pErr) return fail(pErr);
        if (pwd.length < 6) return fail('كلمة المرور يجب أن تكون 6 أحرف أو أرقام على الأقل.');
        if (pwd !== pwd2) return fail('كلمتا المرور غير متطابقتين.');
        const intl = '+963' + digits.slice(1);
        const btn = document.getElementById('btn-auth-reg-submit');
        if (btn) { btn.disabled = true; btn.textContent = 'جارٍ إنشاء الحساب...'; }
        if (typeof firestoreDb !== 'undefined' && firestoreDb) {
          try {
            const dup = await firestoreDb.collection('student_profiles').where('phone', '==', intl).limit(1).get();
            if (!dup.empty) {
              if (btn) { btn.disabled = false; btn.textContent = 'إنشاء الحساب والدخول'; }
              return fail('رقم الهاتف مسجّل مسبقاً! يمكنك تسجيل الدخول به.');
            }
          } catch {}
        }
        const profile = { fullName, faculty, facultyName, year: Number(year), phone: intl, phoneLocal: digits, password: pwd, createdAt: Date.now(), updatedAt: Date.now() };
        try {
          localStorage.setItem('nursing_selected_faculty_v1', faculty);
          localStorage.setItem('nursing_selected_faculty_name_v1', facultyName);
        } catch {}
        saveLocalSession(profile);
        if (btn) { btn.disabled = false; btn.textContent = 'إنشاء الحساب والدخول'; }
        document.getElementById('student-auth-gate')?.classList.add('hidden');
        if (typeof showToast === 'function') showToast(`أهلاً بك يا ${fullName}! تم إنشاء حسابك بنجاح ✓`);
      }
    });

    // Show vibrant Auth Gate on launch whenever no active profile exists
    setTimeout(() => {
      try {
        const p = JSON.parse(localStorage.getItem(PROF_KEY) || 'null');
        if (!p || !p.fullName) {
          setAuthTab('login');
          document.getElementById('student-auth-gate')?.classList.remove('hidden');
        }
      } catch {
        document.getElementById('student-auth-gate')?.classList.remove('hidden');
      }
    }, 350);
  })();
  