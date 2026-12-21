
    const FIREBASE_CONFIG = {
      apiKey: "AIzaSyBIixgiK8cTSI1ltI6VrrM5nLcJIdno-nM",
      authDomain: "nurs-study.firebaseapp.com",
      projectId: "nurs-study",
      storageBucket: "nurs-study.firebasestorage.app",
      messagingSenderId: "644479134108",
      appId: "1:644479134108:web:af1359e12126b617fd8059"
    };

    const STORAGE_KEY = 'nursing_app_state_v5';
    const CODES_STORAGE_KEY = 'nursing_activation_codes_v1';
    const UNLOCKED_KEY = 'nursing_student_unlocks_v1';
    const DEVICE_ID_KEY = 'nursing_device_id_v1';
    const FIREBASE_CFG_KEY = 'nursing_firebase_cfg_v1';

    let firestoreDb = null;

    const DEFAULT_DESIGNER = {
      name: 'الممرض يحيى حسان نشاب',
      title: 'ممرض ومصمم تطبيق طلبة كلية التمريض',
      college: 'كلية التمريض',
      bio: 'تم تصميم هذا التطبيق خصيصاً لطلبة كلية التمريض لتسهيل الدراسة والمراجعة عبر السنوات الأربع، مع توفير ميزة «اسألني» والملخصات الكتابية وبنوك الأسئلة.',
      phone: '0938666608',
      email: 'yahyanashab9@gmail.com'
    };

    const DEFAULT_SUBJECTS = [
      {
        id: 'sub-1',
        name: 'أساسيات التمريض (النظري)',
        code: 'NUR101',
        year: 1,
        semester: 1,
        section: 'theoretical',
        desc: 'المبادئ الأساسية للرعاية التمريضية والعلامات الحيوية ومكافحة العدوى.',
        fileName: 'أساسيات_التمريض_النظري.pdf',
        pages: [
          { pageNumber: 1, content: 'مقدمة في التمريض: التمريض هو علم وفن يهدف إلى تقديم الرعاية الشاملة للفرد والأسرة والمجتمع في حالتي الصحة والمرض. تشمل الأدوار الأساسية للممرض: مقدم الرعاية، المعلم الصحي، المدافع عن المريض، والباحث.' },
          { pageNumber: 2, content: 'العلامات الحيوية (Vital Signs): تتكون العلامات الحيوية الأربع الرئيسية من درجة حرارة الجسم، النبض، التنفس، وضغط الدم. المعدل الطبيعي لدرجة حرارة الجسم عن طريق الفم يتراوح بين 36.5 إلى 37.5 درجة مئوية.' },
          { pageNumber: 3, content: 'معدل النبض الطبيعي للبالغين يتراوح بين 60 إلى 100 نبضة في الدقيقة. أما معدل التنفس الطبيعي للبالغين فيتراوح بين 12 إلى 20 نفساً في الدقيقة. ضغط الدم الطبيعي للبالغين هو حوالي 120/80 ملم زئبق.' },
          { pageNumber: 4, content: 'مكافحة العدوى وغسل اليدين: يُعد غسل اليدين بالماء والصابون لمدة لا تقل عن 20 ثانية أهم إجراء وقائي لمنع انتقال العدوى داخل المستشفيات (Nosocomial Infections).' }
        ],
        writtenSummary: '• التمريض علم وفن يركز على الرعاية الشاملة للفرد والأسرة والمجتمع.\n• العلامات الحيوية الأربع هي: الحرارة (36.5-37.5 م°)، النبض (60-100/د)، التنفس (12-20/د)، وضغط الدم (120/80 ملم زئبق).\n• غسل اليدين لمدة 20 ثانية بالماء والصابون هو أهم إجراء لمكافحة عدوى المستشفيات.',
        mcqs: [
          {
            question: 'ما هو المعدل الطبيعي لدرجة حرارة الجسم عن طريق الفم للبالغين؟',
            options: ['34.0 إلى 35.5 درجة مئوية', '36.5 إلى 37.5 درجة مئوية', '38.0 إلى 39.0 درجة مئوية', '35.0 إلى 36.0 درجة مئوية'],
            correctIndex: 1,
            page: 2
          },
          {
            question: 'كم يتراوح معدل النبض الطبيعي للبالغين في الدقيقة؟',
            options: ['40 إلى 55 نبضة', '110 إلى 140 نبضة', '60 إلى 100 نبضة', '20 إلى 40 نبضة'],
            correctIndex: 2,
            page: 3
          },
          {
            question: 'ما هو أهم إجراء وقائي لمنع انتقال العدوى داخل المستشفيات؟',
            options: ['غسل اليدين بالماء والصابون لمدة لا تقل عن 20 ثانية', 'فتح النوافذ فقط', 'استخدام المضادات الحيوية للجميع', 'تجنب قياس الحرارة'],
            correctIndex: 0,
            page: 4
          }
        ],
        qaList: []
      },
      {
        id: 'sub-2',
        name: 'مهارات التمريض السريرية (العملي)',
        code: 'NUR102L',
        year: 1,
        semester: 1,
        section: 'practical',
        desc: 'التطبيق العملي لقياس العلامات الحيوية، الحقن، وتضميد الجروح.',
        fileName: 'دليل_المختبر_العملي_1.pdf',
        pages: [
          { pageNumber: 1, content: 'إجراءات قياس ضغط الدم بالطريقة السماعية: يجب أن يكون المريض في وضع مريح مع إسناد الذراع بمستوى القلب. تُلف الكفة فوق المرفق بمسافة 2.5 سم، ويُنفخ الكف حتى يختفي النبض ثم يزداد بمقدار 30 ملم زئبق.' },
          { pageNumber: 2, content: 'الحقن العضلي (Intramuscular Injection): يتم إدخال الإبرة بزاوية 90 درجة. أهم مواقع الحقن العضلي هي العضلة الألوية الوسطى (Ventrogluteal) والعضلة الدالية (Deltoid) والعضلة المتسعة الوحشية.' }
        ],
        writtenSummary: '• عند قياس ضغط الدم: يُسند الذراع بمستوى القلب وتُلف الكفة فوق المرفق بـ 2.5 سم.\n• عند الحقن العضلي: تُدخل الإبرة بزاوية 90 درجة في العضلة الألوية الوسطى أو الدالية أو المتسعة الوحشية.',
        mcqs: [],
        qaList: [
          { question: 'أين تُلف كفة قياس ضغط الدم؟ وما مقدار النفخ الإضافي بعد اختفاء النبض؟', answer: 'تُلف فوق المرفق بمسافة 2.5 سم مع إسناد الذراع بمستوى القلب، ويُزداد النفخ بمقدار 30 ملم زئبق بعد اختفاء النبض.', page: 1 },
          { question: 'ما هي زاوية إدخال الإبرة في الحقن العضلي وما أهم مواقعه؟', answer: 'تُدخل الإبرة بزاوية 90 درجة، وأهم المواقع: العضلة الألوية الوسطى، العضلة الدالية، والعضلة المتسعة الوحشية.', page: 2 }
        ]
      },
      {
        id: 'sub-3',
        name: 'التشريح ووظائف الأعضاء',
        code: 'ANAT104',
        year: 1,
        semester: 2,
        section: 'theoretical',
        desc: 'دراسة أجهزة جسم الإنسان ووظائفها الفسيولوجية.',
        fileName: 'التشريح_والفسيولوجيا.pdf',
        pages: [
          { pageNumber: 1, content: 'الجهاز القلبي الوعائي: يتكون القلب من أربع حجرات؛ أذينين (الأيمن والأيسر) وبطينين (الأيمن والأيسر). يضخ البطين الأيسر الدم المؤكسج إلى كافة أنحاء الجسم عبر الشريان الأبهر (Aorta).' },
          { pageNumber: 2, content: 'الجهاز التنفسي: تبدأ عملية تبادل الغازات في الحويصلات الهوائية (Alveoli) داخل الرئتين، حيث ينتقل الأكسجين إلى الدم وينتقل ثاني أكسيد الكربون للخارج.' }
        ],
        writtenSummary: '• يتكون القلب من 4 حجرات (أذينين وبطينين)، ويضخ البطين الأيسر الدم المؤكسج عبر الشريان الأبهر.\n• تتم عملية تبادل الغازات في الحويصلات الهوائية داخل الرئتين.',
        mcqs: [
          {
            question: 'ما هي الحجرة القلبية المسؤولة عن ضخ الدم المؤكسج إلى كافة أنحاء الجسم عبر الشريان الأبهر؟',
            options: ['الأذين الأيمن', 'البطين الأيمن', 'الأذين الأيسر', 'البطين الأيسر'],
            correctIndex: 3,
            page: 1
          },
          {
            question: 'أين تتم عملية تبادل الغازات داخل الرئتين؟',
            options: ['القصبة الهوائية', 'الحويصلات الهوائية (Alveoli)', 'الحنجرة', 'الشعب الهوائية الرئيسية'],
            correctIndex: 1,
            page: 2
          }
        ],
        qaList: []
      }
    ];

    let state = {
      view: 'courses',
      selectedYear: 1,
      selectedSemester: 1,
      selectedSection: 'theoretical',
      selectedSubjectId: null,
      activeSubjectTab: 'ask', // 'ask' | 'summary' | 'qa'
      subjects: [],
      designer: { ...DEFAULT_DESIGNER },
      chatHistory: {},
      mcqMode: 'study', // 'study' | 'quiz'
      quizAnswers: {}, // { [subId]: { [qIdx]: selectedOptIdx } }
      quizScores: {}, // { [subId]: bestPercent }
      bookmarks: [], // array of { id, subId, subName, type, question, answer, page }
      announcement: null,
      dismissedAnnAt: 0,
      unlocks: [], // array of { scope: 'all' | 'year:1' | 'subject:sub-1', code }
      deviceId: ''
    };

    function getOrCreateDeviceId() {
      try {
        let id = localStorage.getItem(DEVICE_ID_KEY);
        if (!id) {
          id = 'DEV-' + Math.random().toString(36).substring(2, 10).toUpperCase();
          localStorage.setItem(DEVICE_ID_KEY, id);
        }
        return id;
      } catch (e) {
        return 'DEV-LOCAL';
      }
    }

    function loadUnlocks() {
      try {
        const raw = localStorage.getItem(UNLOCKED_KEY);
        state.unlocks = raw ? JSON.parse(raw) : [];
      } catch (e) {
        state.unlocks = [];
      }
    }

    function saveUnlocks() {
      try {
        localStorage.setItem(UNLOCKED_KEY, JSON.stringify(state.unlocks));
      } catch (e) {}
    }

    function isUnlockActive(u) {
      if (!u) return false;
      if (u.disabled) return false;
      if (u.expiresAt && Date.now() > u.expiresAt) return false;
      return true;
    }

    function formatRemainingTime(expiresAt) {
      if (!expiresAt) return 'صلاحية دائمة';
      const diff = expiresAt - Date.now();
      if (diff <= 0) return 'منتهي الصلاحية';
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      if (days > 0) return `متبقي ${days} يوم و ${hours} ساعة`;
      const mins = Math.max(1, Math.floor((diff % 3600000) / 60000));
      return `متبقي ${hours} ساعة و ${mins} دقيقة`;
    }

    function getScopePermissionsText(scope) {
      const yearNames = ['', 'الأولى', 'الثانية', 'الثالثة', 'الرابعة'];
      if (scope === 'all') return 'الصلاحيات: التطبيق كاملاً (كل السنوات والمواد وأسئلة الدورات)';
      if (scope === 'exams:all') return 'الصلاحيات: جميع أسئلة الدورات لكل السنوات';
      if (scope && scope.startsWith('exams:')) {
        const y = Number(scope.split(':')[1]);
        return `الصلاحيات: أسئلة دورات السنة ${yearNames[y] || y} فقط`;
      }
      if (scope && scope.startsWith('year:')) {
        const y = Number(scope.split(':')[1]);
        return `الصلاحيات: السنة ${yearNames[y] || y} كاملة (الفصلين النظري والعملي + أسئلة الدورات)`;
      }
      if (scope && scope.startsWith('subject:')) {
        const subId = scope.split(':')[1];
        const sub = state.subjects.find(s => s.id === subId);
        return `الصلاحيات: ${sub ? (sub.section === 'exams' ? 'ملف دورات: ' : 'مادة: ') + sub.name : 'محتوى محدد'}`;
      }
      return 'الصلاحيات: حسب الباقة المحددة';
    }

    function renderSubscriptionBanner() {
      const banner = document.getElementById('student-subscription-banner');
      if (!banner) return;
      const activeUnlocks = state.unlocks.filter(isUnlockActive);
      if (activeUnlocks.length === 0) {
        banner.classList.add('hidden');
        return;
      }
      banner.classList.remove('hidden');
      const permEl = document.getElementById('student-sub-permissions');
      const remEl = document.getElementById('student-sub-remaining');
      const primary = activeUnlocks[0];
      const perms = activeUnlocks.map(u => getScopePermissionsText(u.scope)).join(' • ');
      permEl.textContent = perms;
      remEl.textContent = formatRemainingTime(primary.expiresAt);

      // Show Expiry Warning if any active unlock expires within 48 hours
      const warnEl = document.getElementById('student-expiry-warning');
      const warnTxt = document.getElementById('student-expiry-warning-text');
      const renewLink = document.getElementById('expiry-renew-whatsapp');
      const soon = activeUnlocks.find(u => u.expiresAt && (u.expiresAt - Date.now()) > 0 && (u.expiresAt - Date.now()) <= 48 * 3600000);
      if (soon && warnEl) {
        const hrs = Math.max(1, Math.ceil((soon.expiresAt - Date.now()) / 3600000));
        warnTxt.textContent = `تنبيه: تنتهي صلاحية كودك (${soon.code}) خلال أقل من ${hrs} ساعة. جدّد اشتراكك لتفادي إغلاق المواد.`;
        renewLink.href = formatWhatsAppUrl(state.designer.phone);
        warnEl.classList.remove('hidden');
      } else if (warnEl) {
        warnEl.classList.add('hidden');
      }
    }

    function getMatchingUnlock(subject) {
      if (!subject) return null;
      const subFac = String(subject.faculty || 'nursing').trim();
      const subYr = String(subject.year || '');
      const subSem = String(subject.semester || '');
      return state.unlocks.find(u => {
        if (!isUnlockActive(u)) return false;
        const sc = String(u.scope || '');
        return (
          sc === 'all' ||
          sc === `faculty:${subFac}` ||
          sc === `year:${subYr}` ||
          sc === `sem:${subSem}` ||
          sc === `year:${subYr}:sem:${subSem}` ||
          sc === `subject:${subject.id}` ||
          (subject.section === 'exams' && (sc === 'exams:all' || sc === `exams:${subYr}`))
        );
      }) || null;
    }

    function isSubjectUnlocked(subject) {
      return Boolean(getMatchingUnlock(subject));
    }

    function getActiveFirebaseConfig() {
      if (FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId) return FIREBASE_CONFIG;
      try {
        const savedCfg = localStorage.getItem(FIREBASE_CFG_KEY);
        if (savedCfg) {
          const parsed = JSON.parse(savedCfg);
          if (parsed.apiKey && parsed.projectId) return parsed;
        }
      } catch (e) {}
      return null;
    }

    function setSyncBadge(isCloud) {
      const pill = document.getElementById('sync-status-pill');
      if (!pill) return;
      if (isCloud) {
        pill.className = 'hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200';
        pill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span><span>مزامنة فورية</span>`;
      } else {
        pill.className = 'hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600';
        pill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span><span>وضع محلي</span>`;
      }
    }


    const watchedCodeUnsubs = {};
    function watchStudentUnlockedCodes() {
      if (!firestoreDb) return;
      state.unlocks.forEach(u => {
        if (!u || !u.code || watchedCodeUnsubs[u.code]) return;
        try {
          watchedCodeUnsubs[u.code] = firestoreDb.collection('activation_codes').doc(u.code).onSnapshot((doc) => {
            if (!doc.exists) return;
            const data = doc.data();
            let changed = false;
            const idx = state.unlocks.findIndex(x => x.code === u.code);
            if (idx === -1) return;
            const prevDisabled = Boolean(state.unlocks[idx].disabled);
            const newDisabled = Boolean(data.disabled);
            if (prevDisabled !== newDisabled) {
              state.unlocks[idx].disabled = newDisabled;
              changed = true;
              showToast(newDisabled ? 'تم تعطيل كود التفعيل الخاص بك من قِبل الإدارة' : 'تمت إعادة تفعيل كود الاشتراك الخاص بك');
              if (newDisabled) {
                try {
                  document.querySelectorAll('.fixed.inset-0').forEach(el => {
                    if (el.id && el.id !== 'code-disabled-modal') el.classList.add('hidden');
                  });
                  state.selectedSubjectId = null;
                  if (typeof window.v258ShowHomeView === 'function') window.v258ShowHomeView();
                  document.getElementById('code-disabled-modal')?.classList.remove('hidden');
                } catch {}
              }
            }
            if ((state.unlocks[idx].expiresAt || null) !== (data.expiresAt || null)) {
              state.unlocks[idx].expiresAt = data.expiresAt || null;
              changed = true;
              showToast('تم تحديث مدة صلاحية كودك من قِبل الإدارة');
            }
            if (data.scope && state.unlocks[idx].scope !== data.scope) {
              state.unlocks[idx].scope = data.scope;
              changed = true;
            }
            if (changed) {
              saveUnlocks();
              renderCoursesView();
            }
          });
        } catch (e) {}
      });
    }

    function initFirebaseRealtime() {
      const cfg = getActiveFirebaseConfig();
      if (!cfg || !window.firebase) {
        setSyncBadge(false);
        return;
      }
      try {
        if (!window.firebase.apps.length) {
          window.firebase.initializeApp(cfg);
        }
        firestoreDb = window.firebase.firestore();
        setSyncBadge(true);

        firestoreDb.collection('nursing_app').doc('v2_state').onSnapshot((doc) => {
          if (doc.exists) {
            const data = doc.data();
            if (!data.splitMode && Array.isArray(data.subjects) && data.subjects.length) state.subjects = data.subjects;
            if (data.designer) state.designer = { ...DEFAULT_DESIGNER, ...data.designer };
            if (data.announcement !== undefined) state.announcement = data.announcement;
            saveState();
            renderAll();
          }
        }, () => setSyncBadge(false));
        firestoreDb.collection('subjects_data').onSnapshot((snap) => {
          if (snap.empty) return;
          const cloudSubs = [];
          snap.forEach(doc => cloudSubs.push({ id: doc.id, ...doc.data() }));
          state.subjects = cloudSubs;
          saveState();
          renderAll();
        }, () => {});
        watchStudentUnlockedCodes();
      } catch (e) {
        setSyncBadge(false);
      }
    }

    function loadState() {
      state.deviceId = getOrCreateDeviceId();
      loadUnlocks();
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          state.subjects = Array.isArray(parsed.subjects) && parsed.subjects.length ? parsed.subjects : JSON.parse(JSON.stringify(DEFAULT_SUBJECTS));
          state.designer = parsed.designer ? { ...DEFAULT_DESIGNER, ...parsed.designer } : { ...DEFAULT_DESIGNER };
          state.chatHistory = parsed.chatHistory || {};
          state.quizScores = parsed.quizScores || {};
          state.bookmarks = Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [];
          state.announcement = parsed.announcement || null;
        } else {
          state.subjects = JSON.parse(JSON.stringify(DEFAULT_SUBJECTS));
        }
      } catch (e) {
        state.subjects = JSON.parse(JSON.stringify(DEFAULT_SUBJECTS));
      }
    }

    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          subjects: state.subjects,
          designer: state.designer,
          chatHistory: state.chatHistory,
          quizScores: state.quizScores,
          bookmarks: state.bookmarks,
          announcement: state.announcement
        }));
      } catch (e) {}
    }

    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) {
        loadState();
        renderAll();
      }
    });

    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel('nursing_app_sync');
      bc.onmessage = () => {
        loadState();
        renderAll();
      };
    }

    function showToast(msg) {
      const toast = document.getElementById('toast');
      document.getElementById('toast-msg').textContent = msg;
      toast.classList.remove('hidden');
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => toast.classList.add('hidden'), 3000);
    }

    async function redeemActivationCode(rawCode) {
      const code = (rawCode || '').trim().toUpperCase();
      if (!code) return { ok: false, message: 'يرجى إدخال كود التفعيل.' };
      const now = Date.now();
      let curProf = null;
      try { curProf = JSON.parse(localStorage.getItem('nursing_student_profile_v1') || 'null'); } catch {}
      const curName = (curProf && curProf.fullName ? String(curProf.fullName).trim() : '');
      const curPhone = (curProf && curProf.phone ? String(curProf.phone).trim() : '');
      const normNameKey = (v) => String(v || '').trim().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ');
      if (!curName) {
        return { ok: false, message: 'يرجى تسجيل حسابك باسمك الثلاثي أولاً قبل تفعيل الكود.' };
      }

      if (firestoreDb) {
        try {
          const docRef = firestoreDb.collection('activation_codes').doc(code);
          const snap = await docRef.get();
          if (snap.exists) {
            const data = snap.data();
            if (data.disabled) {
              return { ok: false, message: 'هذا الكود معطّل حالياً من قِبل الإدارة.' };
            }
            const maxUses = Math.max(1, Number(data.maxUses) || (data.codeType === 'friend' ? 2 : 1));
            const codeTypeLabel = data.codeType === 'friend' ? 'كود الصديق الوفي' : (data.codeType === 'group' ? 'كود الشلّة' : 'الكود');
            const usedDevs = Array.isArray(data.usedDevices) ? [...data.usedDevices] : (data.usedByDevice ? [data.usedByDevice] : []);
            const usedNames = Array.isArray(data.usedNames) ? [...data.usedNames] : (data.usedByName ? [data.usedByName] : []);
            const usedPhones = Array.isArray(data.usedPhones) ? [...data.usedPhones] : (data.usedByPhone ? [data.usedByPhone] : []);
            const usedAccounts = Array.isArray(data.usedAccounts)
              ? [...data.usedAccounts]
              : usedDevs.map((dv, i) => ({ deviceId: dv, fullName: usedNames[i] || '', phone: usedPhones[i] || '', activatedAt: data.usedAt || now }));
            const exactPairMatch = usedAccounts.some(acc =>
              acc.deviceId === state.deviceId &&
              (!acc.fullName || normNameKey(acc.fullName) === normNameKey(curName)) &&
              (!acc.phone || !curPhone || acc.phone === curPhone)
            );
            const sameDeviceDiffAcct = usedAccounts.some(acc =>
              acc.deviceId === state.deviceId && acc.fullName && normNameKey(acc.fullName) !== normNameKey(curName)
            );
            const sameAcctDiffDevice = usedAccounts.some(acc =>
              acc.deviceId !== state.deviceId && (
                (acc.fullName && normNameKey(acc.fullName) === normNameKey(curName)) ||
                (acc.phone && curPhone && acc.phone === curPhone)
              )
            );

            if (!exactPairMatch) {
              if (sameDeviceDiffAcct && usedAccounts.length >= maxUses) {
                return { ok: false, message: 'هذا الكود مرتبط بحساب طالب آخر على هذا الجهاز.' };
              }
              if (sameAcctDiffDevice && maxUses === 1) {
                return { ok: false, message: 'هذا الكود مرتبط بمعرّف هاتف آخر. تواصل مع الإدارة لفك الربط.' };
              }
              if (usedAccounts.length >= maxUses) {
                return { ok: false, message: maxUses === 1 ? 'هذا الكود تم استخدامه مسبقاً على جهاز وحساب آخرين.' : `اكتمل عدد مستخدمي ${codeTypeLabel} (${usedAccounts.length}/${maxUses}).` };
              }
            }
            let expiresAt = data.expiresAt || null;
            if (usedAccounts.length > 0 && expiresAt && now > expiresAt) {
              return { ok: false, message: 'انتهت صلاحية هذا الكود الزمنية. يرجى طلب كود جديد.' };
            }
            if (!exactPairMatch) {
              if (!expiresAt && data.durationDays) expiresAt = now + Number(data.durationDays) * 86400000;
              usedDevs.push(state.deviceId);
              usedNames.push(curName);
              usedPhones.push(curPhone);
              usedAccounts.push({ deviceId: state.deviceId, fullName: curName, phone: curPhone, activatedAt: now });
              await docRef.update({
                used: true,
                usedDevices: usedDevs,
                usedNames: usedNames,
                usedPhones: usedPhones,
                usedAccounts: usedAccounts,
                usedByDevice: usedDevs[0] || state.deviceId,
                usedByName: usedNames[0] || curName,
                usedByPhone: usedPhones[0] || curPhone,
                usedAt: data.usedAt || now,
                expiresAt
              });
            }
            state.unlocks = state.unlocks.filter(u => u.code !== code);
            state.unlocks.push({ code, scope: data.scope || 'all', expiresAt });
            saveUnlocks();
            if (!window.__subDataRtAttached) { window.__subDataRtAttached = true; firestoreDb.collection('subjects_data').onSnapshot((snap) => {
          if (snap.empty) return;
          const cloudSubs = [];
          snap.forEach(doc => cloudSubs.push({ id: doc.id, ...doc.data() }));
          state.subjects = cloudSubs;
          saveState();
          renderAll();
        }, () => {}); }
        watchStudentUnlockedCodes();
            return { ok: true, scope: data.scope || 'all', expiresAt };
          }
        } catch (err) {}
      }

      try {
        const localCodes = JSON.parse(localStorage.getItem(CODES_STORAGE_KEY) || '[]');
        const idx = localCodes.findIndex(c => c.code === code);
        if (idx !== -1) {
          const item = localCodes[idx];
          if (item.disabled) {
            return { ok: false, message: 'هذا الكود معطّل حالياً من قِبل الإدارة.' };
          }
          if (item.used && item.usedByDevice !== state.deviceId) {
            return { ok: false, message: 'هذا الكود تم استخدامه مسبقاً على جهاز آخر.' };
          }
          if (item.used && item.usedByName && normNameKey(item.usedByName) !== normNameKey(curName)) {
            return { ok: false, message: `هذا الكود مرتبط باسم مستخدم آخر (${item.usedByName}).` };
          }
          let expiresAt = item.expiresAt || null;
          if (item.used && expiresAt && now > expiresAt) {
            return { ok: false, message: 'انتهت صلاحية هذا الكود الزمنية. يرجى طلب كود جديد.' };
          }
          if (!item.used) {
            expiresAt = item.durationDays ? (now + Number(item.durationDays) * 86400000) : null;
            localCodes[idx].used = true;
            localCodes[idx].usedByDevice = state.deviceId;
            localCodes[idx].usedByName = curName;
            localCodes[idx].usedByPhone = curPhone;
            localCodes[idx].usedAt = now;
            localCodes[idx].expiresAt = expiresAt;
            localStorage.setItem(CODES_STORAGE_KEY, JSON.stringify(localCodes));
          }
          state.unlocks = state.unlocks.filter(u => u.code !== code);
          state.unlocks.push({ code, scope: item.scope || 'all', expiresAt });
          saveUnlocks();
          return { ok: true, scope: item.scope || 'all', expiresAt };
        }
      } catch (e) {}

      return { ok: false, message: 'كود التفعيل غير صحيح أو غير موجود.' };
    }

        function normalizeArabic(str) {
      return (str || '')
        .toLowerCase()
        .replace(/[\u064B-\u065F\u0670]/g, '')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function stemArabic(word) {
      let w = word || '';
      if (w.length > 4 && (w.startsWith('وال') || w.startsWith('بال') || w.startsWith('فال') || w.startsWith('كال'))) w = w.slice(3);
      else if (w.length > 3 && (w.startsWith('ال') || w.startsWith('لل'))) w = w.slice(2);
      else if (w.length > 3 && (w.startsWith('و') || w.startsWith('ب') || w.startsWith('ل') || w.startsWith('ف'))) w = w.slice(1);
      if (w.length > 4 && (w.endsWith('ات') || w.endsWith('ين') || w.endsWith('ون') || w.endsWith('يه'))) w = w.slice(0, -2);
      return w;
    }

    const STOP_WORDS = new Set([
      'ما', 'هو', 'هي', 'هم', 'من', 'في', 'علي', 'الي', 'عن', 'ان', 'او', 'و', 'كم',
      'كيف', 'متي', 'اين', 'لماذا', 'هل', 'هذا', 'هذه', 'ذلك', 'تلك', 'التي', 'الذي',
      'اذكر', 'عرف', 'اشرح', 'وضح', 'تحدث', 'بين', 'مع', 'عند', 'بينما', 'كل', 'بعض', 'تفاصيل', 'معلومات', 'عن'
    ]);

    const SYNONYM_GROUPS = [
      ['حراره', 'سخونه', 'حمي', 'درجه'],
      ['نبض', 'دقات', 'ضربات', 'قلب'],
      ['تنفس', 'نفس', 'رئتين', 'اكسجين'],
      ['ضغط', 'انقباضي', 'انبساطي'],
      ['عدوي', 'انتقال', 'ميكروب', 'وقايه', 'تعقيم', 'غسل'],
      ['حقن', 'ابره', 'عضلي', 'وريدي', 'زاويه'],
      ['اعراض', 'علامات', 'مظاهر', 'شكوي'],
      ['اسباب', 'سبب', 'عوامل', 'مسبب', 'ينتج', 'يؤدي'],
      ['علاج', 'تدبير', 'رعايه', 'تمريض', 'اجراء', 'خطوات', 'طريقه'],
      ['طبيعي', 'معدل', 'مقدار', 'نسبه', 'قياس', 'رقم'],
      ['انواع', 'مكونات', 'اقسام', 'ادوار', 'مواقع', 'اماكن'],
      ['تعريف', 'مفهوم', 'معني', 'المقصود']
    ];

    function expandWithSynonyms(stems) {
      const expanded = new Set(stems);
      for (const st of stems) {
        for (const group of SYNONYM_GROUPS) {
          if (group.some(g => st.includes(g) || g.includes(st))) {
            group.forEach(g => expanded.add(g));
          }
        }
      }
      return [...expanded];
    }

    function detectQuestionIntent(normQ) {
      if (/(?:عرف|ما هو|ما هي|شو هو|شو هي|تعريف|مفهوم|معني|المقصود|ماذا يعني)/.test(normQ))
        return { type: 'تعريف', boost: /(?:هو|هي|يعد|تعد|تعريف|يهدف|تهدف|عباره عن)/ };
      if (/(?:سبب|اسباب|لماذا|ليش|علل|عوامل|مسبب|من اين ينتج)/.test(normQ))
        return { type: 'أسباب', boost: /(?:سبب|اسباب|ينتج|تنتج|بسبب|يؤدي|تؤدي|عوامل)/ };
      if (/(?:اعراض|علامات|مظاهر|كيف يظهر)/.test(normQ))
        return { type: 'أعراض وعلامات', boost: /(?:اعراض|علامات|الم|حمي|ضيق|ارتفاع|انخفاض|تورم)/ };
      if (/(?:علاج|تدبير|رعايه|اجراء|خطوات|كيف|زاويه|غسل|شلون|طريقه|استخدام)/.test(normQ))
        return { type: 'إجراءات ورعاية', boost: /(?:علاج|تدبير|رعايه|اجراء|تلف|تدخل|زاويه|غسل|مراقبه|قياس|حقن|يجب|اسناد)/ };
      if (/(?:مضاعفات|وقايه|منع|خطر|تجنب|حمايه)/.test(normQ))
        return { type: 'وقاية ومضاعفات', boost: /(?:وقايه|وقائي|منع|مضاعفات|عدوي|تجنب|اهم اجراء)/ };
      if (/(?:كم|قديش|معدل|طبيعي|نسبه|جرعه|رقم|مقدار|قياس|قيمة|حد)/.test(normQ))
        return { type: 'قيم ومعدلات', boost: /\d+/ };
      if (/(?:انواع|تعداد|عدد|مكونات|يتكون|اقسام|ادوار|مواقع|اماكن|اين|وين)/.test(normQ))
        return { type: 'تعداد وأنواع', boost: /(?:يتكون|تتكون|تشمل|يشمل|انواع|مواقع|ادوار|اربع|ثلاث)/ };
      if (/(?:فرق|مقارنه|قارن|الاختلاف|يميز)/.test(normQ))
        return { type: 'مقارنة', boost: /(?:بينما|اما|يختلف|الفرق|مقارنه|مقابل)/ };
      return { type: 'بحث دقيق', boost: null };
    }

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }

    function answerFromSubjectFile(subject, question) {
      if (!subject || !Array.isArray(subject.pages) || subject.pages.length === 0) {
        return { found: false, text: 'لا يوجد محتوى ملف مرفوع لهذه المادة حالياً.', page: null, confidence: '', intent: '' };
      }
      const normQ = normalizeArabic(question);
      const rawTokens = normQ.split(' ').filter(t => t.length > 1 && !STOP_WORDS.has(t) && !['شو', 'ليش', 'قديش', 'وين', 'شلون', 'ممكن', 'اعطني', 'خبرني', 'تبع', 'عن'].includes(t));
      const baseStems = [...new Set(rawTokens.map(stemArabic).filter(t => t.length > 1))];
      if (baseStems.length === 0) {
        return { found: false, text: 'يرجى صياغة سؤال واضح يتعلق بموضوع داخل ملف المادة.', page: null, confidence: '', intent: '' };
      }

      const intent = detectQuestionIntent(normQ);
      const synStems = expandWithSynonyms(baseStems);

      const allSents = [];
      subject.pages.forEach(page => {
        const sents = String(page.content || '')
          .split(/(?<=[.!؟؛\n])\s+/)
          .map(s => s.replace(/\s+/g, ' ').trim())
          .filter(s => s.length >= 10);
        sents.forEach((s, idx) => allSents.push({ sentence: s, page: page.pageNumber, idx, normS: normalizeArabic(s) }));
      });

      const df = {};
      baseStems.forEach(st => {
        df[st] = allSents.filter(x => x.normS.includes(st)).length;
      });

      const scored = allSents.map(item => {
        let score = 0;
        let directHits = 0;
        let synHits = 0;

        for (let i = 0; i < baseStems.length; i++) {
          const st = baseStems[i];
          const rt = rawTokens[i] || st;
          const idf = Math.log(1 + (allSents.length + 1) / (1 + (df[st] || 0)));
          if (item.normS.includes(rt)) {
            directHits++;
            score += 4.2 * (1 + idf * 0.45);
          } else if (item.normS.includes(st)) {
            directHits++;
            score += 3.1 * (1 + idf * 0.45);
          }
        }

        for (const syn of synStems) {
          if (!baseStems.includes(syn) && item.normS.includes(syn)) {
            synHits++;
            score += 0.9;
          }
        }

        if (directHits === 0 && synHits < 2) return null;
        if (rawTokens.length >= 2 && item.normS.includes(rawTokens.join(' '))) score += 7;
        if (directHits === baseStems.length && baseStems.length >= 2) score += 4;
        if (intent.boost && intent.boost.test(item.normS)) score += 2.6;
        if (item.sentence.length >= 30 && item.sentence.length <= 260) score += 0.8;

        return { ...item, score, directHits };
      }).filter(Boolean).sort((a, b) => b.score - a.score);

      if (scored.length === 0 || scored[0].score < 2.6) {
        return {
          found: false,
          text: 'عذراً، لم يتم العثور على إجابة دقيقة ومطابقة لسؤالك داخل محتوى الملف المرفق. تتم الإجابة حصرياً من داخل ملف المادة دون الخروج عنه.',
          page: null,
          confidence: '',
          intent: intent.type
        };
      }

      const best = scored[0];
      const related = scored
        .slice(1)
        .filter(c => c.sentence !== best.sentence && c.score >= best.score * 0.68 && c.directHits >= 1)
        .slice(0, 1);

      const pagesUsed = [...new Set([best.page, ...related.map(r => r.page)])].sort((a, b) => a - b);
      const confidence = best.directHits === baseStems.length && best.score >= 5 ? 'إجابة دقيقة' : (best.score >= 3.8 ? 'تطابق جيد' : 'أقرب إجابة من الملف');

      // Clean readable prose WITHOUT yellow keyword highlighting
      let html = `<p class="text-slate-900 leading-relaxed">${escapeHtml(best.sentence)}</p>`;
      if (related.length > 0) {
        html += `<p class="mt-2 pt-2 border-t border-slate-200/80 text-xs sm:text-sm text-slate-700 leading-relaxed">${escapeHtml(related[0].sentence)}</p>`;
      }

      const combinedText = [best.sentence, ...related.map(r => r.sentence)].join(' ');
      return {
        found: true,
        text: combinedText,
        html,
        page: pagesUsed.length > 1 ? pagesUsed.join('، ') : best.page,
        confidence,
        intent: intent.type
      };
    }

    function formatWhatsAppUrl(phone) {
      const digits = (phone || '').replace(/\D/g, '');
      if (!digits) return '#';
      if (digits.startsWith('09') && digits.length === 10) return `https://wa.me/963${digits.slice(1)}`;
      return `https://wa.me/${digits}`;
    }

    function renderNavigation() {
      const btnCourses = document.getElementById('btn-nav-courses');
      const btnTools = document.getElementById('btn-nav-tools');
      const btnDesigner = document.getElementById('btn-nav-designer');
      const viewCourses = document.getElementById('view-courses');
      const viewTools = document.getElementById('view-tools');
      const viewDesigner = document.getElementById('view-designer');
      const yearsBar = document.getElementById('student-years-bar');

      const activeCls = 'px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition flex items-center gap-1.5 bg-white text-teal-700 shadow-sm';
      const idleCls = 'px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition flex items-center gap-1.5 text-slate-600 hover:text-slate-900';
      btnCourses.className = state.view === 'courses' ? activeCls : idleCls;
      btnTools.className = state.view === 'tools' ? activeCls : idleCls;
      btnDesigner.className = state.view === 'designer' ? activeCls : idleCls;

      viewCourses.classList.toggle('hidden', state.view !== 'courses');
      viewTools.classList.toggle('hidden', state.view !== 'tools');
      viewDesigner.classList.toggle('hidden', state.view !== 'designer');
      yearsBar.classList.toggle('hidden', state.view !== 'courses');
    }

    function renderYearsBar() {
      const container = document.getElementById('years-tabs');
      const years = [
        { num: 1, label: '🌱 <svg class="inline-block w-6 h-6 shrink-0 align-middle" viewBox="0 0 64 64" aria-label="رمز السنة الأولى"><path d="M18 30 C16 14, 30 6, 40 10 C48 13, 47 22, 46 30 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2.2"/><path d="M36 9 C44 8, 50 14, 46 21 C41 18, 37 14, 36 9 Z" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="1.6"/><circle cx="32" cy="39" r="16" fill="#38bdf8" stroke="#0284c7" stroke-width="2.2"/><ellipse cx="26" cy="36" rx="3.2" ry="4.2" fill="#ffffff"/><ellipse cx="38" cy="36" rx="3.2" ry="4.2" fill="#ffffff"/><circle cx="26.5" cy="37" r="1.7" fill="#0f172a"/><circle cx="37.5" cy="37" r="1.7" fill="#0f172a"/><circle cx="32" cy="42" r="3.6" fill="#0ea5e9" stroke="#0284c7" stroke-width="1.5"/><path d="M25 47 Q32 52 39 47" fill="none" stroke="#0c4a6e" stroke-width="2.2" stroke-linecap="round"/></svg> السنة الأولى' },
        { num: 2, label: '🩺 السنة الثانية' },
        { num: 3, label: '💉 السنة الثالثة' },
        { num: 4, label: '🎓 السنة الرابعة' }
      ];

      container.innerHTML = years.map(y => {
        const count = state.subjects.filter(s => s.year === y.num).length;
        const active = state.selectedYear === y.num;
        return `
          <button type="button" data-year="${y.num}" class="year-tab-btn px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
            active ? 'bg-white text-teal-800 shadow-sm' : 'bg-teal-600/40 text-white hover:bg-teal-600/70'
          }">
            <span>${y.label}</span>
            <span class="px-1.5 py-0.5 rounded-full text-[10px] ${active ? 'bg-teal-100 text-teal-800' : 'bg-teal-900/40 text-teal-100'}">${count}</span>
          </button>
        `;
      }).join('');

      container.querySelectorAll('.year-tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const yr = Number(btn.dataset.year);
          if (!yr) return;
          // Instant visual switch before full re-render
          container.querySelectorAll('.year-tab-btn').forEach(b => {
            const on = Number(b.dataset.year) === yr;
            b.className = 'year-tab-btn px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap flex items-center gap-1.5 ' +
              (on ? 'bg-white text-teal-800 shadow-sm' : 'bg-teal-600/40 text-white hover:bg-teal-600/70');
          });
          state.selectedYear = yr;
          state.selectedSubjectId = null;
          try { renderCoursesView(); } catch (err) { console.error(err); }
        });
      });
    }

    function renderSemesterAndSectionControls() {
      const yearSubjects = state.subjects.filter(s => s.year === state.selectedYear && !s.hidden);
      const regularSubjects = yearSubjects.filter(s => s.section !== 'exams');
      const examItems = yearSubjects.filter(s => s.section === 'exams');
      document.getElementById('sem-1-count').textContent = `${regularSubjects.filter(s => s.semester === 1).length} مواد مسجلة`;
      document.getElementById('sem-2-count').textContent = `${regularSubjects.filter(s => s.semester === 2).length} مواد مسجلة`;
      document.getElementById('sem-exams-count').textContent = `${examItems.length} ملفات دورات`;

      const btnSem1 = document.getElementById('btn-sem-1');
      const btnSem2 = document.getElementById('btn-sem-2');
      const btnExams = document.getElementById('btn-sem-exams');
      const secBar = document.getElementById('section-switcher-bar');

      btnSem1.className = state.selectedSemester === 1
        ? 'p-4 rounded-2xl border-2 text-right transition flex items-center justify-between bg-white border-teal-600 shadow-sm'
        : 'p-4 rounded-2xl border-2 text-right transition flex items-center justify-between bg-white border-slate-200 hover:border-teal-300';
      btnSem2.className = state.selectedSemester === 2
        ? 'p-4 rounded-2xl border-2 text-right transition flex items-center justify-between bg-white border-teal-600 shadow-sm'
        : 'p-4 rounded-2xl border-2 text-right transition flex items-center justify-between bg-white border-slate-200 hover:border-teal-300';
      btnExams.className = state.selectedSemester === 'exams'
        ? 'p-4 rounded-2xl border-2 text-right transition flex items-center justify-between bg-rose-50/70 border-rose-500 shadow-sm'
        : 'p-4 rounded-2xl border-2 text-right transition flex items-center justify-between bg-white border-slate-200 hover:border-rose-300';

      const yearNames = ['', 'السنة الأولى', 'السنة الثانية', 'السنة الثالثة', 'السنة الرابعة'];
      if (state.selectedSemester === 'exams') {
        secBar.classList.add('hidden');
        document.getElementById('current-filter-title').textContent = `أسئلة الدورات — ${yearNames[state.selectedYear]}`;
        return;
      }

      secBar.classList.remove('hidden');
      const semSubjects = regularSubjects.filter(s => s.semester === state.selectedSemester);
      document.getElementById('badge-theoretical-count').textContent = semSubjects.filter(s => s.section === 'theoretical').length;
      document.getElementById('badge-practical-count').textContent = semSubjects.filter(s => s.section === 'practical').length;

      const btnTheo = document.getElementById('btn-sec-theoretical');
      const btnPrac = document.getElementById('btn-sec-practical');
      if (state.selectedSection === 'theoretical') {
        btnTheo.className = 'py-3 px-4 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 bg-teal-600 text-white shadow-sm';
        btnPrac.className = 'py-3 px-4 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 text-slate-700 hover:bg-slate-100';
      } else {
        btnPrac.className = 'py-3 px-4 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 bg-teal-600 text-white shadow-sm';
        btnTheo.className = 'py-3 px-4 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 text-slate-700 hover:bg-slate-100';
      }

      const semName = state.selectedSemester === 1 ? 'الفصل الأول' : 'الفصل الثاني';
      const secName = state.selectedSection === 'theoretical' ? 'قسم النظري' : 'قسم العملي';
      document.getElementById('current-filter-title').textContent = `مواد ${yearNames[state.selectedYear]} - ${semName} - ${secName}`;
    }

    function renderStudentSubjectsList() {
      const listEl = document.getElementById('student-subjects-list');
      const filtered = state.selectedSemester === 'exams'
        ? state.subjects.filter(s => s.year === state.selectedYear && s.section === 'exams' && !s.hidden)
        : state.subjects.filter(s =>
            s.year === state.selectedYear &&
            s.semester === state.selectedSemester &&
            s.section === state.selectedSection &&
            !s.hidden
          );

      if (filtered.length === 0) {
        listEl.innerHTML = `<div class="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">${state.selectedSemester === 'exams' ? 'لم تُرفع أسئلة دورات لهذه السنة بعد. ستظهر هنا فور رفعها من تطبيق مكتبة الطلبة.' : 'لا توجد مواد مضافة في هذا القسم حالياً.'}</div>`;
        return;
      }

      listEl.innerHTML = filtered.map(sub => {
        const isSelected = state.selectedSubjectId === sub.id;
        const unlocked = isSubjectUnlocked(sub);
        return `
          <button type="button" data-id="${sub.id}" class="student-sub-card w-full text-right p-4 rounded-2xl border transition flex items-start justify-between gap-3 ${
            isSelected ? 'bg-teal-50/70 border-teal-600 shadow-sm' : 'bg-white border-slate-200 hover:border-teal-300'
          }">
            <div class="min-w-0">
              <div class="flex items-center gap-2 mb-1">
                <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-bold">${sub.code || 'NUR'}</span>
                <span class="text-[11px] text-teal-700 font-bold">${sub.pages.length} صفحات</span>
                ${(sub.updatedAt || sub.createdAt) && (Date.now() - (sub.updatedAt || sub.createdAt) <= 7 * 86400000) ? `<span class="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[9px] font-extrabold">جديد</span>` : ''}
              </div>
              <div class="font-extrabold text-slate-900 text-sm sm:text-base">${sub.name}</div>
              <div class="text-xs text-slate-500 mt-1 line-clamp-2">${sub.desc || ''}</div>
            </div>
            <span class="px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 flex items-center gap-1 ${
              unlocked ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
            }">
              <i data-lucide="${unlocked ? 'unlock' : 'lock'}" class="w-3 h-3"></i>
              <span>${unlocked ? 'مفعّلة' : 'مقفلة'}</span>
            </span>
          </button>
        `;
      }).join('');

      listEl.querySelectorAll('.student-sub-card').forEach(btn => {
        btn.addEventListener('click', () => {
          state.selectedSubjectId = btn.dataset.id;
          state.activeSubjectTab = 'ask';
          renderStudentSubjectsList();
          renderActiveSubjectPanel();
        });
      });
    }

    function renderSubjectTabs() {
      const tabs = [
        { id: 'ask', btn: 'tab-sub-ask', view: 'sub-view-ask' },
        { id: 'summary', btn: 'tab-sub-summary', view: 'sub-view-summary' },
        { id: 'qa', btn: 'tab-sub-qa', view: 'sub-view-qa' },
        { id: 'mcq', btn: 'tab-sub-mcq', view: 'sub-view-mcq' }
      ];
      tabs.forEach(t => {
        const b = document.getElementById(t.btn);
        const v = document.getElementById(t.view);
        if (state.activeSubjectTab === t.id) {
          b.className = 'py-2.5 px-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 bg-white text-teal-700 shadow-sm';
          v.classList.remove('hidden');
        } else {
          b.className = 'py-2.5 px-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 text-slate-600 hover:text-slate-900';
          v.classList.add('hidden');
        }
      });
    }

    function renderWrittenSummary(subject) {
      const box = document.getElementById('written-summary-body');
      const custom = (subject.writtenSummary || '').trim();
      if (custom) {
        const lines = custom.split('\n').map(l => l.trim()).filter(Boolean);
        box.innerHTML = lines.map(line => {
          if (line.startsWith('### ')) {
            return `<div class="px-3.5 py-2 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 font-extrabold text-xs sm:text-sm">${escapeHtml(line.replace(/^###\s*/, ''))}</div>`;
          }
          return `<div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 leading-relaxed">${escapeHtml(line)}</div>`;
        }).join('');
        return;
      }

      if (!subject.pages || subject.pages.length === 0) {
        box.innerHTML = `<div class="text-center py-6 text-slate-400">لا يوجد ملخص كتابي متاح لهذه المادة حالياً.</div>`;
        return;
      }

      box.innerHTML = subject.pages.map(p => `
        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <div class="text-xs font-extrabold text-teal-700">ملخص صفحة ${p.pageNumber}</div>
          <p class="text-slate-800 leading-relaxed">${p.content}</p>
        </div>
      `).join('');
    }


    function extractFileSentences(pages) {
      const items = [];
      (pages || []).forEach(p => {
        const pageNum = p.pageNumber || 1;
        const sents = String(p.content || '')
          .split(/(?<=[.!؟؛\n])\s+/)
          .map(s => s.replace(/\s+/g, ' ').replace(/^[•\-*\d.)\s]+/, '').trim())
          .filter(s => s.length >= 22);
        sents.forEach(s => items.push({ text: s, page: pageNum }));
      });
      return items;
    }

    function generateScientificMCQsFromFile(pages) {
      const sentences = extractFileSentences(pages);
      if (sentences.length === 0) return [];
      const mcqs = [];
      const phrasePool = sentences.map(s => s.text.length > 140 ? s.text.slice(0, 140).trim() + '...' : s.text);

      for (let i = 0; i < sentences.length; i++) {
        const cur = sentences[i];
        const clean = cur.text;
        const correctText = clean.length > 140 ? clean.slice(0, 140).trim() + '...' : clean;

        let question = '';
        if (clean.includes(':')) {
          const topic = clean.split(':')[0].trim();
          if (topic.length >= 4 && topic.length <= 60) {
            question = `أي من العبارات التالية تمثل المعلومة العلمية الصحيحة حول «${topic}»؟`;
          }
        }
        if (!question && /(?:زاوية|معدل|درجة|مسافة|نسبة|ثانية|دقيقة|ملم|سم|مقدار)/.test(clean)) {
          const mTopic = clean.match(/^(.{4,42}?)\s+(?:هو|هي|يتراوح|تتراوح|تُلف|يُلف|يُدخل|تُدخل|يكون|تكون|لمدة|حوالي)/);
          question = mTopic
            ? `ما العبارة الصحيحة بخصوص «${mTopic[1].trim()}»؟`
            : `أي من الخيارات التالية صحيح علمياً؟`;
        }
        if (!question) {
          const mDef = clean.match(/^(.{4,45}?)\s+(?:هو|هي|يُعد|تُعد|يتكون من|تتكون من|يتم|تتم|تهدف|يهدف|يشمل|تشمل)/);
          if (mDef && mDef[1].trim().length >= 4) {
            question = `ما العبارة الدقيقة المتعلقة بـ «${mDef[1].trim()}»؟`;
          } else {
            question = `أي من الخيارات التالية صحيح علمياً؟`;
          }
        }

        const distractors = [];
        const step = Math.max(1, Math.floor(phrasePool.length / 4));
        for (let k = 1; k <= phrasePool.length && distractors.length < 3; k++) {
          const idx = (i + k * step) % phrasePool.length;
          if (idx === i) continue;
          const candidate = phrasePool[idx];
          if (candidate !== correctText && !distractors.includes(candidate)) {
            distractors.push(candidate);
          }
        }
        const neutralFallbacks = [
          'لم ترد هذه العبارة ضمن سياق هذه النقطة في الملف',
          'تتعارض هذه العبارة مع النص الوارد في الملف المرفق',
          'لا توجد معلومة مطابقة لهذا الوصف في هذه الصفحة'
        ];
        let fIdx = 0;
        while (distractors.length < 3) {
          distractors.push(neutralFallbacks[fIdx % neutralFallbacks.length]);
          fIdx++;
        }

        const correctIndex = i % 4;
        const options = [...distractors];
        options.splice(correctIndex, 0, correctText);

        mcqs.push({ question, options, correctIndex, page: cur.page });
      }
      return mcqs;
    }

    
    function cleanQuestionText(text) {
      if (text == null) return '';
      let s = String(text).trim();
      const leadPatterns = [
        /^(?:وفقاً|وفقا|استناداً|استنادا|بحسب|حسب|بناءً|بناء)\s+(?:إلى|على)?\s*(?:ل?محتوى\s+)?(?:الملف|للملف|المعايير\s+الرقمية\s+الواردة\s+في\s+الملف|القيم\s+المعتمدة\s+في\s+الملف|النص\s+الوارد\s+في\s+الملف)(?:\s+المرفق)?(?:\s*\([^)]*\))?\s*[،,:؛-]?\s*/i,
        /^اشرح\s+(?:وفقاً|وفقا|استناداً|استنادا|بحسب|حسب)\s+(?:للملف|ل?محتوى\s+الملف)(?:\s+المرفق)?\s*[،,:؛-]?\s*/i
      ];
      for (const re of leadPatterns) {
        if (re.test(s)) {
          s = s.replace(re, (m) => m.startsWith('اشرح') ? 'اشرح ' : '');
        }
      }
      s = s
        .replace(/\s*(?:وفقاً|وفقا|استناداً|استنادا)\s+(?:إلى|على)?\s*(?:ل?محتوى\s+)?(?:الملف|للملف)(?:\s+المرفق)?(?:\s*\([^)]*\))?/gi, '')
        .replace(/\s*(?:المذكور|المذكورة|الوارد|الواردة)\s+في\s+الملف(?:\s+المرفق)?/gi, '')
        .replace(/\s{2,}/g, ' ')
        .replace(/^[،,:؛\s-]+/, '')
        .trim();
      return s;
    }

    function generateScientificPracticalQAFromFile(pages) {
      const sentences = extractFileSentences(pages);
      if (sentences.length === 0) return [];
      const qaList = [];

      for (let i = 0; i < sentences.length && qaList.length < 18; i++) {
        const cur = sentences[i];
        const s = cur.text;
        let q = '';

        if (/(?:زاوية|درجة|مسافة|سم|ملم|ثانية|دقيقة|مقدار|معدل|نسبة)/.test(s)) {
          const head = s.includes(':') ? s.split(':')[0].trim() : s.split(/\s+/).slice(0, 5).join(' ');
          q = `ما القيمة أو المعيار التطبيقي بخصوص (${head})؟`;
        } else if (/(?:مواقع|أماكن|موضع|أين|تُلف|يُلف)/.test(s)) {
          const head = s.includes(':') ? s.split(':')[0].trim() : 'هذا الإجراء';
          q = `ما المواقع أو الوضعية الصحيحة عند تطبيق (${head})؟`;
        } else if (/(?:غسل|وقاية|عدوى|منع|تجنب|يجب|إجراء|خطوات|تضميد|حقن|قياس)/.test(s)) {
          const head = s.includes(':') ? s.split(':')[0].trim() : s.split(/\s+/).slice(0, 5).join(' ');
          q = `ما الإجراء التطبيقي أو التدبير التمريضي بشأن (${head})؟`;
        } else if (s.includes(':')) {
          const head = s.split(':')[0].trim();
          q = `اشرح ما ورد حول: ${head}؟`;
        } else {
          const head = s.split(/\s+/).slice(0, 6).join(' ');
          q = `ما المعلومة التطبيقية الدقيقة حول «${head}...»؟`;
        }

        qaList.push({
          question: q,
          answer: `${s} (رقم الصفحة المستخرج منها الجواب: صفحة ${cur.page})`,
          page: cur.page
        });
      }
      return qaList;
    }

    function renderQASummary(subject) {
      const banner = document.getElementById('qa-mode-banner');
      const body = document.getElementById('qa-summary-body');

      if (subject.section === 'exams') {
        banner.innerHTML = `<div class="flex items-center gap-2"><i data-lucide="file-question" class="w-4 h-4 text-rose-600"></i><span>محتوى ملف أسئلة الدورات المرفوع كما أدرجه المصمم</span></div>`;
        if (Array.isArray(subject.pages) && subject.pages.length > 0) {
          body.innerHTML = subject.pages.map(p => `
            <div class="p-4 rounded-2xl border border-slate-200 bg-white space-y-1.5">
              <div class="text-xs font-extrabold text-teal-700">صفحة ${p.pageNumber}</div>
              <div class="text-sm text-slate-800 leading-relaxed whitespace-pre-line">${escapeHtml(p.content)}</div>
            </div>
          `).join('');
        } else {
          body.innerHTML = `<div class="text-center py-6 text-sm text-slate-400">لم تُدرج صفحات لهذا الملف بعد.</div>`;
        }
        if (window.lucide) window.lucide.createIcons();
        return;
      }

      banner.innerHTML = `
        <div class="flex items-center gap-2">
          <i data-lucide="help-circle" class="w-4 h-4 text-teal-700"></i>
          <span>ملخص سؤال وجواب علمي وتطبيقي مستخرج حصرياً من ملف المادة</span>
        </div>
      `;
      let qaList = Array.isArray(subject.qaList) && subject.qaList.length ? subject.qaList : [];
      if (qaList.length === 0 && Array.isArray(subject.pages) && subject.pages.length > 0) {
        qaList = generateScientificPracticalQAFromFile(subject.pages);
      }

      if (qaList.length === 0) {
        body.innerHTML = `<div class="text-center py-6 text-sm text-slate-400">لا توجد أسئلة وأجوبة مضافة لهذه المادة بعد.</div>`;
      } else {
        body.innerHTML = qaList.map((item, idx) => `
          <div class="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
            <div class="flex items-start justify-between gap-2">
              <div class="font-extrabold text-slate-900 text-sm">س${idx + 1}: ${escapeHtml(cleanQuestionText(item.question))}</div>
              ${item.page ? `<span class="px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 text-[11px] font-bold shrink-0">ص ${item.page}</span>` : ''}
            </div>
            <div class="p-3 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <strong class="text-teal-700">ج:</strong> ${escapeHtml(item.answer)}
            </div>
          </div>
        `).join('');
      }
      if (window.lucide) window.lucide.createIcons();
    }

    function toggleBookmark(entry) {
      const idx = state.bookmarks.findIndex(b => b.id === entry.id);
      if (idx !== -1) {
        state.bookmarks.splice(idx, 1);
        showToast('تمت إزالة السؤال من المحفوظات');
      } else {
        state.bookmarks.unshift(entry);
        showToast('تم حفظ السؤال في المفضلة للمراجعة');
      }
      saveState();
      updateBookmarksBadge();
      const sub = state.subjects.find(s => s.id === state.selectedSubjectId);
      if (sub) { renderMCQSummary(sub); renderQASummary(sub); }
    }

    function isBookmarked(id) {
      return state.bookmarks.some(b => b.id === id);
    }

    function updateBookmarksBadge() {
      const b = document.getElementById('bookmarks-count-badge');
      if (b) b.textContent = state.bookmarks.length;
    }

    function renderBookmarksPanel() {
      const panel = document.getElementById('bookmarks-panel');
      if (!panel) return;
      if (state.bookmarks.length === 0) {
        panel.innerHTML = `<div class="text-center py-4 text-xs text-slate-500">لا توجد أسئلة محفوظة بعد. اضغط على أيقونة الحفظ (★) بجانب أي سؤال لتجميعه هنا للمراجعة السريعة.</div>`;
        return;
      }
      panel.innerHTML = `<div class="flex items-center justify-between mb-1"><span class="text-xs font-extrabold text-amber-800">الأسئلة المحفوظة للمراجعة (${state.bookmarks.length})</span><button type="button" id="btn-close-bm" class="text-xs font-bold text-slate-500">إغلاق</button></div>` +
        state.bookmarks.map(b => `
          <div class="p-3 rounded-xl bg-amber-50/60 border border-amber-200 space-y-1 text-xs">
            <div class="flex items-center justify-between gap-2">
              <span class="font-extrabold text-teal-800">${escapeHtml(b.subName)} ${b.page ? `• ص ${b.page}` : ''}</span>
              <button type="button" data-rm-bm="${escapeHtml(b.id)}" class="btn-rm-bm text-rose-600 font-bold">إزالة</button>
            </div>
            <div class="font-bold text-slate-900">${escapeHtml(cleanQuestionText(b.question))}</div>
            <div class="text-emerald-800 font-semibold">✓ ${escapeHtml(b.answer)}</div>
          </div>
        `).join('');
      const closeBtn = document.getElementById('btn-close-bm');
      if (closeBtn) closeBtn.addEventListener('click', () => panel.classList.add('hidden'));
      panel.querySelectorAll('.btn-rm-bm').forEach(btn => {
        btn.addEventListener('click', () => {
          state.bookmarks = state.bookmarks.filter(x => x.id !== btn.dataset.rmBm);
          saveState();
          updateBookmarksBadge();
          renderBookmarksPanel();
        });
      });
    }

    function renderAnnouncementBanner() {
      const banner = document.getElementById('student-announcement-banner');
      const txt = document.getElementById('student-announcement-text');
      if (!banner || !txt) return;
      if (state.announcement && state.announcement.text && state.announcement.updatedAt !== state.dismissedAnnAt) {
        txt.textContent = state.announcement.text;
        banner.classList.remove('hidden');
      } else {
        banner.classList.add('hidden');
      }
    }

    function renderMCQSummary(subject) {
      const banner = document.getElementById('mcq-mode-banner');
      const body = document.getElementById('mcq-summary-body');

      if (subject.section === 'exams') {
        const manualMcqs = Array.isArray(subject.mcqs) ? subject.mcqs : [];
        banner.innerHTML = `<div class="flex items-center gap-2"><i data-lucide="file-question" class="w-4 h-4 text-rose-600"></i><span>أسئلة الدورات المرفوعة (بدون توليد تلقائي)</span></div>`;
        if (manualMcqs.length === 0) {
          body.innerHTML = `<div class="text-center py-6 text-sm text-slate-500">هذا القسم مخصص للملفات التي يرفعها المصمم مباشرة. يمكنك الاطلاع على محتوى الملف في تبويب «سؤال وجواب» أو البحث فيه عبر «اسألني».</div>`;
          if (window.lucide) window.lucide.createIcons();
          return;
        }
        body.innerHTML = manualMcqs.map((q, qIdx) => renderSingleMCQCard(subject, q, qIdx, 'study')).join('');
        attachMCQHandlers(subject, manualMcqs);
        if (window.lucide) window.lucide.createIcons();
        return;
      }

      let mcqs = Array.isArray(subject.mcqs) && subject.mcqs.length ? subject.mcqs : [];
      if (mcqs.length === 0 && Array.isArray(subject.pages) && subject.pages.length > 0) {
        mcqs = generateScientificMCQsFromFile(subject.pages);
      }

      const mode = state.mcqMode || 'study';
      const answers = state.quizAnswers[subject.id] || {};
      const answeredCount = Object.keys(answers).length;
      const correctCount = mcqs.reduce((acc, q, idx) => acc + (answers[idx] === Number(q.correctIndex) ? 1 : 0), 0);

      banner.innerHTML = `
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" id="btn-mode-study" class="px-3 py-1 rounded-lg text-[11px] font-extrabold transition ${mode === 'study' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white text-emerald-800 border border-emerald-300'}">وضع الدراسة (مع ✓)</button>
          <button type="button" id="btn-mode-quiz" class="px-3 py-1 rounded-lg text-[11px] font-extrabold transition ${mode === 'quiz' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white text-indigo-800 border border-indigo-300'}">اختبر نفسك تفاعلياً</button>
          <span class="px-2 py-0.5 rounded-full bg-white border border-emerald-300 text-emerald-800 text-[11px] font-extrabold">${mcqs.length} سؤال</span>
        </div>
        ${mode === 'quiz' ? `
          <div class="flex items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-extrabold">النتيجة: ${correctCount} / ${answeredCount}</span>
            <button type="button" id="btn-reset-quiz" class="px-2.5 py-1 rounded-lg bg-slate-800 text-white text-[11px] font-bold">إعادة الاختبار</button>
          </div>
        ` : ''}
      `;

      document.getElementById('btn-mode-study')?.addEventListener('click', () => { state.mcqMode = 'study'; renderMCQSummary(subject); });
      document.getElementById('btn-mode-quiz')?.addEventListener('click', () => { state.mcqMode = 'quiz'; renderMCQSummary(subject); });
      const resetBtn = document.getElementById('btn-reset-quiz');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          state.quizAnswers[subject.id] = {};
          renderMCQSummary(subject);
        });
      }

      if (mcqs.length === 0) {
        body.innerHTML = `<div class="text-center py-6 text-sm text-slate-400">لا توجد أسئلة اختيار من متعدد متاحة لهذا الملف بعد.</div>`;
      } else {
        let summaryBanner = '';
        if (mode === 'quiz' && answeredCount === mcqs.length && mcqs.length > 0) {
          const pct = Math.round((correctCount / mcqs.length) * 100);
          if ((state.quizScores[subject.id] || 0) < pct) {
            state.quizScores[subject.id] = pct;
            saveState();
            renderStudentSubjectsList();
          }
          summaryBanner = `<div class="p-4 rounded-2xl bg-indigo-50 border-2 border-indigo-300 text-center space-y-1"><div class="text-base font-extrabold text-indigo-900">اكتمل الاختبار! نتيجتك: ${correctCount} من ${mcqs.length} (${pct}%)</div><div class="text-xs text-indigo-700 font-semibold">${pct >= 80 ? 'أداء ممتاز ومتقن!' : (pct >= 50 ? 'جيد جداً — راجع الأخطاء لتصل للدرجة الكاملة.' : 'يُنصح بمراجعة الملخص الكتابي وإعادة المحاولة.')}</div></div>`;
        }
        body.innerHTML = summaryBanner + mcqs.map((q, qIdx) => renderSingleMCQCard(subject, q, qIdx, mode)).join('');
        attachMCQHandlers(subject, mcqs);
      }
      if (window.lucide) window.lucide.createIcons();
    }

    function renderSingleMCQCard(subject, q, qIdx, mode) {
      const bmId = `mcq_${subject.id}_${qIdx}`;
      const saved = isBookmarked(bmId);
      const selected = (state.quizAnswers[subject.id] || {})[qIdx];
      const hasAnswered = selected !== undefined;

      return `
        <div class="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
          <div class="flex items-start justify-between gap-2">
            <h4 class="font-extrabold text-slate-900 text-sm leading-relaxed">
              <span class="text-teal-700 ml-1">${qIdx + 1}.</span>${escapeHtml(cleanQuestionText(q.question))}
            </h4>
            <div class="flex items-center gap-1.5 shrink-0">
              ${q.page ? `<span class="px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 text-[11px] font-bold">ص ${q.page}</span>` : ''}
              <button type="button" data-bm-mcq="${qIdx}" class="btn-bm-mcq px-1.5 py-0.5 rounded-md border text-xs font-bold ${saved ? 'bg-amber-100 border-amber-400 text-amber-700' : 'bg-white border-slate-300 text-slate-400 hover:text-amber-600'}" title="حفظ للمراجعة">${saved ? '★' : '☆'}</button>
            </div>
          </div>
          <div class="space-y-1.5">
            ${(q.options || []).map((opt, oIdx) => {
              const isCorrect = oIdx === Number(q.correctIndex);
              if (mode === 'quiz') {
                let cls = 'bg-white border-slate-200 text-slate-700 hover:border-indigo-400 cursor-pointer';
                let badge = '';
                if (hasAnswered) {
                  if (isCorrect) {
                    cls = 'bg-emerald-50 border-emerald-400 text-emerald-900 font-extrabold';
                    badge = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold shrink-0">✓ صحيح</span>`;
                  } else if (selected === oIdx) {
                    cls = 'bg-rose-50 border-rose-400 text-rose-900 font-extrabold';
                    badge = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-extrabold shrink-0">✗ خطأ</span>`;
                  }
                }
                return `<button type="button" data-quiz-q="${qIdx}" data-quiz-opt="${oIdx}" class="btn-quiz-opt w-full text-right px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm flex items-center justify-between gap-2 transition ${cls}"><span>${escapeHtml(opt)}</span>${badge}</button>`;
              }
              return `
                <div class="px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm flex items-center justify-between gap-2 ${
                  isCorrect
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-extrabold'
                    : 'bg-white border-slate-200 text-slate-700'
                }">
                  <span>${escapeHtml(opt)}</span>
                  ${isCorrect ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold shrink-0"><span>✓</span><span>صحيح</span></span>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    function attachMCQHandlers(subject, mcqs) {
      const body = document.getElementById('mcq-summary-body');
      body.querySelectorAll('.btn-bm-mcq').forEach(btn => {
        btn.addEventListener('click', () => {
          const qIdx = Number(btn.dataset.bmMcq);
          const q = mcqs[qIdx];
          if (!q) return;
          toggleBookmark({
            id: `mcq_${subject.id}_${qIdx}`,
            subId: subject.id,
            subName: subject.name,
            type: 'mcq',
            question: cleanQuestionText(q.question),
            answer: (q.options || [])[Number(q.correctIndex)] || '',
            page: q.page
          });
        });
      });
      body.querySelectorAll('.btn-quiz-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          const qIdx = Number(btn.dataset.quizQ);
          const oIdx = Number(btn.dataset.quizOpt);
          if (!state.quizAnswers[subject.id]) state.quizAnswers[subject.id] = {};
          if (state.quizAnswers[subject.id][qIdx] !== undefined) return;
          state.quizAnswers[subject.id][qIdx] = oIdx;
          renderMCQSummary(subject);
        });
      });
    }

        function renderActiveSubjectPanel() {
      const emptyEl = document.getElementById('subject-empty-state');
      const lockedEl = document.getElementById('subject-locked-panel');
      const panelEl = document.getElementById('subject-active-panel');
      const subject = state.subjects.find(s => s.id === state.selectedSubjectId);

      if (!subject) {
        emptyEl.classList.remove('hidden');
        lockedEl.classList.add('hidden');
        panelEl.classList.add('hidden');
        return;
      }

      if (!isSubjectUnlocked(subject)) {
        emptyEl.classList.add('hidden');
        panelEl.classList.add('hidden');
        lockedEl.classList.remove('hidden');
        document.getElementById('locked-sub-code').textContent = subject.code || 'NUR';
        document.getElementById('locked-sub-name').textContent = subject.name;
        document.getElementById('locked-whatsapp-link').href = formatWhatsAppUrl(state.designer.phone);
        document.getElementById('inline-activate-error').classList.add('hidden');
        if (window.lucide) window.lucide.createIcons();
        return;
      }

      emptyEl.classList.add('hidden');
      lockedEl.classList.add('hidden');
      panelEl.classList.remove('hidden');

      const yearNames = ['', 'السنة الأولى', 'السنة الثانية', 'السنة الثالثة', 'السنة الرابعة'];
      const semName = subject.section === 'exams' ? 'أسئلة الدورات' : (subject.semester === 1 ? 'الفصل الأول' : 'الفصل الثاني');
      const secName = subject.section === 'exams' ? 'بنك امتحانات' : (subject.section === 'theoretical' ? 'قسم النظري' : 'قسم العملي');

      document.getElementById('active-sub-code').textContent = subject.code || 'NUR';
      document.getElementById('active-sub-meta').textContent = `${yearNames[subject.year]} • ${semName} • ${secName}`;
      document.getElementById('active-sub-name').textContent = subject.name;
      document.getElementById('active-sub-desc').textContent = subject.desc || '';
      document.getElementById('active-sub-filename').textContent = subject.fileName || 'ملف_المادة.txt';
      document.getElementById('active-sub-pages-count').textContent = `${subject.pages.length} صفحة`;

      const pagesList = document.getElementById('file-pages-list');
      pagesList.innerHTML = subject.pages.map(p => `
        <div class="p-3 rounded-xl bg-white border border-slate-200 text-xs">
          <div class="font-extrabold text-teal-700 mb-1">صفحة ${p.pageNumber}</div>
          <div class="text-slate-700 leading-relaxed">${p.content}</div>
        </div>
      `).join('');

      const suggestWrap = document.getElementById('suggested-questions-wrap');
      const suggestions = [];
      subject.pages.slice(0, 2).forEach(p => {
        const words = p.content.split(/[:،.]/)[0]?.trim();
        if (words && words.length > 4 && words.length < 45) suggestions.push(`ما هي تفاصيل ${words}؟`);
      });
      suggestWrap.innerHTML = suggestions.map(q => `
        <button type="button" class="suggest-q-btn px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-800 text-[11px] font-semibold border border-slate-200 transition">${q}</button>
      `).join('');
      suggestWrap.querySelectorAll('.suggest-q-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.getElementById('ask-me-input').value = btn.textContent.trim();
          document.getElementById('ask-me-input').focus();
        });
      });

      const progWrap = document.getElementById('active-sub-progress-wrap');
      if (progWrap) {
        const best = state.quizScores[subject.id];
        progWrap.innerHTML = best !== undefined
          ? `<div class="flex items-center justify-between text-[11px] font-bold text-emerald-800"><span>أفضل نتيجة في اختبر نفسك</span><span>${best}%</span></div><div class="h-2 rounded-full bg-slate-200 overflow-hidden"><div class="h-full bg-emerald-500 transition-all" style="width:${best}%"></div></div>`
          : `<div class="text-[11px] text-slate-500 font-semibold">اختبر نفسك في تبويب «اختيار من متعدد» لتسجيل نسبة إتقانك.</div>`;
      }
      const notesEl = document.getElementById('subject-personal-notes');
      if (notesEl) {
        const allNotes = JSON.parse(localStorage.getItem('nursing_personal_notes_v1') || '{}');
        notesEl.value = allNotes[subject.id] || '';
      }
      updateCodeWatermark(subject);
      renderChatMessages(subject.id);
      renderWrittenSummary(subject);
      renderQASummary(subject);
      renderMCQSummary(subject);
      renderSubjectTabs();
      if (window.lucide) window.lucide.createIcons();
    }

    function renderChatMessages(subjectId) {
      const chatEl = document.getElementById('chat-messages');
      const msgs = state.chatHistory[subjectId] || [];
      if (msgs.length === 0) {
        chatEl.innerHTML = `<div class="text-center py-6 text-xs text-slate-400">اكتب سؤالك بالأسفل وسأجيبك حصرياً من ملف المادة مع إرفاق رقم الصفحة في نهاية الجواب.</div>`;
        return;
      }
      chatEl.innerHTML = msgs.map((m, idx) => m.role === 'user'
        ? `<div class="flex justify-start"><div class="max-w-[85%] bg-teal-600 text-white px-4 py-2.5 rounded-2xl rounded-tr-sm text-sm shadow-sm">${escapeHtml(m.text)}</div></div>`
        : `<div class="flex justify-end"><div class="max-w-[92%] bg-slate-50 text-slate-800 px-4 py-3 rounded-2xl rounded-tl-sm text-sm border border-slate-200 shadow-sm space-y-2">${(m.intent || m.confidence) ? `<div class="flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold">${m.intent ? `<span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">${escapeHtml(m.intent)}</span>` : ''}${m.confidence ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">${escapeHtml(m.confidence)}</span>` : ''}</div>` : ''}<div class="leading-relaxed">${m.html || escapeHtml(m.text)}</div>${m.page ? `<div class="pt-1.5 border-t border-slate-200 flex items-center justify-between gap-2 text-xs font-extrabold text-teal-700"><div class="flex items-center gap-1.5"><i data-lucide="bookmark-check" class="w-3.5 h-3.5"></i><span>رقم الصفحة المستخرج منها الجواب: صفحة ${m.page}</span></div><button type="button" data-copy-ans="${idx}" class="btn-copy-ans px-2 py-0.5 rounded bg-white border border-slate-300 text-[10px] text-slate-700 hover:bg-slate-100">نسخ</button></div>` : ''}</div></div>`
      ).join('');
      chatEl.querySelectorAll('.btn-copy-ans').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = msgs[Number(btn.dataset.copyAns)];
          if (!item) return;
          const txt = `${item.text}\nرقم الصفحة المستخرج منها الجواب: صفحة ${item.page}`;
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
          showToast('تم نسخ الإجابة مع رقم الصفحة');
        });
      });
      chatEl.scrollTop = chatEl.scrollHeight;
      if (window.lucide) window.lucide.createIcons();
    }

    function renderCoursesView() {
      renderAnnouncementBanner();
      updateBookmarksBadge();
      renderSubscriptionBanner();
      renderYearsBar();
      renderSemesterAndSectionControls();
      renderStudentSubjectsList();
      renderActiveSubjectPanel();
      if (window.lucide) window.lucide.createIcons();
    }

    function renderDesignerView() {
      document.getElementById('des-display-name').textContent = state.designer.name;
      document.getElementById('des-display-title').textContent = state.designer.title;
      document.getElementById('des-display-college').textContent = state.designer.college;
      document.getElementById('des-display-bio').textContent = state.designer.bio;
      document.getElementById('des-display-phone').textContent = state.designer.phone;
      document.getElementById('des-display-email').textContent = state.designer.email;
      document.getElementById('des-phone-link').href = `tel:${state.designer.phone}`;
      document.getElementById('des-email-link').href = `mailto:${state.designer.email}`;
      document.getElementById('des-whatsapp-btn').href = formatWhatsAppUrl(state.designer.phone);
      if (window.lucide) window.lucide.createIcons();
    }

    function renderAll() {
      renderNavigation();
      renderCoursesView();
      renderDesignerView();
    }

    // Event Listeners
    document.getElementById('btn-nav-courses')?.addEventListener('click', () => { state.view = 'courses'; renderAll(); });
    document.getElementById('btn-nav-designer')?.addEventListener('click', () => { state.view = 'designer'; renderAll(); });
    document.getElementById('btn-sem-1')?.addEventListener('click', () => { state.selectedSemester = 1; state.selectedSubjectId = null; renderCoursesView(); });
    document.getElementById('btn-sem-2')?.addEventListener('click', () => { state.selectedSemester = 2; state.selectedSubjectId = null; renderCoursesView(); });
    document.getElementById('btn-sem-exams')?.addEventListener('click', () => { state.selectedSemester = 'exams'; state.selectedSubjectId = null; renderCoursesView(); });
    document.getElementById('btn-clear-chat')?.addEventListener('click', () => { if (!state.selectedSubjectId) return; state.chatHistory[state.selectedSubjectId] = []; saveState(); renderChatMessages(state.selectedSubjectId); showToast('تم مسح المحادثة'); });
    document.getElementById('btn-sec-theoretical')?.addEventListener('click', () => { state.selectedSection = 'theoretical'; state.selectedSubjectId = null; renderCoursesView(); });
    document.getElementById('btn-sec-practical')?.addEventListener('click', () => { state.selectedSection = 'practical'; state.selectedSubjectId = null; renderCoursesView(); });

    document.getElementById('tab-sub-ask')?.addEventListener('click', () => { state.activeSubjectTab = 'ask'; renderSubjectTabs(); });
    document.getElementById('tab-sub-summary')?.addEventListener('click', () => { state.activeSubjectTab = 'summary'; renderSubjectTabs(); });
    document.getElementById('tab-sub-qa')?.addEventListener('click', () => { state.activeSubjectTab = 'qa'; renderSubjectTabs(); });
    document.getElementById('tab-sub-mcq')?.addEventListener('click', () => { state.activeSubjectTab = 'mcq'; renderSubjectTabs(); });

    document.getElementById('btn-ask-me-badge')?.addEventListener('click', () => {
      state.activeSubjectTab = 'ask';
      renderSubjectTabs();
      const input = document.getElementById('ask-me-input');
      input.focus();
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    document.getElementById('btn-toggle-file-preview')?.addEventListener('click', () => document.getElementById('file-preview-box').classList.toggle('hidden'));
    document.getElementById('btn-close-preview')?.addEventListener('click', () => document.getElementById('file-preview-box').classList.add('hidden'));

    document.getElementById('ask-me-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('ask-me-input');
      const q = input.value.trim();
      if (!q || !state.selectedSubjectId) return;
      const subject = state.subjects.find(s => s.id === state.selectedSubjectId);
      if (!state.chatHistory[subject.id]) state.chatHistory[subject.id] = [];
      state.chatHistory[subject.id].push({ role: 'user', text: q });
      const result = answerFromSubjectFile(subject, q);
      state.chatHistory[subject.id].push({ role: 'assistant', text: result.text, html: result.html || '', page: result.page, confidence: result.confidence || '', intent: result.intent || '' });
      input.value = '';
      saveState();
      const progWrap = document.getElementById('active-sub-progress-wrap');
      if (progWrap) {
        const best = state.quizScores[subject.id];
        progWrap.innerHTML = best !== undefined
          ? `<div class="flex items-center justify-between text-[11px] font-bold text-emerald-800"><span>أفضل نتيجة في اختبر نفسك</span><span>${best}%</span></div><div class="h-2 rounded-full bg-slate-200 overflow-hidden"><div class="h-full bg-emerald-500 transition-all" style="width:${best}%"></div></div>`
          : `<div class="text-[11px] text-slate-500 font-semibold">اختبر نفسك في تبويب «اختيار من متعدد» لتسجيل نسبة إتقانك.</div>`;
      }
      const notesEl = document.getElementById('subject-personal-notes');
      if (notesEl) {
        const allNotes = JSON.parse(localStorage.getItem('nursing_personal_notes_v1') || '{}');
        notesEl.value = allNotes[subject.id] || '';
      }
      renderChatMessages(subject.id);
    });

    document.getElementById('inline-activate-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('inline-activate-error');
      errEl.classList.add('hidden');
      const res = await redeemActivationCode(document.getElementById('inline-code-input').value);
      if (res.ok) {
        document.getElementById('inline-code-input').value = '';
        showToast(`تم التفعيل! ${formatRemainingTime(res.expiresAt)} | ${getScopePermissionsText(res.scope)}`);
        renderCoursesView();
      } else {
        errEl.textContent = res.message;
        errEl.classList.remove('hidden');
      }
    });

    function renderActiveUnlocksBox() {
      const box = document.getElementById('unlocked-scopes-box');
      const activeUnlocks = state.unlocks.filter(isUnlockActive);
      if (activeUnlocks.length === 0) {
        box.textContent = 'لا توجد حسابات مفعّلة حالياً على هذا الجهاز.';
      } else {
        box.innerHTML = '<div class="space-y-2">' + activeUnlocks.map(u => `
          <div class="bg-emerald-50 border border-emerald-200 text-emerald-900 px-3 py-2 rounded-xl space-y-1">
            <div class="flex items-center justify-between font-extrabold text-xs">
              <span dir="ltr">${escapeHtml(u.code)}</span>
              <span class="px-2 py-0.5 rounded-full bg-white text-emerald-700 border border-emerald-200">${formatRemainingTime(u.expiresAt)}</span>
            </div>
            <div class="text-[11px] font-semibold text-emerald-800">${getScopePermissionsText(u.scope)}</div>
          </div>
        `).join('') + '</div>';
      }
    }

    document.getElementById('btn-header-activate')?.addEventListener('click', () => {
      renderActiveUnlocksBox();
      document.getElementById('modal-activate-msg').classList.add('hidden');
      document.getElementById('activation-modal').classList.remove('hidden');
    });

    document.getElementById('btn-close-act-modal')?.addEventListener('click', () => {
      document.getElementById('activation-modal').classList.add('hidden');
    });

    document.getElementById('modal-activate-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msgEl = document.getElementById('modal-activate-msg');
      const res = await redeemActivationCode(document.getElementById('modal-code-input').value);
      msgEl.classList.remove('hidden');
      if (res.ok) {
        msgEl.className = 'text-xs font-bold text-center text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 leading-relaxed';
        msgEl.textContent = `تم التفعيل بنجاح! ${formatRemainingTime(res.expiresAt)} — ${getScopePermissionsText(res.scope)}`;
        document.getElementById('modal-code-input').value = '';
        renderCoursesView();
        renderActiveUnlocksBox();
      } else {
        msgEl.className = 'text-xs font-bold text-center text-rose-600';
        msgEl.textContent = res.message;
      }
    });

    
    // Dark Mode Toggle (persisted)
    function applyDarkMode(enabled) {
      document.body.classList.toggle('dark-mode', enabled);
      const btn = document.getElementById('btn-toggle-dark');
      if (btn) btn.innerHTML = enabled ? '<i data-lucide="sun" class="w-4 h-4 text-amber-400"></i>' : '<i data-lucide="moon" class="w-4 h-4"></i>';
      if (window.lucide) window.lucide.createIcons();
    }
    const savedDark = localStorage.getItem('nursing_dark_mode') === '1';
    applyDarkMode(savedDark);
    document.getElementById('btn-toggle-dark')?.addEventListener('click', () => {
      const next = !document.body.classList.contains('dark-mode');
      localStorage.setItem('nursing_dark_mode', next ? '1' : '0');
      applyDarkMode(next);
    });

    // Dismiss Announcement
    document.getElementById('btn-dismiss-announcement')?.addEventListener('click', () => {
      if (state.announcement) state.dismissedAnnAt = state.announcement.updatedAt;
      renderAnnouncementBanner();
    });

    // Bookmarks Toggle (opens the visible Saved Questions / Bookmarks modal from ANY screen!)
    document.getElementById('btn-toggle-bookmarks')?.addEventListener('click', () => {
      if (typeof window.__openUnifiedBookmarksModal === 'function') {
        window.__openUnifiedBookmarksModal();
        return;
      }
      const panel = document.getElementById('bookmarks-panel');
      renderBookmarksPanel();
      if (panel) panel.classList.toggle('hidden');
    });

    // Global Year Search across all unlocked subjects
    document.getElementById('global-search-input')?.addEventListener('input', (e) => {
      const resBox = document.getElementById('global-search-results');
      const q = normalizeArabic(e.target.value);
      if (q.length < 2) { resBox.classList.add('hidden'); return; }
      const matches = [];
      state.subjects.filter(s => s.year === state.selectedYear && isSubjectUnlocked(s)).forEach(sub => {
        (sub.pages || []).forEach(p => {
          if (normalizeArabic(p.content).includes(q)) {
            matches.push({ sub, page: p.pageNumber, snippet: String(p.content).slice(0, 140) });
          }
        });
      });
      resBox.classList.remove('hidden');
      if (matches.length === 0) {
        resBox.innerHTML = `<div class="text-xs text-slate-500 text-center py-2">لا توجد نتائج مطابقة داخل المواد المفعّلة في هذه السنة.</div>`;
        return;
      }
      resBox.innerHTML = `<div class="text-xs font-extrabold text-teal-800 mb-1">نتائج البحث (${matches.length})</div>` +
        matches.slice(0, 12).map(m => `
          <button type="button" data-open-sub="${m.sub.id}" class="btn-search-jump w-full text-right p-2.5 rounded-xl bg-slate-50 hover:bg-teal-50 border border-slate-200 transition text-xs space-y-0.5">
            <div class="font-extrabold text-teal-700">${escapeHtml(m.sub.name)} • صفحة ${m.page}</div>
            <div class="text-slate-700 line-clamp-2">${escapeHtml(m.snippet)}...</div>
          </button>
        `).join('');
      resBox.querySelectorAll('.btn-search-jump').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = state.subjects.find(s => s.id === btn.dataset.openSub);
          if (!target) return;
          state.selectedYear = target.year;
          state.selectedSemester = target.section === 'exams' ? 'exams' : target.semester;
          if (target.section !== 'exams') state.selectedSection = target.section;
          state.selectedSubjectId = target.id;
          state.activeSubjectTab = 'ask';
          resBox.classList.add('hidden');
          renderCoursesView();
        });
      });
    });


    // ==================== STUDENT TOOLS SUITE ====================
    const GLOSSARY_TERMS = [["Vital Signs", "العلامات الحيوية (الحرارة، النبض، التنفس، ضغط الدم)"], ["Hypertension", "ارتفاع ضغط الدم"], ["Hypotension", "انخفاض ضغط الدم"], ["Tachycardia", "تسرّع ضربات القلب (>100 نبضة/دقيقة)"], ["Bradycardia", "بطء ضربات القلب (<60 نبضة/دقيقة)"], ["Tachypnea", "تسرّع التنفس (>20 نفساً/دقيقة)"], ["Bradypnea", "بطء التنفس (<12 نفساً/دقيقة)"], ["Dyspnea", "ضيق أو صعوبة في التنفس"], ["Apnea", "انقطاع التنفس"], ["Orthopnea", "ضيق تنفس عند الاستلقاء يتحسن بالجلوس"], ["Cyanosis", "ازرقاق الجلد أو الأغشية المخاطية بسبب نقص الأكسجين"], ["Edema", "وذمة / تجمّع سوائل في الأنسجة"], ["Anemia", "فقر الدم (نقص الهيموغلوبين أو كريات الدم الحمراء)"], ["Polycythemia", "كثرة كريات الدم الحمراء"], ["Leukocytosis", "ارتفاع كريات الدم البيضاء"], ["Leukopenia", "انخفاض كريات الدم البيضاء"], ["Thrombocytopenia", "نقص الصفيحات الدموية"], ["Thrombocytosis", "ارتفاع الصفيحات الدموية"], ["Sepsis", "إنتان الدم / استجابة التهابية جهازية للعدوى"], ["Septic Shock", "الصدمة الإنتانية"], ["Hypovolemic Shock", "صدمة نقص الحجم"], ["Cardiogenic Shock", "الصدمة القلبية"], ["Anaphylactic Shock", "صدمة تحسسية حادة (تأق)"], ["Neurogenic Shock", "الصدمة العصبية"], ["Asepsis", "التعقيم ومنع التلوث بالجراثيم"], ["Antisepsis", "تطهير الأنسجة الحية"], ["Sterilization", "التعقيم الكامل الذي يقضي على كل الجراثيم والأبواغ"], ["Disinfection", "التطهير الذي يقلل الجراثيم على الأسطح"], ["Nosocomial Infection", "عدوى مكتسبة داخل المستشفى"], ["Isolation Precautions", "احتياطات العزل لمنع انتقال العدوى"], ["Hand Hygiene", "نظافة وتعقيم اليدين"], ["Defibrillation", "إزالة الرجفان بصدمة كهربائية"], ["Cardioversion", "تقويم نظم القلب المتزامن"], ["Intubation", "تنبيب رغامي لتأمين مجرى الهواء"], ["Extubation", "نزع الأنبوب الرغامي"], ["Tracheostomy", "فغر الرغامي"], ["Mechanical Ventilation", "التهوية الميكانيكية (جهاز التنفس الصناعي)"], ["Oxygen Therapy", "العلاج بالأكسجين"], ["Nasal Cannula", "قنية أنفية للأكسجين"], ["Simple Face Mask", "قناع أكسجين بسيط"], ["Non-Rebreather Mask", "قناع أكسجين غير معيد للاستنشاق"], ["Bag-Valve-Mask (Ambu Bag)", "حقيبة الأمبو للتهوية اليدوية"], ["Suctioning", "شفط المفرزات من مجرى الهواء"], ["Chest Tube", "أنبوب تفجير الصدر"], ["Pneumothorax", "استرواح الصدر (وجود هواء في الجنب)"], ["Hemothorax", "تدمي الصدر (وجود دم في الجنب)"], ["Pleural Effusion", "انصباب جنبي (سائل حول الرئة)"], ["Pulmonary Edema", "وذمة رئوية"], ["Pulmonary Embolism (PE)", "انسداد رئوي بجلطة دموية"], ["Pneumonia", "التهاب الرئة"], ["Asthma", "الربو القصبي"], ["Bronchitis", "التهاب القصبات"], ["Emphysema", "انتفاخ الرئة"], ["Atelectasis", "انخماص الرئة"], ["Hemoptysis", "نفث الدم / سعال مصحوب بالدم"], ["Epistaxis", "الرعاف / نزف من الأنف"], ["Hypoxia", "نقص الأكسجين في الأنسجة"], ["Hypoxemia", "نقص الأكسجين في الدم الشرياني"], ["Hypercapnia", "ارتفاع ثاني أكسيد الكربون في الدم"], ["Hypocapnia", "انخفاض ثاني أكسيد الكربون في الدم"], ["Acidosis", "حُماض (انخفاض pH الدم تحت 7.35)"], ["Alkalosis", "قُلاء (ارتفاع pH الدم فوق 7.45)"], ["Myocardial Infarction (MI)", "احتشاء عضلة القلب (جلطة قلبية)"], ["Angina Pectoris", "الذبحة الصدرية"], ["Heart Failure (HF)", "قصور القلب"], ["Arrhythmia", "اضطراب نظم القلب"], ["Atrial Fibrillation (AFib)", "الرجفان الأذيني"], ["Ventricular Fibrillation (VFib)", "الرجفان البطيني"], ["Ventricular Tachycardia (VTach)", "تسرّع بطيني"], ["Asystole", "توقف النشاط الكهربائي للقلب (خط مسطح)"], ["Troponin", "تروبونين (مؤشر حيوي لأذية عضلة القلب)"], ["Atherosclerosis", "تصلب الشرايين العصيدي"], ["Thrombus", "جلطة دموية داخل وعاء دموي"], ["Embolus", "صمّة متنقلة في مجرى الدم"], ["Aneurysm", "أم الدم (توسّع موضعي في جدار الشريان)"], ["Pericarditis", "التهاب التأمور (غلاف القلب)"], ["Endocarditis", "التهاب الشغاف"], ["Myocarditis", "التهاب عضلة القلب"], ["Varicose Veins", "الدوالي الوريدية"], ["Orthostatic Hypotension", "هبوط الضغط الانتصابي"], ["Syncope", "الإغماء المفاجئ"], ["Stroke / CVA", "السكتة الدماغية / الحادث الوعائي الدماغي"], ["Ischemia", "نقص التروية الدموية لنسيج أو عضو"], ["Hemorrhage", "نزف دموي"], ["Hematoma", "ورم دموي (تجمع دم تحت الجلد أو في نسيج)"], ["Epilepsy", "الصرع"], ["Seizure", "نوبة اختلاجية"], ["Meningitis", "التهاب السحايا"], ["Encephalitis", "التهاب الدماغ"], ["Hydrocephalus", "استسقاء الرأس"], ["Coma", "الغيبوبة / فقدان الوعي العميق"], ["Delirium", "الهذيان / اضطراب وعي حاد مؤقت"], ["Dementia", "الخرف / تدهور معرفي مزمن"], ["Paraplegia", "شلل نصفي سفلي"], ["Hemiplegia", "شلل نصفي طولي (أحد جانبي الجسم)"], ["Quadriplegia", "شلل رباعي"], ["Aphasia", "الحبسة الكلامية"], ["Dysphagia", "عسر البلع"], ["Vertigo", "الدوار"], ["Tinnitus", "طنين الأذن"], ["Neuropathy", "اعتلال الأعصاب المحيطية"], ["Paresthesia", "التنميل أو الوخز"], ["Diabetes Mellitus (DM)", "داء السكري"], ["Hyperglycemia", "ارتفاع سكر الدم"], ["Hypoglycemia", "انخفاض سكر الدم"], ["Insulin", "هرمون الأنسولين الخافض لسكر الدم"], ["Glucagon", "هرمون الغلوكاغون الرافع لسكر الدم"], ["Hypothyroidism", "قصور الغدة الدرقية"], ["Hyperthyroidism", "فرط نشاط الغدة الدرقية"], ["Goiter", "تضخم الغدة الدرقية (السلعة)"], ["Thyroid Storm", "العاصفة الدرقية (حالة طارئة)"], ["Cushing Syndrome", "متلازمة كوشينغ (زيادة الكورتيزول)"], ["Addison Disease", "مرض أديسون (قصور الكظر)"], ["Diabetes Insipidus", "السكري الكاذب"], ["Hyperkalemia", "ارتفاع بوتاسيوم الدم"], ["Hypokalemia", "انخفاض بوتاسيوم الدم"], ["Hypernatremia", "ارتفاع صوديوم الدم"], ["Hyponatremia", "انخفاض صوديوم الدم"], ["Hypercalcemia", "ارتفاع كالسيوم الدم"], ["Hypocalcemia", "انخفاض كالسيوم الدم"], ["Hypermagnesemia", "ارتفاع مغنيسيوم الدم"], ["Hypomagnesemia", "انخفاض مغنيسيوم الدم"], ["Dehydration", "التجفاف / نقص سوائل الجسم"], ["Fluid Overload", "زيادة حمل السوائل"], ["Acute Kidney Injury (AKI)", "أذية الكلية الحادة"], ["Chronic Kidney Disease (CKD)", "داء الكلية المزمن"], ["Dialysis", "التحال / غسيل الكلى"], ["Hemodialysis", "التحال الدموي"], ["Peritoneal Dialysis", "التحال البريتواني"], ["Oliguria", "قلة البول (<400 مل/يوم)"], ["Anuria", "انقطاع البول (<100 مل/يوم)"], ["Polyuria", "كثرة التبول"], ["Dysuria", "عسر وحرقة أثناء التبول"], ["Hematuria", "بيلة دموية"], ["Proteinuria", "بيلة بروتينية"], ["Nocturia", "التبول الليلي المتكرر"], ["Urinary Retention", "احتباس البول"], ["Incontinence", "سلس البول أو البراز"], ["Foley Catheter", "قسطرة بولية مستقرة (فولي)"], ["Pyelonephritis", "التهاب الحويضة والكلية"], ["Nephrolithiasis", "حصيات الكلى"], ["Glomerulonephritis", "التهاب كبيبات الكلى"], ["Gastritis", "التهاب المعدة"], ["Peptic Ulcer", "القرحة الهضمية"], ["Appendicitis", "التهاب الزائدة الدودية"], ["Cholecystitis", "التهاب المرارة"], ["Pancreatitis", "التهاب البنكرياس"], ["Hepatitis", "التهاب الكبد"], ["Cirrhosis", "تشمع الكبد"], ["Ascites", "الحبن (تجمع سوائل في البطن)"], ["Jaundice", "اليرقان (اصفرار الجلد والصلبة)"], ["Melena", "براز أسود زفتي (نزف هضمي علوي)"], ["Hematemesis", "قيء دموي"], ["Diarrhea", "الإسهال"], ["Constipation", "الإمساك"], ["Ileus", "العلوص / انسداد الأمعاء الوظيفي"], ["Bowel Obstruction", "انسداد الأمعاء"], ["Peritonitis", "التهاب الصفاق (البريتوان)"], ["Colostomy", "فغر القولون"], ["Ileostomy", "فغر اللفائفي"], ["Enteral Feeding", "التغذية المعوية عبر الأنبوب"], ["Fracture", "كسر في العظم"], ["Dislocation", "خلع في المفصل"], ["Sprain", "التواء الأربطة"], ["Strain", "شدّ عضلي أو تمزق وتر"], ["Osteoporosis", "هشاشة العظام"], ["Osteoarthritis", "الفصال العظمي التنكسي"], ["Rheumatoid Arthritis", "التهاب المفاصل الروماتويدي"], ["Osteomyelitis", "التهاب العظم والنقي"], ["Compartment Syndrome", "متلازمة الحيّز (حالة إسعافية)"], ["Amputation", "البتر"], ["Cast Care", "العناية بالجبيرة"], ["Traction", "الشدّ العظمي"], ["Immobilization", "تثبيت الطرف المصاب"], ["Dressing Change", "تغيير الضماد"], ["Suture", "غرزة جراحية"], ["Staples", "مشابك جراحية"], ["Debridement", "تنضير الجرح (إزالة الأنسجة الميتة)"], ["Pressure Ulcer", "قرحة الفراش / قرحة الضغط"], ["Necrosis", "نخر / موت الأنسجة"], ["Gangrene", "الغرغرينا"], ["Abscess", "خراج / تجمع قيحي"], ["Cellulitis", "التهاب النسيج الخلوي"], ["Erythema", "احمرار الجلد"], ["Pruritus", "حكة جلدية"], ["Urticaria", "الشرى / طفح تحسسي بارز"], ["Alopecia", "تساقط الشعر"], ["Laceration", "جرح متهتك أو قطعي"], ["Abrasion", "سحجة جلدية"], ["Contusion", "كدمة"], ["Burn", "حرق"], ["Rule of Nines", "قاعدة التسعات لتقدير مساحة الحروق"], ["Gestational Age", "العمر الحملي بالأسابيع"], ["Gravida", "عدد مرات الحمل"], ["Para", "عدد الولادات"], ["Antenatal Care", "الرعاية قبل الولادة"], ["Postpartum Care", "الرعاية بعد الولادة"], ["Preeclampsia", "ما قبل الإرجاج"], ["Eclampsia", "الإرجاج (اختلاجات في الحمل)"], ["Placenta Previa", "المشيمة المنزاحة"], ["Abruptio Placentae", "انفصال المشيمة الباكر"], ["Ectopic Pregnancy", "الحمل خارج الرحم"], ["Postpartum Hemorrhage", "النزف التالي للولادة"], ["C-Section", "الولادة القيصرية"], ["Episiotomy", "بضع الفرج أثناء الولادة"], ["Lochia", "الهُلاب / المفرزات الرحمية بعد الولادة"], ["Neonatal Jaundice", "اليرقان الولادي"], ["Phototherapy", "العلاج الضوئي ليرقان حديثي الولادة"], ["Premature Infant", "مولود خديج (قبل 37 أسبوعاً)"], ["Incubator", "حاضنة الأطفال الخدّج"], ["Colostrum", "اللبأ (الحليب الأول بعد الولادة)"], ["Breastfeeding", "الرضاعة الطبيعية"], ["Immunization", "التطعيم / اللقاحات"], ["Febrile Seizure", "اختلاج حراري عند الأطفال"], ["Croup", "الخناق (التهاب حنجرة ورغامى عند الأطفال)"], ["Bronchiolitis", "التهاب القصيبات الشعرية"], ["Otitis Media", "التهاب الأذن الوسطى"], ["Tonsillitis", "التهاب اللوزتين"], ["Appendectomy", "استئصال الزائدة الدودية"], ["Cholecystectomy", "استئصال المرارة"], ["Hysterectomy", "استئصال الرحم"], ["Mastectomy", "استئصال الثدي"], ["Nephrectomy", "استئصال الكلية"], ["Splenectomy", "استئصال الطحال"], ["Thyroidectomy", "استئصال الغدة الدرقية"], ["Biopsy", "خزعة لفحص الأنسجة"], ["Endoscopy", "التنظير الداخلي"], ["Colonoscopy", "تنظير القولون"], ["Bronchoscopy", "تنظير القصبات"], ["Laparoscopy", "تنظير البطن الجراحي"], ["Lumbar Puncture", "البزل القطني"], ["Paracentesis", "بزل البطن"], ["Thoracentesis", "بزل الصدر"], ["Venipuncture", "بزل الوريد لسحب الدم"], ["Cannulation", "تركيب قثطرة وريدية (كانيولا)"], ["Blood Transfusion", "نقل الدم"], ["Crossmatch", "اختبار التوافق قبل نقل الدم"], ["Hemolysis", "انحلال الدم"], ["Antibiotic", "مضاد حيوي"], ["Analgesic", "مسكن ألم"], ["Antipyretic", "خافض حرارة"], ["Antiemetic", "مضاد قيء"], ["Anticoagulant", "مضاد تخثر"], ["Antiplatelet", "مضاد لتكدس الصفيحات"], ["Antihypertensive", "خافض لضغط الدم"], ["Diuretic", "مدرّ للبول"], ["Bronchodilator", "موسع للقصبات"], ["Corticosteroid", "ستيروئيد قشري مضاد للالتهاب"], ["Antihistamine", "مضاد هيستامين للحساسية"], ["Anticonvulsant", "مضاد للاختلاجات"], ["Sedative", "مهدّئ"], ["Anesthetic", "مخدّر"], ["Vasopressor", "رافع للضغط ومقبض للأوعية"], ["Antidote", "ترياق مضاد للتسمم"], ["Side Effect", "تأثير جانبي"], ["Adverse Reaction", "تفاعل دوائي ضار"], ["Contraindication", "مضاد استطباب"], ["Indication", "استطباب / سبب استخدام الدواء"], ["Dosage", "الجرعة الدوائية"], ["Half-life", "عمر النصف للدواء"], ["Hb / Hgb", "الهيموغلوبين"], ["Hct", "الهيماتوكريت (تكدس الدم)"], ["Creatinine", "الكرياتينين (وظيفة الكلية)"], ["eGFR", "معدل الرشح الكبيبي المقدر"], ["Bilirubin", "البيليروبين"], ["Albumin", "الألبومين"], ["Lactate", "اللاكتات (مؤشر نقص تروية الأنسجة)"], ["Urinalysis", "تحليل البول"], ["Sputum Culture", "زرع القشع"], ["Blood Culture", "زرع الدم"], ["Wound Swab", "مسحة من الجرح"], ["Ultrasound", "التصوير بالأمواج فوق الصوتية (إيكو)"], ["Echocardiogram", "تخطيط صدى القلب"], ["Normal Saline 0.9%", "السيروم الملحي الفيزيولوجي"], ["Ringer's Lactate", "سيروم رينغر لاكتات"], ["Infusion Pump", "مضخة التسريب الوريدي"], ["Syringe Pump", "مضخة المحاقن الدقيقة"], ["Drip Rate", "معدل التقطير بالدقيقة"], ["Intake & Output", "موازنة الوارد والصادر من السوائل"], ["Patient Safety", "سلامة المريض"], ["Informed Consent", "الموافقة المستنيرة"], ["Triage", "فرز المرضى حسب الأولوية الإسعافية"], ["Palliative Care", "الرعاية التلطيفية"], ["Rehabilitation", "إعادة التأهيل"], ["Range of Motion", "تمارين مدى حركة المفاصل"], ["Semi-Fowler Position", "وضعية نصف جالس (30-45 درجة)"], ["High-Fowler Position", "وضعية الجلوس العالي (60-90 درجة)"], ["Supine Position", "وضعية الاستلقاء على الظهر"], ["Prone Position", "وضعية الاستلقاء على البطن"], ["Lateral Position", "وضعية الاستلقاء الجانبي"], ["Trendelenburg Position", "وضعية ترندلنبرغ"], ["Lithotomy Position", "وضعية الولادة / تفتيت الحصيات"], ["Recovery Position", "وضعية الإفاقة الجانبية"], ["Pain Scale", "مقياس تقييم شدة الألم (0 إلى 10)"], ["Acute Pain", "ألم حاد قصير الأمد"], ["Chronic Pain", "ألم مزمن طويل الأمد"], ["Referred Pain", "ألم راجع"], ["Fever / Pyrexia", "الحمى / ارتفاع الحرارة"], ["Chills / Rigors", "القشعريرة والارتجاف"], ["Diaphoresis", "التعرّق الغزير"], ["Nausea", "الغثيان"], ["Vomiting / Emesis", "القيء"], ["Anorexia", "فقدان الشهية"], ["Cachexia", "الهزال الشديد"], ["Obesity", "السمنة"], ["Allergy", "الحساسية"], ["Anaphylaxis", "التأق / رد فعل تحسسي خطير"], ["Inflammation", "الالتهاب"], ["Infection", "العدوى"], ["Congenital", "خلقي"], ["Idiopathic", "مجهول السبب"], ["Iatrogenic", "ناجم عن إجراء طبي أو دوائي"], ["Benign", "حميد (غير سرطاني)"], ["Malignant", "خبيث (سرطاني)"], ["Metastasis", "انتشار / نقائل سرطانية"], ["Prognosis", "الإنذار / التوقع المستقبلي للمرض"], ["Diagnosis", "التشخيص الطبي"], ["Differential Diagnosis", "التشخيص التفريقي"], ["Symptomatic", "عرضي / مصحوب بأعراض"], ["Asymptomatic", "لا عرضي"], ["Acute", "حاد"], ["Chronic", "مزمن"], ["Subacute", "تحت حاد"], ["Remission", "هجوع المرض"], ["Relapse", "انتكاس / عودة المرض"], ["Complication", "اختلاط / مضاعفة مرضية"], ["Prophylaxis", "الوقاية الدوائية أو الطبية"], ["Screening", "الفحص المسحي المبكر"], ["Cardiac Output", "نتاج القلب"], ["Stroke Volume", "حجم الضربة القلبية"], ["Preload", "الحمل القبلي على القلب"], ["Afterload", "الحمل البعدي على القلب"], ["Perfusion", "التروية الدموية للأعضاء"], ["Hemostasis", "الإرقاء / إيقاف النزف"], ["Coagulation", "تخثر الدم"], ["Homeostasis", "الاستتباب / توازن البيئة الداخلية"], ["Metabolism", "الاستقلاب / الأيض"], ["Catabolism", "الهدم الأيضي"], ["Anabolism", "البناء الأيضي"], ["Heart", "القلب"], ["Lung", "الرئة"], ["Liver", "الكبد"], ["Kidney", "الكلية"], ["Brain", "الدماغ"], ["Stomach", "المعدة"], ["Spleen", "الطحال"], ["Pancreas", "البنكرياس"], ["Gallbladder", "المرارة"], ["Thyroid", "الغدة الدرقية"], ["Parathyroid", "جارات الدرق"], ["Adrenal Gland", "الغدة الكظرية"], ["Pituitary", "الغدة النخامية"], ["Thymus", "الغدة الصعترية"], ["Esophagus", "المريء"], ["Duodenum", "الإثني عشري"], ["Jejunum", "الصائم"], ["Ileum", "اللفائفي"], ["Cecum", "الأعور"], ["Colon", "القولون"], ["Rectum", "المستقيم"], ["Anus", "الشرج"], ["Trachea", "الرغامى"], ["Bronchus", "القصبة الهوائية"], ["Alveolus", "السنخ الرئوي"], ["Larynx", "الحنجرة"], ["Pharynx", "البلعوم"], ["Diaphragm", "الحجاب الحاجز"], ["Pleura", "الجنب"], ["Pericardium", "التأمور"], ["Myocardium", "عضلة القلب"], ["Endocardium", "شغاف القلب"], ["Aorta", "الأبهر"], ["Vena Cava", "الوريد الأجوف"], ["Pulmonary Artery", "الشريان الرئوي"], ["Pulmonary Vein", "الوريد الرئوي"], ["Coronary Artery", "الشريان التاجي"], ["Carotid Artery", "الشريان السباتي"], ["Femoral Artery", "الشريان الفخذي"], ["Radial Artery", "الشريان الكعبري"], ["Brachial Artery", "الشريان العضدي"], ["Jugular Vein", "الوريد الوداجي"], ["Subclavian Vein", "الوريد تحت الترقوة"], ["Portal Vein", "الوريد البابي"], ["Ureter", "الحالب"], ["Bladder", "المثانة البولية"], ["Urethra", "الإحليل"], ["Prostate", "البروستات"], ["Testis", "الخصية"], ["Ovary", "المبيض"], ["Uterus", "الرحم"], ["Cervix", "عنق الرحم"], ["Fallopian Tube", "قناة فالوب"], ["Vagina", "المهبل"], ["Placenta", "المشيمة"], ["Umbilical Cord", "الحبل السري"], ["Spinal Cord", "الحبل الشوكي"], ["Cerebellum", "المخيخ"], ["Brainstem", "جذع الدماغ"], ["Hypothalamus", "تحت المهاد"], ["Thalamus", "المهاد"], ["Medulla", "البصلة السيسائية"], ["Meninges", "السحايا"], ["Sciatic Nerve", "العصب الوركي"], ["Vagus Nerve", "العصب المبهم"], ["Optic Nerve", "العصب البصري"], ["Facial Nerve", "العصب الوجهي"], ["Femur", "عظم الفخذ"], ["Tibia", "الظنبوب"], ["Fibula", "الشظية"], ["Humerus", "العضد"], ["Radius", "الكعبرة"], ["Ulna", "الزند"], ["Clavicle", "الترقوة"], ["Scapula", "لوح الكتف"], ["Sternum", "القص"], ["Rib", "الضلع"], ["Pelvis", "الحوض"], ["Vertebra", "الفقرة"], ["Sacrum", "العجز"], ["Coccyx", "العصعص"], ["Cranium", "الجمجمة"], ["Mandible", "الفك السفلي"], ["Maxilla", "الفك العلوي"], ["Patella", "الرضفة"], ["Bone Marrow", "نقي العظم"], ["Cartilage", "الغضروف"], ["Ligament", "الرباط"], ["Tendon", "الوتر"], ["Epidermis", "البشرة"], ["Dermis", "الأدمة"], ["Cornea", "القرنية"], ["Retina", "الشبكية"], ["Iris", "القزحية"], ["Pupil", "الحدقة"], ["Sclera", "الصلبة"], ["Conjunctiva", "الملتحمة"], ["Cochlea", "القوقعة"], ["Tympanic Membrane", "غشاء الطبل"], ["Lymph Node", "العقدة اللمفاوية"], ["Tonsil", "اللوزة"], ["Peritoneum", "الصفاق"], ["Appendix", "الزائدة الدودية"], ["Bile Duct", "القناة الصفراوية"], ["Nephron", "الكليون"], ["Glomerulus", "الكبيبة الكلوية"], ["Mitral Valve", "الصمام التاجي"], ["Aortic Valve", "الصمام الأبهري"], ["Tricuspid Valve", "الصمام ثلاثي الشرف"], ["Pulmonic Valve", "الصمام الرئوي"], ["Right Atrium", "الأذين الأيمن"], ["Left Atrium", "الأذين الأيسر"], ["Right Ventricle", "البطين الأيمن"], ["Left Ventricle", "البطين الأيسر"], ["Capillary", "الشعيرة الدموية"], ["Arteriole", "الشرين"], ["Venule", "الوريد الصغير"], ["Dermato-", "بادئة: جلد"], ["Ophthalmo-", "بادئة: عين"], ["Encephalo-", "بادئة: دماغ"], ["Hystero-", "بادئة: رحم"], ["Thrombo-", "بادئة: خثرة / جلطة"], ["Erythro-", "بادئة: أحمر"], ["-itis", "لاحقة: التهاب"], ["-ectomy", "لاحقة: استئصال جراحي"], ["-otomy", "لاحقة: شق جراحي"], ["-ostomy", "لاحقة: فغر / فتحة جراحية"], ["-scopy", "لاحقة: تنظير"], ["-graphy", "لاحقة: تصوير"], ["-gram", "لاحقة: صورة أو مخطط"], ["-megaly", "لاحقة: تضخم"], ["-pathy", "لاحقة: اعتلال أو مرض"], ["-algia", "لاحقة: ألم"], ["-emia", "لاحقة: حالة في الدم"], ["-uria", "لاحقة: حالة في البول"], ["-penia", "لاحقة: نقص أو قلة"], ["-cytosis", "لاحقة: زيادة خلايا"], ["-plasia", "لاحقة: نمو نسيجي"], ["-plegia", "لاحقة: شلل"], ["-paresis", "لاحقة: ضعف حركي"], ["-rrhagia", "لاحقة: نزف"], ["-rrhea", "لاحقة: سيلان / إفراز"], ["-stenosis", "لاحقة: تضيّق"], ["-sclerosis", "لاحقة: تصلّب"], ["-lysis", "لاحقة: تحلل"], ["-plasty", "لاحقة: رأب / ترميم"], ["-centesis", "لاحقة: بزل سائل"], ["-oma", "لاحقة: ورم"], ["-osis", "لاحقة: حالة مرضية"], ["Paracetamol", "مسكن ألم وخافض حرارة"], ["Ibuprofen", "مضاد التهاب غير ستيروئيدي"], ["Aspirin", "مضاد صفيحات ومسكن"], ["Morphine", "مسكن أفيوني قوي"], ["Fentanyl", "مسكن أفيوني سريع وقوي"], ["Tramadol", "مسكن ألم متوسط إلى شديد"], ["Naloxone", "ترياق مضاد للأفيونات"], ["Amoxicillin", "مضاد حيوي بنسلين"], ["Ceftriaxone", "مضاد حيوي سيفالوسبورين جيل ثالث"], ["Azithromycin", "مضاد حيوي ماكروليد"], ["Ciprofloxacin", "مضاد حيوي فلوروكينولون"], ["Metronidazole", "مضاد للاهوائيات والطفيليات"], ["Vancomycin", "مضاد حيوي للمقاومة MRSA"], ["Gentamicin", "مضاد حيوي أمينوغليكوزيد"], ["Meropenem", "مضاد حيوي كاربابينيم"], ["Heparin", "مضاد تخثر سريع (يراقب بـ aPTT)"], ["Enoxaparin", "هيبارين منخفض الوزن الجزيئي"], ["Warfarin", "مضاد تخثر فموي (يراقب بـ INR)"], ["Protamine Sulfate", "ترياق الهيبارين"], ["Vitamin K", "ترياق الوارفارين"], ["Clopidogrel", "مضاد تكدس صفيحات"], ["Atorvastatin", "خافض كوليسترول"], ["Furosemide", "مدرّ بول عروي"], ["Spironolactone", "مدرّ بول حافظ للبوتاسيوم"], ["Mannitol", "مدرّ بول أسموزي"], ["Amlodipine", "حاصر قنوات كالسيوم للضغط"], ["Captopril", "مثبط ACE للضغط"], ["Losartan", "حاصر مستقبلات أنجيوتنسين"], ["Metoprolol", "حاصر بيتا للقلب والضغط"], ["Digoxin", "مقوٍّ لعضلة القلب"], ["Amiodarone", "مضاد اضطراب النظم القلبي"], ["Atropine", "رافع نبض إسعافي"], ["Epinephrine", "أدرينالين لتوقف القلب والتأق"], ["Norepinephrine", "رافع ضغط للصدمة الإنتانية"], ["Dopamine", "داعم للضغط والنتاج القلبي"], ["Nitroglycerin", "موسع أوعية للذبحة الصدرية"], ["Salbutamol", "موسع قصبات سريع"], ["Dexamethasone", "ستيروئيد قوي مضاد للالتهاب"], ["Hydrocortisone", "ستيروئيد إسعافي"], ["Omeprazole", "مثبط مضخة البروتون"], ["Metoclopramide", "مضاد قيء"], ["Ondansetron", "مضاد قيء قوي"], ["Metformin", "خافض سكر فموي"], ["Regular Insulin", "أنسولين سريع المفعول"], ["Levothyroxine", "بديل هرمون الغدة الدرقية"], ["Oxytocin", "محفز طلق ومقبض رحم"], ["Magnesium Sulfate", "مانع اختلاج بما قبل الإرجاج"], ["Calcium Gluconate", "كالسيوم وريدي لحماية القلب"], ["Potassium Chloride", "تعويض البوتاسيوم الوريدي ببطء"], ["Sodium Bicarbonate", "مصحح للحماض الشديد"], ["Diazepam", "مهدئ ومضاد اختلاج"], ["Midazolam", "مهدئ سريع للإجراءات"], ["Propofol", "مخدّر وريدي"], ["Lidocaine", "مخدّر موضعي ومضاد نظم"], ["Acetylcysteine", "ترياق تسمم الباراسيتامول"], ["Flumazenil", "ترياق البنزوديازيبينات"], ["Sodium (Na+)", "الصوديوم (135-145 mEq/L)"], ["Potassium (K+)", "البوتاسيوم (3.5-5.0 mEq/L)"], ["Calcium (Ca2+)", "الكالسيوم (8.5-10.5 mg/dL)"], ["Magnesium (Mg2+)", "المغنيسيوم (1.7-2.2 mg/dL)"], ["Chloride (Cl-)", "الكلور (98-106 mEq/L)"], ["Bicarbonate (HCO3)", "البيكربونات (22-26 mEq/L)"], ["Cortisol", "هرمون الكورتيزول"], ["Lipase", "إنزيم الليباز للبنكرياس"], ["Amylase", "إنزيم الأميلاز"], ["Ferritin", "مخزون الحديد في الجسم"], ["Procalcitonin", "مؤشر الإنتان الجرثومي"], ["qSOFA", "تقييم سريع لخطر الإنتان"], ["Braden Scale", "مقياس خطر قرحات الفراش"], ["Morse Fall Scale", "مقياس خطر السقوط"], ["Code Blue", "نداء توقف القلب والتنفس"], ["Cardio Inflammation", "التهاب قلبي"], ["Pulmonary Inflammation", "التهاب رئوي"], ["Hepatic Inflammation", "التهاب كبدي"], ["Renal Inflammation", "التهاب كلوي"], ["Neurologic Inflammation", "التهاب عصبي"], ["Gastric Inflammation", "التهاب معدي"], ["Intestinal Inflammation", "التهاب معوي"], ["Biliary Inflammation", "التهاب صفراوي"], ["Pancreatic Inflammation", "التهاب بنكرياسي"], ["Thyroid Inflammation", "التهاب درقي"], ["Adrenal Inflammation", "التهاب كظري"], ["Vascular Inflammation", "التهاب وعائي"], ["Arterial Inflammation", "التهاب شرياني"], ["Venous Inflammation", "التهاب وريدي"], ["Musculoskeletal Inflammation", "التهاب عضلي هيكلي"], ["Dermatologic Inflammation", "التهاب جلدي"], ["Ophthalmic Inflammation", "التهاب عيني"], ["Otic Inflammation", "التهاب أذني"], ["Nasal Inflammation", "التهاب أنفي"], ["Oral Inflammation", "التهاب فموي"], ["Pharyngeal Inflammation", "التهاب بلعومي"], ["Laryngeal Inflammation", "التهاب حنجري"], ["Tracheal Inflammation", "التهاب رغامي"], ["Bronchial Inflammation", "التهاب قصبي"], ["Pleural Inflammation", "التهاب جنبي"], ["Pericardial Inflammation", "التهاب تأموري"], ["Peritoneal Inflammation", "التهاب صفاقي"], ["Uterine Inflammation", "التهاب رحمي"], ["Ovarian Inflammation", "التهاب مبيضي"], ["Cervical Inflammation", "التهاب عنقي"], ["Prostatic Inflammation", "التهاب بروستاتي"], ["Testicular Inflammation", "التهاب خصوي"], ["Spinal Inflammation", "التهاب شوكي"], ["Cerebral Inflammation", "التهاب دماغي"], ["Peripheral Inflammation", "التهاب محيطي"], ["Lymphatic Inflammation", "التهاب لمفاوي"], ["Hematologic Inflammation", "التهاب دموي"], ["Immunologic Inflammation", "التهاب مناعي"], ["Endocrine Inflammation", "التهاب غدّي"], ["Metabolic Inflammation", "التهاب استقلابي"], ["Electrolyte Inflammation", "التهاب شوارد"], ["Pelvic Inflammation", "التهاب حوضي"], ["Thoracic Inflammation", "التهاب صدري"], ["Abdominal Inflammation", "التهاب بطني"], ["Cranial Inflammation", "التهاب قحفي"], ["Vertebral Inflammation", "التهاب فقري"], ["Femoral Inflammation", "التهاب فخذي"], ["Brachial Inflammation", "التهاب عضدي"], ["Radial Inflammation", "التهاب كعبري"], ["Pelvic Floor Inflammation", "التهاب قاع الحوض"], ["Myocardial Inflammation", "التهاب عضلة القلب"], ["Coronary Inflammation", "التهاب تاجي"], ["Carotid Inflammation", "التهاب سباتي"], ["Cardio Dysfunction", "خلل وظيفي قلبي"], ["Pulmonary Dysfunction", "خلل وظيفي رئوي"], ["Hepatic Dysfunction", "خلل وظيفي كبدي"], ["Renal Dysfunction", "خلل وظيفي كلوي"], ["Neurologic Dysfunction", "خلل وظيفي عصبي"], ["Gastric Dysfunction", "خلل وظيفي معدي"], ["Intestinal Dysfunction", "خلل وظيفي معوي"], ["Biliary Dysfunction", "خلل وظيفي صفراوي"], ["Pancreatic Dysfunction", "خلل وظيفي بنكرياسي"], ["Thyroid Dysfunction", "خلل وظيفي درقي"], ["Adrenal Dysfunction", "خلل وظيفي كظري"], ["Vascular Dysfunction", "خلل وظيفي وعائي"], ["Arterial Dysfunction", "خلل وظيفي شرياني"], ["Venous Dysfunction", "خلل وظيفي وريدي"], ["Musculoskeletal Dysfunction", "خلل وظيفي عضلي هيكلي"], ["Dermatologic Dysfunction", "خلل وظيفي جلدي"], ["Ophthalmic Dysfunction", "خلل وظيفي عيني"], ["Otic Dysfunction", "خلل وظيفي أذني"], ["Nasal Dysfunction", "خلل وظيفي أنفي"], ["Oral Dysfunction", "خلل وظيفي فموي"], ["Pharyngeal Dysfunction", "خلل وظيفي بلعومي"], ["Laryngeal Dysfunction", "خلل وظيفي حنجري"], ["Tracheal Dysfunction", "خلل وظيفي رغامي"], ["Bronchial Dysfunction", "خلل وظيفي قصبي"], ["Pleural Dysfunction", "خلل وظيفي جنبي"], ["Pericardial Dysfunction", "خلل وظيفي تأموري"], ["Peritoneal Dysfunction", "خلل وظيفي صفاقي"], ["Uterine Dysfunction", "خلل وظيفي رحمي"], ["Ovarian Dysfunction", "خلل وظيفي مبيضي"], ["Cervical Dysfunction", "خلل وظيفي عنقي"], ["Prostatic Dysfunction", "خلل وظيفي بروستاتي"], ["Testicular Dysfunction", "خلل وظيفي خصوي"], ["Spinal Dysfunction", "خلل وظيفي شوكي"], ["Cerebral Dysfunction", "خلل وظيفي دماغي"], ["Peripheral Dysfunction", "خلل وظيفي محيطي"], ["Lymphatic Dysfunction", "خلل وظيفي لمفاوي"], ["Hematologic Dysfunction", "خلل وظيفي دموي"], ["Immunologic Dysfunction", "خلل وظيفي مناعي"], ["Endocrine Dysfunction", "خلل وظيفي غدّي"], ["Metabolic Dysfunction", "خلل وظيفي استقلابي"], ["Electrolyte Dysfunction", "خلل وظيفي شوارد"], ["Pelvic Dysfunction", "خلل وظيفي حوضي"], ["Thoracic Dysfunction", "خلل وظيفي صدري"], ["Abdominal Dysfunction", "خلل وظيفي بطني"], ["Cranial Dysfunction", "خلل وظيفي قحفي"], ["Vertebral Dysfunction", "خلل وظيفي فقري"], ["Femoral Dysfunction", "خلل وظيفي فخذي"], ["Brachial Dysfunction", "خلل وظيفي عضدي"], ["Radial Dysfunction", "خلل وظيفي كعبري"], ["Pelvic Floor Dysfunction", "خلل وظيفي قاع الحوض"], ["Myocardial Dysfunction", "خلل وظيفي عضلة القلب"], ["Coronary Dysfunction", "خلل وظيفي تاجي"], ["Carotid Dysfunction", "خلل وظيفي سباتي"], ["Cardio Failure", "قصور قلبي"], ["Pulmonary Failure", "قصور رئوي"], ["Hepatic Failure", "قصور كبدي"], ["Renal Failure", "قصور كلوي"], ["Neurologic Failure", "قصور عصبي"], ["Gastric Failure", "قصور معدي"], ["Intestinal Failure", "قصور معوي"], ["Biliary Failure", "قصور صفراوي"], ["Pancreatic Failure", "قصور بنكرياسي"], ["Thyroid Failure", "قصور درقي"], ["Adrenal Failure", "قصور كظري"], ["Vascular Failure", "قصور وعائي"], ["Arterial Failure", "قصور شرياني"], ["Venous Failure", "قصور وريدي"], ["Musculoskeletal Failure", "قصور عضلي هيكلي"], ["Dermatologic Failure", "قصور جلدي"], ["Ophthalmic Failure", "قصور عيني"], ["Otic Failure", "قصور أذني"], ["Nasal Failure", "قصور أنفي"], ["Oral Failure", "قصور فموي"], ["Pharyngeal Failure", "قصور بلعومي"], ["Laryngeal Failure", "قصور حنجري"], ["Tracheal Failure", "قصور رغامي"], ["Bronchial Failure", "قصور قصبي"], ["Pleural Failure", "قصور جنبي"], ["Pericardial Failure", "قصور تأموري"], ["Peritoneal Failure", "قصور صفاقي"], ["Uterine Failure", "قصور رحمي"], ["Ovarian Failure", "قصور مبيضي"], ["Cervical Failure", "قصور عنقي"], ["Prostatic Failure", "قصور بروستاتي"], ["Testicular Failure", "قصور خصوي"], ["Spinal Failure", "قصور شوكي"], ["Cerebral Failure", "قصور دماغي"], ["Peripheral Failure", "قصور محيطي"], ["Lymphatic Failure", "قصور لمفاوي"], ["Hematologic Failure", "قصور دموي"], ["Immunologic Failure", "قصور مناعي"], ["Endocrine Failure", "قصور غدّي"], ["Metabolic Failure", "قصور استقلابي"], ["Electrolyte Failure", "قصور شوارد"], ["Pelvic Failure", "قصور حوضي"], ["Thoracic Failure", "قصور صدري"], ["Abdominal Failure", "قصور بطني"], ["Cranial Failure", "قصور قحفي"], ["Vertebral Failure", "قصور فقري"], ["Femoral Failure", "قصور فخذي"], ["Brachial Failure", "قصور عضدي"], ["Radial Failure", "قصور كعبري"], ["Pelvic Floor Failure", "قصور قاع الحوض"], ["Myocardial Failure", "قصور عضلة القلب"], ["Coronary Failure", "قصور تاجي"], ["Carotid Failure", "قصور سباتي"], ["Cardio Ischemia", "نقص تروية قلبي"], ["Pulmonary Ischemia", "نقص تروية رئوي"], ["Hepatic Ischemia", "نقص تروية كبدي"], ["Renal Ischemia", "نقص تروية كلوي"], ["Neurologic Ischemia", "نقص تروية عصبي"], ["Gastric Ischemia", "نقص تروية معدي"], ["Intestinal Ischemia", "نقص تروية معوي"], ["Biliary Ischemia", "نقص تروية صفراوي"], ["Pancreatic Ischemia", "نقص تروية بنكرياسي"], ["Thyroid Ischemia", "نقص تروية درقي"], ["Adrenal Ischemia", "نقص تروية كظري"], ["Vascular Ischemia", "نقص تروية وعائي"], ["Arterial Ischemia", "نقص تروية شرياني"], ["Venous Ischemia", "نقص تروية وريدي"], ["Musculoskeletal Ischemia", "نقص تروية عضلي هيكلي"], ["Dermatologic Ischemia", "نقص تروية جلدي"], ["Ophthalmic Ischemia", "نقص تروية عيني"], ["Otic Ischemia", "نقص تروية أذني"], ["Nasal Ischemia", "نقص تروية أنفي"], ["Oral Ischemia", "نقص تروية فموي"], ["Pharyngeal Ischemia", "نقص تروية بلعومي"], ["Laryngeal Ischemia", "نقص تروية حنجري"], ["Tracheal Ischemia", "نقص تروية رغامي"], ["Bronchial Ischemia", "نقص تروية قصبي"], ["Pleural Ischemia", "نقص تروية جنبي"], ["Pericardial Ischemia", "نقص تروية تأموري"], ["Peritoneal Ischemia", "نقص تروية صفاقي"], ["Uterine Ischemia", "نقص تروية رحمي"], ["Ovarian Ischemia", "نقص تروية مبيضي"], ["Cervical Ischemia", "نقص تروية عنقي"], ["Prostatic Ischemia", "نقص تروية بروستاتي"], ["Testicular Ischemia", "نقص تروية خصوي"], ["Spinal Ischemia", "نقص تروية شوكي"], ["Cerebral Ischemia", "نقص تروية دماغي"], ["Peripheral Ischemia", "نقص تروية محيطي"], ["Lymphatic Ischemia", "نقص تروية لمفاوي"], ["Hematologic Ischemia", "نقص تروية دموي"], ["Immunologic Ischemia", "نقص تروية مناعي"], ["Endocrine Ischemia", "نقص تروية غدّي"], ["Metabolic Ischemia", "نقص تروية استقلابي"], ["Electrolyte Ischemia", "نقص تروية شوارد"], ["Pelvic Ischemia", "نقص تروية حوضي"], ["Thoracic Ischemia", "نقص تروية صدري"], ["Abdominal Ischemia", "نقص تروية بطني"], ["Cranial Ischemia", "نقص تروية قحفي"], ["Vertebral Ischemia", "نقص تروية فقري"], ["Femoral Ischemia", "نقص تروية فخذي"], ["Brachial Ischemia", "نقص تروية عضدي"], ["Radial Ischemia", "نقص تروية كعبري"], ["Pelvic Floor Ischemia", "نقص تروية قاع الحوض"], ["Myocardial Ischemia", "نقص تروية عضلة القلب"], ["Coronary Ischemia", "نقص تروية تاجي"], ["Carotid Ischemia", "نقص تروية سباتي"], ["Cardio Edema", "وذمة قلبي"], ["Hepatic Edema", "وذمة كبدي"], ["Renal Edema", "وذمة كلوي"], ["Neurologic Edema", "وذمة عصبي"], ["Gastric Edema", "وذمة معدي"], ["Intestinal Edema", "وذمة معوي"], ["Biliary Edema", "وذمة صفراوي"], ["Pancreatic Edema", "وذمة بنكرياسي"], ["Thyroid Edema", "وذمة درقي"], ["Adrenal Edema", "وذمة كظري"], ["Vascular Edema", "وذمة وعائي"], ["Arterial Edema", "وذمة شرياني"], ["Venous Edema", "وذمة وريدي"], ["Musculoskeletal Edema", "وذمة عضلي هيكلي"], ["Dermatologic Edema", "وذمة جلدي"], ["Ophthalmic Edema", "وذمة عيني"], ["Otic Edema", "وذمة أذني"], ["Nasal Edema", "وذمة أنفي"], ["Oral Edema", "وذمة فموي"], ["Pharyngeal Edema", "وذمة بلعومي"], ["Laryngeal Edema", "وذمة حنجري"], ["Tracheal Edema", "وذمة رغامي"], ["Bronchial Edema", "وذمة قصبي"], ["Pleural Edema", "وذمة جنبي"], ["Pericardial Edema", "وذمة تأموري"], ["Peritoneal Edema", "وذمة صفاقي"], ["Uterine Edema", "وذمة رحمي"], ["Ovarian Edema", "وذمة مبيضي"], ["Cervical Edema", "وذمة عنقي"], ["Prostatic Edema", "وذمة بروستاتي"], ["Testicular Edema", "وذمة خصوي"], ["Spinal Edema", "وذمة شوكي"], ["Cerebral Edema", "وذمة دماغي"], ["Peripheral Edema", "وذمة محيطي"], ["Lymphatic Edema", "وذمة لمفاوي"], ["Hematologic Edema", "وذمة دموي"], ["Immunologic Edema", "وذمة مناعي"], ["Endocrine Edema", "وذمة غدّي"], ["Metabolic Edema", "وذمة استقلابي"], ["Electrolyte Edema", "وذمة شوارد"], ["Pelvic Edema", "وذمة حوضي"], ["Thoracic Edema", "وذمة صدري"], ["Abdominal Edema", "وذمة بطني"], ["Cranial Edema", "وذمة قحفي"], ["Vertebral Edema", "وذمة فقري"], ["Femoral Edema", "وذمة فخذي"], ["Brachial Edema", "وذمة عضدي"], ["Radial Edema", "وذمة كعبري"], ["Pelvic Floor Edema", "وذمة قاع الحوض"], ["Myocardial Edema", "وذمة عضلة القلب"], ["Coronary Edema", "وذمة تاجي"], ["Carotid Edema", "وذمة سباتي"], ["Cardio Hemorrhage", "نزف قلبي"], ["Pulmonary Hemorrhage", "نزف رئوي"], ["Hepatic Hemorrhage", "نزف كبدي"], ["Renal Hemorrhage", "نزف كلوي"], ["Neurologic Hemorrhage", "نزف عصبي"], ["Gastric Hemorrhage", "نزف معدي"], ["Intestinal Hemorrhage", "نزف معوي"], ["Biliary Hemorrhage", "نزف صفراوي"], ["Pancreatic Hemorrhage", "نزف بنكرياسي"], ["Thyroid Hemorrhage", "نزف درقي"], ["Adrenal Hemorrhage", "نزف كظري"], ["Vascular Hemorrhage", "نزف وعائي"], ["Arterial Hemorrhage", "نزف شرياني"], ["Venous Hemorrhage", "نزف وريدي"], ["Musculoskeletal Hemorrhage", "نزف عضلي هيكلي"], ["Dermatologic Hemorrhage", "نزف جلدي"], ["Ophthalmic Hemorrhage", "نزف عيني"], ["Otic Hemorrhage", "نزف أذني"], ["Nasal Hemorrhage", "نزف أنفي"], ["Oral Hemorrhage", "نزف فموي"], ["Pharyngeal Hemorrhage", "نزف بلعومي"], ["Laryngeal Hemorrhage", "نزف حنجري"], ["Tracheal Hemorrhage", "نزف رغامي"], ["Bronchial Hemorrhage", "نزف قصبي"], ["Pleural Hemorrhage", "نزف جنبي"], ["Pericardial Hemorrhage", "نزف تأموري"], ["Peritoneal Hemorrhage", "نزف صفاقي"], ["Uterine Hemorrhage", "نزف رحمي"], ["Ovarian Hemorrhage", "نزف مبيضي"], ["Cervical Hemorrhage", "نزف عنقي"], ["Prostatic Hemorrhage", "نزف بروستاتي"], ["Testicular Hemorrhage", "نزف خصوي"], ["Spinal Hemorrhage", "نزف شوكي"], ["Cerebral Hemorrhage", "نزف دماغي"], ["Peripheral Hemorrhage", "نزف محيطي"], ["Lymphatic Hemorrhage", "نزف لمفاوي"], ["Hematologic Hemorrhage", "نزف دموي"], ["Immunologic Hemorrhage", "نزف مناعي"], ["Endocrine Hemorrhage", "نزف غدّي"], ["Metabolic Hemorrhage", "نزف استقلابي"], ["Electrolyte Hemorrhage", "نزف شوارد"], ["Pelvic Hemorrhage", "نزف حوضي"], ["Thoracic Hemorrhage", "نزف صدري"], ["Abdominal Hemorrhage", "نزف بطني"], ["Cranial Hemorrhage", "نزف قحفي"], ["Vertebral Hemorrhage", "نزف فقري"], ["Femoral Hemorrhage", "نزف فخذي"], ["Brachial Hemorrhage", "نزف عضدي"], ["Radial Hemorrhage", "نزف كعبري"], ["Pelvic Floor Hemorrhage", "نزف قاع الحوض"], ["Myocardial Hemorrhage", "نزف عضلة القلب"], ["Coronary Hemorrhage", "نزف تاجي"], ["Carotid Hemorrhage", "نزف سباتي"], ["Cardio Thrombosis", "خثار قلبي"], ["Pulmonary Thrombosis", "خثار رئوي"], ["Hepatic Thrombosis", "خثار كبدي"], ["Renal Thrombosis", "خثار كلوي"], ["Neurologic Thrombosis", "خثار عصبي"], ["Gastric Thrombosis", "خثار معدي"], ["Intestinal Thrombosis", "خثار معوي"], ["Biliary Thrombosis", "خثار صفراوي"], ["Pancreatic Thrombosis", "خثار بنكرياسي"], ["Thyroid Thrombosis", "خثار درقي"], ["Adrenal Thrombosis", "خثار كظري"], ["Vascular Thrombosis", "خثار وعائي"], ["Arterial Thrombosis", "خثار شرياني"]];

    let fcItems = [];
    let fcIndex = 0;
    let fcFlipped = false;
    let fcKnown = JSON.parse(localStorage.getItem('nursing_fc_known_v1') || '[]');

    function loadFlashcards() {
      fcItems = [];
      state.subjects.filter(s => !s.hidden && isSubjectUnlocked(s) && s.section !== 'exams').forEach(sub => {
        const qa = Array.isArray(sub.qaList) && sub.qaList.length ? sub.qaList : generateScientificPracticalQAFromFile(sub.pages || []);
        qa.slice(0, 12).forEach(q => fcItems.push({ key: `${sub.id}:${q.question}`, q: cleanQuestionText(q.question), a: q.answer, sub: sub.name, page: q.page }));
      });
      fcItems = fcItems.filter(x => !fcKnown.includes(x.key));
      if (fcIndex >= fcItems.length) fcIndex = 0;
      renderFlashcard();
    }

    function renderFlashcard() {
      const counter = document.getElementById('fc-counter');
      const badge = document.getElementById('fc-side-badge');
      const text = document.getElementById('fc-text');
      const page = document.getElementById('fc-page');
      if (!counter) return;
      if (fcItems.length === 0) {
        counter.textContent = '0 / 0';
        badge.textContent = 'لا توجد بطاقات';
        text.textContent = 'فعّل مادة دراسية لتظهر بطاقات المراجعة السريعة هنا.';
        page.textContent = '';
        return;
      }
      const cur = fcItems[fcIndex];
      counter.textContent = `${fcIndex + 1} / ${fcItems.length}`;
      badge.textContent = fcFlipped ? 'الجواب' : 'السؤال (اضغط لقلب البطاقة)';
      badge.className = fcFlipped
        ? 'px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold mb-3'
        : 'px-2.5 py-0.5 rounded-full bg-teal-600 text-white text-[10px] font-bold mb-3';
      text.textContent = fcFlipped ? cur.a : cur.q;
      page.textContent = `${cur.sub}${cur.page ? ' • صفحة ' + cur.page : ''}`;
    }

    document.getElementById('btn-nav-tools')?.addEventListener('click', () => {
      state.view = 'tools';
      renderNavigation();
      loadFlashcards();
      renderGlossary('');
      renderExamSchedule();
      updateCalculators();
    });

    document.querySelectorAll('.tool-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.toolTab;
        document.querySelectorAll('.tool-tab-btn').forEach(b => {
          b.className = b === btn
            ? 'tool-tab-btn py-2.5 px-3 rounded-xl text-xs font-extrabold bg-teal-600 text-white shadow-sm'
            : 'tool-tab-btn py-2.5 px-3 rounded-xl text-xs font-extrabold text-slate-700 hover:bg-slate-100';
        });
        ['flashcards', 'pomodoro', 'calc', 'glossary', 'mock'].forEach(t => {
          const el = document.getElementById('tool-panel-' + t);
          if (el) el.classList.toggle('hidden', t !== target);
        });
        if (target === 'mock' && typeof refreshMockSetupUI === 'function') refreshMockSetupUI();
        if (window.lucide) lucide.createIcons();
      });
    });

    document.getElementById('fc-card')?.addEventListener('click', () => { fcFlipped = !fcFlipped; renderFlashcard(); });
    document.getElementById('btn-fc-flip')?.addEventListener('click', () => { fcFlipped = !fcFlipped; renderFlashcard(); });
    document.getElementById('btn-fc-next')?.addEventListener('click', () => { if (!fcItems.length) return; fcIndex = (fcIndex + 1) % fcItems.length; fcFlipped = false; renderFlashcard(); });
    document.getElementById('btn-fc-prev')?.addEventListener('click', () => { if (!fcItems.length) return; fcIndex = (fcIndex - 1 + fcItems.length) % fcItems.length; fcFlipped = false; renderFlashcard(); });
    document.getElementById('btn-fc-known')?.addEventListener('click', () => {
      if (!fcItems.length) return;
      fcKnown.push(fcItems[fcIndex].key);
      try { localStorage.setItem('nursing_fc_known_v1', JSON.stringify(fcKnown)); } catch (e) {}
      fcItems.splice(fcIndex, 1);
      if (fcIndex >= fcItems.length) fcIndex = 0;
      fcFlipped = false;
      renderFlashcard();
      showToast('تم تعليم البطاقة كـ «محفوظة»');
    });

    // Pomodoro Timer
    let pomoSeconds = 25 * 60;
    let pomoDefault = 25 * 60;
    let pomoTimer = null;
    function renderPomo() {
      const m = String(Math.floor(pomoSeconds / 60)).padStart(2, '0');
      const s = String(pomoSeconds % 60).padStart(2, '0');
      document.getElementById('pomo-display').textContent = `${m}:${s}`;
    }
    document.querySelectorAll('.pomo-preset-btn').forEach(b => b.addEventListener('click', () => {
      clearInterval(pomoTimer); pomoTimer = null;
      pomoDefault = Number(b.dataset.pomoMin) * 60;
      pomoSeconds = pomoDefault;
      renderPomo();
    }));
    document.getElementById('btn-pomo-start')?.addEventListener('click', () => {
      if (pomoTimer) return;
      pomoTimer = setInterval(() => {
        if (pomoSeconds > 0) { pomoSeconds--; renderPomo(); }
        else { clearInterval(pomoTimer); pomoTimer = null; showToast('انتهى الوقت! أحسنت، خذ استراحة قصيرة.'); }
      }, 1000);
    });
    document.getElementById('btn-pomo-pause')?.addEventListener('click', () => { clearInterval(pomoTimer); pomoTimer = null; });
    document.getElementById('btn-pomo-reset')?.addEventListener('click', () => { clearInterval(pomoTimer); pomoTimer = null; pomoSeconds = pomoDefault; renderPomo(); });

    // Exam Schedule
    let examSchedule = JSON.parse(localStorage.getItem('nursing_exam_schedule_v1') || '[]');
    function renderExamSchedule() {
      const list = document.getElementById('exam-schedule-list');
      if (!list) return;
      if (examSchedule.length === 0) {
        list.innerHTML = `<div class="text-xs text-slate-400 text-center py-4">أضف مواعيد امتحاناتك ليظهر العدّاد التنازلي لكل مادة.</div>`;
        return;
      }
      examSchedule.sort((a, b) => new Date(a.date) - new Date(b.date));
      list.innerHTML = examSchedule.map((ex, i) => {
        const diff = Math.ceil((new Date(ex.date).getTime() - Date.now()) / 86400000);
        const badge = diff > 0 ? `متبقي ${diff} يوم` : (diff === 0 ? 'اليوم!' : 'مضى');
        return `<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs"><div><div class="font-extrabold text-slate-900">${escapeHtml(ex.name)}</div><div class="text-slate-500">${ex.date}</div></div><div class="flex items-center gap-2"><span class="px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 font-bold">${badge}</span><button type="button" data-rm-ex="${i}" class="btn-rm-ex text-rose-600 font-bold">حذف</button></div></div>`;
      }).join('');
      list.querySelectorAll('.btn-rm-ex').forEach(b => b.addEventListener('click', () => {
        examSchedule.splice(Number(b.dataset.rmEx), 1);
        localStorage.setItem('nursing_exam_schedule_v1', JSON.stringify(examSchedule));
        renderExamSchedule();
      }));
    }
    document.getElementById('exam-schedule-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      examSchedule.push({ name: document.getElementById('exam-name-input').value.trim(), date: document.getElementById('exam-date-input').value });
      localStorage.setItem('nursing_exam_schedule_v1', JSON.stringify(examSchedule));
      e.target.reset();
      renderExamSchedule();
    });

    // Nursing Calculators
    function updateCalculators() {
      const vol = Number(document.getElementById('dos-iv-vol').value) || 0;
      const hrs = Number(document.getElementById('dos-iv-hrs').value) || 1;
      const df = Number(document.getElementById('iv-df').value) || 20;
      const gtt = Math.round((vol * df) / (hrs * 60));
      const mlhr = Math.round(vol / hrs);
      document.getElementById('dos-iv-result').textContent = `النتيجة: ${gtt} نقطة/دقيقة | ${mlhr} مل/ساعة`;

      const w = Number(document.getElementById('bmi-w').value) || 0;
      const h = (Number(document.getElementById('bmi-h').value) || 1) / 100;
      const bmi = w / (h * h);
      const cls = bmi < 18.5 ? 'نقص وزن' : (bmi < 25 ? 'وزن طبيعي' : (bmi < 30 ? 'زيادة وزن' : 'سمنة'));
      document.getElementById('bmi-result').textContent = `BMI: ${bmi.toFixed(1)} — ${cls}`;

      const dr = Number(document.getElementById('dose-req').value) || 0;
      const da = Number(document.getElementById('dose-avail').value) || 1;
      const dv = Number(document.getElementById('dose-vol').value) || 1;
      document.getElementById('dose-result').textContent = `الكمية المُعطاة: ${((dr / da) * dv).toFixed(2)} مل`;

      const ge = Math.min(4, Math.max(1, Number(document.getElementById('gcs-e').value) || 1));
      const gv = Math.min(5, Math.max(1, Number(document.getElementById('gcs-v').value) || 1));
      const gm = Math.min(6, Math.max(1, Number(document.getElementById('gcs-m').value) || 1));
      const tot = ge + gv + gm;
      const gLabel = tot >= 13 ? 'وعي كامل / إصابة طفيفة' : (tot >= 9 ? 'إصابة متوسطة' : 'إصابة شديدة / غيبوبة');
      document.getElementById('gcs-result').textContent = `GCS: ${tot} / 15 — ${gLabel}`;
    }
    ['iv-vol','iv-hrs','iv-df','bmi-w','bmi-h','dose-req','dose-avail','dose-vol','gcs-e','gcs-v','gcs-m'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', updateCalculators);
    });

    // Glossary
    function renderGlossary(q) {
      const list = document.getElementById('glossary-list');
      if (!list) return;
      const norm = (q || '').trim().toLowerCase();
      const filtered = GLOSSARY_TERMS.filter(([en, ar]) => !norm || en.toLowerCase().includes(norm) || ar.toLowerCase().includes(norm));
      list.innerHTML = filtered.map(([en, ar]) => `
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-xs">
          <div class="font-extrabold text-teal-800" dir="ltr">${escapeHtml(en)}</div>
          <div class="text-slate-700 font-semibold">${escapeHtml(ar)}</div>
        </div>
      `).join('');
    }
    document.getElementById('glossary-search')?.addEventListener('input', (e) => renderGlossary(e.target.value));

    // Personal Notes per Subject
    document.getElementById('btn-toggle-notes')?.addEventListener('click', () => {
      document.getElementById('subject-personal-notes').classList.toggle('hidden');
    });
    document.getElementById('subject-personal-notes')?.addEventListener('input', (e) => {
      if (!state.selectedSubjectId) return;
      const allNotes = JSON.parse(localStorage.getItem('nursing_personal_notes_v1') || '{}');
      allNotes[state.selectedSubjectId] = e.target.value;
      try { localStorage.setItem('nursing_personal_notes_v1', JSON.stringify(allNotes)); } catch (err) {}
    });

    // Student Error Report Modal -> Firestore student_reports
    document.getElementById('btn-open-report-modal')?.addEventListener('click', () => {
      document.getElementById('report-modal').classList.remove('hidden');
    });
    document.getElementById('btn-close-report-modal')?.addEventListener('click', () => {
      document.getElementById('report-modal').classList.add('hidden');
    });
    document.getElementById('student-report-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const sub = state.subjects.find(s => s.id === state.selectedSubjectId);
      const report = {
        subjectId: sub ? sub.id : '',
        subjectName: sub ? sub.name : 'عام',
        page: Number(document.getElementById('report-page-input').value) || null,
        message: document.getElementById('report-msg-input').value.trim(),
        deviceId: state.deviceId,
        resolved: false,
        createdAt: Date.now()
      };
      if (firestoreDb) {
        try { await firestoreDb.collection('student_reports').add(report); } catch (err) {}
      }
      try {
        const localReps = JSON.parse(localStorage.getItem('nursing_student_reports_v1') || '[]');
        localReps.unshift({ id: 'rep_' + Date.now(), ...report });
        localStorage.setItem('nursing_student_reports_v1', JSON.stringify(localReps));
      } catch (err) {}
      e.target.reset();
      document.getElementById('report-modal').classList.add('hidden');
      showToast('تم إرسال بلاغك إلى الإدارة بنجاح، شكراً لمساهمتك!');
    });



    // ==================== ANTI-SCREENSHOT & WATERMARK PROTECTION ====================
    function updateCodeWatermark(subject) {
      const layer = document.getElementById('code-watermark-layer');
      if (!layer) return;
      const unlock = getMatchingUnlock(subject);
      const codeLabel = unlock ? `${unlock.code} • ${state.deviceId}` : 'محتوى محمي';
      layer.innerHTML = Array.from({ length: 12 }, () => `<div class="watermark-item">${escapeHtml(codeLabel)}</div>`).join('');
    }

    function setCaptureShield(show) {
      const panel = document.getElementById('subject-active-panel');
      const shield = document.getElementById('capture-shield');
      if (!panel || !shield) return;
      if (show && !panel.classList.contains('hidden')) {
        panel.classList.add('capture-blurred');
        shield.classList.remove('hidden');
      } else {
        panel.classList.remove('capture-blurred');
        shield.classList.add('hidden');
      }
    }

    // Block right-click / copy / cut on protected panel
    document.addEventListener('contextmenu', (e) => {
      if (e.target.closest && e.target.closest('#subject-active-panel') && !e.target.matches('input, textarea')) {
        e.preventDefault();
        showToast('تم تعطيل النسخ والقائمة لحماية المحتوى');
      }
    });
    document.addEventListener('copy', (e) => {
      if (window.getSelection && e.target.closest && e.target.closest('#subject-active-panel') && !e.target.matches('input, textarea')) {
        e.preventDefault();
        showToast('النسخ معطّل داخل محتوى المادة المحمي');
      }
    });

    // Blur shield when switching apps/tabs or pressing PrintScreen / Ctrl+P / Ctrl+S
    document.addEventListener('visibilitychange', () => setCaptureShield(document.hidden));
    window.addEventListener('blur', () => setCaptureShield(true));
    window.addEventListener('focus', () => setCaptureShield(false));
    document.addEventListener('keydown', (e) => {
      const k = (e.key || '').toLowerCase();
      if (e.key === 'PrintScreen' || ((e.ctrlKey || e.metaKey) && ['p', 's'].includes(k)) || ((e.ctrlKey || e.metaKey) && e.shiftKey && ['s', 'i'].includes(k))) {
        e.preventDefault();
        setCaptureShield(true);
        showToast('لقطة الشاشة والحفظ غير مسموح بهما داخل المحتوى المفعّل');
        setTimeout(() => setCaptureShield(false), 2500);
      }
    });


    // Offline PWA Service Worker Registration (safe for GitHub Pages / HTTPS)
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }

    loadState();
    renderAll();
    initFirebaseRealtime();
  
    // =========================================================================
    // PRODUCTION SUITE v3 (External Storage, Push Notifs, SM-2, Mock Exam, Analytics)
    // =========================================================================
    const FC_SR_KEY = 'nursing_fc_sr_v1';
    const NOTIF_SEEN_KEY = 'nursing_notif_last_seen_v1';
    let liveNotifications = [];
    let mockState = { active: false, questions: [], answers: {}, idx: 0, secLeft: 0, totalSec: 0, timerId: null, scopeLabel: '' };

    function getFcSrMap() {
      try { return JSON.parse(localStorage.getItem(FC_SR_KEY) || '{}'); } catch { return {}; }
    }
    function saveFcSrMap(m) {
      try { localStorage.setItem(FC_SR_KEY, JSON.stringify(m)); } catch {}
    }
    function getCardSrKey(card) {
      const s = (card && (card.q || card.front || card.question || '')) + '|' + (card && (card.subjectId || card.subject || ''));
      return s.slice(0, 140);
    }
    function rateCurrentFlashcard(rating) {
      if (typeof fcDeck === 'undefined' || !fcDeck.length) return;
      const card = fcDeck[fcIdx];
      const map = getFcSrMap();
      const key = getCardSrKey(card);
      const prev = map[key] || { interval: 0, ease: 2.5, reps: 0, dueAt: 0 };
      let interval = 1;
      let ease = prev.ease || 2.5;
      let reps = prev.reps || 0;
      if (rating === 'hard') {
        interval = 0.01; // ~15 minutes
        ease = Math.max(1.3, ease - 0.2);
        reps = 0;
      } else if (rating === 'medium') {
        interval = reps === 0 ? 1 : Math.max(1, Math.round(prev.interval * 1.5));
        reps += 1;
      } else {
        interval = reps === 0 ? 3 : Math.max(3, Math.round((prev.interval || 1) * ease));
        ease = Math.min(3.0, ease + 0.15);
        reps += 1;
      }
      map[key] = { interval, ease, reps, dueAt: Date.now() + Math.round(interval * 86400000), rating };
      saveFcSrMap(map);
      updateFcSrStatus();
      const lbl = rating === 'hard' ? 'ستعود للمراجعة قريباً' : rating === 'medium' ? `بعد ${interval} يوم` : `بعد ${interval} أيام`;
      if (typeof showToast === 'function') showToast(`تم جدولة البطاقة (${lbl})`);
      if (typeof fcIdx !== 'undefined' && fcDeck.length > 1) {
        fcIdx = (fcIdx + 1) % fcDeck.length;
        fcFlipped = false;
        if (typeof renderFlashcard === 'function') renderFlashcard();
      }
    }
    function updateFcSrStatus() {
      const el = document.getElementById('fc-sr-status');
      if (!el || typeof fcDeck === 'undefined' || !fcDeck.length) return;
      const map = getFcSrMap();
      const card = fcDeck[fcIdx];
      const info = map[getCardSrKey(card)];
      if (!info) {
        el.textContent = 'بطاقة جديدة — قيّم صعوبتها:';
        return;
      }
      const diffMs = info.dueAt - Date.now();
      if (diffMs <= 0) {
        el.textContent = 'مستحقة للمراجعة الآن:';
      } else if (diffMs < 3600000) {
        el.textContent = `مراجعة قادمة خلال ${Math.max(1, Math.round(diffMs / 60000))} د:`;
      } else if (diffMs < 86400000) {
        el.textContent = `مراجعة قادمة خلال ${Math.round(diffMs / 3600000)} ساعة:`;
      } else {
        el.textContent = `مراجعة قادمة بعد ${Math.round(diffMs / 86400000)} يوم:`;
      }
    }

    // Wrap renderFlashcard to update SR status
    if (typeof renderFlashcard === 'function') {
      const _origRenderFlashcard = renderFlashcard;
      renderFlashcard = function() {
        _origRenderFlashcard();
        updateFcSrStatus();
      };
    }

    // External Firebase Storage file button updater
    function updateExternalFileBanner(subject) {
      const banner = document.getElementById('external-file-banner');
      const link = document.getElementById('external-file-link');
      const nameLbl = document.getElementById('external-file-name-label');
      if (!banner || !link || !nameLbl) return;
      if (subject && subject.externalFileUrl) {
        link.href = subject.externalFileUrl;
        nameLbl.textContent = subject.externalFileName || 'ملف PDF كامل للمادة';
        banner.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
      } else {
        banner.classList.add('hidden');
      }
    }

    // Anonymous usage analytics logger -> Firestore
    const ANALYTICS_VIEWED_SESSION = new Set();
    function logStudentAnalytics(type, subject, quizCorrect, quizTotal) {
      if (!firestoreDb || !window.firebase || !firebase.firestore.FieldValue) return;
      const inc = firebase.firestore.FieldValue.increment;
      try {
        if (type === 'view' && subject && subject.id) {
          if (ANALYTICS_VIEWED_SESSION.has(subject.id)) return;
          ANALYTICS_VIEWED_SESSION.add(subject.id);
          firestoreDb.collection('app_analytics').doc('summary').set({
            totalViews: inc(1),
            updatedAt: Date.now()
          }, { merge: true }).catch(() => {});
          firestoreDb.collection('app_analytics_subjects').doc(subject.id).set({
            title: subject.name || subject.title || subject.id,
            year: subject.year || 1,
            section: subject.section || '',
            views: inc(1),
            updatedAt: Date.now()
          }, { merge: true }).catch(() => {});
        } else if (type === 'quiz') {
          const c = Number(quizCorrect || 0);
          const t = Number(quizTotal || 0);
          if (t <= 0) return;
          firestoreDb.collection('app_analytics').doc('summary').set({
            totalQuizAttempts: inc(1),
            totalQuizCorrect: inc(c),
            totalQuizQuestions: inc(t),
            updatedAt: Date.now()
          }, { merge: true }).catch(() => {});
          if (subject && subject.id) {
            firestoreDb.collection('app_analytics_subjects').doc(subject.id).set({
              title: subject.name || subject.title || subject.id,
              year: subject.year || 1,
              section: subject.section || '',
              quizAttempts: inc(1),
              quizCorrectTotal: inc(c),
              quizQuestionsTotal: inc(t),
              updatedAt: Date.now()
            }, { merge: true }).catch(() => {});
          }
        }
      } catch {}
    }

    // Hook renderActiveSubjectPanel to show external PDF link & track views
    if (typeof renderActiveSubjectPanel === 'function') {
      const _origRenderActive = renderActiveSubjectPanel;
      renderActiveSubjectPanel = function() {
        _origRenderActive();
        try {
          const sub = (typeof getActiveSubject === 'function') ? getActiveSubject() :
            (state && state.subjects || []).find(x => x.id === state.activeSubjectId);
          updateExternalFileBanner(sub);
          if (sub && typeof isSubjectUnlocked === 'function' && isSubjectUnlocked(sub)) {
            logStudentAnalytics('view', sub);
          }
        } catch {}
      };
    }

    // Notifications Feed (Firestore app_notifications) + Native Android FCM Push ONLY
    function getNativeAndroidPushPlugin() {
      try {
        const cap = window.Capacitor;
        const Push = cap && cap.Plugins && cap.Plugins.PushNotifications;
        if (cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform() && Push) return Push;
      } catch {}
      return null;
    }
    function updateNotifBtnState() {
      const btn = document.getElementById('btn-enable-browser-notif');
      const txt = document.getElementById('btn-enable-browser-notif-text');
      if (!btn || !txt) return;
      const Push = getNativeAndroidPushPlugin();
      if (!Push) {
        btn.classList.add('hidden');
        return;
      }
      btn.classList.remove('hidden');
      try {
        Push.checkPermissions().then(perm => {
          const st = perm && perm.receive;
          if (st === 'granted') {
            txt.textContent = 'إشعارات أندرويد مفعّلة ✓';
          } else if (st === 'denied') {
            txt.textContent = 'الإشعارات محظورة من إعدادات تطبيق أندرويد';
          } else {
            txt.textContent = 'تفعيل إشعارات أندرويد';
          }
        }).catch(() => {
          txt.textContent = 'تفعيل إشعارات أندرويد';
        });
      } catch {
        txt.textContent = 'تفعيل إشعارات أندرويد';
      }
    }
    function renderNotificationsFeed() {
      const list = document.getElementById('notif-feed-list');
      const dot = document.getElementById('notif-unread-dot');
      if (!list) return;
      const lastSeen = Number(localStorage.getItem(NOTIF_SEEN_KEY) || 0);
      const hasUnread = liveNotifications.some(n => (n.createdAt || 0) > lastSeen);
      if (dot) dot.classList.toggle('hidden', !hasUnread);
      if (!liveNotifications.length) {
        list.innerHTML = '<p class="text-center text-slate-400 py-4">لا توجد إشعارات جديدة حالياً.</p>';
        return;
      }
      list.innerHTML = liveNotifications.map(n => {
        const isNew = (n.createdAt || 0) > lastSeen;
        const dt = n.createdAt ? new Date(n.createdAt).toLocaleString('ar-SY', { dateStyle: 'short', timeStyle: 'short' }) : '';
        return `<div class="p-3 rounded-2xl border ${isNew ? 'bg-teal-50/70 border-teal-200' : 'bg-slate-50 border-slate-200'}">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="font-extrabold text-slate-900">${escapeHtml(n.title || 'تحديث جديد')}</span>
            <span class="text-[10px] text-slate-400 shrink-0">${escapeHtml(dt)}</span>
          </div>
          <p class="text-xs text-slate-700 leading-relaxed">${escapeHtml(n.body || '')}</p>
        </div>`;
      }).join('');
    }
    function watchAppNotifications() {
      if (!firestoreDb) return;
      let firstLoad = true;
      firestoreDb.collection('app_notifications')
        .orderBy('createdAt', 'desc')
        .limit(20)
        .onSnapshot(snap => {
          const myDevIdForNotif = localStorage.getItem('nursing_device_id_v1') || '';
          const items = [];
          snap.forEach(doc => {
            const nd = doc.data() || {};
            if (nd.excludeDeviceId && myDevIdForNotif && nd.excludeDeviceId === myDevIdForNotif) return;
            if (nd.targetYear && Number(nd.targetYear) > 0) {
              try {
                const sp = JSON.parse(localStorage.getItem('nursing_student_profile_v1') || 'null');
                if (sp && Number(sp.year) !== Number(nd.targetYear)) return;
              } catch {}
            }
            items.push({ id: doc.id, ...nd });
          });
          const prevTopId = liveNotifications[0]?.id;
          liveNotifications = items;
          renderNotificationsFeed();
          if (!firstLoad && items[0] && items[0].id !== prevTopId) {
            const top = items[0];
            if (typeof showToast === 'function') showToast(`إشعار: ${top.title || top.body}`);
            // Browser notifications removed; Android FCM native notifications only.
          }
          firstLoad = false;
        }, () => {});
    }

    // Mock Exam Mode
    function getUnlockedSubjectsForMock() {
      return (state.subjects || []).filter(s => !s.hidden && (typeof isSubjectUnlocked !== 'function' || isSubjectUnlocked(s)));
    }
    function collectQuestionsFromSubjects(subjects) {
      const pool = [];
      subjects.forEach(sub => {
        const mcqs = Array.isArray(sub.mcqs) && sub.mcqs.length ? sub.mcqs :
          (typeof generateScientificMCQsFromFile === 'function' ? generateScientificMCQsFromFile(sub) : []);
        (mcqs || []).forEach(q => {
          if (q && q.question && Array.isArray(q.options) && q.options.length >= 2) {
            pool.push({
              ...q,
              subjectId: sub.id,
              subjectName: sub.name || sub.title || 'مادة',
              year: sub.year || 1
            });
          }
        });
      });
      return pool;
    }
    function refreshMockSetupUI() {
      const sel = document.getElementById('mock-scope-select');
      const hint = document.getElementById('mock-pool-hint');
      if (!sel) return;
      const unlocked = getUnlockedSubjectsForMock();
      const prevVal = sel.value || 'all';
      sel.innerHTML = `<option value="all">جميع المواد المفتوحة (${unlocked.length})</option>` +
        [1,2,3,4].map(y => {
          const cnt = unlocked.filter(s => Number(s.year) === y).length;
          return cnt ? `<option value="year:${y}">السنة ${y} (${cnt} مواد)</option>` : '';
        }).join('') +
        unlocked.map(s => `<option value="sub:${escapeHtml(s.id)}">${escapeHtml(s.name || s.title || '')} (س${s.year})</option>`).join('');
      if ([...sel.options].some(o => o.value === prevVal)) sel.value = prevVal;
      const chosen = filterMockSubjects(sel.value, unlocked);
      const qCount = collectQuestionsFromSubjects(chosen).length;
      if (hint) hint.textContent = `الأسئلة المتاحة في هذا النطاق: ${qCount} سؤال`;
    }
    function filterMockSubjects(scopeVal, unlocked) {
      if (scopeVal === 'all') return unlocked;
      if (scopeVal.startsWith('year:')) {
        const y = Number(scopeVal.split(':')[1]);
        return unlocked.filter(s => Number(s.year) === y);
      }
      if (scopeVal.startsWith('sub:')) {
        const id = scopeVal.slice(4);
        return unlocked.filter(s => s.id === id);
      }
      return unlocked;
    }
    function formatMMSS(sec) {
      const m = Math.floor(Math.max(0, sec) / 60);
      const s = Math.max(0, sec) % 60;
      return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    }
    function startMockExam() {
      const sel = document.getElementById('mock-scope-select');
      const cnt = Number(document.getElementById('mock-count-select')?.value || 10);
      const mins = Number(document.getElementById('mock-duration-select')?.value || 10);
      const unlocked = getUnlockedSubjectsForMock();
      const chosen = filterMockSubjects(sel?.value || 'all', unlocked);
      let pool = collectQuestionsFromSubjects(chosen);
      if (!pool.length) {
        if (typeof showToast === 'function') showToast('لا توجد أسئلة اختيار من متعدد في هذا النطاق حالياً');
        return;
      }
      pool = pool.sort(() => Math.random() - 0.5).slice(0, Math.min(cnt, pool.length));
      if (mockState.timerId) clearInterval(mockState.timerId);
      mockState = {
        active: true,
        questions: pool,
        answers: {},
        idx: 0,
        secLeft: mins * 60,
        totalSec: mins * 60,
        timerId: null,
        scopeLabel: sel?.selectedOptions?.[0]?.textContent || 'اختبار تجريبي'
      };
      document.getElementById('mock-setup-box')?.classList.add('hidden');
      document.getElementById('mock-result-box')?.classList.add('hidden');
      document.getElementById('mock-running-box')?.classList.remove('hidden');
      const tb = document.getElementById('mock-timer-badge');
      if (tb) { tb.classList.remove('hidden'); tb.textContent = formatMMSS(mockState.secLeft); }
      mockState.timerId = setInterval(() => {
        mockState.secLeft -= 1;
        if (tb) tb.textContent = formatMMSS(mockState.secLeft);
        if (mockState.secLeft <= 0) finishMockExam();
      }, 1000);
      renderMockQuestion();
    }
    function renderMockQuestion() {
      const q = mockState.questions[mockState.idx];
      if (!q) return;
      const tot = mockState.questions.length;
      const progTxt = document.getElementById('mock-progress-text');
      const progBar = document.getElementById('mock-progress-bar');
      if (progTxt) progTxt.textContent = `سؤال ${mockState.idx + 1} من ${tot}`;
      if (progBar) progBar.style.width = `${Math.round(((mockState.idx + 1) / tot) * 100)}%`;

      const picked = mockState.answers[mockState.idx];
      const card = document.getElementById('mock-question-card');
      if (card) {
        card.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-500">
            <span>${escapeHtml(q.subjectName || '')}</span>
            ${q.page ? `<span class="px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">صفحة ${q.page}</span>` : ''}
          </div>
          <p class="text-sm font-extrabold text-slate-900 leading-relaxed">${escapeHtml(cleanQuestionText(q.question))}</p>
          <div class="space-y-2 pt-1">
            ${q.options.map((opt, oi) => `
              <button type="button" data-mock-opt="${oi}" class="w-full text-right px-4 py-2.5 rounded-xl border text-xs font-bold transition ${picked === oi ? 'bg-teal-600 text-white border-teal-600' : 'bg-white hover:bg-teal-50 text-slate-800 border-slate-200'}">
                ${escapeHtml(opt)}
              </button>
            `).join('')}
          </div>`;
        card.querySelectorAll('[data-mock-opt]').forEach(btn => {
          btn.addEventListener('click', () => {
            mockState.answers[mockState.idx] = Number(btn.getAttribute('data-mock-opt'));
            renderMockQuestion();
          });
        });
      }
      const dots = document.getElementById('mock-dots-bar');
      if (dots) {
        dots.innerHTML = mockState.questions.map((_, i) => {
          const answered = mockState.answers[i] !== undefined;
          const active = i === mockState.idx;
          return `<button type="button" data-mock-go="${i}" class="w-7 h-7 rounded-lg text-[11px] font-extrabold border ${active ? 'bg-teal-600 text-white border-teal-600' : answered ? 'bg-indigo-100 text-indigo-800 border-indigo-200' : 'bg-white text-slate-500 border-slate-200'}">${i + 1}</button>`;
        }).join('');
        dots.querySelectorAll('[data-mock-go]').forEach(btn => {
          btn.addEventListener('click', () => {
            mockState.idx = Number(btn.getAttribute('data-mock-go'));
            renderMockQuestion();
          });
        });
      }
    }
    function finishMockExam() {
      if (mockState.timerId) { clearInterval(mockState.timerId); mockState.timerId = null; }
      mockState.active = false;
      const tot = mockState.questions.length;
      let correct = 0;
      const wrongs = [];
      mockState.questions.forEach((q, i) => {
        const picked = mockState.answers[i];
        const rightIdx = (typeof q.answerIndex === 'number') ? q.answerIndex : (typeof q.correctIndex === 'number' ? q.correctIndex : 0);
        if (picked === rightIdx) correct += 1;
        else wrongs.push({ q, picked, rightIdx });
      });
      const pct = Math.round((correct / tot) * 100);
      const usedSec = Math.max(1, mockState.totalSec - mockState.secLeft);
      logStudentAnalytics('quiz', null, correct, tot);

      document.getElementById('mock-running-box')?.classList.add('hidden');
      document.getElementById('mock-timer-badge')?.classList.add('hidden');
      const res = document.getElementById('mock-result-box');
      if (res) {
        res.classList.remove('hidden');
        res.innerHTML = `
          <div class="p-5 rounded-2xl border ${pct >= 60 ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'} text-center space-y-1">
            <div class="text-3xl font-black ${pct >= 60 ? 'text-emerald-700' : 'text-rose-700'}">${pct}%</div>
            <div class="text-sm font-extrabold text-slate-900">أجبت بشكل صحيح على ${correct} من ${tot}</div>
            <div class="text-[11px] font-bold text-slate-600">الوقت المستغرق: ${formatMMSS(usedSec)} — ${pct >= 60 ? 'ناجح، أحسنت!' : 'تحتاج لمزيد من المراجعة'}</div>
          </div>
          ${wrongs.length ? `
            <div class="space-y-2.5">
              <h4 class="text-xs font-extrabold text-rose-700">مراجعة الأخطاء والأسئلة غير المجابة (${wrongs.length}):</h4>
              ${wrongs.map(w => `
                <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div class="font-extrabold text-slate-900">${escapeHtml(cleanQuestionText(w.q.question))}</div>
                  <div class="text-rose-600 font-bold">إجابتك: ${w.picked !== undefined ? escapeHtml(w.q.options[w.picked] || '') : 'لم تُجب'}</div>
                  <div class="text-emerald-700 font-extrabold">الإجابة الصحيحة: ${escapeHtml(w.q.options[w.rightIdx] || '')} ${w.q.page ? `(صفحة ${w.q.page})` : ''}</div>
                </div>
              `).join('')}
            </div>
          ` : '<p class="text-center text-xs font-extrabold text-emerald-700 py-3">علامة كاملة! لا توجد أي أخطاء 🎉</p>'}
          <button id="btn-mock-restart" type="button" class="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold">إجراء اختبار تجريبي جديد</button>
        `;
        document.getElementById('btn-mock-restart')?.addEventListener('click', () => {
          res.classList.add('hidden');
          document.getElementById('mock-setup-box')?.classList.remove('hidden');
          refreshMockSetupUI();
        });
      }
    }

    // Bind new Student listeners safely
    document.querySelectorAll('.fc-sr-btn').forEach(btn => {
      btn.addEventListener('click', () => rateCurrentFlashcard(btn.getAttribute('data-sr-rate')));
    });
    document.getElementById('btn-header-notif')?.addEventListener('click', () => {
      document.getElementById('notif-modal')?.classList.remove('hidden');
      updateNotifBtnState();
      localStorage.setItem(NOTIF_SEEN_KEY, String(Date.now()));
      renderNotificationsFeed();
      if (window.lucide) lucide.createIcons();
    });
    document.getElementById('btn-close-notif')?.addEventListener('click', () => {
      document.getElementById('notif-modal')?.classList.add('hidden');
    });
    document.getElementById('btn-enable-browser-notif')?.addEventListener('click', async () => {
      const Push = getNativeAndroidPushPlugin();
      if (!Push) return;
      try {
        if (typeof window.triggerSafeNativeFcmPush === 'function') await window.triggerSafeNativeFcmPush();
        updateNotifBtnState();
        if (typeof showToast === 'function') showToast('تم تحديث حالة إشعارات أندرويد ✓');
      } catch {}
    });
    document.getElementById('mock-scope-select')?.addEventListener('change', () => {
      const sel = document.getElementById('mock-scope-select');
      const hint = document.getElementById('mock-pool-hint');
      if (sel && hint) {
        const chosen = filterMockSubjects(sel.value, getUnlockedSubjectsForMock());
        hint.textContent = `الأسئلة المتاحة في هذا النطاق: ${collectQuestionsFromSubjects(chosen).length} سؤال`;
      }
    });
    document.getElementById('btn-start-mock')?.addEventListener('click', startMockExam);
    document.getElementById('btn-submit-mock')?.addEventListener('click', finishMockExam);
    document.getElementById('btn-mock-prev')?.addEventListener('click', () => {
      if (mockState.idx > 0) { mockState.idx -= 1; renderMockQuestion(); }
    });
    document.getElementById('btn-mock-next')?.addEventListener('click', () => {
      if (mockState.idx < mockState.questions.length - 1) { mockState.idx += 1; renderMockQuestion(); }
    });
    document.querySelectorAll('.tool-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.getAttribute('data-tool-tab') === 'mock') refreshMockSetupUI();
      });
    });

    // Start live notifications listener once Firebase is ready
    setTimeout(() => { try { updateNotifBtnState(); watchAppNotifications(); } catch {} }, 1200);

  
    // =========================================================================
    // NATIVE ANDROID FCM PUSH NOTIFICATIONS (Free Firebase Console Messaging)
    // =========================================================================
    async function initNativeFcmPush() {
      try {
        const cap = window.Capacitor;
        const Push = cap && cap.Plugins && cap.Plugins.PushNotifications;
        if (!Push || (cap.isNativePlatform && !cap.isNativePlatform())) return;

        let perm = await Push.checkPermissions();
        if (perm.receive === 'prompt') {
          perm = await Push.requestPermissions();
        }
        if (perm.receive !== 'granted') return;

        await Push.register();

        Push.addListener('registration', (token) => {
          const tVal = token && token.value;
          if (!tVal) return;
          try { localStorage.setItem('nursing_fcm_token_v1', tVal); } catch {}
          if (firestoreDb) {
            const devId = (typeof getOrCreateDeviceId === 'function') ? getOrCreateDeviceId() : ('dev_' + Date.now());
            firestoreDb.collection('fcm_tokens').doc(devId).set({
              token: tVal,
              platform: 'android',
              updatedAt: Date.now()
            }, { merge: true }).catch(() => {});
          }
        });

        Push.addListener('registrationError', (err) => {
          console.warn('FCM registration error:', err);
        });

        Push.addListener('pushNotificationReceived', (notif) => {
          const title = notif?.title || 'مكتبتي';
          const body = notif?.body || '';
          if (typeof showToast === 'function') showToast(`${title}${body ? ': ' + body : ''}`);
          if (Array.isArray(liveNotifications)) {
            liveNotifications.unshift({ id: 'fcm_' + Date.now(), title, body, createdAt: Date.now(), type: 'fcm' });
            if (typeof renderNotificationsFeed === 'function') renderNotificationsFeed();
          }
        });
      } catch (e) {
        console.warn('Native push init skipped:', e);
      }
    }
    // Safe launch: only trigger native FCM registration after user taps Enable Notifications (prevents startup crash if Firebase isn't initialized).
    window.triggerSafeNativeFcmPush = initNativeFcmPush;

  
    // =========================================================================
    // STUDENT PROGRESS TRACKER (Overall + Per-Subject, localStorage)
    // =========================================================================
    const PROG_KEY = 'nursing_student_progress_v1';
    function getProgressStore() {
      try {
        const d = JSON.parse(localStorage.getItem(PROG_KEY) || '{}');
        return { subjects: d.subjects || {}, totalAnswered: d.totalAnswered || 0, totalCorrect: d.totalCorrect || 0 };
      } catch {
        return { subjects: {}, totalAnswered: 0, totalCorrect: 0 };
      }
    }
    function saveProgressStore(store) {
      try { localStorage.setItem(PROG_KEY, JSON.stringify(store)); } catch {}
    }
    function ensureSubProg(store, subId) {
      if (!store.subjects[subId]) {
        store.subjects[subId] = { summaryRead: false, qaRead: false, mcqVisited: false, quizAnswered: 0, quizCorrect: 0 };
      }
      return store.subjects[subId];
    }
    function calcSubjectCompletion(sub, entry) {
      if (!entry) return 0;
      const isExam = sub && sub.section === 'exams';
      if (isExam) {
        return (entry.qaRead ? 60 : 0) + (entry.mcqVisited ? 40 : 0);
      }
      let pct = 0;
      if (entry.summaryRead) pct += 30;
      if (entry.qaRead) pct += 30;
      if (entry.mcqVisited) pct += 20;
      if ((entry.quizAnswered || 0) >= 3) pct += 20;
      return Math.min(100, pct);
    }
    function updateOverallProgressUI() {
      const store = getProgressStore();
      const visible = (state && state.subjects || []).filter(x => !x.hidden);
      let sumPct = 0;
      let completed = 0;
      visible.forEach(sub => {
        const p = calcSubjectCompletion(sub, store.subjects[sub.id]);
        sumPct += p;
        if (p >= 80) completed += 1;
      });
      const overall = visible.length ? Math.round(sumPct / visible.length) : 0;
      const pctEl = document.getElementById('prog-overall-pct');
      const barEl = document.getElementById('prog-overall-bar');
      const subEl = document.getElementById('prog-stat-subjects');
      const qEl = document.getElementById('prog-stat-questions');
      const accEl = document.getElementById('prog-stat-accuracy');
      if (pctEl) pctEl.textContent = overall + '%';
      if (barEl) barEl.style.width = overall + '%';
      if (subEl) subEl.textContent = `${completed} / ${visible.length}`;
      if (qEl) qEl.textContent = String(store.totalAnswered || 0);
      if (accEl) {
        accEl.textContent = store.totalAnswered > 0
          ? Math.round((store.totalCorrect / store.totalAnswered) * 100) + '%'
          : '—';
      }
    }
    function setProgBadge(id, done) {
      const el = document.getElementById(id);
      if (!el) return;
      el.className = done
        ? 'px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300'
        : 'px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200';
    }
    function updateActiveSubjectProgressUI(sub) {
      if (!sub || !sub.id) return;
      const store = getProgressStore();
      const entry = store.subjects[sub.id];
      const pct = calcSubjectCompletion(sub, entry);
      const bar = document.getElementById('sub-prog-bar');
      const pctEl = document.getElementById('sub-prog-pct');
      if (bar) bar.style.width = pct + '%';
      if (pctEl) pctEl.textContent = pct + '%';
      setProgBadge('sub-prog-badge-sum', !!(entry && entry.summaryRead));
      setProgBadge('sub-prog-badge-qa', !!(entry && entry.qaRead));
      setProgBadge('sub-prog-badge-mcq', !!(entry && entry.mcqVisited));
    }
    function markSubjectSectionProgress(section) {
      const subId = state && state.activeSubjectId;
      if (!subId) return;
      const sub = (state.subjects || []).find(x => x.id === subId);
      if (!sub) return;
      const store = getProgressStore();
      const entry = ensureSubProg(store, subId);
      if (section === 'summary') entry.summaryRead = true;
      if (section === 'qa') entry.qaRead = true;
      if (section === 'mcq') entry.mcqVisited = true;
      saveProgressStore(store);
      updateActiveSubjectProgressUI(sub);
      updateOverallProgressUI();
    }
    function recordQuizProgress(correctCount, totalCount) {
      const store = getProgressStore();
      store.totalAnswered = (store.totalAnswered || 0) + Number(totalCount || 0);
      store.totalCorrect = (store.totalCorrect || 0) + Number(correctCount || 0);
      const subId = state && state.activeSubjectId;
      if (subId) {
        const entry = ensureSubProg(store, subId);
        entry.mcqVisited = true;
        entry.quizAnswered = (entry.quizAnswered || 0) + Number(totalCount || 0);
        entry.quizCorrect = (entry.quizCorrect || 0) + Number(correctCount || 0);
      }
      saveProgressStore(store);
      updateOverallProgressUI();
      if (subId) {
        const sub = (state.subjects || []).find(x => x.id === subId);
        if (sub) updateActiveSubjectProgressUI(sub);
      }
    }

    document.getElementById('tab-sub-summary')?.addEventListener('click', () => markSubjectSectionProgress('summary'));
    document.getElementById('tab-sub-qa')?.addEventListener('click', () => markSubjectSectionProgress('qa'));
    document.getElementById('tab-sub-mcq')?.addEventListener('click', () => markSubjectSectionProgress('mcq'));

    if (typeof renderActiveSubjectPanel === 'function') {
      const _origRenderActiveProg = renderActiveSubjectPanel;
      renderActiveSubjectPanel = function() {
        _origRenderActiveProg();
        try {
          const sub = (state.subjects || []).find(x => x.id === state.activeSubjectId);
          if (sub) updateActiveSubjectProgressUI(sub);
          updateOverallProgressUI();
        } catch {}
      };
    }

    if (typeof finishMockExam === 'function') {
      const _origFinishMock = finishMockExam;
      finishMockExam = function() {
        const qs = (mockState && mockState.questions) || [];
        let c = 0;
        qs.forEach((q, i) => {
          const rightIdx = (typeof q.answerIndex === 'number') ? q.answerIndex : (typeof q.correctIndex === 'number' ? q.correctIndex : 0);
          if (mockState.answers[i] === rightIdx) c += 1;
        });
        _origFinishMock();
        if (qs.length) recordQuizProgress(c, qs.length);
      };
    }

    // Track per-question MCQ test clicks inside subject
    document.addEventListener('click', (e) => {
      const opt = e.target && e.target.closest && e.target.closest('.mcq-opt-btn, [data-mcq-choice]');
      if (opt) {
        const isCorrect = opt.classList.contains('bg-emerald-100') || opt.getAttribute('data-correct') === 'true';
        const store = getProgressStore();
        store.totalAnswered = (store.totalAnswered || 0) + 1;
        if (isCorrect) store.totalCorrect = (store.totalCorrect || 0) + 1;
        if (state && state.activeSubjectId) {
          const en = ensureSubProg(store, state.activeSubjectId);
          en.mcqVisited = true;
          en.quizAnswered = (en.quizAnswered || 0) + 1;
          if (isCorrect) en.quizCorrect = (en.quizCorrect || 0) + 1;
        }
        saveProgressStore(store);
        updateOverallProgressUI();
        const sub = (state && state.subjects || []).find(x => x.id === state.activeSubjectId);
        if (sub) updateActiveSubjectProgressUI(sub);
      }
    });

    setTimeout(updateOverallProgressUI, 600);

  
    // =========================================================================
    // POLISH SUITE: Reading Mode + Mock Report Export + Flashcard Images
    // =========================================================================
    const FONT_KEY = 'nursing_reading_font_v1';
    const READING_KEY = 'nursing_reading_mode_v1';
    const CUSTOM_FC_KEY = 'nursing_custom_fc_v1';

    let readingFontSize = Number(localStorage.getItem(FONT_KEY) || 14);
    function applyReadingFont() {
      readingFontSize = Math.max(12, Math.min(22, readingFontSize));
      document.documentElement.style.setProperty('--reading-font-size', readingFontSize + 'px');
      const lbl = document.getElementById('reading-font-label');
      if (lbl) lbl.textContent = readingFontSize + 'px';
      try { localStorage.setItem(FONT_KEY, String(readingFontSize)); } catch {}
    }
    document.getElementById('btn-font-inc')?.addEventListener('click', () => { readingFontSize += 1; applyReadingFont(); });
    document.getElementById('btn-font-dec')?.addEventListener('click', () => { readingFontSize -= 1; applyReadingFont(); });

    function applyReadingMode(enabled) {
      document.body.classList.toggle('reading-mode-active', !!enabled);
      const lbl = document.getElementById('reading-mode-label');
      if (lbl) lbl.textContent = enabled ? 'إيقاف وضع القراءة' : 'وضع القراءة المريح';
      try { localStorage.setItem(READING_KEY, enabled ? '1' : '0'); } catch {}
    }
    document.getElementById('btn-toggle-reading-mode')?.addEventListener('click', () => {
      applyReadingMode(!document.body.classList.contains('reading-mode-active'));
    });
    applyReadingFont();
    if (localStorage.getItem(READING_KEY) === '1') applyReadingMode(true);

    // Mock Exam Result Export (Print/PDF + Copy/Share)
    let lastMockSummaryText = '';
    let lastMockReportHtml = '';
    if (typeof finishMockExam === 'function') {
      const _prevFinish = finishMockExam;
      finishMockExam = function() {
        const qs = (mockState && mockState.questions) || [];
        let c = 0;
        const wrongs = [];
        qs.forEach((q, i) => {
          const picked = mockState.answers[i];
          const rightIdx = (typeof q.answerIndex === 'number') ? q.answerIndex : (typeof q.correctIndex === 'number' ? q.correctIndex : 0);
          if (picked === rightIdx) c += 1;
          else wrongs.push({ q, picked, rightIdx });
        });
        const pct = qs.length ? Math.round((c / qs.length) * 100) : 0;
        const scope = mockState.scopeLabel || 'اختبار تجريبي';
        lastMockSummaryText = `نتيجتي في الاختبار التجريبي (${scope}): ${pct}% (${c} من ${qs.length}) — تطبيق طلبة كلية التمريض`;
        lastMockReportHtml = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير الاختبار التجريبي</title>
          <style>body{font-family:Tahoma,Arial,sans-serif;padding:24px;color:#0f172a;max-width:720px;margin:auto}h1{font-size:20px;color:#0d9488}
          .score{background:#f0fdfa;border:1px solid #99f6e4;border-radius:12px;padding:16px;text-align:center;margin:16px 0}
          .err{border:1px solid #e2e8f0;border-radius:10px;padding:12px;margin:10px 0;font-size:13px}.bad{color:#e11d48}.ok{color:#047857;font-weight:bold}</style>
          </head><body><h1>تقرير نتيجة الاختبار التجريبي — طلبة كلية التمريض</h1>
          <div class="score"><div style="font-size:32px;font-weight:bold">${pct}%</div><div>الإجابات الصحيحة: ${c} من ${qs.length} — ${escapeHtml(scope)}</div></div>
          <h3>مراجعة الأخطاء (${wrongs.length})</h3>
          ${wrongs.length ? wrongs.map(w => `<div class="err"><div><strong>${escapeHtml(cleanQuestionText(w.q.question))}</strong></div>
            <div class="bad">إجابتك: ${w.picked !== undefined ? escapeHtml(w.q.options[w.picked] || '') : 'لم تُجب'}</div>
            <div class="ok">الصحيحة: ${escapeHtml(w.q.options[w.rightIdx] || '')} ${w.q.page ? `(صفحة ${w.q.page})` : ''}</div></div>`).join('')
            : '<p>علامة كاملة! لا توجد أخطاء.</p>'}
          <script>window.print();<\/script>


</body></html>`;

        _prevFinish();

        const resBox = document.getElementById('mock-result-box');
        if (resBox && !document.getElementById('mock-export-bar')) {
          const bar = document.createElement('div');
          bar.id = 'mock-export-bar';
          bar.className = 'grid grid-cols-2 gap-2 pt-1';
          bar.innerHTML = `
            <button id="btn-export-mock-pdf" type="button" class="py-2 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-extrabold">حفظ التقرير (PDF / طباعة)</button>
            <button id="btn-share-mock-res" type="button" class="py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-extrabold">مشاركة / نسخ النتيجة</button>
          `;
          resBox.appendChild(bar);
          document.getElementById('btn-export-mock-pdf')?.addEventListener('click', () => {
            const w = window.open('', '_blank');
            if (w) { w.document.write(lastMockReportHtml); w.document.close(); }
            else if (typeof showToast === 'function') showToast('يرجى السماح بالنوافذ المنبثقة لطباعة التقرير');
          });
          document.getElementById('btn-share-mock-res')?.addEventListener('click', async () => {
            if (navigator.share) {
              try { await navigator.share({ title: 'نتيجة الاختبار التجريبي', text: lastMockSummaryText }); return; } catch {}
            }
            try {
              await navigator.clipboard.writeText(lastMockSummaryText);
              if (typeof showToast === 'function') showToast('تم نسخ النتيجة لمشاركتها مع زملائك ✓');
            } catch {
              if (typeof showToast === 'function') showToast(lastMockSummaryText);
            }
          });
        }
      };
    }

    // Custom Flashcards with Image URL Support
    function getCustomFlashcards() {
      try { return JSON.parse(localStorage.getItem(CUSTOM_FC_KEY) || '[]'); } catch { return []; }
    }
    function saveCustomFlashcards(arr) {
      try { localStorage.setItem(CUSTOM_FC_KEY, JSON.stringify(arr)); } catch {}
    }
    if (typeof loadFlashcards === 'function') {
      const _origLoadFc = loadFlashcards;
      loadFlashcards = function() {
        _origLoadFc();
        const custom = getCustomFlashcards();
        if (custom.length && Array.isArray(fcDeck)) {
          fcDeck = [...custom, ...fcDeck];
          fcIdx = 0;
          if (typeof renderFlashcard === 'function') renderFlashcard();
        }
      };
    }
    if (typeof renderFlashcard === 'function') {
      const _origRfImg = renderFlashcard;
      renderFlashcard = function() {
        _origRfImg();
        const imgEl = document.getElementById('fc-card-img');
        if (!imgEl || !Array.isArray(fcDeck) || !fcDeck.length) return;
        const card = fcDeck[fcIdx];
        if (card && card.imageUrl) {
          imgEl.src = card.imageUrl;
          imgEl.classList.remove('hidden');
        } else {
          imgEl.src = '';
          imgEl.classList.add('hidden');
        }
      };
    }
    document.getElementById('btn-toggle-custom-fc')?.addEventListener('click', () => {
      document.getElementById('custom-fc-form')?.classList.toggle('hidden');
    });
    document.getElementById('btn-cancel-custom-fc')?.addEventListener('click', () => {
      document.getElementById('custom-fc-form')?.classList.add('hidden');
    });
    document.getElementById('custom-fc-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = (document.getElementById('custom-fc-q')?.value || '').trim();
      const a = (document.getElementById('custom-fc-a')?.value || '').trim();
      const imageUrl = (document.getElementById('custom-fc-img')?.value || '').trim();
      if (!q || !a) return;
      const custom = getCustomFlashcards();
      custom.unshift({ q, a, front: q, back: a, page: 'بطاقة مخصصة', imageUrl });
      saveCustomFlashcards(custom);
      e.target.reset();
      document.getElementById('custom-fc-form')?.classList.add('hidden');
      if (typeof loadFlashcards === 'function') loadFlashcards();
      if (typeof showToast === 'function') showToast('تمت إضافة البطاقة التعليمية بنجاح ✓');
    });

  
    // Dedicated Notifications View Navigation
    function showStudentNotifsView() {
      ['view-courses', 'view-tools', 'view-designer'].forEach(id => document.getElementById(id)?.classList.add('hidden'));
      document.getElementById('view-notifications')?.classList.remove('hidden');
      ['btn-nav-courses', 'btn-nav-tools', 'btn-nav-designer'].forEach(id => {
        const b = document.getElementById(id);
        if (b) { b.classList.remove('bg-white', 'text-teal-700', 'shadow-sm'); b.classList.add('text-slate-600'); }
      });
      const nb = document.getElementById('btn-nav-notifs');
      if (nb) { nb.classList.add('bg-white', 'text-teal-700', 'shadow-sm'); nb.classList.remove('text-slate-600'); }
      localStorage.setItem(NOTIF_SEEN_KEY, String(Date.now()));
      if (typeof updateNotifBtnState === 'function') updateNotifBtnState();
      if (typeof renderNotificationsFeed === 'function') renderNotificationsFeed();
      if (window.lucide) lucide.createIcons();
    }
    function hideStudentNotifsView() {
      document.getElementById('view-notifications')?.classList.add('hidden');
      const nb = document.getElementById('btn-nav-notifs');
      if (nb) { nb.classList.remove('bg-white', 'text-teal-700', 'shadow-sm'); nb.classList.add('text-slate-600'); }
    }
    document.getElementById('btn-nav-notifs')?.addEventListener('click', showStudentNotifsView);
    ['btn-nav-courses', 'btn-nav-tools', 'btn-nav-designer'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', hideStudentNotifsView);
    });

  
    // =========================================================================
    // APP UI ZOOM LOCK + CONTENT-ONLY ZOOM INSIDE SUBJECTS
    // =========================================================================
    (function initScopedSubjectZoom() {
      const ZOOM_KEY = 'nursing_subject_zoom_v1';
      const MIN_ZOOM = 0.8;
      const MAX_ZOOM = 2.2;
      const ZOOM_SELECTORS = '#sub-view-summary, #sub-view-qa, #file-preview-box, #sub-view-mcq';

      let subjectZoom = Number(localStorage.getItem(ZOOM_KEY) || 1);
      if (Number.isNaN(subjectZoom) || subjectZoom < MIN_ZOOM || subjectZoom > MAX_ZOOM) subjectZoom = 1;

      function applySubjectZoom(save) {
        subjectZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(subjectZoom * 100) / 100));
        document.querySelectorAll(ZOOM_SELECTORS).forEach(el => {
          el.classList.add('subject-zoom-zone');
          el.style.setProperty('--subject-zoom', String(subjectZoom));
          // Scale readable text inside subject smoothly without zooming app chrome
          el.style.zoom = (window.CSS && CSS.supports && CSS.supports('zoom', '1')) ? String(subjectZoom) : '';
        });
        const lbl = document.getElementById('btn-zoom-reset');
        if (lbl) lbl.textContent = Math.round(subjectZoom * 100) + '%';
        if (save) {
          try { localStorage.setItem(ZOOM_KEY, String(subjectZoom)); } catch {}
        }
      }

      document.getElementById('btn-zoom-in')?.addEventListener('click', () => {
        subjectZoom += 0.1;
        applySubjectZoom(true);
      });
      document.getElementById('btn-zoom-out')?.addEventListener('click', () => {
        subjectZoom -= 0.1;
        applySubjectZoom(true);
      });
      document.getElementById('btn-zoom-reset')?.addEventListener('click', () => {
        subjectZoom = 1;
        applySubjectZoom(true);
      });

      // Helper: distance between two touch points
      function touchDist(t1, t2) {
        const dx = t1.clientX - t2.clientX;
        const dy = t1.clientY - t2.clientY;
        return Math.hypot(dx, dy);
      }

      let pinchStartDist = 0;
      let pinchStartZoom = 1;
      let pinchingInsideSubject = false;

      // Global block for Safari gesture zoom & app-wide pinch zoom
      ['gesturestart', 'gesturechange', 'gestureend'].forEach(evt => {
        document.addEventListener(evt, e => e.preventDefault(), { passive: false });
      });

      // Block double-tap zoom on UI chrome
      let lastTouchEnd = 0;
      document.addEventListener('touchend', e => {
        const insideSubject = e.target && e.target.closest && e.target.closest(ZOOM_SELECTORS);
        if (insideSubject) return;
        const now = Date.now();
        if (now - lastTouchEnd <= 300) {
          e.preventDefault();
        }
        lastTouchEnd = now;
      }, { passive: false });

      document.addEventListener('touchstart', e => {
        if (e.touches && e.touches.length >= 2) {
          const insideSubject = e.target && e.target.closest && e.target.closest(ZOOM_SELECTORS);
          if (insideSubject) {
            pinchingInsideSubject = true;
            pinchStartDist = touchDist(e.touches[0], e.touches[1]);
            pinchStartZoom = subjectZoom;
          } else {
            pinchingInsideSubject = false;
          }
        }
      }, { passive: true });

      document.addEventListener('touchmove', e => {
        if (e.touches && e.touches.length >= 2) {
          e.preventDefault(); // Always prevent outer app UI zoom
          if (pinchingInsideSubject && pinchStartDist > 0) {
            const dist = touchDist(e.touches[0], e.touches[1]);
            const scale = dist / pinchStartDist;
            subjectZoom = pinchStartZoom * scale;
            applySubjectZoom(false);
          }
        }
      }, { passive: false });

      document.addEventListener('touchend', e => {
        if (pinchingInsideSubject && (!e.touches || e.touches.length < 2)) {
          pinchingInsideSubject = false;
          pinchStartDist = 0;
          applySubjectZoom(true);
        }
      }, { passive: true });

      // Block Ctrl/Cmd + wheel & keyboard zoom on UI; redirect Ctrl+wheel inside subject to content zoom
      document.addEventListener('wheel', e => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          const insideSubject = e.target && e.target.closest && e.target.closest(ZOOM_SELECTORS);
          if (insideSubject) {
            subjectZoom += (e.deltaY < 0 ? 0.1 : -0.1);
            applySubjectZoom(true);
          }
        }
      }, { passive: false });

      document.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '-' || e.key === '=' || e.key === '0')) {
          e.preventDefault();
        }
      });

      applySubjectZoom(false);
      // Re-apply when active subject panel refreshes
      if (typeof renderActiveSubjectPanel === 'function') {
        const _origRenderZoom = renderActiveSubjectPanel;
        renderActiveSubjectPanel = function() {
          _origRenderZoom();
          applySubjectZoom(false);
        };
      }
    })();

  
    // =========================================================================
    // OFFLINE SUBJECT SAVER (Save/Remove active subject locally for offline use)
    // =========================================================================
    (function initOfflineSubjectSaver() {
      const OFFLINE_KEY = 'nursing_offline_subjects_v1';

      function getOfflineMap() {
        try { return JSON.parse(localStorage.getItem(OFFLINE_KEY) || '{}'); } catch { return {}; }
      }
      function saveOfflineMap(map) {
        try { localStorage.setItem(OFFLINE_KEY, JSON.stringify(map)); return true; }
        catch { return false; }
      }
      function getActiveSub() {
        return (state && state.subjects || []).find(x => x.id === state.activeSubjectId) || null;
      }
      function updateOfflineBtnUI() {
        const btn = document.getElementById('btn-save-subject-offline');
        const lbl = document.getElementById('offline-save-label');
        const sub = getActiveSub();
        if (!btn || !lbl) return;
        const map = getOfflineMap();
        const saved = !!(sub && map[sub.id]);
        if (saved) {
          btn.className = 'px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 font-extrabold flex items-center gap-1';
          lbl.textContent = 'محفوظة دون إنترنت ✓';
        } else {
          btn.className = 'px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-extrabold flex items-center gap-1';
          lbl.textContent = 'حفظ دون إنترنت';
        }
      }

      document.getElementById('btn-save-subject-offline')?.addEventListener('click', () => {
        const sub = getActiveSub();
        if (!sub || !sub.id) return;
        const map = getOfflineMap();
        if (map[sub.id]) {
          delete map[sub.id];
          saveOfflineMap(map);
          updateOfflineBtnUI();
          if (typeof showToast === 'function') showToast('تمت إزالة المادة من الحفظ دون إنترنت');
        } else {
          map[sub.id] = { ...sub, savedOfflineAt: Date.now() };
          const ok = saveOfflineMap(map);
          if (ok) {
            updateOfflineBtnUI();
            if (typeof showToast === 'function') showToast('تم حفظ المادة لقراءتها دون إنترنت ✓');
          } else {
            if (typeof showToast === 'function') showToast('المساحة المحلية ممتلئة، احذف مادة محفوظة قديمة ثم أعد المحاولة');
          }
        }
      });

      // Merge any offline-saved subject contents if local state misses pages/data
      function hydrateOfflineSubjects() {
        const map = getOfflineMap();
        if (!state || !Array.isArray(state.subjects)) return;
        state.subjects.forEach(s => {
          const off = map[s.id];
          if (off && (!s.pages || !s.pages.length) && Array.isArray(off.pages) && off.pages.length) {
            s.pages = off.pages;
          }
          if (off && !s.mcqs && off.mcqs) s.mcqs = off.mcqs;
        });
      }

      if (typeof renderActiveSubjectPanel === 'function') {
        const _origRenderOff = renderActiveSubjectPanel;
        renderActiveSubjectPanel = function() {
          hydrateOfflineSubjects();
          _origRenderOff();
          updateOfflineBtnUI();
        };
      }
      setTimeout(() => { hydrateOfflineSubjects(); updateOfflineBtnUI(); }, 900);
    })();

  
    // =========================================================================
    // VERTICAL THREE-DOTS NAVIGATION MENU
    // =========================================================================
    (function initVerticalNavMenu() {
      const toggleBtn = document.getElementById('btn-nav-menu-toggle');
      const menu = document.getElementById('student-nav-menu');
      const wrapper = document.getElementById('nav-menu-wrapper');
      const navIds = ['btn-nav-courses', 'btn-nav-tools', 'btn-nav-designer'];

      function setMenuOpen(open) {
        if (!menu || !toggleBtn) return;
        menu.classList.toggle('hidden', !open);
        toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }

      function highlightActiveMenuBtn(activeId) {
        navIds.forEach(id => {
          const b = document.getElementById(id);
          if (!b) return;
          if (id === activeId) {
            b.className = 'relative w-full px-3 py-2.5 rounded-xl text-sm font-bold transition flex items-center justify-start gap-2.5 bg-teal-50 text-teal-700';
          } else {
            b.className = 'relative w-full px-3 py-2.5 rounded-xl text-sm font-bold transition flex items-center justify-start gap-2.5 text-slate-700 hover:bg-slate-100';
          }
        });
      }

      toggleBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        setMenuOpen(menu.classList.contains('hidden'));
      });

      navIds.forEach(id => {
        document.getElementById(id)?.addEventListener('click', () => {
          setMenuOpen(false);
          setTimeout(() => highlightActiveMenuBtn(id), 10);
        });
      });

      // Close menu when tapping anywhere outside
      document.addEventListener('click', (e) => {
        if (wrapper && !wrapper.contains(e.target)) setMenuOpen(false);
      });



      // Override renderNavigation styling cleanly for vertical menu look
      if (typeof renderNavigation === 'function') {
        const _origRenderNav = renderNavigation;
        renderNavigation = function() {
          _origRenderNav();
          const map = { courses: 'btn-nav-courses', tools: 'btn-nav-tools', designer: 'btn-nav-designer', notifs: 'btn-nav-notifs' };
          highlightActiveMenuBtn(map[state.view] || 'btn-nav-courses');
        };
      }
      if (window.lucide) lucide.createIcons();
    })();

  
    // =========================================================================
    // ENGAGEMENT SUITE: Streak + Per-Device Auto Daily Quiz + Wrong Bank + Welcome
    // =========================================================================
    (function initEngagementSuite() {
      const STREAK_KEY = 'nursing_streak_v1';
      const WRONG_KEY = 'nursing_wrong_bank_v1';
      const WELCOME_KEY = 'nursing_welcome_shown_codes_v1';

      // Built-in auto nursing question bank (used automatically if no unlocked MCQs exist yet)
      const BUILTIN_NURSING_BANK = [
        { question: 'ما هو المعدل الطبيعي لنبض القلب لدى البالغين في حالة الراحة؟', options: ['60 إلى 100 نبضة/دقيقة', '30 إلى 50 نبضة/دقيقة', '110 إلى 140 نبضة/دقيقة', '150 إلى 180 نبضة/دقيقة'], answerIndex: 0, source: 'أساسيات التمريض (توليد تلقائي)' },
        { question: 'ما هو المعدل الطبيعي لعدد مرات التنفس لدى البالغين؟', options: ['4 إلى 8 مرات/دقيقة', '12 إلى 20 مرة/دقيقة', '28 إلى 36 مرة/دقيقة', '40 إلى 50 مرة/دقيقة'], answerIndex: 1, source: 'أساسيات التمريض (توليد تلقائي)' },
        { question: 'ما هي أول خطوة في التسلسل التمريضي (Nursing Process)؟', options: ['التقييم (Assessment)', 'التنفيذ (Implementation)', 'التقويم (Evaluation)', 'التخطيط (Planning)'], answerIndex: 0, source: 'أساسيات التمريض (توليد تلقائي)' },
        { question: 'ما هو مستوى الأكسجة الطبيعية في الدم (SpO2) على هواء الغرفة؟', options: ['75% إلى 82%', '85% إلى 90%', '95% إلى 100%', '60% إلى 70%'], answerIndex: 2, source: 'العناية المركزة (توليد تلقائي)' },
        { question: 'أي وضعية تُفضّل لمريض يعاني من ضيق نفس شديد (Dyspnea)؟', options: ['وضعية الاستلقاء الظهري المسطح', 'وضعية فاولر العالية (High Fowler’s)', 'وضعية ترندلنبرغ', 'وضعية الاستلقاء البطني'], answerIndex: 1, source: 'التمريض الباطني (توليد تلقائي)' },
        { question: 'ما هي القيمة الطبيعية لغلوكوز الدم الصيامي (mg/dL)؟', options: ['70 إلى 100 mg/dL', '150 إلى 200 mg/dL', '30 إلى 50 mg/dL', '220 إلى 260 mg/dL'], answerIndex: 0, source: 'التمريض الباطني (توليد تلقائي)' },
        { question: 'أي عرق يُعد الأكثر شيوعاً لسحب الدم الوريدي؟', options: ['الوريد الزندي الأوسط (Median cubital)', 'الوريد الوداجي الداخلي', 'الوريد الفخذي', 'الوريد الصافن الكبير'], answerIndex: 0, source: 'المهارات العملية (توليد تلقائي)' },
        { question: 'ما هو المعدل الطبيعي لدرجة حرارة الجسم عن طريق الفم؟', options: ['34.0 إلى 35.0°C', '36.5 إلى 37.5°C', '38.5 إلى 39.5°C', '40.0 إلى 41.0°C'], answerIndex: 1, source: 'أساسيات التمريض (توليد تلقائي)' },
        { question: 'ما هو أول إجراء عند ملاحظة تفاعل تحسسي شديد أثناء نقل الدم؟', options: ['إيقاف نقل الدم فوراً', 'زيادة سرعة التسريب', 'إعطاء مسكن ألم فقط', 'إخبار المريض بالانتظار ساعة'], answerIndex: 0, source: 'التمريض الجراحي (توليد تلقائي)' },
        { question: 'ما هو النطاق الطبيعي لقيمة الأس الهيدروجيني (pH) في الدم الشرياني؟', options: ['7.00 إلى 7.15', '7.35 إلى 7.45', '7.60 إلى 7.80', '6.80 إلى 6.95'], answerIndex: 1, source: 'العناية المركزة (توليد تلقائي)' },
        { question: 'أي عنصر يُفحص في مقياس غلاسكو للغيبوبة (GCS)؟', options: ['فتح العينين، الاستجابة اللفظية، الاستجابة الحركية', 'ضغط الدم، النبض، الحرارة', 'الوزن، الطول، محيط الرأس', 'لون الجلد، الأكسجة، التنفس'], answerIndex: 0, source: 'الإسعاف والطوارئ (توليد تلقائي)' },
        { question: 'ما المدة الموصى بها لغسل اليدين بالماء والصابون للوقاية من العدوى؟', options: ['ثانيتان فقط', '5 ثوانٍ', '20 ثانية على الأقل', '5 دقائق'], answerIndex: 2, source: 'مكافحة العدوى (توليد تلقائي)' }
      ];

      // 1. Study Streak
      function updateStudyStreak() {
        const today = new Date().toISOString().slice(0, 10);
        const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        let d;
        try { d = JSON.parse(localStorage.getItem(STREAK_KEY) || '{}'); } catch { d = {}; }
        if (d.lastDate !== today) {
          d.count = (d.lastDate === yest) ? ((d.count || 0) + 1) : 1;
          d.lastDate = today;
          try { localStorage.setItem(STREAK_KEY, JSON.stringify(d)); } catch {}
        }
        const badge = document.getElementById('prog-streak-badge');
        if (badge) badge.textContent = `🔥 ${d.count || 1} ${(d.count || 1) === 1 ? 'يوم' : 'أيام متتالية'}`;
      }

      // 2. Wrong Answers Bank
      function getWrongBank() {
        try { return JSON.parse(localStorage.getItem(WRONG_KEY) || '[]'); } catch { return []; }
      }
      function saveWrongBank(arr) {
        try { localStorage.setItem(WRONG_KEY, JSON.stringify(arr.slice(0, 120))); } catch {}
        const cntEl = document.getElementById('wrong-bank-count');
        if (cntEl) cntEl.textContent = String(arr.length);
      }
      function addWrongQuestion(qObj) {
        if (!qObj || !qObj.question) return;
        const arr = getWrongBank();
        if (!arr.some(x => x.question === qObj.question)) {
          arr.unshift({
            question: cleanQuestionText(qObj.question),
            correctText: qObj.correctText || '',
            page: qObj.page || '',
            subjectName: qObj.subjectName || '',
            addedAt: Date.now()
          });
          saveWrongBank(arr);
        }
      }
      function renderWrongBank() {
        const list = document.getElementById('wrong-bank-list');
        if (!list) return;
        const arr = getWrongBank();
        if (!arr.length) {
          list.innerHTML = '<p class="text-center text-slate-400 py-6 font-bold">ممتاز! لا توجد أخطاء مسجّلة في بنك أخطائك حالياً 🎉</p>';
          return;
        }
        list.innerHTML = arr.map((w, idx) => `
          <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div class="flex items-start justify-between gap-2">
              <div class="font-extrabold text-slate-900 leading-relaxed">${escapeHtml(cleanQuestionText(w.question))}</div>
              <button type="button" data-wrong-del="${idx}" class="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold shrink-0">تم إتقانها ✓</button>
            </div>
            ${w.correctText ? `<div class="text-emerald-700 font-bold">الإجابة الصحيحة: ${escapeHtml(w.correctText)}</div>` : ''}
            ${(w.subjectName || w.page) ? `<div class="text-[10px] text-slate-500">${escapeHtml(w.subjectName || '')} ${w.page ? `— صفحة ${escapeHtml(String(w.page))}` : ''}</div>` : ''}
          </div>
        `).join('');
        list.querySelectorAll('[data-wrong-del]').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.getAttribute('data-wrong-del'));
            const cur = getWrongBank();
            cur.splice(idx, 1);
            saveWrongBank(cur);
            renderWrongBank();
          });
        });
      }

      document.getElementById('btn-open-wrong-bank')?.addEventListener('click', () => {
        renderWrongBank();
        document.getElementById('wrong-bank-modal')?.classList.remove('hidden');
      });
      document.getElementById('btn-close-wrong-bank')?.addEventListener('click', () => {
        document.getElementById('wrong-bank-modal')?.classList.add('hidden');
      });
      document.getElementById('btn-clear-wrong-bank')?.addEventListener('click', () => {
        saveWrongBank([]);
        renderWrongBank();
      });

      // Hook Mock Exam to automatically save wrong answers
      if (typeof finishMockExam === 'function') {
        const _origFinishW = finishMockExam;
        finishMockExam = function() {
          try {
            const qs = (mockState && mockState.questions) || [];
            qs.forEach((q, i) => {
              const picked = mockState.answers[i];
              const rIdx = (typeof q.answerIndex === 'number') ? q.answerIndex : (typeof q.correctIndex === 'number' ? q.correctIndex : 0);
              if (picked !== rIdx) {
                addWrongQuestion({
                  question: cleanQuestionText(q.question),
                  correctText: (q.options && q.options[rIdx]) || '',
                  page: q.page || '',
                  subjectName: q.subjectName || ''
                });
              }
            });
          } catch {}
          _origFinishW();
        };
      }

      // 3. Per-Device Auto-Generated Daily Quick Quiz (differs across every copy/device!)
      function getDeviceSeedHash(str) {
        let h = 2166136261;
        for (let i = 0; i < str.length; i++) {
          h ^= str.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        return Math.abs(h);
      }
      function getStudentAccountYear() {
        try {
          const p = JSON.parse(localStorage.getItem('nursing_student_profile_v1') || 'null');
          if (p && p.year && Number(p.year) >= 1 && Number(p.year) <= 4) return Number(p.year);
        } catch {}
        try { if (typeof state !== 'undefined' && state.selectedYear) return Number(state.selectedYear); } catch {}
        return 1;
      }
      function getDailyQuizPool() {
        const stuYear = getStudentAccountYear();
        let pool = [];
        try {
          const allSubs = (typeof state !== 'undefined' && Array.isArray(state.subjects)) ? state.subjects : [];
          const yearSubs = allSubs.filter(s => Number(s.year) === stuYear);
          if (typeof collectQuestionsFromSubjects === 'function' && yearSubs.length) {
            pool = collectQuestionsFromSubjects(yearSubs).map((q, idx) => ({
              _uid: `${q.subjectId || q.subjectName || 's'}_${(q.question || '').slice(0, 40)}_${idx}`,
              question: cleanQuestionText(q.question),
              options: q.options,
              answerIndex: (typeof q.answerIndex === 'number') ? q.answerIndex : (typeof q.correctIndex === 'number' ? q.correctIndex : 0),
              source: `${q.subjectName || 'مادة'} (السنة ${stuYear})${q.page ? ' — صفحة ' + q.page : ''}`
            }));
          }
        } catch {}
        // Deduplicate & exclude previously seen questions until pool exhausted
        if (pool.length) {
          const seenKey = 'nursing_daily_seen_v1_y' + stuYear;
          let seen = [];
          try { seen = JSON.parse(localStorage.getItem(seenKey) || '[]') || []; } catch { seen = []; }
          const seenSet = new Set(seen);
          let unseen = pool.filter(q => !seenSet.has(q._uid));
          if (!unseen.length) {
            seen = [];
            try { localStorage.setItem(seenKey, '[]'); } catch {}
            unseen = pool;
          }
          return unseen;
        }
        return BUILTIN_NURSING_BANK;
      }
      let extraDailyOffset = 0;
      function renderDailyQuiz() {
        const qEl = document.getElementById('daily-quiz-question');
        const optsEl = document.getElementById('daily-quiz-options');
        const srcEl = document.getElementById('daily-quiz-source');
        const fbEl = document.getElementById('daily-quiz-feedback');
        if (!qEl || !optsEl) return;

        const pool = getDailyQuizPool();
        const devId = localStorage.getItem('nursing_device_id_v1') || (() => {
          const id = 'd_' + Math.random().toString(36).slice(2, 10);
          try { localStorage.setItem('nursing_device_id_v1', id); } catch {}
          return id;
        })();
        const today = new Date().toISOString().slice(0, 10);
        const seed = getDeviceSeedHash(devId + '|' + today) + extraDailyOffset;
        const item = pool[seed % pool.length];
        if (!item) return;

        qEl.textContent = cleanQuestionText(item.question);
        if (srcEl) srcEl.textContent = item.source || 'توليد تلقائي لنسختك';
        if (fbEl) { fbEl.classList.add('hidden'); fbEl.textContent = ''; }

        optsEl.innerHTML = (item.options || []).map((opt, idx) => `
          <button type="button" data-dq-opt="${idx}" class="text-right px-3 py-2 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 text-xs font-bold text-slate-800 transition">
            ${escapeHtml(opt)}
          </button>
        `).join('');

        optsEl.querySelectorAll('[data-dq-opt]').forEach(btn => {
          btn.addEventListener('click', () => {
            const picked = Number(btn.getAttribute('data-dq-opt'));
            const ok = picked === item.answerIndex;
            optsEl.querySelectorAll('[data-dq-opt]').forEach((b, bi) => {
              b.disabled = true;
              if (bi === item.answerIndex) b.className = 'text-right px-3 py-2 rounded-xl bg-emerald-100 border border-emerald-400 text-xs font-extrabold text-emerald-900';
              else if (bi === picked) b.className = 'text-right px-3 py-2 rounded-xl bg-rose-100 border border-rose-400 text-xs font-extrabold text-rose-900';
            });
            if (fbEl) {
              fbEl.classList.remove('hidden');
              if (ok) {
                fbEl.className = 'text-[11px] font-extrabold rounded-xl px-3 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800';
                fbEl.textContent = 'إجابة صحيحة! أحسنت، استمر على سلسلتك اليومية 🔥';
              } else {
                fbEl.className = 'text-[11px] font-extrabold rounded-xl px-3 py-2 bg-rose-50 border border-rose-200 text-rose-800';
                fbEl.textContent = `إجابة خاطئة — الصحيحة: ${item.options[item.answerIndex] || ''} (أُضيف السؤال لبنك أخطائك)`;
                addWrongQuestion({ question: item.question, correctText: item.options[item.answerIndex] || '', subjectName: item.source });
              }
            }
          });
        });
      }
      document.getElementById('btn-daily-quiz-shuffle')?.addEventListener('click', () => {
        extraDailyOffset += 1;
        renderDailyQuiz();
      });

      // 4. Welcome Modal when a new subscription code is activated
      function checkWelcomeModal() {
        const banner = document.getElementById('student-subscription-banner');
        if (!banner || banner.classList.contains('hidden')) return;
        const txt = (banner.innerText || '').trim().slice(0, 220);
        if (!txt) return;
        let seen;
        try { seen = JSON.parse(localStorage.getItem(WELCOME_KEY) || '[]'); } catch { seen = []; }
        const sig = String(getDeviceSeedHash(txt));
        if (!seen.includes(sig)) {
          seen.push(sig);
          try { localStorage.setItem(WELCOME_KEY, JSON.stringify(seen.slice(-20))); } catch {}
          const det = document.getElementById('welcome-activate-details');
          if (det) det.textContent = txt.replace(/\n+/g, ' — ');
          document.getElementById('welcome-activate-modal')?.classList.remove('hidden');
        }
      }
      document.getElementById('btn-close-welcome-activate')?.addEventListener('click', () => {
        document.getElementById('welcome-activate-modal')?.classList.add('hidden');
      });

      // Init all
      updateStudyStreak();
      saveWrongBank(getWrongBank());
      setTimeout(() => { renderDailyQuiz(); checkWelcomeModal(); }, 900);
      const subBanner = document.getElementById('student-subscription-banner');
      if (subBanner && window.MutationObserver) {
        new MutationObserver(() => checkWelcomeModal()).observe(subBanner, { attributes: true, attributeFilter: ['class'] });
      }
    })();

  
    // Delegated handlers for modals placed at end of <body> (safe regardless of parse order)
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t) return;
      if (t.closest && t.closest('#btn-close-wrong-bank')) {
        document.getElementById('wrong-bank-modal')?.classList.add('hidden');
      } else if (t.id === 'wrong-bank-modal') {
        document.getElementById('wrong-bank-modal')?.classList.add('hidden');
      } else if (t.closest && t.closest('#btn-close-welcome-activate')) {
        document.getElementById('welcome-activate-modal')?.classList.add('hidden');
      } else if (t.id === 'welcome-activate-modal') {
        document.getElementById('welcome-activate-modal')?.classList.add('hidden');
      } else if (t.closest && t.closest('#btn-clear-wrong-bank')) {
        try { localStorage.setItem('nursing_wrong_bank_v1', '[]');
        try {
          if (typeof firestoreDb !== 'undefined' && firestoreDb && qObj && qObj.question) {
            const qClean = String(qObj.question).trim().slice(0, 180);
            const qId = 'q_' + btoa(unescape(encodeURIComponent(qClean))).replace(/[^a-zA-Z0-9]/g, '').slice(0, 36);
            if (qId.length > 4) {
              firestoreDb.collection('hardest_questions').doc(qId).set({
                question: qClean,
                subjectName: qObj.subjectName || '',
                wrongCount: firebase.firestore.FieldValue.increment(1),
                updatedAt: Date.now()
              }, { merge: true }).catch(() => {});
            }
          }
        } catch {} } catch {}
        const cntEl = document.getElementById('wrong-bank-count');
        if (cntEl) cntEl.textContent = '0';
        const list = document.getElementById('wrong-bank-list');
        if (list) list.innerHTML = '<p class="text-center text-slate-400 py-6 font-bold">ممتاز! لا توجد أخطاء مسجّلة في بنك أخطائك حالياً 🎉</p>';
      }
    });

  
    // =========================================================================
    // WEEKLY PROGRESS RANKS (Bronze, Silver, Gold, Platinum, Diamond)
    // =========================================================================
    (function initWeeklyRanks() {
      const RANK_KEY = 'nursing_rank_15d_v2';
      const FIFTEEN_DAYS_MS = 15 * 24 * 60 * 60 * 1000;
      const TIERS = [
        { key: 'starter',  name: 'مبتدئ 🌱',   min: 0,   max: 49,     cls: 'bg-slate-100 text-slate-700 border-slate-200' },
        { key: 'bronze',   name: 'برونزي 🥉',  min: 50,  max: 99,     cls: 'bg-orange-50 text-amber-800 border-amber-300' },
        { key: 'silver',   name: 'فضي 🥈',     min: 100, max: 149,    cls: 'bg-slate-50 text-slate-700 border-slate-400' },
        { key: 'gold',     name: 'ذهبي 🥇',    min: 150, max: 199,    cls: 'bg-yellow-50 text-yellow-800 border-yellow-400' },
        { key: 'platinum', name: 'بلاتيني 💠', min: 200, max: 249,    cls: 'bg-cyan-50 text-cyan-800 border-cyan-300' },
        { key: 'diamond',  name: 'ماسي 💎',    min: 250, max: 999999, cls: 'bg-indigo-50 text-indigo-800 border-indigo-300' }
      ];

      function getTierInfo(correct) {
        let idx = 0;
        for (let i = 0; i < TIERS.length; i++) {
          if (correct >= TIERS[i].min) idx = i;
        }
        return { cur: TIERS[idx], next: TIERS[idx + 1] || null, idx };
      }

      function getRankStore() {
        const now = Date.now();
        let d;
        try { d = JSON.parse(localStorage.getItem(RANK_KEY) || '{}'); } catch { d = {}; }
        if (!d.startedAt || typeof d.correct !== 'number') {
          d = { correct: 0, tierKey: 'starter', startedAt: now, expiresAt: now + FIFTEEN_DAYS_MS };
          saveRankStore(d);
        }
        // If 15 days expired, drop back ONLY 2 rank tiers (never below starter) and start a fresh 15-day cycle
        if (now >= d.expiresAt) {
          const curInfo = getTierInfo(d.correct || 0);
          const newIdx = Math.max(0, curInfo.idx - 2);
          const newTier = TIERS[newIdx];
          d.correct = newTier.min;
          d.tierKey = newTier.key;
          d.startedAt = now;
          d.expiresAt = now + FIFTEEN_DAYS_MS;
          saveRankStore(d);
          // Sync dropped rank points to Firestore leaderboard using primary profile name
          try {
            if (typeof firestoreDb !== 'undefined' && firestoreDb) {
              const devId = localStorage.getItem('nursing_device_id_v1');
              const wk = (() => {
                const x = new Date();
                const mon = new Date(x);
                mon.setDate(x.getDate() - ((x.getDay() + 6) % 7));
                return mon.toISOString().slice(0, 10);
              })();
              let dispName = '';
              try {
                const sp = JSON.parse(localStorage.getItem('nursing_student_profile_v1') || 'null');
                if (sp && sp.fullName) dispName = `${sp.fullName} - س${sp.year || 1}`.slice(0, 32);
              } catch {}
              if (devId) {
                const payload = { weekId: wk, deviceId: devId, correct: d.correct, updatedAt: now };
                if (dispName) payload.name = dispName;
                firestoreDb.collection('weekly_leaderboard').doc(`${wk}_${devId}`).set(payload, { merge: true }).catch(() => {});
              }
            }
          } catch {}
          if (typeof showToast === 'function') {
            showToast(`انتهت مدة التصنيف (15 يوماً)! تم إرجاعك رتبتين إلى (${newTier.name}) وبدء دورة جديدة.`);
          }
        }
        return d;
      }

      function saveRankStore(d) {
        try { localStorage.setItem(RANK_KEY, JSON.stringify(d)); } catch {}
        // Mirror correct count into legacy key so leaderboard stays synced seamlessly
        try {
          const wk = (() => {
            const x = new Date();
            const mon = new Date(x);
            mon.setDate(x.getDate() - ((x.getDay() + 6) % 7));
            return mon.toISOString().slice(0, 10);
          })();
          localStorage.setItem('nursing_weekly_rank_v1', JSON.stringify({ weekId: wk, correct: d.correct || 0 }));
        } catch {}
      }

      function formatRemaining15d(ms) {
        const rem = Math.max(0, ms);
        const days = Math.floor(rem / 86400000);
        const hrs = Math.floor((rem % 86400000) / 3600000);
        const mins = Math.floor((rem % 3600000) / 60000);
        return `${days} يوم : ${String(hrs).padStart(2,'0')} س : ${String(mins).padStart(2,'0')} د`;
      }

      function renderWeeklyRankUI() {
        const store = getRankStore();
        const c = store.correct || 0;
        const { cur, next } = getTierInfo(c);

        const badge = document.getElementById('weekly-rank-badge');
        const cntEl = document.getElementById('weekly-rank-count');
        const barEl = document.getElementById('weekly-rank-progress-bar');
        const hintEl = document.getElementById('weekly-rank-next-hint');
        const cdEl = document.getElementById('rank-15d-countdown');

        if (badge) {
          badge.textContent = cur.name;
          badge.className = `px-2.5 py-0.5 rounded-full border font-extrabold ${cur.cls}`;
        }
        if (cntEl) cntEl.textContent = `${c} إجابة صحيحة`;
        if (cdEl) cdEl.textContent = formatRemaining15d(store.expiresAt - Date.now());

        if (next) {
          const span = Math.max(1, next.min - cur.min); // 50 questions per tier!
          const pct = Math.min(100, Math.round(((c - cur.min) / span) * 100));
          if (barEl) barEl.style.width = pct + '%';
          if (hintEl) hintEl.textContent = `متبقي ${Math.max(0, next.min - c)} إجابة صحيحة للوصول إلى رتبة ${next.name} (كل تصنيف 50 سؤالاً)`;
        } else {
          if (barEl) barEl.style.width = '100%';
          if (hintEl) hintEl.textContent = 'أنت في أعلى تصنيف (ماسي 💎) — أداء استثنائي!';
        }

        const list = document.getElementById('ranks-tiers-list');
        if (list) {
          list.innerHTML = TIERS.map(t => {
            const active = t.key === cur.key;
            const range = t.max > 10000 ? `${t.min}+ سؤال صحيح` : `${t.min} – ${t.max} سؤال صحيح`;
            return `<div class="p-2.5 rounded-2xl border flex items-center justify-between gap-2 ${active ? 'bg-teal-50 border-teal-400 ring-1 ring-teal-300' : 'bg-slate-50 border-slate-200'}">
              <div class="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 min-w-0">
                <span class="px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold whitespace-nowrap w-fit ${t.cls}">${t.name}</span>
                ${active ? `<span class="text-[10px] font-black text-amber-700 whitespace-nowrap" dir="rtl">${formatRemaining15d(store.expiresAt - Date.now())}</span>` : '<span class="text-[10px] font-bold text-slate-400 whitespace-nowrap">مدة التحدي: 15 يوم</span>'}
              </div>
              <span class="text-[11px] font-bold text-slate-600 whitespace-nowrap shrink-0">${range}</span>
            </div>`;
          }).join('');
        }
      }
      window.renderWeeklyRankUI = renderWeeklyRankUI;

      window.addWeeklyCorrectAnswers = function(delta) {
        const n = Number(delta || 0);
        if (n <= 0) return;
        const store = getRankStore();
        const prevTier = getTierInfo(store.correct || 0).cur.key;
        store.correct = (store.correct || 0) + n;
        const newTier = getTierInfo(store.correct).cur;
        // Fresh 15-day countdown when promoting to a new rank!
        if (newTier.key !== prevTier) {
          const now = Date.now();
          store.tierKey = newTier.key;
          store.startedAt = now;
          store.expiresAt = now + FIFTEEN_DAYS_MS;
          if (typeof showToast === 'function') {
            showToast(`تهانينا! ارتقيت إلى رتبة ${newTier.name} — بدأ مؤقت 15 يوماً جديد!`);
          }
        }
        saveRankStore(store);
        renderWeeklyRankUI();
      };

      // Update countdown label every minute live
      setInterval(() => {
        const cdEl = document.getElementById('rank-15d-countdown');
        if (cdEl) cdEl.textContent = formatRemaining15d(getRankStore().expiresAt - Date.now());
      }, 60000);

      // Hook Mock Exam completion
      if (typeof recordQuizProgress === 'function') {
        const _origRecProg = recordQuizProgress;
        recordQuizProgress = function(correctCount, totalCount) {
          _origRecProg(correctCount, totalCount);
          window.addWeeklyCorrectAnswers(correctCount);
        };
      }

      document.addEventListener('click', (e) => {
        const t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('#btn-open-ranks-pill')) renderWeeklyRankUI();
        const dq = t.closest('[data-dq-opt]');
        if (dq) {
          setTimeout(() => {
            if (dq.classList.contains('bg-emerald-100')) window.addWeeklyCorrectAnswers(1);
          }, 20);
        }
        const opt = t.closest('.mcq-opt-btn, [data-mcq-choice]');
        if (opt && (opt.classList.contains('bg-emerald-100') || opt.getAttribute('data-correct') === 'true')) {
          window.addWeeklyCorrectAnswers(1);
        }
      });

      setTimeout(renderWeeklyRankUI, 700);
    })();

    // =========================================================================
    // PEERS LEADERBOARD (Firestore) + CONSECUTIVE CORRECT STREAK "مبروك!"
    // =========================================================================
    (function initPeersAndStreakCongrats() {
      const PEER_NAME_KEY = 'nursing_peer_display_name_v1';
      const CORRECT_STREAK_KEY = 'nursing_correct_streak_v1';
      const RANK_KEY = 'nursing_weekly_rank_v1';

      function getWeekId() {
        const d = new Date();
        const day = (d.getDay() + 6) % 7;
        const mon = new Date(d);
        mon.setDate(d.getDate() - day);
        return mon.toISOString().slice(0, 10);
      }

      function getTierLabel(c) {
        if (c >= 250) return 'ماسي 💎';
        if (c >= 200) return 'بلاتيني 💠';
        if (c >= 150) return 'ذهبي 🥇';
        if (c >= 100) return 'فضي 🥈';
        if (c >= 50) return 'برونزي 🥉';
        return 'مبتدئ 🌱';
      }

      function getDeviceIdSafe() {
        let id = localStorage.getItem('nursing_device_id_v1');
        if (!id) {
          id = 'd_' + Math.random().toString(36).slice(2, 10);
          try { localStorage.setItem('nursing_device_id_v1', id); } catch {}
        }
        return id;
      }

      window.switchRanksTab = function(tab) {
        const mePanel = document.getElementById('ranks-panel-me');
        const peersPanel = document.getElementById('ranks-panel-peers');
        const meBtn = document.getElementById('tab-rank-me');
        const peersBtn = document.getElementById('tab-rank-peers');
        if (tab === 'peers') {
          mePanel?.classList.add('hidden');
          peersPanel?.classList.remove('hidden');
          if (peersBtn) peersBtn.className = 'py-2 px-3 rounded-xl bg-teal-600 text-white text-xs font-extrabold shadow-sm';
          if (meBtn) meBtn.className = 'py-2 px-3 rounded-xl text-slate-700 hover:bg-slate-200 text-xs font-extrabold';
          // Always use primary registered profile name
          window.loadWeeklyLeaderboard();
        } else {
          peersPanel?.classList.add('hidden');
          mePanel?.classList.remove('hidden');
          if (meBtn) meBtn.className = 'py-2 px-3 rounded-xl bg-teal-600 text-white text-xs font-extrabold shadow-sm';
          if (peersBtn) peersBtn.className = 'py-2 px-3 rounded-xl text-slate-700 hover:bg-slate-200 text-xs font-extrabold';
          if (window.renderWeeklyRankUI) window.renderWeeklyRankUI();
        }
      };

      async function syncMyWeeklyScore() {
        if (!firestoreDb) return;
        const wk = getWeekId();
        const devId = getDeviceIdSafe();
        const name = (localStorage.getItem(PEER_NAME_KEY) || '').trim() || ('طالب ' + devId.slice(-4));
        let correct = 0;
        try {
          const d = JSON.parse(localStorage.getItem(RANK_KEY) || '{}');
          if (d.weekId === wk) correct = d.correct || 0;
        } catch {}
        try {
          await firestoreDb.collection('weekly_leaderboard').doc(`${wk}_${devId}`).set({
            weekId: wk,
            deviceId: devId,
            name: name.slice(0, 24),
            correct: Number(correct || 0),
            updatedAt: Date.now()
          }, { merge: true });
        } catch {}
      }

      window.savePeerDisplayName = async function() {
        const inp = document.getElementById('peer-display-name');
        const val = (inp?.value || '').trim().slice(0, 24);
        if (!val) {
          if (typeof showToast === 'function') showToast('اكتب اسماً أو لقباً أولاً');
          return;
        }
        try { localStorage.setItem(PEER_NAME_KEY, val); } catch {}
        await syncMyWeeklyScore();
        if (typeof showToast === 'function') showToast('تم حفظ اسمك في ترتيب الرفاق ✓');
        window.loadWeeklyLeaderboard();
      };

      const LB_CACHE_KEY = 'nursing_lb_cache_v1';
      let lbRefreshing = false;

      function renderLeaderboardRows(rows, list, myId) {
        const podium = document.getElementById('peers-top3-podium');
        const myOut = document.getElementById('peers-my-rank-outside');
        if (!rows.length) {
          if (podium) { podium.innerHTML = ''; podium.classList.add('hidden'); }
          if (myOut) { myOut.innerHTML = ''; myOut.classList.add('hidden'); }
          list.innerHTML = '<p class="text-center text-slate-400 py-5 font-bold">لا توجد نتائج بعد — كن أول المتصدرين العشرة! 🏆</p>';
          return;
        }

        const top10 = rows.slice(0, 10);
        if (podium && top10.length >= 1) {
          const pOrder = [
            { r: top10[1], rank: 2, medal: '🥈', h: 'pt-2 pb-2 bg-slate-100 border-slate-300', order: 'order-1' },
            { r: top10[0], rank: 1, medal: '🥇', h: 'pt-3.5 pb-3 bg-gradient-to-b from-amber-50 to-yellow-100 border-amber-400 ring-1 ring-amber-300', order: 'order-2' },
            { r: top10[2], rank: 3, medal: '🥉', h: 'pt-2 pb-2 bg-orange-50 border-amber-300', order: 'order-3' }
          ];
          podium.classList.remove('hidden');
          podium.innerHTML = pOrder.map(p => {
            if (!p.r) return `<div class="${p.order}"></div>`;
            const isMe = p.r.deviceId === myId;
            return `<div class="${p.order} ${p.h} rounded-2xl border px-1.5 text-center space-y-0.5">
              <div class="text-lg leading-none">${p.medal}</div>
              <div class="text-[11px] font-black text-slate-900 truncate">${escapeHtml(p.r.name || 'طالب')}${isMe ? ' •' : ''}</div>
              <div class="text-[10px] font-extrabold text-teal-700">${p.r.correct || 0} صحيح</div>
            </div>`;
          }).join('');
        }

        list.innerHTML = top10.map((r, i) => {
          const isMe = r.deviceId === myId;
          const pos = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`;
          return `<div class="p-2.5 rounded-2xl border flex items-center justify-between gap-2 ${isMe ? 'bg-teal-50 border-teal-400 ring-1 ring-teal-300' : 'bg-slate-50 border-slate-200'}">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-7 h-7 rounded-xl ${i < 3 ? 'bg-white border border-amber-200 text-sm' : 'bg-slate-200/70 text-slate-700 text-xs'} flex items-center justify-center font-black shrink-0">${pos}</span>
              <div class="min-w-0">
                <div class="font-extrabold text-slate-900 truncate">${escapeHtml(r.name || 'طالب')} ${isMe ? '<span class="text-[10px] text-teal-700">(أنت)</span>' : ''}</div>
                <div class="text-[10px] font-bold text-slate-500">${getTierLabel(r.correct || 0)}</div>
              </div>
            </div>
            <span class="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-teal-700 font-black text-xs shrink-0">${r.correct || 0}</span>
          </div>`;
        }).join('');

        const myIdx = rows.findIndex(r => r.deviceId === myId);
        if (myOut) {
          if (myIdx >= 10) {
            const me = rows[myIdx];
            myOut.classList.remove('hidden');
            myOut.innerHTML = `<div class="p-2.5 rounded-2xl bg-teal-50 border border-teal-300 flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span class="px-2 py-0.5 rounded-lg bg-teal-600 text-white text-[10px] font-black shrink-0">#${myIdx + 1}</span>
                <span class="font-extrabold text-slate-900 text-xs truncate">ترتيبك الحالي: ${escapeHtml(me.name || 'أنت')}</span>
              </div>
              <span class="px-2.5 py-0.5 rounded-full bg-white border border-teal-200 text-teal-700 font-black text-xs shrink-0">${me.correct || 0}</span>
            </div>`;
          } else {
            myOut.innerHTML = '';
            myOut.classList.add('hidden');
          }
        }
      }

      window.loadWeeklyLeaderboard = async function(isManual) {
        const list = document.getElementById('peers-leaderboard-list');
        const btn = document.getElementById('btn-refresh-peers');
        if (!list) return;
        if (lbRefreshing) return;
        lbRefreshing = true;

        const wk = getWeekId();
        const myId = getDeviceIdSafe();

        // 1. Paint cached leaderboard IMMEDIATELY (0ms perceived load)
        try {
          const cached = JSON.parse(localStorage.getItem(LB_CACHE_KEY) || 'null');
          if (cached && cached.weekId === wk && Array.isArray(cached.rows) && cached.rows.length) {
            renderLeaderboardRows(cached.rows, list, myId);
          }
        } catch {}

        // 2. Instant button feedback
        if (btn) {
          btn.disabled = true;
          btn.textContent = 'جارٍ التحديث...';
          btn.classList.add('opacity-70');
        }

        if (!firestoreDb) {
          if (!localStorage.getItem(LB_CACHE_KEY)) {
            list.innerHTML = '<p class="text-center text-slate-400 py-5 font-bold">يتطلب عرض ترتيب الرفاق اتصالاً بالإنترنت (Firebase).</p>';
          }
          if (btn) { btn.disabled = false; btn.textContent = 'تحديث ↻'; btn.classList.remove('opacity-70'); }
          lbRefreshing = false;
          return;
        }

        try {
          // 3. Fire my score sync IN PARALLEL (do NOT block the read!)
          syncMyWeeklyScore();

          const fetchPromise = firestoreDb.collection('weekly_leaderboard')
            .where('weekId', '==', wk)
            .limit(30)
            .get();
          const timeoutPromise = new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 5000));

          const snap = await Promise.race([fetchPromise, timeoutPromise]);
          const rows = [];
          snap.forEach(doc => rows.push(doc.data()));
          rows.sort((a, b) => (b.correct || 0) - (a.correct || 0));

          renderLeaderboardRows(rows, list, myId);
          try { localStorage.setItem(LB_CACHE_KEY, JSON.stringify({ weekId: wk, rows: rows.slice(0, 20), at: Date.now() })); } catch {}
          if (isManual && typeof showToast === 'function') showToast('تم تحديث ترتيب الرفاق ✓');
        } catch {
          if (isManual && typeof showToast === 'function') showToast('الشبكة بطيئة حالياً — تم عرض آخر ترتيب محفوظ');
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.textContent = 'تحديث ↻';
            btn.classList.remove('opacity-70');
          }
          lbRefreshing = false;
        }
      };

      // Celebration popup for consecutive correct answers!
      function showCongratsBanner(streak) {
        let el = document.getElementById('congrats-streak-toast');
        if (!el) {
          el = document.createElement('div');
          el.id = 'congrats-streak-toast';
          el.className = 'fixed top-20 left-1/2 -translate-x-1/2 z-[999] px-5 py-3 rounded-2xl bg-gradient-to-l from-emerald-600 to-teal-600 text-white shadow-2xl border border-emerald-300 text-xs sm:text-sm font-black flex items-center gap-2 transition-all duration-300';
          document.body.appendChild(el);
        }
        el.innerHTML = `<span>🎉</span><span>مبروك! ${streak} إجابات صحيحة متتالية! استمر يا بطل 🔥</span>`;
        el.style.opacity = '1';
        el.style.transform = 'translate(-50%, 0) scale(1)';
        clearTimeout(el._hideTimer);
        el._hideTimer = setTimeout(() => {
          el.style.opacity = '0';
          el.style.transform = 'translate(-50%, -10px) scale(0.95)';
        }, 3200);
      }

      function recordAnswerStreak(isCorrect) {
        let cur = 0;
        try { cur = Number(localStorage.getItem(CORRECT_STREAK_KEY) || 0); } catch {}
        if (isCorrect) {
          cur += 1;
          try { localStorage.setItem(CORRECT_STREAK_KEY, String(cur)); } catch {}
          if (cur === 3 || cur === 5 || (cur >= 10 && cur % 5 === 0)) {
            showCongratsBanner(cur);
          }
        } else {
          try { localStorage.setItem(CORRECT_STREAK_KEY, '0'); } catch {}
        }
      }

      // Hook addWeeklyCorrectAnswers so every gain syncs to Firestore leaderboard
      const _origAddWeekly = window.addWeeklyCorrectAnswers;
      if (typeof _origAddWeekly === 'function') {
        window.addWeeklyCorrectAnswers = function(delta) {
          _origAddWeekly(delta);
          syncMyWeeklyScore();
        };
      }

      // Detect right/wrong clicks on Daily Quiz & subject MCQs
      document.addEventListener('click', (e) => {
        const t = e.target;
        if (!t || !t.closest) return;
        const dq = t.closest('[data-dq-opt]');
        if (dq) {
          setTimeout(() => {
            recordAnswerStreak(dq.classList.contains('bg-emerald-100'));
          }, 30);
        }
        const opt = t.closest('.mcq-opt-btn, [data-mcq-choice]');
        if (opt) {
          const isOk = opt.classList.contains('bg-emerald-100') || opt.getAttribute('data-correct') === 'true';
          recordAnswerStreak(isOk);
        }
      });

      setTimeout(syncMyWeeklyScore, 2200);
    })();

  
    // =========================================================================
    // 60-SECOND ANTI-CHEAT PER-QUESTION TIMER (Daily Quiz + Mock + MCQ Test)
    // =========================================================================
    (function initPerQuestion60sTimer() {
      const Q_LIMIT = 60;

      function styleTimerBadge(el, sec) {
        if (!el) return;
        el.textContent = `⏱ ${Math.max(0, sec)}s`;
        if (sec <= 10) {
          el.className = 'px-2 py-0.5 rounded-lg bg-rose-100 border border-rose-400 text-rose-700 font-mono text-[11px] font-black animate-pulse';
        } else if (sec <= 20) {
          el.className = 'px-2 py-0.5 rounded-lg bg-amber-100 border border-amber-400 text-amber-800 font-mono text-[11px] font-black';
        } else {
          el.className = 'px-2 py-0.5 rounded-lg bg-white border border-indigo-200 text-indigo-700 font-mono text-[11px] font-black';
        }
      }

      // 1. Daily Quick Quiz 60s timer
      let dqSec = Q_LIMIT;
      let dqTimerId = null;
      let dqLocked = false;
      function startDailyQuizTimer() {
        clearInterval(dqTimerId);
        dqSec = Q_LIMIT;
        dqLocked = false;
        const badge = document.getElementById('dq-timer-badge');
        styleTimerBadge(badge, dqSec);
        dqTimerId = setInterval(() => {
          const optsEl = document.getElementById('daily-quiz-options');
          if (!optsEl || dqLocked) { clearInterval(dqTimerId); return; }
          const card = document.getElementById('daily-quiz-card');
          if (card && card.classList.contains('hidden')) return;
          dqSec -= 1;
          styleTimerBadge(badge, dqSec);
          if (dqSec <= 0) {
            clearInterval(dqTimerId);
            dqLocked = true;
            optsEl.querySelectorAll('[data-dq-opt]').forEach(b => {
              b.disabled = true;
              b.classList.add('opacity-50', 'pointer-events-none');
            });
            const fb = document.getElementById('daily-quiz-feedback');
            if (fb) {
              fb.classList.remove('hidden');
              fb.className = 'text-[11px] font-extrabold rounded-xl px-3 py-2 bg-rose-50 border border-rose-200 text-rose-800';
              fb.textContent = 'انتهى الوقت (60 ثانية)! تم تجديد السؤال تلقائياً...';
              setTimeout(() => {
                document.getElementById('btn-daily-quiz-shuffle')?.click();
              }, 700);
            }
          }
        }, 1000);
      }
      document.getElementById('daily-quiz-options')?.addEventListener('click', (e) => {
        if (e.target && e.target.closest && e.target.closest('[data-dq-opt]')) {
          dqLocked = true;
          clearInterval(dqTimerId);
        }
      });
      document.getElementById('btn-daily-quiz-shuffle')?.addEventListener('click', () => {
        setTimeout(startDailyQuizTimer, 60);
      });
      setTimeout(startDailyQuizTimer, 1100);

      // 2. Mock Exam per-question 60s timer
      let mqSec = Q_LIMIT;
      let mqTimerId = null;
      let mqLockedMap = {};
      function startMockQTimer() {
        clearInterval(mqTimerId);
        if (!mockState || !mockState.active) return;
        const idx = mockState.idx;
        const badge = document.getElementById('mock-q-timer-badge');
        if (mqLockedMap[idx]) {
          styleTimerBadge(badge, 0);
          const card = document.getElementById('mock-question-card');
          card?.querySelectorAll('[data-mock-opt]').forEach(b => {
            b.disabled = true;
            b.classList.add('opacity-50', 'pointer-events-none');
          });
          return;
        }
        mqSec = Q_LIMIT;
        styleTimerBadge(badge, mqSec);
        mqTimerId = setInterval(() => {
          if (!mockState || !mockState.active || mockState.idx !== idx) {
            clearInterval(mqTimerId);
            return;
          }
          mqSec -= 1;
          styleTimerBadge(badge, mqSec);
          if (mqSec <= 0) {
            clearInterval(mqTimerId);
            mqLockedMap[idx] = true;
            const card = document.getElementById('mock-question-card');
            card?.querySelectorAll('[data-mock-opt]').forEach(b => {
              b.disabled = true;
              b.classList.add('opacity-50', 'pointer-events-none');
            });
            if (typeof showToast === 'function') showToast('انتهى وقت السؤال (60 ثانية) — يتم الانتقال للتالي');
            if (mockState.idx < mockState.questions.length - 1) {
              setTimeout(() => {
                if (mockState.active && mockState.idx === idx) {
                  mockState.idx += 1;
                  renderMockQuestion();
                }
              }, 700);
            }
          }
        }, 1000);
      }

      if (typeof startMockExam === 'function') {
        const _origStartMock = startMockExam;
        startMockExam = function() {
          mqLockedMap = {};
          _origStartMock();
          startMockQTimer();
        };
      }
      if (typeof renderMockQuestion === 'function') {
        const _origRenderMq = renderMockQuestion;
        renderMockQuestion = function() {
          _origRenderMq();
          startMockQTimer();
        };
      }
      if (typeof finishMockExam === 'function') {
        const _origFinishMq = finishMockExam;
        finishMockExam = function() {
          clearInterval(mqTimerId);
          _origFinishMq();
        };
      }

      // 3. Subject MCQ "اختبر نفسك" per-question 60s timer (tracks active card on first tap/focus)
      let activeCardTimer = null;
      document.addEventListener('click', (e) => {
        const opt = e.target && e.target.closest && e.target.closest('.mcq-opt-btn, [data-mcq-choice]');
        if (opt) {
          const card = opt.closest('[data-mcq-card], .mcq-card, .rounded-2xl');
          const b = card && card.querySelector('.mcq-60s-badge');
          if (b) {
            b.dataset.answered = '1';
            b.textContent = '✓ أُجيب';
            b.className = 'mcq-60s-badge px-2 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-black';
          }
          return;
        }
        // If student taps/activates any untested MCQ card in test mode, start its 60s timer
        const card = e.target && e.target.closest && e.target.closest('#sub-view-mcq .rounded-2xl');
        if (!card) return;
        const modeTestBtn = document.getElementById('btn-mode-test');
        if (modeTestBtn && !modeTestBtn.classList.contains('bg-teal-600') && !modeTestBtn.classList.contains('text-white')) return;
        let badge = card.querySelector('.mcq-60s-badge');
        if (badge) return;
        badge = document.createElement('span');
        badge.className = 'mcq-60s-badge px-2 py-0.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono text-[10px] font-black inline-block mb-1.5';
        badge.dir = 'ltr';
        badge.textContent = `⏱ ${Q_LIMIT}s`;
        card.prepend(badge);
        let sec = Q_LIMIT;
        const tid = setInterval(() => {
          if (!document.body.contains(badge) || badge.dataset.answered === '1') {
            clearInterval(tid);
            return;
          }
          sec -= 1;
          styleTimerBadge(badge, sec);
          if (sec <= 0) {
            clearInterval(tid);
            card.querySelectorAll('.mcq-opt-btn, [data-mcq-choice], button').forEach(btn => {
              if (!btn.classList.contains('mcq-bookmark-btn')) {
                btn.disabled = true;
                btn.classList.add('opacity-50', 'pointer-events-none');
              }
            });
            badge.textContent = 'انتهى الوقت (60ث)';
          }
        }, 1000);
        if (activeCardTimer && activeCardTimer !== tid) { /* allow independent timers */ }
        activeCardTimer = tid;
      });
    })();

  
    // =========================================================================
    // PRIVATE GIFT REWARD LISTENER (Only the winning device receives the code!)
    // =========================================================================
    (function initPrivateGiftListener() {
      const SEEN_GIFT_KEY = 'nursing_seen_gift_codes_v1';
      let currentGiftCode = '';

      window.copyPrivateGiftCode = async function() {
        if (!currentGiftCode) return;
        try {
          await navigator.clipboard.writeText(currentGiftCode);
          if (typeof showToast === 'function') showToast('تم نسخ كود الهدية بنجاح ✓ يمكنك تفعيله الآن!');
        } catch {
          if (typeof showToast === 'function') showToast('الكود: ' + currentGiftCode);
        }
      };

      function showGiftReward(g) {
        if (!g || !g.code) return;
        currentGiftCode = g.code;
        const medal = document.getElementById('gift-modal-medal');
        const sub = document.getElementById('gift-modal-subtitle');
        const codeBox = document.getElementById('gift-modal-code');
        if (medal) medal.textContent = g.medal || '🎁';
        if (sub) sub.textContent = `${g.rankLabel || 'متصدر'} — كود مجاني لمدة ${g.daysText || (g.days + ' يوم')}`;
        if (codeBox) codeBox.textContent = g.code;
        document.getElementById('private-gift-modal')?.classList.remove('hidden');

        // Also inject private gift entry into student's own Notifications feed
        if (typeof liveNotifications !== 'undefined' && Array.isArray(liveNotifications)) {
          if (!liveNotifications.some(n => n.id === 'gift_' + g.code)) {
            liveNotifications.unshift({
              id: 'gift_' + g.code,
              title: `🎁 هديتك الخاصة (${g.rankLabel || 'فائز'})`,
              body: `كود تفعيل لمدة ${g.daysText || (g.days + ' يوم')}: ${g.code}`,
              createdAt: g.createdAt || Date.now(),
              type: 'gift_private'
            });
            if (typeof renderNotificationsFeed === 'function') renderNotificationsFeed();
          }
        }
        // Browser notifications removed; Android FCM native notifications only.
      }

      function startWatch() {
        if (!firestoreDb) return;
        const myId = localStorage.getItem('nursing_device_id_v1');
        if (!myId) return;
        firestoreDb.collection('gift_rewards').doc(myId).onSnapshot(doc => {
          if (!doc.exists) return;
          const g = doc.data() || {};
          if (!g.code) return;
          let seen;
          try { seen = JSON.parse(localStorage.getItem(SEEN_GIFT_KEY) || '[]'); } catch { seen = []; }
          if (!seen.includes(g.code)) {
            seen.push(g.code);
            try { localStorage.setItem(SEEN_GIFT_KEY, JSON.stringify(seen.slice(-20))); } catch {}
            showGiftReward(g);
          } else {
            // Keep visible inside Notifications feed even after closing modal
            if (typeof liveNotifications !== 'undefined' && Array.isArray(liveNotifications) && !liveNotifications.some(n => n.id === 'gift_' + g.code)) {
              liveNotifications.unshift({
                id: 'gift_' + g.code,
                title: `🎁 هديتك الخاصة (${g.rankLabel || 'فائز'})`,
                body: `كود تفعيل لمدة ${g.daysText || (g.days + ' يوم')}: ${g.code}`,
                createdAt: g.createdAt || Date.now(),
                type: 'gift_private'
              });
              if (typeof renderNotificationsFeed === 'function') renderNotificationsFeed();
            }
          }
        }, () => {});
      }

      setTimeout(startWatch, 1800);
    })();

  
    // =========================================================================
    // MANDATORY STUDENT ACCOUNT (Full Name + Year + Phone) & FIRESTORE SYNC
    // =========================================================================
    (function initStudentAccountSystem() {
      const PROF_KEY = 'nursing_student_profile_v1';
      const PEER_NAME_KEY = 'nursing_peer_display_name_v1';

      function getDeviceIdSafe() {
        let id = localStorage.getItem('nursing_device_id_v1');
        if (!id) {
          id = 'd_' + Math.random().toString(36).slice(2, 10);
          try { localStorage.setItem('nursing_device_id_v1', id); } catch {}
        }
        return id;
      }

      function getStoredProfile() {
        try {
          const p = JSON.parse(localStorage.getItem(PROF_KEY) || 'null');
          if (p && p.fullName && p.year && p.phone) return p;
        } catch {}
        return null;
      }

      function syncProfileToFirestore(profile) {
        if (!firestoreDb || !profile) return;
        const devId = getDeviceIdSafe();
        try {
          firestoreDb.collection('student_profiles').doc(devId).set({
            deviceId: devId,
            fullName: profile.fullName,
            year: Number(profile.year),
            phone: profile.phone,
            phoneLocal: profile.phoneLocal || '',
            createdAt: profile.createdAt || Date.now(),
            updatedAt: Date.now()
          }, { merge: true }).catch(() => {});
        } catch {}
        // Sync name straight to leaderboard so rankings show the student's real name immediately
        try {
          const wk = (() => {
            const x = new Date();
            const mon = new Date(x);
            mon.setDate(x.getDate() - ((x.getDay() + 6) % 7));
            return mon.toISOString().slice(0, 10);
          })();
          const display = `${profile.fullName} - س${profile.year}`;
          let correct = 0;
          try {
            const rk = JSON.parse(localStorage.getItem('nursing_rank_15d_v2') || '{}');
            correct = rk.correct || 0;
          } catch {}
          firestoreDb.collection('weekly_leaderboard').doc(`${wk}_${devId}`).set({
            weekId: wk,
            deviceId: devId,
            name: display.slice(0, 32),
            year: Number(profile.year),
            correct: Number(correct),
            updatedAt: Date.now()
          }, { merge: true }).catch(() => {});
        } catch {}
      }

      function openProfileModal(isEdit) {
        const modal = document.getElementById('student-profile-modal');
        const title = document.getElementById('profile-modal-title');
        const closeBtn = document.getElementById('btn-close-profile-modal');
        const submitBtn = document.getElementById('btn-save-student-profile');
        const errEl = document.getElementById('prof-form-err');
        if (!modal) return;
        if (errEl) errEl.classList.add('hidden');

        const p = getStoredProfile();
        if (p) {
          const fn = document.getElementById('prof-fullname');
          const yr = document.getElementById('prof-year');
          const ph = document.getElementById('prof-phone');
          const pwEl = document.getElementById('prof-password');
          if (pwEl) pwEl.value = p.password || '';
          if (fn) fn.value = p.fullName || '';
          if (yr) yr.value = String(p.year || '');
          if (ph) {
            let local = String(p.phoneLocal || p.phone || '');
            local = local.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
            if (local.startsWith('963')) local = local.slice(3);
            if (local.length === 9 && local.startsWith('9')) local = '0' + local;
            local = local.slice(0, 10);
            ph.value = local;
            const cnt = document.getElementById('prof-phone-count');
            if (cnt) {
              cnt.textContent = local.length + '/10';
              cnt.className = 'text-[10px] font-bold ' + (local.length === 10 ? 'text-teal-600' : 'text-slate-400');
            }
          }
        }

        if (isEdit && p) {
          if (title) title.textContent = 'تعديل بيانات حسابي';
          if (closeBtn) closeBtn.classList.remove('hidden');
          if (submitBtn) submitBtn.textContent = 'حفظ التعديلات';
          document.getElementById('profile-extra-actions')?.classList.remove('hidden');
        } else {
          if (title) title.textContent = 'إنشاء حساب الطالب';
          if (closeBtn) closeBtn.classList.add('hidden');
          if (submitBtn) submitBtn.textContent = 'إنشاء الحساب والدخول';
          document.getElementById('profile-extra-actions')?.classList.add('hidden');
        }
        modal.classList.remove('hidden');
      }

      // Use document delegation so buttons placed at end of <body> always respond immediately
      document.addEventListener('click', (e) => {
        const t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('#btn-nav-profile')) {
          document.getElementById('student-nav-menu')?.classList.add('hidden');
          openProfileModal(true);
        } else if (t.closest('#btn-close-profile-modal')) {
          if (getStoredProfile()) {
            document.getElementById('student-profile-modal')?.classList.add('hidden');
          }
        }
      });

      document.addEventListener('input', (e) => {
        if (!e.target || e.target.id !== 'prof-phone') return;
        let v = String(e.target.value || '');
        v = v.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '').slice(0, 10);
        if (e.target.value !== v) e.target.value = v;
        const cnt = document.getElementById('prof-phone-count');
        if (cnt) {
          cnt.textContent = v.length + '/10';
          cnt.className = 'text-[10px] font-bold ' + (v.length === 10 ? 'text-teal-600' : 'text-slate-400');
        }
      });

      document.addEventListener('submit', async (e) => {
        if (!e.target || e.target.id !== 'student-profile-form') return;
        e.preventDefault();
        const fullName = (document.getElementById('prof-fullname')?.value || '').trim().replace(/\s+/g, ' ');
        const year = (document.getElementById('prof-year')?.value || '').trim();
        const phone = (document.getElementById('prof-phone')?.value || '').trim();
        const errEl = document.getElementById('prof-form-err');

        const fail = (msg) => {
          if (errEl) { errEl.textContent = msg; errEl.classList.remove('hidden'); }
        };

        function validateRealTripleName(raw) {
          const clean = String(raw || '').trim().replace(/\s+/g, ' ');
          if (!clean) return 'يرجى إدخال الاسم الثلاثي الحقيقي.';
          if (!/^[\u0621-\u064A\u0671\s]+$/.test(clean)) {
            return 'يرجى كتابة الاسم الثلاثي بالأحرف العربية فقط دون أرقام أو رموز أو أحرف إنكليزية.';
          }
          const parts = clean.split(' ').filter(Boolean);
          if (parts.length < 3) {
            return 'يرجى إدخال الاسم الثلاثي كاملاً (الاسم الأول + اسم الأب + الكنية).';
          }
          if (parts.length > 4) {
            return 'يرجى إدخال الاسم الثلاثي أو الرباعي فقط.';
          }
          const normalize = (w) => w.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
          const normParts = parts.map(normalize);
          if (new Set(normParts).size < parts.length) {
            return 'لا يمكن تكرار نفس الاسم أكثر من مرة. يرجى إدخال الاسم الثلاثي الحقيقي.';
          }
          const bannedWords = new Set([
            'تجربه','تجريبي','اختبار','تست','تيست','مجهول','فلان','علان','وهمي','مستخدم',
            'طالب','طالبه','اسم','الاسم','بدون','لايوجد','شخص','كلام','شخبطه','هنا',
            'غير','معروف','بلا','نعم','لا','تجريب','حساب','ادمن','مدير','تمريض','مكتبه',
            'مكتبتي','صاحب','صديق','اخ','اخت','بابا','ماما','ابو','ام','شخصي','مؤقت',
            'خربطه','فحص','مهم','ضروري'
          ]);
          for (let i = 0; i < parts.length; i++) {
            const w = parts[i];
            const nw = normParts[i];
            if (w.length < 2 || w.length > 18) {
              return 'يرجى كتابة كل جزء من الاسم الثلاثي بشكل صحيح (حرفين على الأقل).';
            }
            if (bannedWords.has(nw)) {
              return 'يُمنع استخدام الأسماء الوهمية أو التجريبية. يرجى إدخال اسمك الحقيقي.';
            }
            if (/(.)\1{2,}/.test(w)) {
              return 'يبدو أن الاسم يحتوي على أحرف مكررة عشوائياً. يرجى إدخال اسمك الحقيقي.';
            }
            const uniq = new Set(nw.split('')).size;
            if (w.length >= 5 && uniq <= 2) {
              return 'يبدو أن الاسم غير حقيقي. يرجى إدخال الاسم الثلاثي الصحيح.';
            }
            if (w.length >= 6 && uniq / w.length < 0.45) {
              return 'يبدو أن الاسم غير حقيقي. يرجى إدخال الاسم الثلاثي الصحيح.';
            }
          }
          // Check realistic Syrian/Arabic first name (including compound names like عبد الرحمن / فاطمة الزهراء)
          const syFirstNames = new Set([
            'احمد','محمد','محمود','علي','حسن','حسين','عمر','عثمان','خالد','يوسف','ابراهيم','اسماعيل','مصطفي','طارق','بلال','انس','حمزه','يحيي','زكريا','سامر','باسل','ماهر','وائل','رامي','فادي','شادي','مازن','ناصر','سليم','سعيد','جمال','كمال','جلال','نادر','منذر','عماد','مهند','مالك','ربيع','وليد','ياسر','زيد','كريم','تامر','امجد','ايهم','لؤي','قصي','عدي','معتز','اياد','علاء','بهاء','ضياء','حسام','وسيم','نبيل','منير','سمير','زهير','هشام','هيثم','بدر','جعفر','صبحي','مروان','صفوان','غسان','بسام','رضوان','سلمان','سفيان','معاويه','قتيبه','زين','نور','جود','ادم','حازم','عمار','فرحان','رشيد','رفيق','توفيق','عادل','عارف','صالح','سليمان','داود','موسي','عيسي','يونس','ايوب','شعيب','يعقوب','الياس','ادهم','اسامه','اوس','تيم','جهاد','حيدر','داني','راشد','ريان','سيف','طه','عامر','عباده','فراس','مجد','مأمون','مامون','مثني','مؤيد','نزار','هادي','هاني','ورد','يامن','يزن','عبدالله','عبدالرحمن','عبدالعزيز','عبدالكريم','عبدالحميد','عبداللطيف','عبدالقادر','عبدالسلام','عبدالرحيم','عبدالمجيد','عبدالجبار','عبدالرزاق','عبدالفتاح','عبدالوهاب','عبدالنور','عبدالغني','عبدالباسط','عبد','ماجد','عزت','نضال','نورس','كنان','كنعان','قيس','بشار','غيث','ليث','معتصم','حذيفه','صلاح','مهيب','نصر','فاروق','زاهر','غالب','راغب','صابر','شاكر','ذاكر','فواز','عصام','بهجت','فؤاد','نواف','مروان',
            'فاطمه','عائشه','خديجه','مريم','زينب','رقيه','هدي','ساره','سلمي','ليلي','امل','ايمان','امنه','اسماء','ايه','دعاء','ريم','رنا','رشا','روعه','رهف','رغد','روان','روز','سمر','سهي','سوسن','سناء','سعاد','سهام','سميه','سميره','صفاء','ضحي','عبير','علا','غاده','فاتن','فرح','فيروز','لينا','لين','لمي','ملاك','ميس','ميساء','منار','مني','مها','مروه','نجوي','ندي','نهي','نوال','نورهان','هبه','هاله','هيفاء','وداد','وفاء','ولاء','ياسمين','يارا','جمانه','جني','حلا','حنين','خلود','دانه','ديما','داليا','راما','ربي','زينه','شهد','شذي','شمس','غزل','غني','قمر','كندا','لما','لورا','مادلين','مرام','ميسون','نبيله','نرجس','نغم','نسرين','هيا','وسن','يمامه','اسراء','الاء','بتول','تسنيم','تالا','تيماء','جودي','جوري','رغده','ريتاج','رحمه','سجود','سدن','سيرين','سلاف','شيرين','ضحى','غدير','فاطمه','كنزه','لارين','ماريا','نور','نوره','هند','وعد','وجدان','اميره','اماني','ابتسام','انتصار','انفال','بيان','بشري','تغريد','تهاني','جمان','حميده','حسناء','حنان','خوله','دره','رايه','رؤي','زهره','سجى','شام','صباح','عايده','عزيزه','فدوي','كريمه','كوثر','ليان','مديحه','مريم','منال','نازك','ناهد','نجاح','نجلاء','ندين','نعيمه','نهله','هديل','وديعه','يمني','ايثار','رهيفه','رولا','رويده','سيما','عهد','لميس','ماسه','ميرنا','ناديه','هناء','سارة','ايمان','براءة','براءه','رنين','ريماس','سيدرا','سيلين','ميرا','تولين','جوان','جوليا','دانا','رباب','رجاء','رسميه','رفاه','سلطانة','سوسو','عايدة'
          ]);
          if (!syFirstNames.has(normParts[0])) {
            return 'يرجى إدخال اسم أول عربي/سوري حقيقي معروف (مثال: أحمد محمد العلي أو فاطمة حسن الخالد).';
          }
          return '';
        }
        const nameErr = validateRealTripleName(fullName);
        if (nameErr) return fail(nameErr);
        if (!['1','2','3','4'].includes(year)) {
          return fail('يرجى اختيار السنة الدراسية.');
        }
        const digits = phone.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
        if (!/^\d{10}$/.test(digits)) {
          return fail('يرجى إدخال رقم الهاتف مكوناً من 10 خانات حصرياً (مثال: 0938666608).');
        }
        // Strictly Syrian mobile prefixes: Syriatel (093/098/099) & MTN (094/095/096)
        if (!/^09[345689]\d{7}$/.test(digits)) {
          return fail('يجب أن يكون رقم الهاتف سورياً صحيحاً (يبدأ بـ 093 أو 094 أو 095 أو 096 أو 098 أو 099).');
        }
        // Reject obvious fake/random repeated or sequential digits
        const tail8 = digits.slice(2);
        const uniqTail = new Set(tail8.split('')).size;
        const isSequential = '0123456789012345'.includes(tail8) || '9876543210987654'.includes(tail8);
        if (uniqTail <= 2 || isSequential) {
          return fail('يبدو أن رقم الهاتف غير حقيقي أو عشوائي. يرجى إدخال رقم سوري فعّال.');
        }
        const intlPhone = '+963' + (digits.startsWith('0') ? digits.slice(1) : digits);

        // Prevent duplicate accounts using the exact same phone number
        const curDevId = getDeviceIdSafe();
        const isEditingSame = (() => {
          const ex = getStoredProfile();
          return ex && ex.phone === intlPhone && document.getElementById('profile-modal-title')?.textContent?.includes('تعديل');
        })();
        if (!isEditingSame) {
          // 1) Check local saved accounts first
          try {
            const savedArr = JSON.parse(localStorage.getItem('nursing_saved_accounts_v1') || '[]');
            const dupLocal = Array.isArray(savedArr) && savedArr.some(a => a && a.phone === intlPhone && a.fullName !== fullName);
            if (dupLocal) {
              return fail('رقم الهاتف هذا مسجّل بالفعل لحساب آخر على هذا الجهاز! يُمنع إنشاء أكثر من حساب بنفس الرقم.');
            }
          } catch {}
          // 2) Check Firestore student_profiles
          if (typeof firestoreDb !== 'undefined' && firestoreDb) {
            try {
              const dupSnap = await firestoreDb.collection('student_profiles').where('phone', '==', intlPhone).limit(5).get();
              let foundOther = false;
              dupSnap.forEach(doc => {
                const d = doc.data() || {};
                if (doc.id !== curDevId || (d.fullName && d.fullName !== fullName)) {
                  foundOther = true;
                }
              });
              if (foundOther) {
                return fail('رقم الهاتف هذا مسجّل بالفعل لحساب آخر في مكتبتي! يُمنع إنشاء حسابين بنفس رقم الهاتف.');
              }
            } catch {}
          }
        }

        const existing = getStoredProfile();
        const enteredPwd = (document.getElementById('prof-password')?.value || '').trim();
        const finalPwd = enteredPwd || (existing && existing.password) || '';
        if (finalPwd.length < 6) {
          return fail('يرجى إدخال كلمة مرور خاصة بك من 6 أحرف أو أرقام على الأقل.');
        }
        const profile = {
          fullName,
          year: Number(year),
          phone: intlPhone,
          phoneLocal: digits,
          password: finalPwd,
          createdAt: (existing && existing.createdAt) || Date.now(),
          updatedAt: Date.now()
        };
        try {
          localStorage.setItem(PROF_KEY, JSON.stringify(profile));
          localStorage.setItem(PEER_NAME_KEY, `${fullName} - س${year}`.slice(0, 32));
        } catch {}

        if (errEl) errEl.classList.add('hidden');
        document.getElementById('student-profile-modal')?.classList.add('hidden');
        syncProfileToFirestore(profile);
        if (typeof showToast === 'function') {
          showToast(existing ? 'تم تحديث بيانات حسابك بنجاح ✓' : `أهلاً بك يا ${fullName}! تم إنشاء حسابك بنجاح ✓`);
        }
      });

      // Sync existing profile on launch; Auth Gate handles login/register when logged out
      setTimeout(() => {
        const p = getStoredProfile();
        if (p) syncProfileToFirestore(p);
      }, 900);
    })();

  