
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.574/pdf.worker.min.js';
    }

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
    const FIREBASE_CFG_KEY = 'nursing_firebase_cfg_v1';
    const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('nursing_app_sync') : null;
    let firestoreDb = null;
    const OWNER_PIN = '11223366';
    let designerUnlocked = false;
    let codesControlUnlocked = false;
    let editingCodeId = '';
    let currentScientificSummary = '';

    function generateScientificSummary(pages, subjectName, section) {
      if (!Array.isArray(pages) || pages.length === 0) return '';
      const defs = [];
      const causes = [];
      const symptoms = [];
      const care = [];
      const values = [];
      const warnings = [];
      const general = [];

      const rxDef = /(?:هو|هي|يُعد|تُعد|يُعرّف|تُعرّف|تعريف|مقدمة|يهدف إلى|تهدف إلى|يتكون من|تتكون من|يشمل|تشمل)/;
      const rxCause = /(?:سبب|أسباب|عوامل الخطر|ينتج عن|تنتج عن|بسبب|يؤدي إلى|تؤدي إلى|مسبب)/;
      const rxSym = /(?:أعراض|علامات|تظهر|يظهر|سريرية|ألم|حمى|ارتفاع|انخفاض|ضيق|غثيان|تورم)/;
      const rxCare = /(?:علاج|تدبير|رعاية|تمريض|إجراء|إجراءات|خطوات|يُعطى|تُعطى|تُلف|تُدخل|زاوية|غسل اليدين|مراقبة|قياس|إسناد|تضميد|حقن|تقييم)/;
      const rxWarn = /(?:مضاعفات|وقاية|وقائي|تحذير|منع|يمنع|موانع|خطر|عدوى|تجنب|لا يقل عن)/;
      const rxNum = /\d+(?:[.,/]\d+)?\s*(?:%|م°|درجة|نبضة|نفساً|نفس|ملم|ثانية|دقيقة|ساعة|سم|مل|ملغ|يوم|أيام)?/;

      pages.forEach(p => {
        const pNum = p.pageNumber || 1;
        const sentences = (p.content || '')
          .split(/(?<=[.!؟؛\n])\s+/)
          .map(s => s.trim())
          .filter(s => s.length >= 16);

        let pageCaptured = false;
        sentences.forEach(s => {
          const clean = s.replace(/\s+/g, ' ').replace(/[•\-]+\s*/, '').trim();
          const line = `• ${clean} (ص ${pNum})`;
          if (rxDef.test(clean) && defs.length < 10) { defs.push(line); pageCaptured = true; }
          else if (rxCause.test(clean) && causes.length < 8) { causes.push(line); pageCaptured = true; }
          else if (rxSym.test(clean) && symptoms.length < 8) { symptoms.push(line); pageCaptured = true; }
          else if (rxCare.test(clean) && care.length < 10) { care.push(line); pageCaptured = true; }
          else if (rxWarn.test(clean) && warnings.length < 8) { warnings.push(line); pageCaptured = true; }
          else if (rxNum.test(clean) && values.length < 8) { values.push(line); pageCaptured = true; }
          else if (!pageCaptured && general.length < 12) { general.push(line); pageCaptured = true; }
        });

        if (!pageCaptured && p.content && p.content.trim()) {
          const snippet = p.content.trim().slice(0, 180).replace(/\s+/g, ' ');
          general.push(`• ${snippet}${p.content.trim().length > 180 ? '...' : ''} (ص ${pNum})`);
        }
      });

      const sections = [];
      const headerLabel = 'الملخص العلمي المنظم';
      sections.push(`### ${headerLabel}: ${subjectName || 'المادة'} (${pages.length} صفحات)`);
      if (defs.length) sections.push(`### 1. التعاريف والمفاهيم الأساسية\n${defs.join('\n')}`);
      if (values.length) sections.push(`### 2. القيم والمعدلات والأرقام المرجعية\n${values.join('\n')}`);
      if (causes.length) sections.push(`### 3. الأسباب وعوامل الخطر\n${causes.join('\n')}`);
      if (symptoms.length) sections.push(`### 4. الأعراض والعلامات السريرية\n${symptoms.join('\n')}`);
      if (care.length) sections.push(`### 5. الإجراءات السريرية والرعاية التمريضية\n${care.join('\n')}`);
      if (warnings.length) sections.push(`### 6. الوقاية والمضاعفات والتنبيهات الهامة\n${warnings.join('\n')}`);
      if (general.length) sections.push(`### 7. نقاط محورية مستخلصة من المرجع\n${general.join('\n')}`);

      return sections.join('\n\n');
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

    function updateScientificSummaryPreview() {
      const preview = document.getElementById('scientific-summary-preview');
      if (!preview) return;
      const rawPages = document.getElementById('sub-pages-text').value.split('===').map(s => s.trim()).filter(Boolean);
      const name = document.getElementById('sub-name').value.trim();
      const sec = document.getElementById('sub-section').value;
      if (sec === 'exams') {
        currentScientificSummary = '';
        preview.textContent = 'قسم المواد الدراسية مخصص لإدراج ملفات الدورات التي ترفعها مباشرة — تم إيقاف التوليد التلقائي لهذا القسم.';
        return;
      }
      if (rawPages.length === 0) {
        currentScientificSummary = '';
        preview.textContent = 'ارفع ملف المادة أو أدخل الصفحات ليظهر الملخص العلمي المولّد تلقائياً هنا.';
        return;
      }
      const pages = rawPages.map((content, idx) => ({ pageNumber: idx + 1, content }));
      currentScientificSummary = generateScientificSummary(pages, name, sec);
      preview.textContent = currentScientificSummary;
    }

    function setDesignerLockState(unlocked) {
      designerUnlocked = unlocked;
      document.getElementById('designer-lock-box').classList.toggle('hidden', unlocked);
      document.getElementById('designer-unlocked-bar').classList.toggle('hidden', !unlocked);
      const badge = document.getElementById('designer-lock-badge');
      badge.className = unlocked
        ? 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold'
        : 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-extrabold';
      badge.innerHTML = unlocked
        ? '<i data-lucide="unlock" class="w-3.5 h-3.5"></i><span>مفتوح للتعديل</span>'
        : '<i data-lucide="lock" class="w-3.5 h-3.5"></i><span>مقفل بكلمة حماية</span>';

      document.querySelectorAll('.designer-field').forEach(el => {
        el.disabled = !unlocked;
        el.className = el.className
          .replace(/bg-slate-100 text-slate-600/g, '')
          .replace(/bg-white text-slate-900/g, '')
          .trim() + (unlocked ? ' bg-white text-slate-900' : ' bg-slate-100 text-slate-600');
      });

      const saveBtn = document.getElementById('btn-save-designer');
      saveBtn.disabled = !unlocked;
      saveBtn.className = unlocked
        ? 'w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm transition'
        : 'w-full py-2.5 rounded-xl bg-slate-300 text-slate-500 cursor-not-allowed font-bold text-sm transition';
      saveBtn.textContent = unlocked ? 'حفظ تحديثات الملكية وإعادة القفل' : 'تحديث بيانات قسم المصمم (مقفل)';
      if (window.lucide) window.lucide.createIcons();
    }

    const DEFAULT_DESIGNER = {
      name: 'فريق من المختصين',
      title: 'فريق متخصص في التصميم والتطوير التعليمي',
      college: 'كلية التمريض',
      bio: 'تم تصميم هذا التطبيق خصيصاً لطلبة كلية التمريض لتسهيل الدراسة والمراجعة عبر السنوات الأربع، مع توفير ميزة «اسألني» والملخصات الكتابية وبنوك الأسئلة.',
      phone: 'عبر تلغرام @librarynurs',
      email: 'https://t.me/librarynurs'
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
          { question: 'ما هو المعدل الطبيعي لدرجة حرارة الجسم عن طريق الفم للبالغين؟', options: ['34.0 إلى 35.5 درجة مئوية', '36.5 إلى 37.5 درجة مئوية', '38.0 إلى 39.0 درجة مئوية', '35.0 إلى 36.0 درجة مئوية'], correctIndex: 1, page: 2 },
          { question: 'كم يتراوح معدل النبض الطبيعي للبالغين في الدقيقة؟', options: ['40 إلى 55 نبضة', '110 إلى 140 نبضة', '60 إلى 100 نبضة', '20 إلى 40 نبضة'], correctIndex: 2, page: 3 }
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
          { question: 'أين تُلف كفة قياس ضغط الدم؟ وما مقدار النفخ الإضافي بعد اختفاء النبض؟', answer: 'تُلف فوق المرفق بمسافة 2.5 سم مع إسناد الذراع بمستوى القلب، ويُزداد النفخ بمقدار 30 ملم زئبق بعد اختفاء النبض.', page: 1 }
        ]
      }
    ];

    let state = {
      activeTab: 'subjects', // 'subjects' | 'codes' | 'designer'
      subjects: [],
      designer: { ...DEFAULT_DESIGNER },
      codes: [],
      draftQA: [], // Temporary MCQs or QAs in the subject form
      pendingUploadedFileName: '',
      adminFilterYear: 'all',
      adminFilterSem: 'all',
      adminFilterSec: 'all',
      announcement: null,
      codesSearch: '',
      codesStatusFilter: 'all',
      reports: [],
      prices: { weekly: 0, monthly: 0, perm: 0 }
    };

    function getActiveFirebaseConfig() {
      if (FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId) return FIREBASE_CONFIG;
      try {
        const saved = localStorage.getItem(FIREBASE_CFG_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.apiKey && parsed.projectId) return parsed;
        }
      } catch (e) {}
      return null;
    }

    function updateFirebaseStatusUI(connected) {
      document.getElementById('fb-dot').className = connected ? 'w-2 h-2 rounded-full bg-emerald-400 animate-pulse' : 'w-2 h-2 rounded-full bg-amber-400';
      document.getElementById('fb-status-label').textContent = connected ? 'متصل بـ Firebase' : 'ربط Firebase';
    }

    function initFirebase() {
      const cfg = getActiveFirebaseConfig();
      if (!cfg || !window.firebase) {
        firestoreDb = null;
        updateFirebaseStatusUI(false);
        return;
      }
      try {
        if (!window.firebase.apps.length) window.firebase.initializeApp(cfg);
        firestoreDb = window.firebase.firestore();
        updateFirebaseStatusUI(true);

        firestoreDb.collection('nursing_app').doc('v2_state').onSnapshot((doc) => {
          if (doc.exists) {
            const data = doc.data();
            if (!data.splitMode && Array.isArray(data.subjects) && data.subjects.length) state.subjects = data.subjects;
            if (data.designer) state.designer = { ...DEFAULT_DESIGNER, ...data.designer };
            if (data.announcement !== undefined) {
              state.announcement = data.announcement;
              const annIn = document.getElementById('admin-announcement-input');
              if (annIn) annIn.value = (data.announcement && data.announcement.text) ? data.announcement.text : '';
            }
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ subjects: state.subjects, designer: state.designer, announcement: state.announcement })); } catch (e) {}
            renderAll();
          }
        }, () => updateFirebaseStatusUI(false));

        firestoreDb.collection('subjects_data').onSnapshot((snap) => {
          if (snap.empty) return;
          const cloudSubs = [];
          snap.forEach(doc => cloudSubs.push({ id: doc.id, ...doc.data() }));
          state.subjects = cloudSubs;
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ subjects: state.subjects, designer: state.designer, announcement: state.announcement })); } catch (e) {}
          renderAll();
        }, () => {});

        firestoreDb.collection('student_reports').onSnapshot((snap) => {
          const items = [];
          snap.forEach(doc => items.push({ id: doc.id, ...doc.data() }));
          items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          state.reports = items;
          try { localStorage.setItem('nursing_student_reports_v1', JSON.stringify(items)); } catch (e) {}
          renderReportsList();
        }, () => {});

        firestoreDb.collection('activation_codes').onSnapshot((snap) => {
          const cloudCodes = [];
          snap.forEach(doc => cloudCodes.push({ docId: doc.id, code: doc.id, ...doc.data() }));
          cloudCodes.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          state.codes = cloudCodes;
          try { localStorage.setItem(CODES_STORAGE_KEY, JSON.stringify(state.codes)); } catch (e) {}
          renderCodesList();
        });
      } catch (e) {
        firestoreDb = null;
        updateFirebaseStatusUI(false);
      }
    }


    async function saveSubjectToCloud(subject) {
      if (!firestoreDb || !subject || !subject.id) return;
      try {
        await firestoreDb.collection('subjects_data').doc(subject.id).set({
          ...subject,
          updatedAt: Date.now()
        });
      } catch (e) {
        showToast('تعذر حفظ المادة في subjects_data، تحقق من حجم الملف وقواعد Firestore');
      }
    }

    async function deleteSubjectFromCloud(id) {
      if (!firestoreDb || !id) return;
      try {
        await firestoreDb.collection('subjects_data').doc(id).delete();
      } catch (e) {}
    }

    async function pushToFirebase() {
      if (!firestoreDb) return;
      try {
        // Save each subject separately in subjects_data/{id} (avoids 1MB doc limit)
        for (const sub of state.subjects) {
          if (sub && sub.id) {
            await firestoreDb.collection('subjects_data').doc(sub.id).set(sub);
          }
        }
        // Save lightweight metadata in v2_state
        await firestoreDb.collection('nursing_app').doc('v2_state').set({
          subjects: state.subjects.map(s => ({ id: s.id, name: s.name, code: s.code, year: s.year, semester: s.semester, section: s.section, hidden: Boolean(s.hidden), createdAt: s.createdAt || null, updatedAt: s.updatedAt || null })),
          designer: state.designer,
          announcement: state.announcement || null,
          splitMode: true,
          updatedAt: Date.now()
        });
      } catch (e) {
        showToast('تعذرت المزامنة مع Firebase، تحقق من قواعد Firestore');
      }
    }

    function loadState() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          state.subjects = Array.isArray(parsed.subjects) && parsed.subjects.length ? parsed.subjects : JSON.parse(JSON.stringify(DEFAULT_SUBJECTS));
          state.designer = parsed.designer ? { ...DEFAULT_DESIGNER, ...parsed.designer } : { ...DEFAULT_DESIGNER };
          state.announcement = parsed.announcement || null;
        } else {
          state.subjects = JSON.parse(JSON.stringify(DEFAULT_SUBJECTS));
        }
        state.codes = JSON.parse(localStorage.getItem(CODES_STORAGE_KEY) || '[]');
        state.reports = JSON.parse(localStorage.getItem('nursing_student_reports_v1') || '[]');
        const savedPrices = JSON.parse(localStorage.getItem('nursing_code_prices_v1') || 'null');
        if (savedPrices) state.prices = savedPrices;
      } catch (e) {
        state.subjects = JSON.parse(JSON.stringify(DEFAULT_SUBJECTS));
        state.codes = [];
        state.reports = [];
      }
    }

    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ subjects: state.subjects, designer: state.designer, announcement: state.announcement }));
      } catch (e) {}
      if (bc) bc.postMessage({ type: 'updated' });
      pushToFirebase();
    }

    function showToast(msg) {
      const toast = document.getElementById('toast');
      document.getElementById('toast-msg').textContent = msg;
      toast.classList.remove('hidden');
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => toast.classList.add('hidden'), 3000);
    }

    function renderTabs() {
      const tabs = [
        { id: 'subjects', btn: 'tab-admin-subjects', panel: 'panel-admin-subjects' },
        { id: 'codes', btn: 'tab-admin-codes', panel: 'panel-admin-codes' },
        { id: 'reports', btn: 'tab-admin-reports', panel: 'panel-admin-reports' },
        { id: 'designer', btn: 'tab-admin-designer', panel: 'panel-admin-designer' }
      ];
      tabs.forEach(t => {
        const b = document.getElementById(t.btn);
        const p = document.getElementById(t.panel);
        if (state.activeTab === t.id) {
          b.className = 'py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 bg-teal-600 text-white shadow-sm';
          p.classList.remove('hidden');
        } else {
          b.className = 'py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 text-slate-700 hover:bg-slate-100';
          p.classList.add('hidden');
        }
      });
    }

    function renderDraftQA() {
      const sec = document.getElementById('sub-section').value;
      const titleEl = document.getElementById('qa-builder-title');
      const listEl = document.getElementById('admin-qa-items-list');

      if (sec === 'theoretical' || sec === 'exams') {
        titleEl.textContent = sec === 'exams' ? 'المواد الدراسية (إدراج يدوي/ملف فقط — بدون توليد تلقائي)' : 'الأسئلة المؤتمتة (قسم النظري - توليد علمي تلقائي من الملف ✓)';
        if (state.draftQA.length === 0) {
          listEl.innerHTML = `<div class="text-xs text-slate-400 text-center py-3">لا توجد أسئلة مضافة بعد. اضغط «+ إضافة سؤال» لإضافة سؤال بأسئلة مؤتمتة.</div>`;
          return;
        }
        listEl.innerHTML = state.draftQA.map((item, idx) => `
          <div class="p-3 rounded-xl bg-white border border-slate-200 space-y-2 text-xs">
            <div class="flex items-center justify-between gap-2">
              <span class="font-extrabold text-teal-700">سؤال ${idx + 1}</span>
              <button type="button" data-rm-qa="${idx}" class="btn-rm-qa text-rose-600 font-bold">حذف</button>
            </div>
            <input type="text" data-qa-q="${idx}" value="${(item.question || '').replace(/"/g, '&quot;')}" placeholder="نص السؤال..." class="qa-q-input w-full px-2.5 py-1.5 rounded-lg border border-slate-300" />
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              ${(item.options || ['', '', '', '']).map((opt, oIdx) => `
                <div class="flex items-center gap-1.5">
                  <input type="radio" name="correct_${idx}" value="${oIdx}" ${Number(item.correctIndex) === oIdx ? 'checked' : ''} data-qa-c="${idx}" class="qa-c-radio accent-emerald-600" title="الإجابة الصحيحة" />
                  <input type="text" data-qa-opt="${idx}-${oIdx}" value="${(opt || '').replace(/"/g, '&quot;')}" placeholder="خيار ${oIdx + 1}" class="qa-opt-input flex-1 px-2 py-1 rounded-lg border border-slate-300" />
                </div>
              `).join('')}
            </div>
          </div>
        `).join('');
      } else {
        titleEl.textContent = 'أسئلة وأجوبة تطبيقية (قسم العملي)';
        if (state.draftQA.length === 0) {
          listEl.innerHTML = `<div class="text-xs text-slate-400 text-center py-3">لا توجد أسئلة مضافة بعد. اضغط «+ إضافة سؤال» لإضافة سؤال وجواب.</div>`;
          return;
        }
        listEl.innerHTML = state.draftQA.map((item, idx) => `
          <div class="p-3 rounded-xl bg-white border border-slate-200 space-y-2 text-xs">
            <div class="flex items-center justify-between gap-2">
              <span class="font-extrabold text-teal-700">سؤال عملي ${idx + 1}</span>
              <button type="button" data-rm-qa="${idx}" class="btn-rm-qa text-rose-600 font-bold">حذف</button>
            </div>
            <input type="text" data-qa-q="${idx}" value="${(item.question || '').replace(/"/g, '&quot;')}" placeholder="السؤال..." class="qa-q-input w-full px-2.5 py-1.5 rounded-lg border border-slate-300" />
            <textarea rows="2" data-qa-a="${idx}" placeholder="الجواب النموذجي..." class="qa-a-input w-full px-2.5 py-1.5 rounded-lg border border-slate-300">${item.answer || ''}</textarea>
          </div>
        `).join('');
      }

      listEl.querySelectorAll('.btn-rm-qa').forEach(btn => {
        btn.addEventListener('click', () => {
          state.draftQA.splice(Number(btn.dataset.rmQa), 1);
          renderDraftQA();
        });
      });
      listEl.querySelectorAll('.qa-q-input').forEach(inp => {
        inp.addEventListener('input', () => { state.draftQA[Number(inp.dataset.qaQ)].question = inp.value; });
      });
      listEl.querySelectorAll('.qa-opt-input').forEach(inp => {
        inp.addEventListener('input', () => {
          const [qIdx, oIdx] = inp.dataset.qaOpt.split('-').map(Number);
          state.draftQA[qIdx].options[oIdx] = inp.value;
        });
      });
      listEl.querySelectorAll('.qa-c-radio').forEach(rad => {
        rad.addEventListener('change', () => {
          state.draftQA[Number(rad.dataset.qaC)].correctIndex = Number(rad.value);
        });
      });
      listEl.querySelectorAll('.qa-a-input').forEach(inp => {
        inp.addEventListener('input', () => { state.draftQA[Number(inp.dataset.qaA)].answer = inp.value; });
      });
    }

    function renderSubjectsList() {
      document.getElementById('admin-stat-total').textContent = state.subjects.length;
      const filtered = state.subjects.filter(s => {
        if (state.adminFilterYear !== 'all' && s.year !== Number(state.adminFilterYear)) return false;
        if (state.adminFilterSem !== 'all' && s.semester !== Number(state.adminFilterSem)) return false;
        if (state.adminFilterSec !== 'all' && s.section !== state.adminFilterSec) return false;
        return true;
      });

      const listEl = document.getElementById('admin-subjects-list');
      const yearNames = ['', 'السنة 1', 'السنة 2', 'السنة 3', 'السنة 4'];
      if (filtered.length === 0) {
        listEl.innerHTML = `<div class="text-center py-8 text-sm text-slate-400">لا توجد مواد مطابقة للفرز المحدد.</div>`;
      } else {
        listEl.innerHTML = filtered.map(sub => `
          <div class="p-3.5 rounded-xl border border-slate-200 hover:border-teal-300 transition flex flex-col gap-3 bg-slate-50/50" style="display:flex;flex-direction:column;gap:0.75rem;">
            <div class="w-full min-w-0" style="width:100%;min-width:0;">
              <div class="flex flex-wrap items-center gap-1.5 mb-1.5" style="display:flex;flex-wrap:wrap;align-items:center;gap:0.375rem;">
                <span class="px-2 py-0.5 rounded bg-teal-100 text-teal-800 text-[11px] font-bold whitespace-nowrap" style="white-space:nowrap;">${yearNames[sub.year]}</span>
                <span class="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[11px] font-bold whitespace-nowrap" style="white-space:nowrap;">${sub.section === 'exams' ? 'دورات عامة' : (sub.semester === 1 ? 'فصل أول' : 'فصل ثاني')}</span>
                <span class="px-2 py-0.5 rounded ${sub.section === 'exams' ? 'bg-rose-100 text-rose-800' : (sub.section === 'theoretical' ? 'bg-indigo-100 text-indigo-800' : 'bg-amber-100 text-amber-800')} text-[11px] font-bold whitespace-nowrap" style="white-space:nowrap;">
                  ${sub.section === 'theoretical' ? 'نظري' : 'عملي'}
                </span>
                <span class="text-[11px] text-slate-500 font-semibold whitespace-nowrap" style="white-space:nowrap;">${sub.pages.length} صفحات</span>
              </div>
              <div class="font-extrabold text-slate-900 text-sm leading-snug break-words" style="line-height:1.5;word-break:break-word;">${sub.name} <span class="text-xs font-normal text-slate-500" style="white-space:nowrap;">(${sub.code || 'NUR'})</span></div>
              <div class="text-[11px] text-slate-500 mt-0.5 break-all" style="word-break:break-word;">الملف: ${sub.fileName || 'غير مرفق'}</div>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/80" style="display:flex;flex-wrap:wrap;align-items:center;gap:0.375rem;padding-top:0.5rem;border-top:1px solid rgba(226,232,240,0.9);">
              <button type="button" data-toggle-hide="${sub.id}" class="btn-admin-hide px-2.5 py-1.5 rounded-lg border text-xs font-bold whitespace-nowrap ${sub.hidden ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-amber-50 border-amber-200 text-amber-800'}" style="white-space:nowrap;">${sub.hidden ? 'إظهار' : 'إخفاء مؤقت'}</button>
              <button type="button" data-edit-id="${sub.id}" class="btn-admin-edit px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1 whitespace-nowrap" style="white-space:nowrap;">
                <i data-lucide="pencil" class="w-3.5 h-3.5"></i><span>تعديل</span>
              </button>
              <button type="button" data-del-id="${sub.id}" class="btn-admin-del px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 text-xs font-bold text-rose-700 flex items-center gap-1 whitespace-nowrap" style="white-space:nowrap;">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i><span>حذف</span>
              </button>
            </div>
          </div>
        `).join('');

        listEl.querySelectorAll('.btn-admin-hide').forEach(btn => btn.addEventListener('click', () => {
          const s = state.subjects.find(x => x.id === btn.dataset.toggleHide);
          if (!s) return;
          s.hidden = !Boolean(s.hidden);
          saveState();
          renderSubjectsList();
          showToast(s.hidden ? `تم إخفاء المادة مؤقتاً: ${s.name}` : `تم إظهار المادة للطلاب: ${s.name}`);
        }));
        listEl.querySelectorAll('.btn-admin-edit').forEach(btn => btn.addEventListener('click', () => startEditSubject(btn.dataset.editId)));
        listEl.querySelectorAll('.btn-admin-del').forEach(btn => btn.addEventListener('click', () => deleteSubject(btn.dataset.delId)));
      }
      if (window.lucide) window.lucide.createIcons();
    }

    function renderCodeScopeOptions() {
      const select = document.getElementById('code-scope');
      if (!select) return;
      const facItems = [
        ['nursing','كلية التمريض'],['dentistry','كلية طب الأسنان'],['pharmacy','كلية الصيدلة'],
        ['agri_eng','كلية الهندسة الزراعية'],['civil_eng','كلية الهندسة المدنية'],['arch_eng','كلية الهندسة المعمارية'],['it_eng','كلية الهندسة المعلوماتية'],['elec_eng','كلية الهندسة الكهربائية'],
        ['science','كلية العلوم'],['math','قسم الرياضيات'],['chemistry','قسم الكيمياء'],['physics','قسم الفيزياء'],
        ['arabic','قسم اللغة العربية'],['law','كلية الحقوق'],['economics','كلية الاقتصاد'],['history','قسم التاريخ'],['geography','قسم الجغرافيا'],['philosophy','قسم الفلسفة'],['counseling','قسم الإرشاد النفسي'],['english','قسم اللغة الإنجليزية'],['french','قسم اللغة الفرنسية'],
        ['med_inst','المعهد الطبي'],['bus_inst','المعهد التجاري'],['agri_inst','المعهد الزراعي'],['dental_tech','معهد التعويضات السنية']
      ];
      const groups = [
        { label: 'شامل', items: [
          ['all', 'التطبيق كاملاً (كل الكليات والسنوات والفصول والمواد)']
        ]},
        { label: 'حسب الكلية / الفرع (جامعة حلب)', items: facItems.map(([id, nm]) => ['faculty:' + id, 'كلية / فرع: ' + nm]) },
        { label: 'حسب السنة الدراسية', items: [
          ['year:1', 'السنة الأولى كاملة'],
          ['year:2', 'السنة الثانية كاملة'],
          ['year:3', 'السنة الثالثة كاملة'],
          ['year:4', 'السنة الرابعة كاملة'],
          ['year:5', 'السنة الخامسة كاملة']
        ]},
        { label: 'حسب الفصل الدراسي', items: [
          ['sem:1', 'الفصل الأول (جميع السنوات)'],
          ['sem:2', 'الفصل الثاني (جميع السنوات)'],
          ['year:1:sem:1', 'السنة الأولى — الفصل الأول'], ['year:1:sem:2', 'السنة الأولى — الفصل الثاني'],
          ['year:2:sem:1', 'السنة الثانية — الفصل الأول'], ['year:2:sem:2', 'السنة الثانية — الفصل الثاني'],
          ['year:3:sem:1', 'السنة الثالثة — الفصل الأول'], ['year:3:sem:2', 'السنة الثالثة — الفصل الثاني'],
          ['year:4:sem:1', 'السنة الرابعة — الفصل الأول'], ['year:4:sem:2', 'السنة الرابعة — الفصل الثاني'],
          ['year:5:sem:1', 'السنة الخامسة — الفصل الأول'], ['year:5:sem:2', 'السنة الخامسة — الفصل الثاني']
        ]},
        { label: 'حسب المادة المحددة', items: (state.subjects || []).map(s => [
          'subject:' + s.id,
          `${s.section === 'exams' ? 'مادة' : 'مادة'}: ${s.name}`
        ])}
      ];
      select.innerHTML = groups.map(g =>
        `<optgroup label="${g.label}">` + g.items.map(([v, l]) => `<option value="${v}">${l}</option>`).join('') + `</optgroup>`
      ).join('');
    }

    function scopeLabel(scope) {
      if (scope === 'all') return 'التطبيق كاملاً';
      if (scope.startsWith('faculty:')) {
        const fid = scope.split(':')[1];
        const FAC_NAMES_AR = {
          nursing:'كلية التمريض', dentistry:'كلية طب الأسنان', pharmacy:'كلية الصيدلة',
          agri_eng:'كلية الهندسة الزراعية', civil_eng:'كلية الهندسة المدنية', arch_eng:'كلية الهندسة المعمارية', it_eng:'كلية الهندسة المعلوماتية', elec_eng:'كلية الهندسة الكهربائية',
          science:'كلية العلوم', math:'قسم الرياضيات', chemistry:'قسم الكيمياء', physics:'قسم الفيزياء',
          arabic:'قسم اللغة العربية', law:'كلية الحقوق', economics:'كلية الاقتصاد', history:'قسم التاريخ', geography:'قسم الجغرافيا', philosophy:'قسم الفلسفة', counseling:'قسم الإرشاد النفسي', english:'قسم اللغة الإنجليزية', french:'قسم اللغة الفرنسية',
          med_inst:'المعهد الطبي', bus_inst:'المعهد التجاري', agri_inst:'المعهد الزراعي', dental_tech:'معهد التعويضات السنية'
        };
        return 'فرع: ' + (FAC_NAMES_AR[fid] || fid);
      }
      if (scope === 'sem:1') return 'الفصل الأول (كل السنوات)';
      if (scope === 'sem:2') return 'الفصل الثاني (كل السنوات)';
      if (/^year:\d+:sem:\d+$/.test(scope)) {
        const p = scope.split(':');
        return `السنة ${p[1]} — الفصل ${p[3]}`;
      }
                  if (scope.startsWith('year:')) return `السنة ${scope.split(':')[1]} + دوراتها`;
      if (scope.startsWith('subject:')) {
        const subId = scope.split(':')[1];
        const s = state.subjects.find(x => x.id === subId);
        return s ? `${s.section === 'exams' ? 'مادة' : 'مادة'}: ${s.name}` : 'محتوى محدد';
      }
      return scope;
    }

    function renderCodesList() {
      document.getElementById('admin-stat-codes').textContent = state.codes.length;
      const nowTs = Date.now();
      const countAvail = state.codes.filter(c => !c.disabled && !c.used && !(c.expiresAt && nowTs > c.expiresAt)).length;
      const countUsed = state.codes.filter(c => !c.disabled && c.used && !(c.expiresAt && nowTs > c.expiresAt)).length;
      const countDisabled = state.codes.filter(c => Boolean(c.disabled)).length;
      const countExpired = state.codes.filter(c => !c.disabled && c.expiresAt && nowTs > c.expiresAt).length;
      const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      setTxt('stat-codes-avail', countAvail);
      setTxt('stat-codes-used', countUsed);
      setTxt('stat-codes-disabled', countDisabled);
      setTxt('stat-codes-expired', countExpired);
      document.getElementById('codes-summary-badge').textContent = `${countAvail} متاح / ${state.codes.length} إجمالي`;

      const listEl = document.getElementById('admin-codes-list');
      const q = (state.codesSearch || '').trim().toLowerCase();
      const stFilter = state.codesStatusFilter || 'all';
      const filteredCodes = state.codes.filter(c => {
        if (c.archivedByAdmin) return false;
        const isExpired = c.expiresAt && nowTs > c.expiresAt;
        const isDis = Boolean(c.disabled);
        if (stFilter === 'available' && (isDis || c.used || isExpired)) return false;
        if (stFilter === 'used' && (isDis || !c.used || isExpired)) return false;
        if (stFilter === 'disabled' && !isDis) return false;
        if (stFilter === 'expired' && (isDis || !isExpired)) return false;
        if (q) {
          const hay = `${c.code || ''} ${c.note || ''} ${scopeLabel(c.scope)} ${c.usedByDevice || ''} ${c.usedByName || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (filteredCodes.length === 0) {
        listEl.innerHTML = `<div class="text-center py-8 text-sm text-slate-400">${state.codes.length === 0 ? 'لم تقم بتوليد أي أكواد تفعيل بعد.' : 'لا توجد أكواد مطابقة للبحث أو الفلتر المحدد.'}</div>`;
        return;
      }

      const durationLabel = (d) => !d ? 'دائم' : (d === 7 ? 'أسبوعي (7 أيام)' : (d === 30 ? 'شهري (30 يوماً)' : `${d} يوماً`));
      listEl.innerHTML = filteredCodes.map(c => {
        const isExpired = c.expiresAt && Date.now() > c.expiresAt;
        const isDisabled = Boolean(c.disabled);
        const codeStr = c.code || c.docId;
        const statusClass = isDisabled
          ? 'bg-rose-600 text-white'
          : (isExpired ? 'bg-slate-200 text-slate-700' : (c.used ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'));
        const statusText = isDisabled ? 'معطّل' : (isExpired ? 'منتهي' : (c.used ? 'مستخدم' : 'متاح'));
        const remText = c.expiresAt
          ? (Date.now() > c.expiresAt ? 'انتهى' : `ينتهي بعد ${Math.max(1, Math.ceil((c.expiresAt - Date.now()) / 86400000))} يوم`)
          : '';
        return `
        <div class="p-3.5 rounded-xl border ${isDisabled ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200 bg-slate-50/70'} flex flex-wrap items-center justify-between gap-2.5">
          <div class="flex items-start gap-2.5">
            <input type="checkbox" class="code-row-check mt-1 w-4 h-4 rounded accent-teal-600 shrink-0" data-code-select="${codeStr}" />
            <div>
            <div class="flex flex-wrap items-center gap-1.5">
              <code class="px-2.5 py-1 rounded-lg bg-slate-900 text-amber-300 font-extrabold text-xs tracking-wider" dir="ltr">${codeStr}</code>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${statusClass}">${statusText}</span>
              <span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">${durationLabel(c.durationDays)}</span>
              ${(c.codeType === 'friend' || c.codeType === 'group' || (Number(c.maxUses) > 1)) ? `<span class="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200 text-[10px] font-extrabold">${c.codeType === 'friend' ? 'كود الصديق الوفي' : 'كود الشلّة'} (${Array.isArray(c.usedDevices) ? c.usedDevices.length : (c.used ? 1 : 0)}/${Number(c.maxUses) || (c.codeType === 'friend' ? 2 : 1)})</span>` : ''}
              ${remText ? `<span class="text-[10px] font-bold text-slate-600">(${remText})</span>` : ''}
              <span class="text-[11px] font-bold text-teal-700">${scopeLabel(c.scope)}</span>
            </div>
            <div class="text-[11px] text-slate-500 mt-1">
              ${c.note ? `ملاحظة: ${c.note}` : 'بدون ملاحظة'} ${Array.isArray(c.usedNames) && c.usedNames.length ? `• المستخدمون: ${c.usedNames.join('، ')}` : (c.usedByName ? `• المستخدم: ${c.usedByName}` : '')} ${c.usedByDevice ? `• جهاز: ${c.usedByDevice}` : ''}
            </div>
          </div>
          </div>
          <div class="code-row-actions flex flex-wrap items-center gap-1.5" data-code-row="${codeStr}">
            <button type="button" data-wa-code="${codeStr}" ${c.copied ? 'disabled' : ''} class="btn-wa-code px-2.5 py-1.5 rounded-lg border text-xs font-bold transition ${c.copied ? 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed opacity-70' : 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'}" title="إرسال رسالة واتساب جاهزة بالكود">واتساب</button>
            <button type="button" data-copy-code="${codeStr}" ${c.copied ? 'disabled' : ''} class="btn-copy-code px-3 py-1.5 rounded-lg border text-xs font-bold transition ${
              c.copied
                ? 'bg-slate-200 border-slate-300 text-slate-500 cursor-not-allowed opacity-70'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
            }">${c.copied ? 'تم النسخ ومقفل' : 'نسخ'}</button>
            ${codesControlUnlocked ? `
              <button type="button" data-quick-ext="${codeStr}:7" class="btn-quick-ext px-2 py-1.5 rounded-lg bg-teal-50 border border-teal-200 hover:bg-teal-100 text-[11px] font-bold text-teal-800" title="تجديد +7 أيام">+7ي</button>
              <button type="button" data-quick-ext="${codeStr}:30" class="btn-quick-ext px-2 py-1.5 rounded-lg bg-teal-50 border border-teal-200 hover:bg-teal-100 text-[11px] font-bold text-teal-800" title="تجديد +30 يوماً">+30ي</button>
              <button type="button" data-edit-dur="${codeStr}" class="btn-edit-dur px-2.5 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-[11px] font-bold text-indigo-700">تعديل المدة</button>
              <button type="button" data-toggle-dis="${codeStr}" class="btn-toggle-dis px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition ${
                isDisabled
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
                  : 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100'
              }">${isDisabled ? 'إعادة تفعيل' : 'تعطيل الكود'}</button>
            ` : ''}
            <span class="px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-500 cursor-not-allowed select-none" title="تم تعطيل حذف الأكواد">الحذف معطّل</span>
          </div>
        </div>`;
      }).join('');

      listEl.querySelectorAll('.btn-wa-code').forEach(btn => {
        btn.addEventListener('click', () => {
          if (btn.disabled) return;
          const code = btn.dataset.waCode;
          const item = state.codes.find(c => (c.code || c.docId) === code);
          if (!item || item.copied) return;
          const msg = `مرحباً، إليك كود تفعيل تطبيق طلبة كلية التمريض:\n\nالكود: ${code}\nالصلاحية: ${scopeLabel(item.scope)}\nالمدة: ${durationLabel(item.durationDays)}\n${item.note ? 'ملاحظة: ' + item.note + '\n' : ''}\nالكود يعمل على جهاز واحد فقط. بالتوفيق!`;
          window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
          showToast('تم فتح واتساب برسالة الكود الجاهزة');
        });
      });

      // Compute Revenue
      const sold = state.codes.filter(c => c.used || c.copied);
      let rev = 0;
      sold.forEach(c => {
        if (!c.durationDays) rev += Number(state.prices.perm || 0);
        else if (c.durationDays <= 10) rev += Number(state.prices.weekly || 0);
        else rev += Number(state.prices.monthly || 0);
      });
      const revEl = document.getElementById('admin-total-revenue');
      if (revEl) revEl.textContent = `الإجمالي: ${rev.toLocaleString('en-US')} (${sold.length} كود)`;

      listEl.querySelectorAll('.btn-quick-ext').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!codesControlUnlocked) return;
          const [code, daysStr] = btn.dataset.quickExt.split(':');
          const addDays = Number(daysStr) || 7;
          const item = state.codes.find(c => (c.code || c.docId) === code);
          if (!item) return;
          const base = (item.expiresAt && item.expiresAt > Date.now()) ? item.expiresAt : Date.now();
          const newExpiresAt = item.used ? (base + addDays * 86400000) : null;
          const newDuration = item.used ? ((item.durationDays || 0) + addDays) : ((item.durationDays || 0) + addDays);
          item.durationDays = newDuration;
          item.expiresAt = newExpiresAt;
          try { localStorage.setItem(CODES_STORAGE_KEY, JSON.stringify(state.codes)); } catch (e) {}
          if (firestoreDb) {
            try { await firestoreDb.collection('activation_codes').doc(code).update({ durationDays: newDuration, expiresAt: newExpiresAt }); } catch (e) {}
          }
          renderCodesList();
          showToast(`تم تمديد الكود ${code} بمقدار ${addDays} أيام`);
        });
      });

      listEl.querySelectorAll('.btn-toggle-dis').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!codesControlUnlocked) return;
          const code = btn.dataset.toggleDis;
          const item = state.codes.find(c => (c.code || c.docId) === code);
          if (!item) return;
          const newDisabled = !Boolean(item.disabled);
          item.disabled = newDisabled;
          try { localStorage.setItem(CODES_STORAGE_KEY, JSON.stringify(state.codes)); } catch (e) {}
          if (firestoreDb) {
            try { await firestoreDb.collection('activation_codes').doc(code).update({ disabled: newDisabled }); } catch (e) {}
          }
          renderCodesList();
          showToast(newDisabled ? `تم تعطيل الكود فوراً: ${code}` : `تمت إعادة تفعيل الكود: ${code}`);
        });
      });

      listEl.querySelectorAll('.btn-edit-dur').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!codesControlUnlocked) return;
          editingCodeId = btn.dataset.editDur;
          const item = state.codes.find(c => (c.code || c.docId) === editingCodeId);
          if (!item) return;
          document.getElementById('edit-code-label').textContent = editingCodeId;
          const sel = document.getElementById('edit-code-duration-select');
          if (!item.durationDays) sel.value = '0';
          else if ([7, 30, 90].includes(Number(item.durationDays))) sel.value = String(item.durationDays);
          else {
            sel.value = 'custom';
            document.getElementById('edit-code-custom-days').value = item.durationDays;
          }
          document.getElementById('edit-code-custom-wrap').classList.toggle('hidden', sel.value !== 'custom');
          document.getElementById('edit-code-modal').classList.remove('hidden');
        });
      });

            listEl.querySelectorAll('.btn-copy-code').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (btn.disabled) return;
          const code = btn.dataset.copyCode;
          const item = state.codes.find(c => (c.code || c.docId) === code);
          if (!item || item.copied) return;

          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(code).catch(() => {});
          } else {
            const ta = document.createElement('textarea');
            ta.value = code;
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (e) {}
            document.body.removeChild(ta);
          }

          item.copied = true;
          item.copiedAt = Date.now();
          try { localStorage.setItem(CODES_STORAGE_KEY, JSON.stringify(state.codes)); } catch (e) {}
          if (firestoreDb) {
            try { await firestoreDb.collection('activation_codes').doc(code).update({ copied: true, copiedAt: item.copiedAt }); } catch (e) {}
          }
          renderCodesList();
          showToast(`تم نسخ الكود وتعطيل أزراره: ${code}`);
        });
      });
    }

    function renderDesignerInputs() {
      document.getElementById('des-input-name').value = state.designer.name;
      document.getElementById('des-input-title').value = state.designer.title;
      document.getElementById('des-input-college').value = state.designer.college;
      document.getElementById('des-input-bio').value = state.designer.bio;
      document.getElementById('des-input-phone').value = state.designer.phone;
      document.getElementById('des-input-email').value = state.designer.email;
    }

    function renderAll() {
      renderTabs();
      renderSubjectsList();
      renderCodeScopeOptions();
      renderCodesList();
      renderDesignerInputs();
      renderReportsList();
      const pw = document.getElementById('price-weekly'); if (pw) pw.value = state.prices.weekly || 0;
      const pm = document.getElementById('price-monthly'); if (pm) pm.value = state.prices.monthly || 0;
      const pp = document.getElementById('price-perm'); if (pp) pp.value = state.prices.perm || 0;
      setDesignerLockState(designerUnlocked);
      renderDraftQA();
      if (window.lucide) window.lucide.createIcons();
    }

    function startEditSubject(id) {
      const sub = state.subjects.find(s => s.id === id);
      if (!sub) return;
      document.getElementById('sub-edit-id').value = sub.id;
      document.getElementById('sub-name').value = sub.name;
      document.getElementById('sub-code').value = sub.code || '';
      if (document.getElementById('sub-university')) document.getElementById('sub-university').value = String(sub.university || 'aleppo');
      if (document.getElementById('sub-faculty')) {
        document.getElementById('sub-faculty').value = String(sub.faculty || 'nursing');
        if (typeof window.__v340SyncSubYearOptions === 'function') window.__v340SyncSubYearOptions();
      }
      document.getElementById('sub-year').value = String(sub.year);
      document.getElementById('sub-semester').value = String(sub.semester);
      document.getElementById('sub-section').value = sub.section;
      document.getElementById('sub-desc').value = sub.desc || '';
      document.getElementById('sub-pages-text').value = sub.pages.map(p => p.content).join('\n===\n');
      currentScientificSummary = sub.writtenSummary || '';
      state.draftQA = (sub.section === 'theoretical' || sub.section === 'exams')
        ? JSON.parse(JSON.stringify(sub.mcqs || []))
        : JSON.parse(JSON.stringify(sub.qaList || []));
      updateScientificSummaryPreview();
      state.pendingUploadedFileName = sub.fileName || '';
      document.getElementById('file-parse-status').textContent = `الملف الحالي: ${sub.fileName || 'محتوى نصي'} (${sub.pages.length} صفحات)`;
      document.getElementById('manual-pages-badge').textContent = `${sub.pages.length} صفحات`;
      document.getElementById('admin-form-title').innerHTML = `<i data-lucide="pencil" class="w-5 h-5 text-amber-600"></i><span>تعديل المادة: ${sub.name}</span>`;
      document.getElementById('admin-submit-label').textContent = 'حفظ التعديلات';
      document.getElementById('btn-cancel-edit').classList.remove('hidden');
      renderDraftQA();
      if (window.lucide) window.lucide.createIcons();
    }

    function resetAdminForm() {
      document.getElementById('admin-subject-form').reset();
      document.getElementById('sub-edit-id').value = '';
      state.draftQA = [];
      state.pendingUploadedFileName = '';
      currentScientificSummary = '';
      document.getElementById('scientific-summary-preview').textContent = 'ارفع ملف المادة أو أدخل الصفحات ليظهر الملخص العلمي المولّد تلقائياً هنا.';
      document.getElementById('file-parse-status').textContent = 'يتم استخراج النص تلقائياً صفحةً بصفحة لتمكين ميزة «اسألني» برقم الصفحة.';
      document.getElementById('manual-pages-badge').textContent = '0 صفحات';
      document.getElementById('admin-form-title').innerHTML = `<i data-lucide="plus-circle" class="w-5 h-5 text-teal-600"></i><span>إضافة مادة جديدة وتحديد فرزها</span>`;
      document.getElementById('admin-submit-label').textContent = 'حفظ وإضافة المادة لتطبيق الطلبة';
      document.getElementById('btn-cancel-edit').classList.add('hidden');
      renderDraftQA();
      if (window.lucide) window.lucide.createIcons();
    }

    function deleteSubject(id) {
      state.subjects = state.subjects.filter(s => s.id !== id);
      deleteSubjectFromCloud(id);
      saveState();
      renderAll();
      showToast('تم حذف المادة ومزامنة التحديث');
    }

    // Event Listeners
    document.getElementById('tab-admin-subjects')?.addEventListener('click', () => { state.activeTab = 'subjects'; renderTabs(); });
    document.getElementById('tab-admin-codes')?.addEventListener('click', () => { state.activeTab = 'codes'; renderTabs(); });
    document.getElementById('tab-admin-designer')?.addEventListener('click', () => { state.activeTab = 'designer'; renderTabs(); });

    document.getElementById('sub-section')?.addEventListener('change', () => {
      const sec = document.getElementById('sub-section').value;
      const hasPages = document.getElementById('sub-pages-text').value.trim().length > 0;
      if (sec === 'exams') {
        state.draftQA = [];
        renderDraftQA();
        updateScientificSummaryPreview();
      } else if (hasPages) {
        autoGenerateScientificQA(false);
        updateScientificSummaryPreview();
      } else {
        state.draftQA = [];
        renderDraftQA();
      }
    });

    
    function autoGenerateScientificQA(showNotice) {
      const rawPages = document.getElementById('sub-pages-text').value.split('===').map(s => s.trim()).filter(Boolean);
      if (rawPages.length === 0) {
        if (showNotice) showToast('ارفع ملف المادة أو أدخل الصفحات أولاً');
        return;
      }
      const pages = rawPages.map((content, idx) => ({ pageNumber: idx + 1, content }));
      const sec = document.getElementById('sub-section').value;
      if (sec === 'exams') {
        if (showNotice) showToast('قسم المواد الدراسية لا يولّد الأسئلة تلقائياً — يمكنك رفع الملف أو الإضافة يدوياً');
        return;
      }
      if (sec === 'theoretical') {
        state.draftQA = generateScientificMCQsFromFile(pages);
      } else {
        state.draftQA = generateScientificPracticalQAFromFile(pages);
      }
      renderDraftQA();
      if (showNotice) showToast(`تم توليد ${state.draftQA.length} سؤالاً علمياً حصرياً من داخل الملف فقط`);
    }

    document.getElementById('btn-auto-qa')?.addEventListener('click', () => autoGenerateScientificQA(true));

    document.getElementById('btn-add-qa-item')?.addEventListener('click', () => {
      const sec = document.getElementById('sub-section').value;
      if (sec === 'theoretical' || sec === 'exams') {
        state.draftQA.push({ question: '', options: ['', '', '', ''], correctIndex: 0, page: 1 });
      } else {
        state.draftQA.push({ question: '', answer: '', page: 1 });
      }
      renderDraftQA();
    });

    document.getElementById('btn-auto-summary')?.addEventListener('click', () => {
      updateScientificSummaryPreview();
      if (!currentScientificSummary) {
        showToast('ارفع ملف المادة أو أدخل الصفحات أولاً');
      } else {
        showToast('تم إعادة توليد الملخص العلمي تلقائياً');
      }
    });

    document.getElementById('sub-file-input')?.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const statusEl = document.getElementById('file-parse-status');
      const textarea = document.getElementById('sub-pages-text');
      state.pendingUploadedFileName = file.name;
      statusEl.textContent = 'جاري قراءة الملف واستخراج الصفحات...';

      try {
        let extractedPages = [];
        if (file.name.toLowerCase().endsWith('.pdf') && window.pdfjsLib) {
          const arrayBuffer = await file.arrayBuffer();
          const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ').replace(/\s+/g, ' ').trim();
            extractedPages.push(pageText || `[صفحة ${i} فارغة أو صورة]`);
          }
        } else {
          const text = await file.text();
          if (text.includes('===')) {
            extractedPages = text.split('===').map(p => p.trim()).filter(Boolean);
          } else {
            let remaining = text.trim();
            while (remaining.length > 0) {
              if (remaining.length <= 1000) { extractedPages.push(remaining); break; }
              let cut = remaining.lastIndexOf(' ', 1000);
              if (cut < 200) cut = 1000;
              extractedPages.push(remaining.slice(0, cut).trim());
              remaining = remaining.slice(cut).trim();
            }
          }
        }
        textarea.value = extractedPages.join('\n===\n');
        document.getElementById('manual-pages-badge').textContent = `${extractedPages.length} صفحات`;
        statusEl.textContent = `تم استخراج ${extractedPages.length} صفحة بنجاح من "${file.name}"`;
        updateScientificSummaryPreview();
        autoGenerateScientificQA(false);
        showToast(`تمت قراءة ${extractedPages.length} صفحة وتوليد الملخص والأسئلة علمياً من الملف`);
      } catch (err) {
        statusEl.textContent = 'تعذرت قراءة الملف تلقائياً، يمكنك لصق الصفحات يدوياً.';
      }
    });

    document.getElementById('sub-pages-text')?.addEventListener('input', (e) => {
      const count = e.target.value.split('===').map(s => s.trim()).filter(Boolean).length;
      document.getElementById('manual-pages-badge').textContent = `${count} صفحات`;
      updateScientificSummaryPreview();
    });

    document.getElementById('btn-cancel-edit')?.addEventListener('click', resetAdminForm);

    document.getElementById('admin-subject-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const editId = document.getElementById('sub-edit-id').value;
      const name = document.getElementById('sub-name').value.trim();
      const code = document.getElementById('sub-code').value.trim() || 'NUR';
      const _uniEl = document.getElementById('sub-university');
      const _facEl = document.getElementById('sub-faculty');
      const university = _uniEl ? _uniEl.value : 'aleppo';
      const universityName = _uniEl && _uniEl.selectedOptions[0] ? _uniEl.selectedOptions[0].textContent.trim() : 'جامعة حلب';
      const faculty = _facEl ? _facEl.value : 'nursing';
      const facultyName = _facEl && _facEl.selectedOptions[0] ? _facEl.selectedOptions[0].textContent.trim() : 'كلية التمريض';
      const year = Number(document.getElementById('sub-year').value);
      const semester = Number(document.getElementById('sub-semester').value);
      const section = document.getElementById('sub-section').value;
      const desc = document.getElementById('sub-desc').value.trim();
      const rawPages = document.getElementById('sub-pages-text').value.split('===').map(s => s.trim()).filter(Boolean);
      const pages = rawPages.map((content, idx) => ({ pageNumber: idx + 1, content }));
      const writtenSummary = section === 'exams' ? '' : generateScientificSummary(pages, name, section);
      const fileName = state.pendingUploadedFileName || `${name.replace(/\s+/g, '_')}.txt`;

      let mcqs = [];
      let qaList = [];
      if (section === 'exams') {
        // Past exams section: strictly keep only what the admin uploaded/entered (no auto-generation)
        mcqs = state.draftQA.filter(q => q.question && q.question.trim());
      } else if (section === 'theoretical') {
        const draftM = state.draftQA.filter(q => q.question && q.question.trim());
        mcqs = draftM.length > 0 ? draftM : generateScientificMCQsFromFile(pages);
        qaList = generateScientificPracticalQAFromFile(pages);
      } else {
        const draftQ = state.draftQA.filter(q => q.question && q.question.trim());
        qaList = draftQ.length > 0 ? draftQ : generateScientificPracticalQAFromFile(pages);
        mcqs = generateScientificMCQsFromFile(pages);
      }

      if (editId) {
        const idx = state.subjects.findIndex(s => s.id === editId);
        if (idx !== -1) {
          state.subjects[idx] = { ...state.subjects[idx], name, code, university, universityName, faculty, facultyName, year, semester, section, desc, fileName, pages, writtenSummary, mcqs, qaList, updatedAt: Date.now() };
        }
        showToast('تم تحديث المادة ومزامنتها');
      } else {
        state.subjects.push({ id: 'sub-' + Date.now(), name, code, university, universityName, faculty, facultyName, year, semester, section, desc, fileName, pages, writtenSummary, mcqs, qaList, hidden: false, createdAt: Date.now(), updatedAt: Date.now() });
        showToast('تمت إضافة المادة ومزامنتها مع تطبيق الطلبة');
      }
      saveState();
      resetAdminForm();
      renderAll();
    });

    document.getElementById('admin-code-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const scope = document.getElementById('code-scope').value;
      const durationVal = Number(document.getElementById('code-duration').value);
      const durationDays = durationVal > 0 ? durationVal : null;
      const count = Math.min(50, Math.max(1, Number(document.getElementById('code-count').value) || 1));
      const note = document.getElementById('code-note').value.trim();

      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const randPart = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');

      for (let i = 0; i < count; i++) {
        let code = `NUR-${randPart()}-${randPart()}`;
        while (state.codes.some(c => c.code === code)) {
          code = `NUR-${randPart()}-${randPart()}`;
        }
        const codeType = document.getElementById('code-type-select')?.value || 'single';
        const maxUses = codeType === 'friend' ? 2 : (codeType === 'group' ? Math.min(30, Math.max(3, Number(document.getElementById('code-group-size')?.value) || 4)) : 1);
        const record = { code, scope, durationDays, note, codeType, maxUses, used: false, copied: false, usedByDevice: '', usedByName: '', usedByPhone: '', usedDevices: [], usedNames: [], usedPhones: [], usedAccounts: [], expiresAt: null, createdAt: Date.now() };
        state.codes.unshift(record);
        if (firestoreDb) {
          try { await firestoreDb.collection('activation_codes').doc(code).set(record); } catch (err) {}
        }
      }
      try { localStorage.setItem(CODES_STORAGE_KEY, JSON.stringify(state.codes)); } catch (e) {}
      document.getElementById('code-note').value = '';
      renderCodesList();
      showToast(`تم توليد ${count} كود تفعيل عشوائي بنجاح`);
    });

        document.getElementById('btn-unlock-codes-ctrl')?.addEventListener('click', () => {
      const pin = document.getElementById('codes-pin-input').value.trim();
      const errEl = document.getElementById('codes-pin-err');
      if (pin === OWNER_PIN) {
        errEl.classList.add('hidden');
        document.getElementById('codes-pin-input').value = '';
        codesControlUnlocked = true;
        document.getElementById('codes-ctrl-lock-box').classList.add('hidden');
        document.getElementById('codes-ctrl-unlocked-bar').classList.remove('hidden');
        renderCodesList();
        showToast('تم فتح التحكم بالأكواد (التعطيل وتعديل المدة)');
      } else {
        errEl.textContent = 'كلمة الحماية غير صحيحة.';
        errEl.classList.remove('hidden');
      }
    });

    document.getElementById('btn-relock-codes-ctrl')?.addEventListener('click', () => {
      codesControlUnlocked = false;
      document.getElementById('codes-ctrl-lock-box').classList.remove('hidden');
      document.getElementById('codes-ctrl-unlocked-bar').classList.add('hidden');
      renderCodesList();
      showToast('تمت إعادة قفل التحكم بالأكواد');
    });

    document.getElementById('btn-close-edit-code')?.addEventListener('click', () => {
      document.getElementById('edit-code-modal').classList.add('hidden');
    });
    document.getElementById('edit-code-duration-select')?.addEventListener('change', (e) => {
      document.getElementById('edit-code-custom-wrap').classList.toggle('hidden', e.target.value !== 'custom');
    });
    document.getElementById('edit-code-duration-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!codesControlUnlocked || !editingCodeId) return;
      const item = state.codes.find(c => (c.code || c.docId) === editingCodeId);
      if (!item) return;
      const selVal = document.getElementById('edit-code-duration-select').value;
      const days = selVal === 'custom'
        ? Math.max(1, Number(document.getElementById('edit-code-custom-days').value) || 1)
        : (Number(selVal) > 0 ? Number(selVal) : null);

      const newExpiresAt = item.used
        ? (days ? (Date.now() + days * 86400000) : null)
        : null;

      item.durationDays = days;
      item.expiresAt = newExpiresAt;
      try { localStorage.setItem(CODES_STORAGE_KEY, JSON.stringify(state.codes)); } catch (err) {}
      if (firestoreDb) {
        try {
          await firestoreDb.collection('activation_codes').doc(editingCodeId).update({
            durationDays: days,
            expiresAt: newExpiresAt
          });
        } catch (err) {}
      }
      document.getElementById('edit-code-modal').classList.add('hidden');
      renderCodesList();
      showToast(`تم تحديث مدة الكود ${editingCodeId} ومزامنتها فوراً`);
    });

        document.getElementById('btn-unlock-designer')?.addEventListener('click', () => {
      const pin = document.getElementById('designer-pin-input').value.trim();
      const errEl = document.getElementById('designer-pin-error');
      if (pin === OWNER_PIN) {
        errEl.classList.add('hidden');
        document.getElementById('designer-pin-input').value = '';
        setDesignerLockState(true);
        showToast('تم فتح تعديل معلومات الملكية');
      } else {
        errEl.textContent = 'كلمة الحماية غير صحيحة. المعلومات ثابتة ومحمية.';
        errEl.classList.remove('hidden');
      }
    });

    document.getElementById('btn-relock-designer')?.addEventListener('click', () => {
      setDesignerLockState(false);
      renderDesignerInputs();
      showToast('تمت إعادة قفل معلومات الملكية');
    });

    document.getElementById('admin-designer-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!designerUnlocked) {
        showToast('يجب إدخال كلمة الحماية أولاً');
        return;
      }
      state.designer = {
        name: document.getElementById('des-input-name').value.trim(),
        title: document.getElementById('des-input-title').value.trim(),
        college: document.getElementById('des-input-college').value.trim(),
        bio: document.getElementById('des-input-bio').value.trim(),
        phone: document.getElementById('des-input-phone').value.trim(),
        email: document.getElementById('des-input-email').value.trim()
      };
      saveState();
      setDesignerLockState(false);
      showToast('تم تحديث بيانات الملكية ومزامنتها وإعادة قفلها');
    });

    document.getElementById('admin-filter-year')?.addEventListener('change', (e) => { state.adminFilterYear = e.target.value; renderSubjectsList(); });
    document.getElementById('admin-filter-sem')?.addEventListener('change', (e) => { state.adminFilterSem = e.target.value; renderSubjectsList(); });
    document.getElementById('admin-filter-sec')?.addEventListener('change', (e) => { state.adminFilterSec = e.target.value; renderSubjectsList(); });

    document.getElementById('btn-open-firebase-modal')?.addEventListener('click', () => {
      const cfg = getActiveFirebaseConfig() || {};
      document.getElementById('fb-api-key').value = cfg.apiKey || '';
      document.getElementById('fb-project-id').value = cfg.projectId || '';
      document.getElementById('fb-auth-domain').value = cfg.authDomain || '';
      document.getElementById('fb-app-id').value = cfg.appId || '';
      document.getElementById('firebase-modal').classList.remove('hidden');
    });
    document.getElementById('btn-close-fb-modal')?.addEventListener('click', () => document.getElementById('firebase-modal').classList.add('hidden'));
    document.getElementById('firebase-config-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const cfg = {
        apiKey: document.getElementById('fb-api-key').value.trim(),
        projectId: document.getElementById('fb-project-id').value.trim(),
        authDomain: document.getElementById('fb-auth-domain').value.trim(),
        appId: document.getElementById('fb-app-id').value.trim()
      };
      try { localStorage.setItem(FIREBASE_CFG_KEY, JSON.stringify(cfg)); } catch (err) {}
      document.getElementById('firebase-modal').classList.add('hidden');
      initFirebase();
      await pushToFirebase();
      showToast('تم حفظ إعدادات Firebase والاتصال بنجاح');
    });
    document.getElementById('btn-clear-fb-cfg')?.addEventListener('click', () => {
      try { localStorage.removeItem(FIREBASE_CFG_KEY); } catch (err) {}
      firestoreDb = null;
      updateFirebaseStatusUI(false);
      document.getElementById('firebase-modal').classList.add('hidden');
      showToast('تم فصل اتصال Firebase');
    });
    document.getElementById('btn-push-cloud-now')?.addEventListener('click', async () => {
      if (!firestoreDb) { document.getElementById('btn-open-firebase-modal').click(); return; }
      await pushToFirebase();
      showToast('تمت مزامنة كافة البيانات مع Firebase بنجاح');
    });

    document.getElementById('btn-disable-old-version')?.addEventListener('click', async () => {
      if (!firestoreDb) { document.getElementById('btn-open-firebase-modal').click(); return; }
      try {
        await firestoreDb.collection('nursing_app').doc('main_state').set({
          subjects: [{
            id: 'old-version-disabled',
            name: '⚠️ هذه النسخة قديمة ومعطلة — يرجى التحديث للنسخة الجديدة',
            code: 'OLD',
            year: 1,
            semester: 1,
            section: 'theoretical',
            desc: 'تم إيقاف هذه النسخة القديمة. تواصل مع فريق من المختصين (عبر تلغرام @librarynurs) للحصول على التحديث الجديد.',
            fileName: 'نسخة_معطلة.txt',
            pages: [{ pageNumber: 1, content: 'تم إيقاف هذه النسخة القديمة. يرجى تحميل التحديث الجديد.' }]
          }],
          designer: state.designer,
          updatedAt: Date.now()
        });
        showToast('تم تعطيل النسخة القديمة وإظهار إشعار الإيقاف للجميع');
      } catch (e) {
        showToast('تعذر تعطيل النسخة القديمة، تحقق من الاتصال بـ Firebase');
      }
    });


    // Broadcast announcement
    document.getElementById('btn-publish-announcement')?.addEventListener('click', () => {
      const text = document.getElementById('admin-announcement-input').value.trim();
      if (!text) { showToast('اكتب نص الإشعار أولاً'); return; }
      state.announcement = { text, updatedAt: Date.now() };
      saveState();
      showToast('تم نشر الإشعار العام لجميع الطلاب فوراً');
    });
    document.getElementById('btn-clear-announcement')?.addEventListener('click', () => {
      state.announcement = null;
      document.getElementById('admin-announcement-input').value = '';
      saveState();
      showToast('تم إخفاء الإشعار العام');
    });

    // Backup Export & Import
    document.getElementById('btn-export-backup')?.addEventListener('click', () => {
      const backup = {
        exportedAt: new Date().toISOString(),
        version: 'v5',
        subjects: state.subjects,
        designer: state.designer,
        announcement: state.announcement,
        codes: state.codes
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nursing_backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('تم تصدير النسخة الاحتياطية بنجاح');
    });

    document.getElementById('input-import-backup')?.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (!data.splitMode && Array.isArray(data.subjects) && data.subjects.length) state.subjects = data.subjects;
        if (data.designer) state.designer = { ...DEFAULT_DESIGNER, ...data.designer };
        if (data.announcement !== undefined) state.announcement = data.announcement;
        if (Array.isArray(data.codes)) {
          state.codes = data.codes;
          try { localStorage.setItem(CODES_STORAGE_KEY, JSON.stringify(state.codes)); } catch (err) {}
          if (firestoreDb) {
            for (const c of state.codes) {
              const id = c.code || c.docId;
              if (id) { try { await firestoreDb.collection('activation_codes').doc(id).set(c); } catch (err) {} }
            }
          }
        }
        saveState();
        renderAll();
        showToast('تمت استعادة النسخة الاحتياطية ومزامنتها');
      } catch (err) {
        showToast('ملف النسخة الاحتياطية غير صالح');
      }
      e.target.value = '';
    });

    // Codes Search & Status Filter
    document.getElementById('codes-search-input')?.addEventListener('input', (e) => {
      state.codesSearch = e.target.value;
      renderCodesList();
    });
    document.getElementById('codes-status-filter')?.addEventListener('change', (e) => {
      state.codesStatusFilter = e.target.value;
      renderCodesList();
    });


    function renderReportsList() {
      const listEl = document.getElementById('admin-reports-list');
      const badge = document.getElementById('admin-reports-badge');
      const summary = document.getElementById('reports-summary-label');
      if (!listEl) return;
      const openCount = state.reports.filter(r => !r.resolved).length;
      if (badge) badge.textContent = openCount;
      if (summary) summary.textContent = `${openCount} قيد المراجعة / ${state.reports.length} إجمالي`;
      if (state.reports.length === 0) {
        listEl.innerHTML = `<div class="text-center py-8 text-sm text-slate-400">لا توجد بلاغات واردة من الطلاب حالياً.</div>`;
        return;
      }
      listEl.innerHTML = state.reports.map(r => `
        <div class="p-4 rounded-xl border ${r.resolved ? 'bg-slate-50 border-slate-200 opacity-75' : 'bg-amber-50/50 border-amber-200'} flex flex-wrap items-start justify-between gap-3">
          <div class="space-y-1 text-xs min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-extrabold text-teal-800">${r.subjectName || 'مادة'}</span>
              ${r.page ? `<span class="px-2 py-0.5 rounded bg-teal-100 text-teal-800 font-bold">صفحة ${r.page}</span>` : ''}
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${r.resolved ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">${r.resolved ? 'تمت المعالجة' : 'جديد'}</span>
            </div>
            <p class="text-slate-800 text-sm leading-relaxed">${r.message || ''}</p>
            <div class="text-[10px] text-slate-400">${r.createdAt ? new Date(r.createdAt).toLocaleString('ar-SY') : ''}</div>
          </div>
          <button type="button" data-resolve-rep="${r.id}" class="btn-resolve-rep px-3 py-1.5 rounded-lg border text-xs font-bold shrink-0 ${r.resolved ? 'bg-white border-slate-300 text-slate-600' : 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'}">${r.resolved ? 'إعادة فتح' : 'تمت المعالجة'}</button>
        </div>
      `).join('');
      listEl.querySelectorAll('.btn-resolve-rep').forEach(btn => {
        btn.addEventListener('click', async () => {
          const rep = state.reports.find(x => x.id === btn.dataset.resolveRep);
          if (!rep) return;
          rep.resolved = !Boolean(rep.resolved);
          try { localStorage.setItem('nursing_student_reports_v1', JSON.stringify(state.reports)); } catch (e) {}
          if (firestoreDb) {
            try { await firestoreDb.collection('student_reports').doc(rep.id).update({ resolved: rep.resolved }); } catch (e) {}
          }
          renderReportsList();
          showToast(rep.resolved ? 'تم تحديد البلاغ كـ تمت المعالجة' : 'تمت إعادة فتح البلاغ');
        });
      });
    }

    document.getElementById('tab-admin-reports')?.addEventListener('click', () => { state.activeTab = 'reports'; renderTabs(); renderReportsList(); });

    ['price-weekly', 'price-monthly', 'price-perm'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const key = id === 'price-weekly' ? 'weekly' : (id === 'price-monthly' ? 'monthly' : 'perm');
      el.addEventListener('input', () => {
        state.prices[key] = Number(el.value) || 0;
        try { localStorage.setItem('nursing_code_prices_v1', JSON.stringify(state.prices)); } catch (e) {}
        renderCodesList();
      });
    });


    // Admin Full-Screen Lock Gate (PIN: 11223366)
    function updateAdminGateUI() {
      const unlocked = sessionStorage.getItem('nursing_admin_unlocked_v1') === '1';
      const screen = document.getElementById('admin-lock-screen');
      if (screen) screen.classList.toggle('hidden', unlocked);
    }
    updateAdminGateUI();

    document.getElementById('admin-gate-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const pin = document.getElementById('admin-gate-pin').value.trim();
      const err = document.getElementById('admin-gate-err');
      if (pin === OWNER_PIN) {
        sessionStorage.setItem('nursing_admin_unlocked_v1', '1');
        document.getElementById('admin-gate-pin').value = '';
        err.classList.add('hidden');
        updateAdminGateUI();
        showToast('تم فتح لوحة الإدارة');
      } else {
        err.textContent = 'كلمة الحماية غير صحيحة.';
        err.classList.remove('hidden');
      }
    });

    const lockAppBtn = document.getElementById('btn-lock-admin-app');
    if (lockAppBtn) {
      lockAppBtn.addEventListener('click', () => {
        sessionStorage.removeItem('nursing_admin_unlocked_v1');
        updateAdminGateUI();
      });
    }

    // Offline PWA Service Worker Registration (safe for GitHub Pages / HTTPS)
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }

    loadState();
    renderAll();
    initFirebase();
  
    // =========================================================================
    // ADMIN PRODUCTION SUITE v3 (Storage Upload, Push Notifs, Analytics, Cloud Backups)
    // =========================================================================
    async function pushNotificationToStudents(title, body, type) {
      if (!firestoreDb) return;
      try {
        await firestoreDb.collection('app_notifications').add({
          title: String(title || 'تحديث جديد').slice(0, 120),
          body: String(body || '').slice(0, 500),
          type: type || 'info',
          createdAt: Date.now()
        });
      } catch (e) {
        console.warn('Notification push failed:', e);
      }
    }

    // Hook Publish Announcement to also push notification
    document.getElementById('btn-publish-announcement')?.addEventListener('click', () => {
      const txt = (document.getElementById('admin-announcement-input')?.value || '').trim();
      if (txt) pushNotificationToStudents('إعلان من الإدارة', txt, 'announcement');
    });

    // Firebase Storage Upload Handler
    document.getElementById('btn-upload-storage-file')?.addEventListener('click', async () => {
      const fileInput = document.getElementById('sub-storage-file-input');
      const file = fileInput?.files?.[0];
      const statusEl = document.getElementById('storage-upload-status');
      const progWrap = document.getElementById('storage-upload-progress-wrap');
      const progBar = document.getElementById('storage-upload-progress');
      if (!file) {
        if (typeof showToast === 'function') showToast('اختر ملفاً أولاً لرفعه إلى Firebase Storage');
        return;
      }
      if (!window.firebase || !firebase.storage) {
        if (typeof showToast === 'function') showToast('مكتبة Firebase Storage غير متوفرة حالياً');
        return;
      }
      const year = document.getElementById('sub-year')?.value || '1';
      const safeName = file.name.replace(/[^\w.\-\u0600-\u06FF]/g, '_');
      const path = `subject_files/year_${year}/${Date.now()}_${safeName}`;
      try {
        if (progWrap) progWrap.classList.remove('hidden');
        if (statusEl) statusEl.textContent = 'جارٍ الرفع...';
        const ref = firebase.storage().ref().child(path);
        const task = ref.put(file);
        task.on('state_changed',
          snap => {
            const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 100);
            if (progBar) progBar.style.width = pct + '%';
            if (statusEl) statusEl.textContent = `${pct}%`;
          },
          err => {
            const code = (err && err.code) ? err.code : 'unknown';
            let hint = 'تحقق من تفعيل Firebase Storage ونشر قواعده (allow read, write: if true;)';
            if (code.includes('unauthorized')) hint = 'صلاحية Storage مرفوضة — افتح Storage → Rules وانشر قواعد القراءة/الكتابة';
            else if (code.includes('bucket-not-found')) hint = 'لم يتم إنشاء Storage Bucket في مشروع nurs study بعد';
            else if (code.includes('retry-limit')) hint = 'انتهت مهلة الرفع — تحقق من سرعة الإنترنت أو حجم الملف';
            if (statusEl) statusEl.textContent = `فشل الرفع (${code}): ${hint}`;
            if (typeof showToast === 'function') showToast(`فشل الرفع إلى Storage (${code})`);
          },
          async () => {
            const url = await task.snapshot.ref.getDownloadURL();
            const urlInput = document.getElementById('sub-storage-url');
            const nameInput = document.getElementById('sub-storage-name');
            if (urlInput) urlInput.value = url;
            if (nameInput && !nameInput.value) nameInput.value = file.name;
            if (statusEl) statusEl.textContent = 'تم الرفع ✓';
            if (typeof showToast === 'function') showToast('تم رفع الملف إلى Firebase Storage بنجاح');
          }
        );
      } catch (e) {
        if (statusEl) statusEl.textContent = 'خطأ في الرفع';
      }
    });

    // Attach externalFileUrl / externalFileName whenever saveSubjectToCloud runs
    if (typeof saveSubjectToCloud === 'function') {
      const _origSaveSub = saveSubjectToCloud;
      saveSubjectToCloud = async function(subject) {
        const urlVal = (document.getElementById('sub-storage-url')?.value || '').trim();
        const nameVal = (document.getElementById('sub-storage-name')?.value || '').trim();
        if (subject) {
          if (urlVal && !subject.externalFileUrl) subject.externalFileUrl = urlVal;
          if (nameVal && !subject.externalFileName) subject.externalFileName = nameVal;
        }
        return _origSaveSub(subject);
      };
    }

    // Analytics Tab Toggle & Loader
    function showAdminAnalyticsPanel() {
      ['panel-admin-subjects', 'panel-admin-codes', 'panel-admin-reports', 'panel-admin-designer'].forEach(id => {
        document.getElementById(id)?.classList.add('hidden');
      });
      document.getElementById('panel-admin-analytics')?.classList.remove('hidden');
      ['tab-admin-subjects', 'tab-admin-codes', 'tab-admin-reports', 'tab-admin-designer'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          el.classList.remove('bg-teal-600', 'text-white', 'shadow-sm');
          el.classList.add('text-slate-700');
        }
      });
      const anBtn = document.getElementById('tab-admin-analytics');
      if (anBtn) {
        anBtn.classList.add('bg-teal-600', 'text-white', 'shadow-sm');
        anBtn.classList.remove('text-slate-700');
      }
      loadAdminAnalytics();
    }
    ['tab-admin-subjects', 'tab-admin-codes', 'tab-admin-reports', 'tab-admin-designer'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', () => {
        document.getElementById('panel-admin-analytics')?.classList.add('hidden');
        const anBtn = document.getElementById('tab-admin-analytics');
        if (anBtn) {
          anBtn.classList.remove('bg-teal-600', 'text-white', 'shadow-sm');
          anBtn.classList.add('text-slate-700');
        }
      });
    });
    document.getElementById('tab-admin-analytics')?.addEventListener('click', showAdminAnalyticsPanel);
    document.getElementById('btn-refresh-analytics')?.addEventListener('click', loadAdminAnalytics);

    async function loadAdminAnalytics() {
      const tbody = document.getElementById('analytics-subjects-tbody');
      if (!firestoreDb) {
        if (tbody) tbody.innerHTML = '<tr><td colspan="8" class="p-4 text-center text-rose-500">لا يوجد اتصال بـ Firestore حالياً.</td></tr>';
        return;
      }
      try {
        const sumDoc = await firestoreDb.collection('app_analytics').doc('summary').get();
        const sum = sumDoc.exists ? sumDoc.data() : {};
        document.getElementById('stat-an-views').textContent = String(sum.totalViews || 0);
        document.getElementById('stat-an-quizzes').textContent = String(sum.totalQuizAttempts || 0);
        const acc = sum.totalQuizQuestions > 0 ? Math.round((sum.totalQuizCorrect / sum.totalQuizQuestions) * 100) : 0;
        document.getElementById('stat-an-accuracy').textContent = `${acc}%`;

        const snap = await firestoreDb.collection('app_analytics_subjects').get();
        const rows = [];
        snap.forEach(d => rows.push({ id: d.id, ...d.data() }));
        rows.sort((a, b) => (b.views || 0) - (a.views || 0));
        document.getElementById('stat-an-subjects').textContent = String(rows.length);
        if (!tbody) return;
        if (!rows.length) {
          tbody.innerHTML = '<tr><td colspan="8" class="p-4 text-center text-slate-400">لا توجد بيانات استخدام مسجلة بعد.</td></tr>';
          return;
        }
        tbody.innerHTML = rows.map(r => {
          const rAcc = r.quizQuestionsTotal > 0 ? Math.round((r.quizCorrectTotal / r.quizQuestionsTotal) * 100) : null;
          return `<tr class="hover:bg-slate-50">
            <td class="p-3 font-extrabold text-slate-900">${escapeHtml(r.title || r.id)}</td>
            <td class="p-3 text-slate-600">السنة ${r.year || '-'}</td>
            <td class="p-3 font-bold text-teal-700">${r.views || 0}</td>
            <td class="p-3 font-bold text-indigo-700">${r.quizAttempts || 0}</td>
            <td class="p-3 font-extrabold ${rAcc === null ? 'text-slate-400' : rAcc >= 60 ? 'text-emerald-700' : 'text-rose-600'}">${rAcc === null ? '—' : rAcc + '%'}</td>
          </tr>`;
        }).join('');
      } catch (e) {
        if (tbody) tbody.innerHTML = '<tr><td colspan="8" class="p-4 text-center text-rose-500">تعذر جلب الإحصائيات، تحقق من قواعد Firestore.</td></tr>';
      }
    }

    // Cloud Backups (auto daily + manual save/restore)
    async function saveCloudBackup(manual) {
      if (!firestoreDb) {
        if (manual && typeof showToast === 'function') showToast('لا يوجد اتصال بـ Firestore');
        return;
      }
      const dateKey = new Date().toISOString().slice(0, 10);
      const docId = manual ? `manual_${dateKey}_${Date.now().toString().slice(-4)}` : `auto_${dateKey}`;
      try {
        const codesSnap = await firestoreDb.collection('activation_codes').get();
        const codes = [];
        codesSnap.forEach(d => codes.push({ code: d.id, ...d.data() }));
        const payload = {
          createdAt: Date.now(),
          type: manual ? 'يدوية' : 'تلقائية يومية',
          designer: (state && state.designer) || {},
          announcement: (state && state.announcement) || '',
          subjectsIndex: (state && state.subjects || []).map(s => ({ id: s.id, name: s.name || s.title, year: s.year, semester: s.semester, section: s.section, hidden: !!s.hidden, externalFileUrl: s.externalFileUrl || '', externalFileName: s.externalFileName || '' })),
          codesCount: codes.length,
          codes: codes.slice(0, 500)
        };
        const sizeBytes = new Blob([JSON.stringify(payload)]).size;
        if (sizeBytes > 900000) {
          payload.codes = payload.codes.slice(0, 200);
        }
        await firestoreDb.collection('admin_backups').doc(docId).set(payload);
        if (manual) {
          if (typeof showToast === 'function') showToast('تم حفظ نسخة احتياطية سحابية بنجاح');
          loadCloudBackupsList();
        }
      } catch (e) {
        if (manual && typeof showToast === 'function') showToast('تعذر حفظ النسخة السحابية');
      }
    }
    async function loadCloudBackupsList() {
      const box = document.getElementById('cloud-backups-list');
      if (!box || !firestoreDb) return;
      try {
        const snap = await firestoreDb.collection('admin_backups').orderBy('createdAt', 'desc').limit(15).get();
        if (snap.empty) {
          box.innerHTML = '<p class="text-center text-slate-400 py-4">لا توجد نسخ سحابية محفوظة بعد.</p>';
          return;
        }
        const items = [];
        snap.forEach(d => items.push({ id: d.id, ...d.data() }));
        box.innerHTML = items.map(b => {
          const dt = b.createdAt ? new Date(b.createdAt).toLocaleString('ar-SY', { dateStyle: 'short', timeStyle: 'short' }) : '';
          return `<div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
            <div>
              <div class="font-extrabold text-slate-900">${escapeHtml(b.type || 'نسخة')} — ${escapeHtml(dt)}</div>
              <div class="text-[11px] text-slate-500">المواد: ${(b.subjectsIndex || []).length} | الأكواد: ${b.codesCount || 0}</div>
            </div>
            <button type="button" data-restore-backup="${escapeHtml(b.id)}" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-extrabold shrink-0">استعادة</button>
          </div>`;
        }).join('');
        box.querySelectorAll('[data-restore-backup]').forEach(btn => {
          btn.addEventListener('click', async () => {
            const bid = btn.getAttribute('data-restore-backup');
            if (btn.getAttribute('data-armed') !== '1') {
              btn.setAttribute('data-armed', '1');
              const _o = btn.textContent;
              btn.textContent = 'تأكيد الاستعادة؟';
              setTimeout(() => { if (btn.getAttribute('data-armed') === '1') { btn.removeAttribute('data-armed'); btn.textContent = _o; } }, 4500);
              return;
            }
            btn.removeAttribute('data-armed');
            try {
              const doc = await firestoreDb.collection('admin_backups').doc(bid).get();
              if (!doc.exists) return;
              const data = doc.data();
              if (data.designer && state) state.designer = data.designer;
              if (typeof data.announcement === 'string' && state) state.announcement = data.announcement;
              if (typeof saveState === 'function') saveState();
              if (Array.isArray(data.codes)) {
                const batch = firestoreDb.batch();
                data.codes.forEach(c => {
                  if (c && c.code) {
                    const copy = { ...c }; delete copy.code;
                    batch.set(firestoreDb.collection('activation_codes').doc(c.code), copy, { merge: true });
                  }
                });
                await batch.commit();
              }
              if (typeof showToast === 'function') showToast('تمت استعادة النسخة السحابية بنجاح');
            } catch (e) {
              if (typeof showToast === 'function') showToast('تعذر استعادة النسخة السحابية');
            }
          });
        });
      } catch (e) {
        box.innerHTML = '<p class="text-center text-rose-500 py-4">تعذر تحميل النسخ السحابية.</p>';
      }
    }
    document.getElementById('btn-open-cloud-backups')?.addEventListener('click', () => {
      document.getElementById('cloud-backups-modal')?.classList.remove('hidden');
      loadCloudBackupsList();
    });
    document.getElementById('btn-close-cloud-backups')?.addEventListener('click', () => {
      document.getElementById('cloud-backups-modal')?.classList.add('hidden');
    });
    document.getElementById('btn-save-cloud-backup-now')?.addEventListener('click', () => saveCloudBackup(true));

    // Trigger one automatic daily cloud backup 4s after opening Admin
    setTimeout(() => {
      const todayKey = 'nursing_auto_backup_done_' + new Date().toISOString().slice(0, 10);
      if (!localStorage.getItem(todayKey) && firestoreDb) {
        saveCloudBackup(false).then(() => localStorage.setItem(todayKey, '1'));
      }
    }, 4000);

  
    // =========================================================================
    // ADMIN NOTIFICATIONS (Live Reports Alert + Native Android FCM ONLY)
    // =========================================================================
    function getAdminNativeAndroidPushPlugin() {
      try {
        const cap = window.Capacitor;
        const Push = cap && cap.Plugins && cap.Plugins.PushNotifications;
        if (cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform() && Push) return Push;
      } catch {}
      return null;
    }
    function updateAdminNotifBtn() {
      const btn = document.getElementById('btn-enable-admin-browser-notif');
      const el = document.getElementById('btn-enable-admin-browser-notif-text');
      if (!btn || !el) return;
      const Push = getAdminNativeAndroidPushPlugin();
      if (!Push) {
        btn.classList.add('hidden');
        return;
      }
      btn.classList.remove('hidden');
      try {
        Push.checkPermissions().then(perm => {
          const st = perm && perm.receive;
          if (st === 'granted') {
            el.textContent = 'إشعارات أندرويد مفعّلة ✓';
          } else if (st === 'denied') {
            el.textContent = 'الإشعارات محظورة من إعدادات تطبيق أندرويد';
          } else {
            el.textContent = 'تفعيل إشعارات أندرويد';
          }
        }).catch(() => {
          el.textContent = 'تفعيل إشعارات أندرويد';
        });
      } catch {
        el.textContent = 'تفعيل إشعارات أندرويد';
      }
    }
    document.getElementById('btn-admin-notif')?.addEventListener('click', () => {
      document.getElementById('admin-notif-modal')?.classList.remove('hidden');
      document.getElementById('admin-notif-dot')?.classList.add('hidden');
      updateAdminNotifBtn();
      if (window.lucide) lucide.createIcons();
    });
    document.getElementById('btn-close-admin-notif')?.addEventListener('click', () => {
      document.getElementById('admin-notif-modal')?.classList.add('hidden');
    });
    document.getElementById('btn-enable-admin-browser-notif')?.addEventListener('click', async () => {
      const Push = getAdminNativeAndroidPushPlugin();
      if (!Push) return;
      try {
        if (typeof window.triggerSafeAdminFcmPush === 'function') await window.triggerSafeAdminFcmPush();
        updateAdminNotifBtn();
        if (typeof showToast === 'function') showToast('تم تحديث حالة إشعارات أندرويد ✓');
      } catch {}
    });
    document.getElementById('admin-send-notif-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const t = (document.getElementById('admin-notif-title')?.value || '').trim();
      const b = (document.getElementById('admin-notif-body')?.value || '').trim();
      if (!t || !b) return;
      if (typeof pushNotificationToStudents === 'function') {
        await pushNotificationToStudents(t, b, 'manual');
        if (typeof showToast === 'function') showToast('تم إرسال الإشعار للطلبة بنجاح ✓');
        e.target.reset();
        document.getElementById('admin-notif-modal')?.classList.add('hidden');
      }
    });

    // Live alert when a new student report arrives in Firestore
    function watchNewReportsForAdminNotif() {
      if (!firestoreDb) return;
      let first = true;
      let knownIds = new Set();
      firestoreDb.collection('student_reports').onSnapshot(snap => {
        snap.forEach(doc => {
          if (!first && !knownIds.has(doc.id)) {
            const d = doc.data() || {};
            const msg = d.message || d.note || 'بلاغ خطأ جديد من أحد الطلبة';
            document.getElementById('admin-notif-dot')?.classList.remove('hidden');
            if (typeof showToast === 'function') showToast('بلاغ جديد: ' + msg);
            // Browser notifications removed; Android FCM native notifications only.
          }
          knownIds.add(doc.id);
        });
        first = false;
      }, () => {});
    }

    // Native Capacitor FCM registration for Admin APK
    async function initAdminNativeFcmPush() {
      try {
        const cap = window.Capacitor;
        const Push = cap && cap.Plugins && cap.Plugins.PushNotifications;
        if (!Push || (cap.isNativePlatform && !cap.isNativePlatform())) return;
        let perm = await Push.checkPermissions();
        if (perm.receive === 'prompt') perm = await Push.requestPermissions();
        if (perm.receive !== 'granted') return;
        await Push.register();
        Push.addListener('registration', (token) => {
          const tVal = token && token.value;
          if (!tVal || !firestoreDb) return;
          firestoreDb.collection('fcm_tokens').doc('admin_' + tVal.slice(-12)).set({
            token: tVal,
            platform: 'android-admin',
            updatedAt: Date.now()
          }, { merge: true }).catch(() => {});
        });
        Push.addListener('pushNotificationReceived', (notif) => {
          const title = notif?.title || 'مكتبة الطلبة (الإدارة)';
          const body = notif?.body || '';
          if (typeof showToast === 'function') showToast(`${title}${body ? ': ' + body : ''}`);
        });
      } catch {}
    }

    setTimeout(() => { updateAdminNotifBtn(); watchNewReportsForAdminNotif(); }, 1800);
    window.triggerSafeAdminFcmPush = initAdminNativeFcmPush;

  
    // Dedicated Admin Notifications Tab & Sent History
    async function loadAdminSentNotifs() {
      const box = document.getElementById('admin-sent-notifs-list');
      if (!box || !firestoreDb) return;
      try {
        const snap = await firestoreDb.collection('app_notifications').orderBy('createdAt', 'desc').limit(20).get();
        if (snap.empty) {
          box.innerHTML = '<p class="text-center text-slate-400 py-4">لا توجد إشعارات مرسلة بعد.</p>';
          return;
        }
        const rows = [];
        snap.forEach(d => rows.push({ id: d.id, ...d.data() }));
        box.innerHTML = rows.map(n => {
          const dt = n.createdAt ? new Date(n.createdAt).toLocaleString('ar-SY', { dateStyle: 'short', timeStyle: 'short' }) : '';
          return `<div class="p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="flex items-center justify-between gap-2 mb-1">
              <span class="font-extrabold text-slate-900">${escapeHtml(n.title || 'إشعار')}</span>
              <span class="text-[10px] text-slate-400">${escapeHtml(dt)}</span>
            </div>
            <p class="text-xs text-slate-700">${escapeHtml(n.body || '')}</p>
          </div>`;
        }).join('');
      } catch {
        box.innerHTML = '<p class="text-center text-rose-500 py-4">تعذر تحميل سجل الإشعارات.</p>';
      }
    }
    function showAdminNotifsPanel() {
      ['panel-admin-subjects', 'panel-admin-codes', 'panel-admin-reports', 'panel-admin-analytics', 'panel-admin-designer'].forEach(id => {
        document.getElementById(id)?.classList.add('hidden');
      });
      document.getElementById('panel-admin-notifs')?.classList.remove('hidden');
      ['tab-admin-subjects', 'tab-admin-codes', 'tab-admin-reports', 'tab-admin-analytics', 'tab-admin-designer'].forEach(id => {
        const el = document.getElementById(id);
        if (el) { el.classList.remove('bg-teal-600', 'text-white', 'shadow-sm'); el.classList.add('text-slate-700'); }
      });
      const nb = document.getElementById('tab-admin-notifs');
      if (nb) { nb.classList.add('bg-teal-600', 'text-white', 'shadow-sm'); nb.classList.remove('text-slate-700'); }
      document.getElementById('admin-notif-dot')?.classList.add('hidden');
      if (typeof updateAdminNotifBtn === 'function') updateAdminNotifBtn();
      loadAdminSentNotifs();
      if (window.lucide) lucide.createIcons();
    }
    document.getElementById('tab-admin-notifs')?.addEventListener('click', showAdminNotifsPanel);
    document.getElementById('btn-refresh-admin-notifs')?.addEventListener('click', loadAdminSentNotifs);
    ['tab-admin-subjects', 'tab-admin-codes', 'tab-admin-reports', 'tab-admin-analytics', 'tab-admin-designer'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', () => {
        document.getElementById('panel-admin-notifs')?.classList.add('hidden');
        const nb = document.getElementById('tab-admin-notifs');
        if (nb) { nb.classList.remove('bg-teal-600', 'text-white', 'shadow-sm'); nb.classList.add('text-slate-700'); }
      });
    });

  
    // Lock Admin App UI zoom completely
    (function lockAdminZoom() {
      ['gesturestart', 'gesturechange', 'gestureend'].forEach(evt => {
        document.addEventListener(evt, e => e.preventDefault(), { passive: false });
      });
      document.addEventListener('touchmove', e => {
        if (e.touches && e.touches.length >= 2) e.preventDefault();
      }, { passive: false });
      document.addEventListener('wheel', e => {
        if (e.ctrlKey || e.metaKey) e.preventDefault();
      }, { passive: false });
      document.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '-' || e.key === '=' || e.key === '0')) e.preventDefault();
      });
    })();

  
    // =========================================================================
    // ADMIN VERTICAL THREE-DOTS NAVIGATION MENU
    // =========================================================================
    (function initAdminVerticalNavMenu() {
      const toggleBtn = document.getElementById('btn-admin-nav-toggle');
      const menu = document.getElementById('admin-nav-menu');
      const wrapper = document.getElementById('admin-nav-menu-wrapper');
      const sectionNameEl = document.getElementById('admin-active-section-name');
      const tabs = [
        { id: 'tab-admin-subjects', label: 'المواد والملخصات' },
        { id: 'tab-admin-codes', label: 'أكواد التفعيل (الدفع)' },
        { id: 'tab-admin-reports', label: 'البلاغات' },
        { id: 'tab-admin-analytics', label: 'الإحصائيات' },
        { id: 'tab-admin-notifs', label: 'الإشعارات' },
        { id: 'tab-admin-designer', label: 'بيانات المصمم' }
      ];

      function setMenuOpen(open) {
        if (!menu || !toggleBtn) return;
        menu.classList.toggle('hidden', !open);
        toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }

      function highlightTab(activeId) {
        tabs.forEach(t => {
          const b = document.getElementById(t.id);
          if (!b) return;
          if (t.id === activeId) {
            b.className = 'relative w-full py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-start gap-2.5 bg-teal-50 text-teal-700';
            if (sectionNameEl) sectionNameEl.textContent = t.label;
          } else {
            b.className = 'relative w-full py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-start gap-2.5 text-slate-700 hover:bg-slate-100';
          }
        });
      }

      toggleBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        setMenuOpen(menu.classList.contains('hidden'));
      });

      tabs.forEach(t => {
        document.getElementById(t.id)?.addEventListener('click', () => {
          setMenuOpen(false);
          setTimeout(() => highlightTab(t.id), 15);
        });
      });

      document.addEventListener('click', (e) => {
        if (wrapper && !wrapper.contains(e.target)) setMenuOpen(false);
      });

      // Mirror unread notification dot onto the 3-dots button
      const innerDot = document.getElementById('admin-notif-dot');
      const outerDot = document.getElementById('admin-menu-unread-dot');
      if (innerDot && outerDot && window.MutationObserver) {
        const syncDots = () => outerDot.classList.toggle('hidden', innerDot.classList.contains('hidden'));
        new MutationObserver(syncDots).observe(innerDot, { attributes: true, attributeFilter: ['class'] });
        syncDots();
      }

      // Override renderTabs styling cleanly for vertical menu look
      if (typeof renderTabs === 'function') {
        const _origRenderTabs = renderTabs;
        renderTabs = function() {
          _origRenderTabs();
          const map = {
            subjects: 'tab-admin-subjects',
            codes: 'tab-admin-codes',
            reports: 'tab-admin-reports',
            analytics: 'tab-admin-analytics',
            notifs: 'tab-admin-notifs',
            designer: 'tab-admin-designer'
          };
          if (state && state.activeTab && map[state.activeTab]) highlightTab(map[state.activeTab]);
        };
      }
      if (window.lucide) lucide.createIcons();
    })();

  
    // =========================================================================
    // PRINTABLE ACTIVATION CODE CARDS (For manual delivery/selling at college)
    // =========================================================================
    document.getElementById('btn-print-code-cards')?.addEventListener('click', () => {
      const nowTs = Date.now();
      const avail = (state && Array.isArray(state.codes) ? state.codes : []).filter(
        c => c && !c.disabled && !c.used && !(c.expiresAt && nowTs > c.expiresAt)
      );
      if (!avail.length) {
        if (typeof showToast === 'function') showToast('لا توجد أكواد متاحة (غير مستخدمة) للطباعة حالياً');
        return;
      }
      const durLabel = (c) => {
        if (c.durationDays === 7) return 'أسبوعي (7 أيام)';
        if (c.durationDays === 30) return 'شهري (30 يوم)';
        if (c.durationDays) return `${c.durationDays} يوم`;
        return 'دائم';
      };
      const cardsHtml = avail.map(c => `
        <div class="card">
          <div class="brand">تطبيق مكتبتي — كلية التمريض</div>
          <div class="code">${escapeHtml(c.code || '')}</div>
          <div class="meta">النطاق: <strong>${escapeHtml(c.scopeLabel || c.scope || 'الكل')}</strong></div>
          <div class="meta">المدة: <strong>${escapeHtml(durLabel(c))}</strong></div>
          <div class="foot">تفعيل لجهاز واحد فقط • للدعم واتساب: عبر تلغرام @librarynurs</div>
        </div>
      `).join('');
      const docHtml = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>كروت أكواد تفعيل مكتبتي</title>
        </head><body>
        <div class="no-print" style="text-align:center;margin-bottom:12px">
          <button onclick="window.print()" style="padding:8px 18px;background:#0d9488;color:#fff;border:none;border-radius:8px;font-weight:bold;cursor:pointer">طباعة / حفظ كـ PDF (${avail.length} كرت)</button>
        </div>
        <h2>كروت تفعيل تطبيق مكتبتي (${avail.length} كود متاح)</h2>
        <div class="grid">${cardsHtml}</div></body></html>`;
      let sheet = document.getElementById('codes-print-sheet');
      if (!sheet) {
        sheet = document.createElement('div');
        sheet.id = 'codes-print-sheet';
        sheet.className = 'fixed inset-0 z-[9999] bg-white overflow-y-auto p-4';
        document.body.appendChild(sheet);
      }
      sheet.classList.remove('hidden');
      sheet.innerHTML = `
        <div class="no-print flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200 sticky top-0 bg-white">
          <h3 class="font-black text-slate-900 text-sm">معاينة طباعة / PDF (${avail.length} كود متاح)</h3>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" id="btn-sheet-do-print" class="px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-extrabold">طباعة / حفظ كـ PDF</button>
            <button type="button" id="btn-sheet-download-html" class="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold">تنزيل ملف للطباعة</button>
            <button type="button" id="btn-sheet-close" class="px-3.5 py-2 rounded-xl bg-slate-200 text-slate-800 text-xs font-extrabold">إغلاق</button>
          </div>
        </div>
        <div class="print-grid grid grid-cols-1 sm:grid-cols-2 gap-3">${cardsHtml.replace(/class="card"/g, 'class="print-card card"')}</div>
      `;
      document.getElementById('btn-sheet-close')?.addEventListener('click', () => sheet.classList.add('hidden'));
      document.getElementById('btn-sheet-do-print')?.addEventListener('click', () => { try { window.print(); } catch { showToast('استخدم زر «تنزيل ملف للطباعة» على هذا الجهاز'); } });
      document.getElementById('btn-sheet-download-html')?.addEventListener('click', () => {
        try {
          const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `codes_cards_${avail.length}.html`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 3000);
        } catch { if (typeof showToast === 'function') showToast('تعذر تنزيل الملف'); }
      });
    });

  
    // =========================================================================
    // TOP 3 LEADERBOARD GIFT CODES (30d / 20d / 10d — Private to Winner Only)
    // =========================================================================
    (function initAdminTop3Gifts() {
      const GIFT_RULES = [
        { rank: 1, medal: '🥇', label: 'المركز الأول', days: 30, daysText: '30 يوماً (شهر)' },
        { rank: 2, medal: '🥈', label: 'المركز الثاني', days: 20, daysText: '20 يوماً' },
        { rank: 3, medal: '🥉', label: 'المركز الثالث', days: 10, daysText: '10 أيام' }
      ];

      function makeGiftCode() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
        return `NUR-${seg()}-${seg()}`;
      }

      async function loadTop3ForGifts() {
        const box = document.getElementById('admin-top3-gifts-list');
        if (!box) return;
        if (!firestoreDb) {
          box.innerHTML = '<p class="text-center text-rose-600 py-3 font-bold">لا يوجد اتصال بـ Firestore حالياً.</p>';
          return;
        }
        box.innerHTML = '<p class="text-center text-slate-500 py-3 font-bold">جارٍ جلب المتصدرين الثلاثة...</p>';
        try {
          const snap = await firestoreDb.collection('weekly_leaderboard').limit(60).get();
          const mapByDev = {};
          snap.forEach(doc => {
            const d = doc.data() || {};
            if (!d.deviceId) return;
            if (!mapByDev[d.deviceId] || (d.correct || 0) > (mapByDev[d.deviceId].correct || 0)) {
              mapByDev[d.deviceId] = d;
            }
          });
          const top3 = Object.values(mapByDev)
            .sort((a, b) => (b.correct || 0) - (a.correct || 0))
            .slice(0, 3);

          if (!top3.length) {
            box.innerHTML = '<p class="text-center text-slate-500 py-3 font-bold">لا يوجد متصدرون مسجلون في Firestore بعد.</p>';
            return;
          }

          box.innerHTML = top3.map((w, idx) => {
            const rule = GIFT_RULES[idx];
            return `<div class="p-3 rounded-2xl bg-white border border-amber-200 flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span class="text-xl shrink-0">${rule.medal}</span>
                <div class="min-w-0">
                  <div class="font-extrabold text-slate-900 truncate">${escapeHtml(w.name || 'طالب')} — <span class="text-amber-700">${rule.label}</span></div>
                  <div class="text-[11px] font-bold text-slate-500">الإجابات الصحيحة: ${w.correct || 0} • الهدية: <span class="text-teal-700">${rule.daysText}</span></div>
                </div>
              </div>
              <button type="button" data-send-gift-idx="${idx}" class="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-extrabold shrink-0">إرسال كود هدية (${rule.days} يوم)</button>
            </div>`;
          }).join('');

          box.querySelectorAll('[data-send-gift-idx]').forEach(btn => {
            btn.addEventListener('click', async () => {
              const idx = Number(btn.getAttribute('data-send-gift-idx'));
              const winner = top3[idx];
              const rule = GIFT_RULES[idx];
              if (!winner || !winner.deviceId || !rule) return;
              if (btn.getAttribute('data-armed') !== '1') {
                btn.setAttribute('data-armed', '1');
                const _o = btn.textContent;
                btn.textContent = 'تأكيد إرسال الهدية؟';
                setTimeout(() => { if (btn.getAttribute('data-armed') === '1') { btn.removeAttribute('data-armed'); btn.textContent = _o; } }, 4500);
                return;
              }
              btn.removeAttribute('data-armed');

              btn.disabled = true;
              btn.textContent = 'جارٍ الإرسال...';
              try {
                const code = makeGiftCode();
                const now = Date.now();
                const newCodeObj = {
                  code,
                  scope: 'all',
                  scopeLabel: 'كل المواد والسنوات',
                  durationDays: rule.days,
                  used: false,
                  disabled: false,
                  deviceId: null,
                  giftForDeviceId: winner.deviceId,
                  note: `هدية ${rule.label} (${rule.days} يوم) - ${winner.name || 'طالب'}`,
                  createdAt: now
                };

                // 1. Save real activation code in Firestore & local Admin state
                await firestoreDb.collection('activation_codes').doc(code).set(newCodeObj);
                if (state && Array.isArray(state.codes)) {
                  state.codes.unshift(newCodeObj);
                  if (typeof saveState === 'function') saveState();
                  if (typeof renderCodesList === 'function') renderCodesList();
                }

                // 2. Send PRIVATE gift reward notification to WINNER ONLY (contains the secret code)
                await firestoreDb.collection('gift_rewards').doc(winner.deviceId).set({
                  code,
                  rank: rule.rank,
                  rankLabel: rule.label,
                  medal: rule.medal,
                  days: rule.days,
                  daysText: rule.daysText,
                  winnerName: winner.name || 'طالب',
                  createdAt: now
                });

                // 3. Send PUBLIC announcement to ALL OTHER students (NO code included, winner excluded!)
                await firestoreDb.collection('app_notifications').add({
                  title: `🎁 تم إهداء كود لـ ${rule.label}`,
                  body: `تم إهداء كود تفعيل مجاني لمدة ${rule.daysText} لصاحب ${rule.label} (${winner.name || 'أحد المتصدرين'}). استمروا بالمنافسة لتكونوا من الفائزين القادمين!`,
                  type: 'gift_public',
                  excludeDeviceId: winner.deviceId,
                  createdAt: now
                });

                btn.textContent = 'تم الإرسال ✓';
                btn.className = 'px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-[11px] font-extrabold shrink-0';
                if (typeof showToast === 'function') showToast(`تم إرسال الكود (${code}) سرياً لـ ${winner.name || 'الفائز'} وإشعار البقية ✓`);
              } catch (e) {
                btn.disabled = false;
                btn.textContent = `إرسال كود هدية (${rule.days} يوم)`;
                if (typeof showToast === 'function') showToast('تعذر إرسال كود الهدية، تحقق من الاتصال وقواعد Firestore');
              }
            });
          });
        } catch (err) {
          const code = (err && err.code) ? ` (${err.code})` : '';
          box.innerHTML = `<p class="text-center text-rose-600 py-3 font-bold">تعذر جلب المتصدرين${code}. تحقق من الاتصال وقواعد Firestore.</p>`;
        }
      }

      document.getElementById('btn-load-top3-gifts')?.addEventListener('click', loadTop3ForGifts);
    })();

  
    // =========================================================================
    // ADMIN REGISTERED STUDENT ACCOUNTS MANAGER (Firestore student_profiles)
    // =========================================================================
    (function initAdminAccountsManager() {
      let cachedAccounts = [];
      let cachedDeletedAccounts = [];

      let activeAccCat = 'all';
      function classifyAccounts(list) {
        const phoneCounts = {};
        list.forEach(x => {
          const d = String(x.phone || '').replace(/\D/g, '');
          if (d) phoneCounts[d] = (phoneCounts[d] || 0) + 1;
        });
        const codes = (typeof state !== 'undefined' && Array.isArray(state.codes)) ? state.codes : [];
        return list.map(a => {
          const dev = a.deviceId || a.id || '';
          const pDig = String(a.phone || '').replace(/\D/g, '');
          const normN = (v) => String(v || '').trim().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ');
          const matchedCode = codes.find(c => {
            if (Array.isArray(c.usedDevices) && c.usedDevices.includes(dev)) return true;
            if (c.usedByDevice && c.usedByDevice === dev) return true;
            if (Array.isArray(c.usedNames) && a.fullName && c.usedNames.some(n => normN(n) === normN(a.fullName))) return true;
            return false;
          });
          const maxU = matchedCode ? (Number(matchedCode.maxUses) || (matchedCode.codeType === 'friend' ? 2 : 1)) : 1;
          const isGroup = matchedCode && (matchedCode.codeType === 'group' || maxU >= 3);
          const isFriend = matchedCode && (matchedCode.codeType === 'friend' || maxU === 2);
          const badName = !a.fullName || !/^[\u0621-\u064A\u0671\s]+$/.test(String(a.fullName).trim()) || String(a.fullName).trim().split(/\s+/).length < 3;
          const isSuspicious = Boolean(a.banned) || (pDig && phoneCounts[pDig] > 1) || badName;
          let cat = 'single';
          let badge = '<span class="inline-flex px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold whitespace-nowrap">فردي</span>';
          if (isSuspicious) {
            cat = 'suspicious';
            badge = '<span class="inline-flex px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 text-[10px] font-extrabold whitespace-nowrap">مشبوه ⚠</span>';
          } else if (isGroup) {
            cat = 'group';
            badge = '<span class="inline-flex px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200 text-[10px] font-extrabold whitespace-nowrap">الشلّة</span>';
          } else if (isFriend) {
            cat = 'friend';
            badge = '<span class="inline-flex px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200 text-[10px] font-extrabold whitespace-nowrap">الصديق الوفي</span>';
          }
          return { ...a, _cat: cat, _badge: badge, _devId: dev, _isGroup: Boolean(isGroup), _isFriend: Boolean(isFriend), _isSuspicious: Boolean(isSuspicious) };
        });
      }

      function renderAccountsTable() {
        const tbody = document.getElementById('accounts-table-tbody');
        const q = (document.getElementById('accounts-search-input')?.value || '').trim().toLowerCase();
        const yrFilter = document.getElementById('accounts-year-filter')?.value || 'all';
        const classified = classifyAccounts(cachedAccounts);
        const deletedList = (cachedDeletedAccounts || []).map(d => ({
          ...(d.profile || {}),
          _devId: d.deviceId || d.id || '',
          _deleted: true,
          _deletedAt: d.deletedAt || 0,
          _codesCount: Array.isArray(d.codesSnapshot) ? d.codesSnapshot.length : 0,
          _badge: '<span class="inline-flex px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 border border-slate-300 text-[10px] font-extrabold whitespace-nowrap">محذوف</span>'
        }));

        const setCnt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        setCnt('acc-cnt-all', classified.length);
        setCnt('acc-cnt-single', classified.filter(x => x._cat === 'single').length);
        setCnt('acc-cnt-friend', classified.filter(x => x._isFriend).length);
        setCnt('acc-cnt-group', classified.filter(x => x._isGroup).length);
        setCnt('acc-cnt-suspicious', classified.filter(x => x._isSuspicious).length);
        setCnt('acc-cnt-deleted', deletedList.length);
        // Keep header/year counters strictly synced with active accounts immediately
        setCnt('admin-accounts-badge', classified.length);
        setCnt('stat-acc-total', classified.length);
        const _byY = { 1: 0, 2: 0, 3: 0, 4: 0 };
        classified.forEach(x => { if (_byY[x.year] !== undefined) _byY[x.year] += 1; });
        setCnt('stat-acc-y1', _byY[1]);
        setCnt('stat-acc-y2', _byY[2]);
        setCnt('stat-acc-y3', _byY[3]);
        setCnt('stat-acc-y4', _byY[4]);

        // قائمة الحسابات النشطة (الكل) تقتصر حصراً على الحسابات النشطة بدون المحظورة أو المحذوفة
        const sourceList = activeAccCat === 'deleted'
          ? deletedList
          : classified;
        const filtered = sourceList.filter(a => {
          if (yrFilter !== 'all' && String(a.year || '') !== yrFilter) return false;
          if (activeAccCat !== 'deleted' && activeAccCat !== 'all') {
            if (activeAccCat === 'single' && a._cat !== 'single') return false;
            if (activeAccCat === 'friend' && !a._isFriend) return false;
            if (activeAccCat === 'group' && !a._isGroup) return false;
            if (activeAccCat === 'suspicious' && !a._isSuspicious) return false;
          }
          if (q) {
            return (a.fullName || '').toLowerCase().includes(q) || (a.phone || '').toLowerCase().includes(q);
          }
          return true;
        });

        if (!tbody) return;
        if (!filtered.length) {
          tbody.innerHTML = '<tr><td colspan="9" class="p-4 text-center text-slate-400 font-bold">لا توجد حسابات مطابقة للتصنيف أو السنة المحددة.</td></tr>';
          return;
        }
        tbody.innerHTML = filtered.map((a, i) => {
          const ts = a._deleted ? a._deletedAt : a.updatedAt;
          const dt = ts ? new Date(ts).toLocaleDateString('ar-SY') : '—';
          const phoneDigits = String(a.phone || '').replace(/\D/g, '');
          const waPhone = phoneDigits.startsWith('9630') ? '963' + phoneDigits.slice(4) : (phoneDigits.startsWith('0') ? '963' + phoneDigits.slice(1) : (phoneDigits.startsWith('963') ? phoneDigits : '963' + phoneDigits));
          const statusCell = a._deleted
            ? '<span class="inline-flex px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 text-[10px] font-extrabold whitespace-nowrap">محذوف 🗑</span>'
            : '<span class="inline-flex px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-extrabold whitespace-nowrap">نشط ✓</span>';
          const actionCell = a._deleted
            ? `<button type="button" data-restore-acc-dev="${escapeHtml(a._devId)}" data-restore-acc-name="${escapeHtml(a.fullName || 'الطالب')}" class="btn-adm-restore-acc px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-extrabold whitespace-nowrap">إرجاع الحساب</button>`
            : `<div class="inline-flex items-center gap-1.5 whitespace-nowrap"><button type="button" data-adm-open-edit-stu="${escapeHtml(a._devId)}" class="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-extrabold whitespace-nowrap">✏️ تعديل الحساب</button><button type="button" data-ban-dev="${escapeHtml(a._devId)}" data-ban-val="1" class="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-extrabold whitespace-nowrap">🚫 حظر</button><button type="button" data-del-acc-dev="${escapeHtml(a._devId)}" data-del-acc-name="${escapeHtml(a.fullName || 'الطالب')}" class="btn-adm-delete-acc px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-extrabold whitespace-nowrap">مسح الحساب</button></div>`;
          return `<tr class="${a._deleted ? 'bg-rose-50/40' : 'hover:bg-slate-50'}">
            <td class="px-2.5 py-2.5 font-bold text-slate-500 whitespace-nowrap">${i + 1}</td>
            <td class="px-2.5 py-2.5 font-extrabold text-slate-900 whitespace-nowrap">${escapeHtml(a.fullName || '—')}</td>
            <td class="px-2.5 py-2.5 whitespace-nowrap"><div class="flex flex-col gap-0.5 items-start"><span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 font-bold whitespace-nowrap">السنة ${a.year || '-'}</span><span class="text-[10px] font-bold text-slate-500 whitespace-nowrap">${escapeHtml(a.facultyName || 'كلية التمريض')}</span></div></td>
            <td class="px-2.5 py-2.5 font-mono font-bold text-indigo-700 whitespace-nowrap" dir="ltr"><a href="https://wa.me/${waPhone}" target="_blank" rel="noopener" class="hover:underline">${escapeHtml(a.phone || '—')}</a></td>
            <td class="px-2.5 py-2.5 whitespace-nowrap">
              ${a.password ? `<div class="inline-flex items-center gap-1" dir="ltr">
                <span data-pwd-val="${escapeHtml(a.password)}" class="adm-pwd-cell font-mono font-bold text-slate-700 text-[11px]">••••••</span>
                <button type="button" class="btn-adm-toggle-pwd px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-700">إظهار</button>
                <button type="button" data-copy-pwd="${escapeHtml(a.password)}" class="btn-adm-copy-pwd px-1.5 py-0.5 rounded bg-teal-50 border border-teal-200 text-[10px] font-bold text-teal-800">نسخ</button>
              </div>` : '<span class="text-slate-400 text-[10px]">—</span>'}
            </td>
            <td class="px-2.5 py-2.5 whitespace-nowrap">${a._badge}</td>
            <td class="px-2.5 py-2.5 text-slate-500 whitespace-nowrap">${escapeHtml(dt)}</td>
            <td class="px-2.5 py-2.5 whitespace-nowrap">${statusCell}</td>
            <td class="px-2.5 py-2.5 whitespace-nowrap">${actionCell}</td>
          </tr>`;
        }).join('');
      }

      document.addEventListener('click', async (e) => {
        const catBtn = e.target.closest?.('.acc-cat-btn');
        if (catBtn) {
          activeAccCat = catBtn.getAttribute('data-acc-cat') || 'all';
          document.querySelectorAll('.acc-cat-btn').forEach(b => {
            b.style.outline = b === catBtn ? '2px solid #0f766e' : 'none';
          });
          renderAccountsTable();
          return;
        }
        const delBtn = e.target.closest?.('.btn-adm-delete-acc');
        if (delBtn) {
          const dev = (delBtn.getAttribute('data-del-acc-dev') || '').trim();
          const nm = delBtn.getAttribute('data-del-acc-name') || 'الطالب';
          if (!dev) {
            if (typeof showToast === 'function') showToast('تعذر تحديد معرّف هذا الحساب — اضغط «تحديث ↻» ثم أعد المحاولة.');
            return;
          }
          // Safe 2-tap confirmation (works even in WebViews that block native confirm())
          if (delBtn.getAttribute('data-armed') !== '1') {
            delBtn.setAttribute('data-armed', '1');
            delBtn.textContent = 'تأكيد المسح؟';
            delBtn.className = 'btn-adm-delete-acc px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-extrabold';
            clearTimeout(delBtn._armTimer);
            delBtn._armTimer = setTimeout(() => {
              if (delBtn.isConnected) {
                delBtn.removeAttribute('data-armed');
                delBtn.textContent = 'مسح الحساب';
                delBtn.className = 'btn-adm-delete-acc px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-extrabold';
              }
            }, 4000);
            return;
          }
          clearTimeout(delBtn._armTimer);
          delBtn.removeAttribute('data-armed');
          delBtn.disabled = true;
          delBtn.textContent = 'جارٍ المسح...';
          try {
            const normN = (x) => String(x || '').trim().replace(/\s+/g, ' ');
            const normP = (x) => String(x || '').replace(/\D/g, '').slice(-9);
            const accObj = cachedAccounts.find(x => (x.deviceId || x.id || '') === dev) || { deviceId: dev, fullName: nm };
            const codesSnapshot = [];
            const leaderboardSnapshot = [];
            let giftSnapshot = null;

            if (firestoreDb) {
              // 1) Snapshot profile (prefer live Firestore doc)
              let liveProfile = { ...accObj };
              try {
                const pDoc = await firestoreDb.collection('student_profiles').doc(dev).get();
                if (pDoc.exists) liveProfile = { ...liveProfile, ...(pDoc.data() || {}) };
              } catch {}

              // 2) Snapshot & unlink/disable linked activation codes (never delete code doc)
              try {
                const cSnap = await firestoreDb.collection('activation_codes').get();
                const accPhone = normP(liveProfile.phone || '');
                const accName = normN(liveProfile.fullName || '');
                for (const cd of cSnap.docs) {
                  const c = cd.data() || {};
                  const matchesDev = (c.usedByDevice === dev) || (Array.isArray(c.usedDevices) && c.usedDevices.includes(dev));
                  const matchesName = accName && ((c.usedByName && normN(c.usedByName) === accName) || (Array.isArray(c.usedNames) && c.usedNames.some(n => normN(n) === accName)));
                  const matchesPhone = accPhone && ((c.usedByPhone && normP(c.usedByPhone) === accPhone) || (Array.isArray(c.usedPhones) && c.usedPhones.some(p => normP(p) === accPhone)));
                  if (matchesDev || matchesName || matchesPhone) {
                    codesSnapshot.push({
                      id: cd.id,
                      previous: {
                        used: Boolean(c.used),
                        disabled: Boolean(c.disabled),
                        usedByDevice: c.usedByDevice || null,
                        usedByName: c.usedByName || null,
                        usedByPhone: c.usedByPhone || null,
                        usedDevices: Array.isArray(c.usedDevices) ? c.usedDevices : [],
                        usedNames: Array.isArray(c.usedNames) ? c.usedNames : [],
                        usedPhones: Array.isArray(c.usedPhones) ? c.usedPhones : [],
                        usedAccounts: Array.isArray(c.usedAccounts) ? c.usedAccounts : []
                      }
                    });
                    const newDevices = (Array.isArray(c.usedDevices) ? c.usedDevices : []).filter(x => x !== dev);
                    const newNames = (Array.isArray(c.usedNames) ? c.usedNames : []).filter(x => !accName || normN(x) !== accName);
                    const newPhones = (Array.isArray(c.usedPhones) ? c.usedPhones : []).filter(x => !accPhone || normP(x) !== accPhone);
                    const newAccs = (Array.isArray(c.usedAccounts) ? c.usedAccounts : []).filter(x => x && x.deviceId !== dev && (!accName || normN(x.fullName) !== accName));
                    const maxU = Number(c.maxUses) || (c.codeType === 'friend' ? 2 : 1);
                    const isShared = maxU > 1 && (newDevices.length > 0 || newAccs.length > 0);
                    await firestoreDb.collection('activation_codes').doc(cd.id).update(
                      isShared
                        ? { usedDevices: newDevices, usedNames: newNames, usedPhones: newPhones, usedAccounts: newAccs }
                        : { disabled: true, disabledReason: 'account_deleted', used: false, usedByDevice: null, usedByName: null, usedByPhone: null, usedDevices: [], usedNames: [], usedPhones: [], usedAccounts: [] }
                    ).catch(() => {});
                  }
                }
              } catch {}

              // 3) Snapshot & delete weekly_leaderboard entries for this device
              try {
                const lbSnap = await firestoreDb.collection('weekly_leaderboard').get();
                for (const ld of lbSnap.docs) {
                  const ldata = ld.data() || {};
                  if (ldata.deviceId === dev || ld.id.endsWith('_' + dev)) {
                    leaderboardSnapshot.push({ id: ld.id, data: ldata });
                    await firestoreDb.collection('weekly_leaderboard').doc(ld.id).delete().catch(() => {});
                  }
                }
              } catch {}

              // 4) Snapshot & delete gift_rewards for this device
              try {
                const gDoc = await firestoreDb.collection('gift_rewards').doc(dev).get();
                if (gDoc.exists) {
                  giftSnapshot = gDoc.data() || null;
                  await firestoreDb.collection('gift_rewards').doc(dev).delete().catch(() => {});
                }
              } catch {}

              // 5) Save full backup in deleted_accounts for restore
              const deletedAt = Date.now();
              const backupRec = {
                deviceId: dev,
                deletedAt,
                profile: liveProfile,
                codesSnapshot,
                leaderboardSnapshot,
                giftSnapshot
              };
              try {
                await firestoreDb.collection('deleted_accounts').doc(dev).set(backupRec);
              } catch (bkErr) {
                const st = document.getElementById('accounts-action-status');
                if (st) {
                  st.className = 'rounded-xl border border-amber-300 bg-amber-50 text-amber-900 px-3.5 py-2.5 text-xs font-extrabold';
                  st.textContent = '⚠ تنبيه: تعذّر حفظ نسخة الاسترجاع في Firebase (تأكد من إضافة قاعدة deleted_accounts في Firestore Rules ثم Publish).';
                  st.classList.remove('hidden');
                }
              }

              // 6) Signal live deletion to student app & remove profile + deletion request
              await firestoreDb.collection('student_profiles').doc(dev).set({ deleted: true, deletedAt }, { merge: true }).catch(() => {});
              await firestoreDb.collection('public_profiles').doc(dev).delete().catch(() => {});
              await firestoreDb.collection('student_profiles').doc(dev).delete();
              await firestoreDb.collection('account_deletion_requests').doc(dev).delete().catch(() => {});

              cachedDeletedAccounts = [{ id: dev, ...backupRec }, ...cachedDeletedAccounts.filter(x => (x.deviceId || x.id) !== dev)];
            } else {
              cachedDeletedAccounts = [{ id: dev, deviceId: dev, deletedAt: Date.now(), profile: { ...accObj }, codesSnapshot: [], leaderboardSnapshot: [], giftSnapshot: null }, ...cachedDeletedAccounts.filter(x => (x.deviceId || x.id) !== dev)];
            }
            if (window.logAdminAudit) window.logAdminAudit('مسح حساب شامل', `${nm} (${codesSnapshot.length} كود)`);
            cachedAccounts = cachedAccounts.filter(x => (x.deviceId || x.id || '') !== dev);
            renderAccountsTable();
            if (window.refreshAccountControls) window.refreshAccountControls();
            if (window.renderVerifyAndDupPanel) window.renderVerifyAndDupPanel();
            if (window.loadSuspAndBannedData) window.loadSuspAndBannedData();
            const okMsg = `تم حذف حساب «${nm}» ونقله فوراً إلى واجهة الحسابات المحذوفة ✓`;
            const stEl = document.getElementById('accounts-action-status');
            if (stEl) {
              stEl.className = 'rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-900 px-3.5 py-2.5 text-xs font-extrabold';
              stEl.textContent = okMsg;
              stEl.classList.remove('hidden');
            }
            if (typeof showToast === 'function') showToast(okMsg);
          } catch (err) {
            (typeof showToast === 'function' ? showToast('تعذر مسح الحساب: ' + (err.code || err.message || 'خطأ في الاتصال')) : console.log('تعذر مسح الحساب: ' + (err.code || err.message || 'خطأ في الاتصال')));
            delBtn.disabled = false;
            delBtn.textContent = 'مسح الحساب';
          }
          return;
        }

        const resBtn = e.target.closest?.('.btn-adm-restore-acc');
        if (resBtn) {
          const dev = (resBtn.getAttribute('data-restore-acc-dev') || '').trim();
          const nm = resBtn.getAttribute('data-restore-acc-name') || 'الطالب';
          if (!dev) return;
          if (resBtn.getAttribute('data-armed') !== '1') {
            resBtn.setAttribute('data-armed', '1');
            resBtn.textContent = 'تأكيد الإرجاع؟';
            resBtn.className = 'btn-adm-restore-acc px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-extrabold whitespace-nowrap';
            clearTimeout(resBtn._armTimer);
            resBtn._armTimer = setTimeout(() => {
              if (resBtn.isConnected) {
                resBtn.removeAttribute('data-armed');
                resBtn.textContent = 'إرجاع الحساب';
                resBtn.className = 'btn-adm-restore-acc px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-extrabold whitespace-nowrap';
              }
            }, 4000);
            return;
          }
          clearTimeout(resBtn._armTimer);
          resBtn.removeAttribute('data-armed');
          resBtn.disabled = true;
          resBtn.textContent = 'جارٍ الإرجاع...';
          try {
            const rec = cachedDeletedAccounts.find(x => (x.deviceId || x.id) === dev);
            if (!rec) throw new Error('لم يُعثر على نسخة الحساب المحذوف');
            if (firestoreDb) {
              const baseProf = (rec.profile && typeof rec.profile === 'object') ? rec.profile : rec;
              const prof = { ...baseProf };
              delete prof.deleted;
              delete prof.deletedAt;
              delete prof.archivedByAdmin;
              delete prof.codesSnapshot;
              delete prof.leaderboardSnapshot;
              delete prof.giftSnapshot;
              delete prof.profile;
              const nowTs = Date.now();
              prof.deviceId = prof.deviceId || dev;
              prof.banned = false;
              prof.disabled = false;
              prof.banReason = '';
              prof.restoredAt = nowTs;
              prof.updatedAt = nowTs;
              prof.sessionActive = false;
              prof.activeDeviceId = '';
              await firestoreDb.collection('student_profiles').doc(dev).set(prof, { merge: false });
              await firestoreDb.collection('public_profiles').doc(dev).set({
                fullName: prof.fullName || nm,
                year: prof.year || 1,
                studentId: prof.studentId || '',
                deviceId: dev,
                banned: false,
                updatedAt: nowTs
              }, { merge: true }).catch(() => {});

              for (const cs of (rec.codesSnapshot || [])) {
                if (cs && cs.id && cs.previous) {
                  await firestoreDb.collection('activation_codes').doc(cs.id).update({
                    ...cs.previous,
                    disabledReason: null
                  }).catch(() => {});
                }
              }
              for (const ls of (rec.leaderboardSnapshot || [])) {
                if (ls && ls.id && ls.data) {
                  await firestoreDb.collection('weekly_leaderboard').doc(ls.id).set(ls.data, { merge: true }).catch(() => {});
                }
              }
              if (rec.giftSnapshot) {
                await firestoreDb.collection('gift_rewards').doc(dev).set(rec.giftSnapshot, { merge: true }).catch(() => {});
              }
              await firestoreDb.collection('deleted_accounts').doc(dev).delete();

              // Instant optimistic move from Deleted -> Active + sync all views
              cachedDeletedAccounts = cachedDeletedAccounts.filter(x => (x.deviceId || x.id) !== dev);
              cachedAccounts = [{ ...prof, id: dev, deviceId: dev }, ...cachedAccounts.filter(x => (x.deviceId || x.id) !== dev)];
              renderAccountsTable();
              if (window.logAdminAudit) window.logAdminAudit('إرجاع حساب محذوف', nm);
              if (window.__adminShowBanToast) window.__adminShowBanToast(`تمت استعادة حساب «${nm}» ونقله فوراً إلى الحسابات النشطة والتوثيق ✓`, false);
              await Promise.allSettled([
                _loadRegisteredAccountsInner(),
                window.refreshAccountControls ? window.refreshAccountControls() : Promise.resolve(),
                window.renderVerifyAndDupPanel ? window.renderVerifyAndDupPanel() : Promise.resolve(),
                window.loadSuspAndBannedData ? window.loadSuspAndBannedData() : Promise.resolve()
              ]);
            } else {
              const prof = { ...(rec.profile || {}) };
              delete prof.deleted; delete prof.deletedAt;
              prof.updatedAt = Date.now();
              cachedAccounts = [{ ...prof, id: dev, deviceId: dev }, ...cachedAccounts.filter(x => (x.deviceId || x.id) !== dev)];
              cachedDeletedAccounts = cachedDeletedAccounts.filter(x => (x.deviceId || x.id) !== dev);
              renderAccountsTable();
            }
            const rMsg = `تم إرجاع حساب «${nm}» مع الكود وبياناته بنجاح ✓`;
            const stEl = document.getElementById('accounts-action-status');
            if (stEl) {
              stEl.className = 'rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-900 px-3.5 py-2.5 text-xs font-extrabold';
              stEl.textContent = rMsg;
              stEl.classList.remove('hidden');
            }
            if (typeof showToast === 'function') showToast(rMsg);
          } catch (err) {
            (typeof showToast === 'function' ? showToast('تعذر إرجاع الحساب: ' + (err.code || err.message || 'خطأ في الاتصال')) : console.log('تعذر إرجاع الحساب: ' + (err.code || err.message || 'خطأ في الاتصال')));
            resBtn.disabled = false;
            resBtn.textContent = 'إرجاع الحساب';
          }
        }
      });
      document.addEventListener('change', (e) => {
        if (e.target && e.target.id === 'accounts-year-filter') renderAccountsTable();
      });

      async function loadRegisteredAccounts() {
        const btn = document.getElementById('btn-refresh-accounts');
        const origText = btn ? btn.textContent : 'تحديث ↻';
        if (btn) { btn.disabled = true; btn.textContent = 'جارٍ التحديث...'; }
        try {
          await _loadRegisteredAccountsInner();
          if (btn) btn.textContent = 'تم التحديث ✓';
        } catch (err) {
          if (btn) btn.textContent = 'فشل التحديث';
        } finally {
          setTimeout(() => { if (btn) { btn.disabled = false; btn.textContent = origText; } }, 900);
        }
      }
      window.loadRegisteredAccounts = loadRegisteredAccounts;
      window.__getCachedAccounts = () => cachedAccounts;
      window._loadRegisteredAccountsInner = _loadRegisteredAccountsInner;
      window.__removeAccFromActiveCache = (devId) => {
        const key = String(devId || '').trim();
        if (!key) return;
        cachedAccounts = cachedAccounts.filter(x => String(x.deviceId || x.id || '').trim() !== key);
        renderAccountsTable();
      };

      async function _loadRegisteredAccountsInner() {
        const tbody = document.getElementById('accounts-table-tbody');
        if (!firestoreDb) {
          if (tbody) tbody.innerHTML = '<tr><td colspan="9" class="p-4 text-center text-rose-500 font-bold">لا يوجد اتصال بـ Firestore حالياً.</td></tr>';
          return;
        }
        try {
          const [snap, delSnap] = await Promise.all([
            firestoreDb.collection('student_profiles').get(),
            firestoreDb.collection('deleted_accounts').get().catch(() => null)
          ]);
          const delRows = [];
          const delIdSet = new Set();
          if (delSnap) {
            delSnap.forEach(doc => {
              const dd = doc.data() || {};
              delRows.push({ ...dd, id: doc.id, deviceId: dd.deviceId || doc.id });
              delIdSet.add(doc.id);
              if (dd.deviceId) delIdSet.add(String(dd.deviceId));
              if (dd.studentId) delIdSet.add(String(dd.studentId).toLowerCase());
            });
            delRows.sort((a, b) => (b.deletedAt || 0) - (a.deletedAt || 0));
          }
          cachedDeletedAccounts = delRows;

          const rows = [];
          snap.forEach(doc => {
            const dd = doc.data() || {};
            const devKey = String(dd.deviceId || doc.id || '').trim();
            const sidKey = String(dd.studentId || '').trim().toLowerCase();
            const isDeleted = Boolean(dd.deleted === true || dd.archivedByAdmin === true || delIdSet.has(doc.id) || (devKey && delIdSet.has(devKey)) || (sidKey && delIdSet.has(sidKey)));
            const isBanned = Boolean(dd.banned === true || dd.disabled === true);
            if (isDeleted || isBanned) return; // قائمة الحسابات تقتصر على الحسابات النشطة فقط
            rows.push({ ...dd, id: doc.id, deviceId: dd.deviceId || doc.id });
          });
          rows.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
          cachedAccounts = rows;

          const total = rows.length;
          const byY = { 1: 0, 2: 0, 3: 0, 4: 0 };
          rows.forEach(r => { if (byY[r.year] !== undefined) byY[r.year] += 1; });

          const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = String(v); };
          setTxt('admin-accounts-badge', total);
          setTxt('stat-acc-total', total);
          setTxt('stat-acc-y1', byY[1]);
          setTxt('stat-acc-y2', byY[2]);
          setTxt('stat-acc-y3', byY[3]);
          setTxt('stat-acc-y4', byY[4]);
          renderAccountsTable();
        } catch (err) {
          const code = (err && err.code) ? ` (${err.code})` : '';
          if (tbody) tbody.innerHTML = `<tr><td colspan="9" class="p-4 text-center text-rose-500 font-bold">تعذر جلب الحسابات${code}.</td></tr>`;
        }
      }

      function showAccountsPanel() {
        ['panel-admin-subjects', 'panel-admin-codes', 'panel-admin-reports', 'panel-admin-analytics', 'panel-admin-notifs', 'panel-admin-designer'].forEach(id => {
          document.getElementById(id)?.classList.add('hidden');
        });
        document.getElementById('panel-admin-accounts')?.classList.remove('hidden');
        ['tab-admin-subjects', 'tab-admin-codes', 'tab-admin-reports', 'tab-admin-analytics', 'tab-admin-notifs', 'tab-admin-designer'].forEach(id => {
          const b = document.getElementById(id);
          if (b) { b.classList.remove('bg-teal-50', 'bg-teal-600', 'text-teal-700', 'text-white', 'shadow-sm'); b.classList.add('text-slate-700'); }
        });
        const ab = document.getElementById('tab-admin-accounts');
        if (ab) { ab.classList.add('bg-teal-50', 'text-teal-700'); ab.classList.remove('text-slate-700'); }
        const lbl = document.getElementById('admin-active-section-name');
        if (lbl) lbl.textContent = 'الحسابات المسجلة';
        document.getElementById('admin-nav-menu')?.classList.add('hidden');
        loadRegisteredAccounts();
        if (window.lucide) lucide.createIcons();
      }

      document.getElementById('tab-admin-accounts')?.addEventListener('click', showAccountsPanel);
      ['tab-admin-subjects', 'tab-admin-codes', 'tab-admin-reports', 'tab-admin-analytics', 'tab-admin-notifs', 'tab-admin-designer'].forEach(id => {
        document.getElementById(id)?.addEventListener('click', () => {
          document.getElementById('panel-admin-accounts')?.classList.add('hidden');
          const ab = document.getElementById('tab-admin-accounts');
          if (ab) { ab.classList.remove('bg-teal-50', 'text-teal-700'); ab.classList.add('text-slate-700'); }
        });
      });
      document.getElementById('btn-refresh-accounts')?.addEventListener('click', loadRegisteredAccounts);
      document.getElementById('accounts-search-input')?.addEventListener('input', renderAccountsTable);

      // Load badge count silently on launch
      setTimeout(loadRegisteredAccounts, 2400);
    })();

  