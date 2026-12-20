
  (function(){
    const THEME_KEY  = 'nursing_accent_theme_v1';
    const FRAME_KEY  = 'nursing_avatar_frame_v1';
    const ACT_KEY    = 'nursing_activity_log_v1';
    const GR_CFG_KEY = 'nursing_greetings_override_v1';
    const DESIGNER   = 'الممرض يحيى حسان نشاب';

    const THEME_META = {
      teal:     { label: 'فيروزي طبي',   c1: '#0d9488', c2: '#0f766e' },
      blue:     { label: 'أزرق سريري',   c1: '#0284c7', c2: '#0369a1' },
      emerald:  { label: 'أخضر زمردي',   c1: '#059669', c2: '#047857' },
      amber:    { label: 'عنبر دافئ',    c1: '#d97706', c2: '#b45309' },
      rose:     { label: 'وردي ناعم 🌸', c1: '#ec4899', c2: '#db2777' },
      lavender: { label: 'لافندر حالم 💜', c1: '#8b5cf6', c2: '#6d28d9' },
      peach:    { label: 'خوخي مخملي 🍑', c1: '#f97316', c2: '#ea580c' },
      cherry:   { label: 'كرزي أنيق 🍒', c1: '#e11d48', c2: '#be123c' }
    };

    // === Timezone-strict greeting openers (Asia/Damascus — Syria) ===
    const TIME_OPENERS = {
      morning: [
        'صباح الخير', 'صباح النور والهمّة', 'صباح الورد والتفاؤل', 'صباح الإشراق والتميّز', 'صباح النشاط والعطاء',
        'أسعد الله صباحك', 'صباحك علم وبركة', 'صباحك طاقة وإنجاز', 'صباحك خطوة نحو القمّة', 'صباح العافية والنجاح'
      ],
      afternoon: [
        'نهارك سعيد', 'طاب نهارك بالخير', 'أهلاً بك في ظهيرة مثمرة', 'يومك مليء بالإنجاز', 'نهارك تفاؤل وتقدّم',
        'أسعد الله أوقاتك', 'طابت أوقاتك بالعلم', 'نهارك همّة ونشاط', 'ظهيرة هادئة ومفيدة', 'نهارك خطوات ثابتة'
      ],
      evening: [
        'مساء الخير', 'مساء النور والسكينة', 'مساء الهمّة الهادئة', 'أسعد الله مساءك', 'مساء الإنجاز والفخر',
        'مساءك طمأنينة وعلم', 'مساءك دفء وتفاؤل', 'مساء التميّز والتركيز', 'مساء الخير والبركة', 'مساءك خطوة للأمام'
      ],
      night: [
        'طابت ليلتك', 'ليلتك هادئة ومباركة', 'سهرة علمية طيبة', 'أهلاً بك في هدوء الليل', 'ليلتك سكينة وتركيز',
        'مساء الليل الهادئ', 'طابت سهرتك بالإنجاز', 'أوقاتك المسائية مباركة', 'ليلة موفّقة وهادئة', 'سهرة مثمرة بإذن الله'
      ]
    };

    // === 6 independent phrase banks: 20 * 20 * 20 * 20 * 25 * 25 = EXACTLY 100,000,000 unique combinations ===
    const B1 = [
      'بداية موفّقة', 'لحظة جميلة', 'فرصة ذهبية', 'خطوة جديدة', 'صفحة مشرقة',
      'انطلاقة واثقة', 'وقت مثالي', 'إطلالة طيبة', 'رسالة تشجيع', 'تحية دافئة',
      'وقفة إلهام', 'إشراقة جديدة', 'مساحة للتميّز', 'بصمة مختلفة', 'مفتاح التقدّم',
      'روح متجدّدة', 'عزيمة متّقدة', 'همّة عالية', 'نية صادقة', 'قلب مستعد'
    ];
    const B2 = [
      'لمراجعة مركّزة', 'لفهم أعمق', 'لإتقان مهارة جديدة', 'لترتيب أفكارك', 'لتعزيز ثقتك',
      'لتطوير حسّك السريري', 'لقراءة هادئة', 'لتثبيت معلوماتك', 'لحلّ حالة سريرية', 'لتحقيق هدفك',
      'لبناء مستقبلك المهني', 'لإضافة معرفة قيّمة', 'لإنجاز مهامك اليوم', 'للتدريب العملي', 'لاكتشاف تفصيل مهم',
      'لمتابعة رحلتك', 'لرفع مستواك العلمي', 'لصقل خبراتك', 'لمذاكرة ذكية', 'لتنظيم وقتك'
    ];
    const B3 = [
      'في عالم التمريض', 'في مسيرتك الأكاديمية', 'في طريقك نحو التميّز', 'في رحلة العطاء الإنساني', 'في مختبر المعرفة',
      'في بناء شخصيتك الطبية', 'في كل تفصيل سريري', 'في خدمة مرضى الغد', 'في سعيِك الدائم للنجاح', 'في يومك الدراسي',
      'في ميدان العلم والرحمة', 'في خطتك الدراسية', 'في صفحات تخصصك النبيل', 'في تطوير ذاتك', 'في تحقيق طموحك',
      'في مشوار التفوّق', 'في تعلّم أساسيات الرعاية', 'في بناء أساسك القوي', 'في مسارك العلمي', 'في كل خطوة طموحة'
    ];
    const B4 = [
      'تذكّر دائماً', 'لا تنسَ أبداً', 'ضع في بالك', 'تأكّد تماماً', 'آمن بأن',
      'كن واثقاً أن', 'استشعر دائماً', 'احفظ هذه القاعدة', 'تفاءل دائماً فـ', 'ابقَ موقناً أن',
      'اجعل شعارك أن', 'انظر للأمام وتذكّر', 'ردّد في داخلك أن', 'ثق بنفسك فـ', 'اسمح لنفسك أن ترى',
      'تمسّك بالحلم لأن', 'امضِ بهدوء وتذكّر', 'ابتسم وتذكّر أن', 'استعن بالله فـ', 'واصل السعي لأن'
    ];
    const B5 = [
      'كل دقيقة تعلّم تصنع فرقاً', 'الالتزام الهادئ يهزم الاستعجال', 'صبرك اليوم هو فخرك غداً', 'التكرار الذكي يرسّخ الإتقان', 'الرحمة والعلم جناحا الممرض',
      'المثابرة تُثمر ولو بعد حين', 'خطوتك الصغيرة اليوم إنجاز كبير', 'التركيز ساعة خير من تشتّت يوم', 'الفهم العميق يدوم مدى الحياة', 'الهمّة الصادقة تفتح الأبواب',
      'كل سؤال تسأله يقرّبك للحقيقة', 'مراجعتك اليومية تبني ثقتك', 'أثر الممرض المتقن لا يُنسى', 'الهدوء وقت التعلّم يضاعف الحصيلة', 'العناية بالتفاصيل سرّ الاحتراف',
      'الإصرار يحوّل الصعب إلى مألوف', 'تقدّمك البطيء خير من التوقّف', 'شغفك بمهنتك يضيء طريقك', 'كل حالة تدرسها تحمي إنساناً', 'بدايتك المتواضعة تصنع قصة عظيمة',
      'النظام يختصر نصف الطريق', 'قوّتك تكمن في استمراريتك', 'الطموح الواضح يصنع الإنجاز', 'نجاحك يتشكّل في لحظات الصبر', 'ثقتك بنفسك مفتاح كل تفوّق'
    ];
    const B6 = [
      'وفقك الله لكل خير.', 'أنت على الطريق الصحيح.', 'خطوتك القادمة أجمل.', 'استمر بثبات وثقة.', 'فخورون بسعيك الدائم.',
      'اجعل يومك شاهداً على همّتك.', 'بالتوفيق في كل ما تدرسه.', 'ننتظر منك إنجازاً رائعاً.', 'التميّز يبدأ من هذه اللحظة.', 'كل التقدير لمثابرتك.',
      'حلمك قريب جداً منك.', 'أبدع في خطتك اليوم.', 'أنت تستحق أعلى المراتب.', 'سلامة وراحة بال لك دائماً.', 'دمت في تقدّم مستمر.',
      'مسارك مليء بالنجاحات.', 'نور العلم يرافقك دائماً.', 'عزيمتك تستحق الإعجاب.', 'أحسن الظن وتابع بإتقان.', 'بارك الله في وقتك وجهدك.',
      'مكانتك بين المتميّزين محفوظة.', 'كل جهد مبذول يُكافأ.', 'أهلاً بك دائماً نحو القمّة.', 'يومك مليء بالإلهام والخير.', 'تستحق كل نجاح تحققه.'
    ];

    const PEARLS = [
      'افحص المريض أولاً قبل النظر إلى شاشات المراقبة؛ الأرقام تدعم التقييم السريري ولا تحلّ محله.',
      'عند قياس ضغط الدم، يجب أن يكون الكفّ بعرض 40% من محيط الذراع والذراع بمستوى القلب.',
      'التغير المفاجئ في مستوى الوعي غالباً أول مؤشر على نقص الأكسجة أو هبوط السكر.',
      'نظافة اليدين قبل وبعد كل ملامسة للمريض تخفض عدوى المستشفيات بأكثر من 40%.',
      'تحقق دائماً من الحساسية الدوائية قبل إعطاء أي مضاد حيوي حتى لو سبق للمريض تناوله.',
      'الأزيز (Wheezing) يشير لتضيق القصبات، بينما الصرير (Stridor) يدل على انسداد مجرى علوي.',
      'معدل التنفس الطبيعي للبالغ 12–20 نفساً/دقيقة، وارتفاعه أول علامة مبكرة على التدهور السريري.',
      'عند هبوط سكر الدم (<70 mg/dL) لمريض واعٍ: قاعدة 15–15 ثم إعادة القياس بعد 15 دقيقة.',
      'تغيير موضع المريض طريح الفراش كل ساعتين حجر الأساس للوقاية من قرحات الضغط.',
      'استخدم أسلوب التواصل SBAR عند إبلاغ الطبيب عن أي حالة طارئة لتسريع القرار.',
      'ارتفاع البوتاسيوم يستدعي فحص مخطط القلب (ECG) فوراً لرصد موجات T المؤنّفة.',
      'انخفاض إدرار البول عن 0.5 مل/كغ/ساعة علامة تستدعي تقييم التروية الكلوية عاجلاً.'
    ];

    const APGAR_CRITERIA = [
      { key: 'a', label: 'A — اللون (Appearance)', opts: ['أزرق/شاحب بالكامل (0)', 'جسم وردي وأطراف زرقاء (1)', 'وردي بالكامل (2)'] },
      { key: 'p', label: 'P — النبض (Pulse)', opts: ['غائب (0)', 'أقل من 100/دقيقة (1)', '100/دقيقة أو أكثر (2)'] },
      { key: 'g', label: 'G — الاستجابة للمنبهات (Grimace)', opts: ['لا استجابة (0)', 'تقطيب/عبوس (1)', 'سعال/عطس/بكاء قوي (2)'] },
      { key: 'act', label: 'A — النشاط العضلي (Activity)', opts: ['رخو تماماً (0)', 'ثني خفيف للأطراف (1)', 'حركة نشطة وقوية (2)'] },
      { key: 'r', label: 'R — التنفس (Respiration)', opts: ['غائب (0)', 'بطيء أو غير منتظم (1)', 'بكاء قوي وتنفس منتظم (2)'] }
    ];
    const apgarState = { a: 2, p: 2, g: 2, act: 2, r: 2 };

    // Strict Hull-Dobell full-period LCG mod 100,000,000 (every index unique, zero repeats!)
    function bijectivePerm(idx) {
      const M = 100000000n;
      const A = 41872361n; // A-1 divisible by 20
      const C = 13579247n; // gcd(C, M) == 1
      const x = BigInt(((idx % 100000000) + 100000000) % 100000000);
      return Number((A * x + C) % M);
    }

    // Strict local region timezone hour (Asia/Damascus, Syria — never says morning at night!)
    function getLocalRegionHour() {
      try {
        const parts = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Damascus',
          hour: '2-digit',
          hour12: false
        }).formatToParts(new Date());
        const hPart = parts.find(p => p.type === 'hour');
        const h = hPart ? parseInt(hPart.value, 10) : new Date().getHours();
        return Number.isFinite(h) ? (h % 24) : new Date().getHours();
      } catch {
        return new Date().getHours();
      }
    }

    function getTimeSlot(hour) {
      if (hour >= 5 && hour < 12) return 'morning';
      if (hour >= 12 && hour < 17) return 'afternoon';
      if (hour >= 17 && hour < 21) return 'evening';
      return 'night';
    }

    function loadGreetingOverride() {
      try { return JSON.parse(localStorage.getItem(GR_CFG_KEY) || 'null'); } catch { return null; }
    }

    function getUniqueGreetingForNow(slot, name) {
      const ov = loadGreetingOverride();
      const customList = ov && Array.isArray(ov[slot]) ? ov[slot].filter(x => String(x || '').trim()) : [];
      const daySeed = Math.floor(Date.now() / 86400000);
      // Continuous non-repeating rotation index stored per user (changes every refresh/interval + every day)
      let seq = 0;
      try {
        seq = parseInt(localStorage.getItem('nursing_gr_seq_v1') || '0', 10) || 0;
        localStorage.setItem('nursing_gr_seq_v1', String((seq + 1) % 100000000));
      } catch { seq = Math.floor(Date.now() / 60000); }

      const firstName = (name || 'طالب التمريض').trim().split(' ')[0] || 'طالب';

      if (ov && ov.mode === 'custom' && customList.length > 0) {
        const line = String(customList[seq % customList.length]);
        return {
          title: line.replace(/\{name\}|\{الاسم\}/g, firstName),
          body: PEARLS[daySeed % PEARLS.length]
        };
      }

      // Compute unique combinatorial index across all 100,000,000 distinct messages (count never shown!)
      const deviceOffset = getStudentId().split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
      const rawIdx = (daySeed * 7919 + seq * 613 + deviceOffset * 97) % 100000000;
      const perm = bijectivePerm(rawIdx);
      let n = perm;
      const i6 = n % 25; n = Math.floor(n / 25);
      const i5 = n % 25; n = Math.floor(n / 25);
      const i4 = n % 20; n = Math.floor(n / 20);
      const i3 = n % 20; n = Math.floor(n / 20);
      const i2 = n % 20; n = Math.floor(n / 20);
      const i1 = n % 20;

      const openers = customList.length > 0 ? customList : TIME_OPENERS[slot];
      const opener = String(openers[seq % openers.length]).replace(/\{name\}|\{الاسم\}/g, firstName);
      const message = `${B1[i1]} ${B2[i2]} ${B3[i3]}، ${B4[i4]} ${B5[i5]} — ${B6[i6]}`;
      return {
        title: `${opener}، ${firstName} 👋`,
        body: message
      };
    }

    function todayKey(offsetDays) {
      const d = new Date();
      if (offsetDays) d.setDate(d.getDate() - offsetDays);
      return d.toISOString().slice(0, 10);
    }
    function loadAct() {
      try { return JSON.parse(localStorage.getItem(ACT_KEY) || '{}') || {}; } catch { return {}; }
    }
    function bumpActivity(amount) {
      const log = loadAct();
      const k = todayKey(0);
      log[k] = (Number(log[k]) || 0) + (amount || 1);
      try { localStorage.setItem(ACT_KEY, JSON.stringify(log)); } catch {}
      renderHeatmap();
    }
    function getActiveDaysCount() {
      return Object.values(loadAct()).filter(v => Number(v) > 0).length;
    }
    function getStudentName() {
      const inp = document.getElementById('prof-fullname');
      if (inp && inp.value && inp.value.trim()) return inp.value.trim();
      try {
        for (const k of ['nursing_student_profile_v1', 'nursing_student_profile', 'student_profile']) {
          const raw = localStorage.getItem(k);
          if (!raw) continue;
          const obj = JSON.parse(raw);
          const nm = obj && (obj.fullName || obj.name || obj.studentName);
          if (nm) return String(nm).trim();
        }
      } catch {}
      return 'طالب التمريض';
    }
    function getStudentId() {
      try { return localStorage.getItem('nursing_student_id_v1') || 'NRS-100000'; } catch { return 'NRS-100000'; }
    }
    function isVerifiedStudent() {
      try {
        const nm = getStudentName();
        return !!(window.__v23VerifiedByName && window.__v23VerifiedByName[nm]);
      } catch { return false; }
    }

    function applyTheme(theme) {
      const t = THEME_META[theme] ? theme : 'teal';
      document.documentElement.setAttribute('data-v25-theme', t);
      try { localStorage.setItem(THEME_KEY, t); } catch {}
      const lbl = document.getElementById('v25-theme-label');
      if (lbl) lbl.textContent = THEME_META[t].label;
      document.querySelectorAll('#v25-theme-picker .v25-theme-dot').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.theme === t);
      });
    }

    function isFrameUnlocked(frame) {
      const days = getActiveDaysCount();
      if (frame === 'classic' || frame === 'glow') return true;
      if (frame === 'emerald') return days >= 3;
      if (frame === 'gold') return days >= 7 || isVerifiedStudent();
      if (frame === 'sky') return isVerifiedStudent();
      return true;
    }
    function applyFrame(frame) {
      let f = frame || 'classic';
      if (!isFrameUnlocked(f)) f = 'classic';
      try { localStorage.setItem(FRAME_KEY, f); } catch {}
      const av = document.getElementById('v25-greeting-avatar');
      if (av) av.className = 'v25-avatar v25-frame-' + f;
      document.querySelectorAll('#v25-frame-picker button').forEach(b => {
        const ok = isFrameUnlocked(b.dataset.frame);
        b.classList.toggle('opacity-45', !ok);
        b.classList.toggle('ring-2', b.dataset.frame === f);
        b.classList.toggle('ring-pink-500', b.dataset.frame === f);
      });
      const hint = document.getElementById('v25-frame-hint');
      if (hint) {
        hint.textContent = f === 'emerald' ? 'مفتوح (3+ أيام)' : f === 'gold' ? 'نخبة (7+ أيام)' : f === 'sky' ? 'خاص بالموثّقين' : 'متاح للجميع';
      }
    }

    function updateGreeting() {
      const hour = getLocalRegionHour();
      const slot = getTimeSlot(hour);
      const name = getStudentName();
      const g = getUniqueGreetingForNow(slot, name);
      const titleEl = document.getElementById('v25-greeting-title');
      if (titleEl) titleEl.textContent = g.title;
      const pearlEl = document.getElementById('v25-daily-pearl');
      if (pearlEl) pearlEl.textContent = '✨ ' + g.body;
      const av = document.getElementById('v25-greeting-avatar');
      if (av) av.textContent = (name.trim().charAt(0) || 'م');
      const st = document.getElementById('v25-greeting-streak');
      const activeDays = Math.max(1, getActiveDaysCount());
      if (st) st.textContent = `🔥 ${activeDays} ${activeDays === 1 ? 'يوم نشط' : 'أيام نشطة'}`;
    }

    // Live Firestore listener for Admin greetings config (optional, fails gracefully offline)
    function attachGreetingsSync() {
      try {
        if (window.__v25GrListenerAttached) return;
        const db = window.firebaseDb || window.db || window.__db;
        const fs = window.firebaseFirestore;
        if (db && fs && typeof fs.doc === 'function' && typeof fs.onSnapshot === 'function') {
          window.__v25GrListenerAttached = true;
          fs.getDoc && fs.getDoc(fs.doc(db, 'app_config', 'greetings_config')).then((snap) => {
            if (snap && snap.exists && snap.exists()) {
              const data = snap.data() || {};
              try { localStorage.setItem(GR_CFG_KEY, JSON.stringify(data)); } catch {}
              updateGreeting();
            }
          }).catch(() => {});
        }
      } catch {}
    }

    function renderHeatmap() {
      const grid = document.getElementById('v25-study-heatmap');
      if (!grid) return;
      const log = loadAct();
      let html = '';
      let active = 0;
      for (let i = 41; i >= 0; i--) {
        const k = todayKey(i);
        const c = Number(log[k] || 0);
        if (c > 0) active++;
        const lvl = c === 0 ? '' : c === 1 ? 'v25-hm-1' : c <= 3 ? 'v25-hm-2' : c <= 6 ? 'v25-hm-3' : 'v25-hm-4';
        html += `<div class="v25-hm-cell ${lvl}" title="${k}: ${c} نشاط"></div>`;
      }
      grid.innerHTML = html;
      const sum = document.getElementById('v25-heatmap-summary');
      if (sum) sum.textContent = `${active} ${active === 1 ? 'يوم نشط' : 'أيام نشطة'}`;
    }

    window.v25FireConfetti = function() {
      const cv = document.getElementById('v25-confetti-canvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
      const colors = ['#ec4899', '#0d9488', '#8b5cf6', '#f59e0b', '#0284c7', '#10b981'];
      const parts = Array.from({ length: 85 }, () => ({
        x: cv.width * (0.2 + Math.random() * 0.6),
        y: cv.height * 0.28,
        vx: (Math.random() - 0.5) * 11,
        vy: -Math.random() * 10 - 3,
        sz: 5 + Math.random() * 6,
        c: colors[Math.floor(Math.random() * colors.length)],
        r: Math.random() * 360,
        vr: (Math.random() - 0.5) * 12,
        life: 95
      }));
      function tick() {
        ctx.clearRect(0, 0, cv.width, cv.height);
        let alive = 0;
        for (const p of parts) {
          p.x += p.vx; p.y += p.vy; p.vy += 0.34; p.r += p.vr; p.life--;
          if (p.life > 0) {
            alive++;
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r * Math.PI / 180);
            ctx.globalAlpha = Math.max(0, p.life / 95);
            ctx.fillStyle = p.c;
            ctx.fillRect(-p.sz / 2, -p.sz / 2, p.sz, p.sz * 0.6);
            ctx.restore();
          }
        }
        if (alive > 0) requestAnimationFrame(tick);
        else ctx.clearRect(0, 0, cv.width, cv.height);
      }
      tick();
    };

    function roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    function openCertificateCard() {
      const name = getStudentName();
      const sid = getStudentId();
      const activeDays = Math.max(1, getActiveDaysCount());
      const th = THEME_META[localStorage.getItem(THEME_KEY) || 'teal'] || THEME_META.teal;
      const dateStr = new Date().toLocaleDateString('ar-SY', { year: 'numeric', month: 'long', day: 'numeric' });
      const cv = document.createElement('canvas');
      cv.width = 960; cv.height = 1200;
      const ctx = cv.getContext('2d');
      ctx.direction = 'rtl';
      const bg = ctx.createLinearGradient(0, 0, 960, 1200);
      bg.addColorStop(0, '#0f172a'); bg.addColorStop(0.55, th.c2); bg.addColorStop(1, th.c1);
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 960, 1200);
      ctx.fillStyle = 'rgba(255,255,255,0.97)'; roundRect(ctx, 56, 56, 848, 1088, 36); ctx.fill();
      ctx.strokeStyle = th.c1; ctx.lineWidth = 6; roundRect(ctx, 84, 84, 792, 1032, 24); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = th.c2; ctx.font = '900 30px Cairo, Tahoma, sans-serif'; ctx.fillText('منصة مكتبتي التمريضية', 480, 185);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 54px Cairo, Tahoma, sans-serif'; ctx.fillText('شهادة تميّز وإنجاز', 480, 275);
      ctx.fillStyle = '#64748b'; ctx.font = '700 26px Cairo, Tahoma, sans-serif'; ctx.fillText('تُمنح هذه البطاقة التقديرية للطالب/ة', 480, 360);
      ctx.fillStyle = th.c2; ctx.font = '900 52px Cairo, Tahoma, sans-serif'; ctx.fillText(name, 480, 465);
      ctx.fillStyle = '#334155'; ctx.font = '700 26px Cairo, Tahoma, sans-serif'; ctx.fillText('المعرّف الأكاديمي: ' + sid, 480, 540);
      [{ lbl: 'الأيام النشطة', val: String(activeDays) }, { lbl: 'الرتبة', val: activeDays >= 7 ? 'متفوّق' : activeDays >= 3 ? 'مثابر' : 'مبتدئ طموح' }].forEach((st, idx) => {
        const bx = idx === 0 ? 500 : 140;
        ctx.fillStyle = '#f8fafc'; roundRect(ctx, bx, 620, 320, 150, 22); ctx.fill();
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = th.c1; ctx.font = '900 42px Cairo, Tahoma, sans-serif'; ctx.fillText(st.val, bx + 160, 695);
        ctx.fillStyle = '#475569'; ctx.font = '700 22px Cairo, Tahoma, sans-serif'; ctx.fillText(st.lbl, bx + 160, 740);
      });
      ctx.fillStyle = '#475569'; ctx.font = '700 24px Cairo, Tahoma, sans-serif'; ctx.fillText('تقديراً للالتزام المستمر في دراسة علوم التمريض وتطوير المهارات السريرية', 480, 865);
      ctx.fillStyle = '#94a3b8'; ctx.font = '700 22px Cairo, Tahoma, sans-serif'; ctx.fillText('تاريخ الإصدار: ' + dateStr, 480, 960);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 26px Cairo, Tahoma, sans-serif'; ctx.fillText('إشراف وتصميم: ' + DESIGNER, 480, 1030);
      const url = cv.toDataURL('image/png');
      const img = document.getElementById('v25-cert-preview-img');
      const dl = document.getElementById('btn-v25-download-cert');
      if (img) img.src = url; if (dl) dl.href = url;
      document.getElementById('v25-cert-modal')?.classList.remove('hidden');
      window.v25FireConfetti();
      bumpActivity(1);
    }

    function renderApgar() {
      const box = document.getElementById('v25-apgar-criteria');
      if (!box) return;
      box.innerHTML = APGAR_CRITERIA.map(c => `
        <div class="space-y-1.5">
          <div class="font-black text-slate-800">${c.label}</div>
          <div class="grid grid-cols-3 gap-1.5">
            ${c.opts.map((opt, v) => `<button type="button" data-apgar-key="${c.key}" data-apgar-val="${v}" class="v25-apgar-opt text-[10px] sm:text-[11px] font-bold ${apgarState[c.key] === v ? 'selected' : ''}">${opt}</button>`).join('')}
          </div>
        </div>`).join('');
      const total = Object.values(apgarState).reduce((a, b) => a + b, 0);
      const sc = document.getElementById('v25-apgar-score');
      const ip = document.getElementById('v25-apgar-interp');
      if (sc) sc.textContent = `${total} / 10`;
      if (ip) {
        if (total >= 7) { ip.className = 'text-xs font-black text-emerald-700'; ip.textContent = 'طبيعي ومستقر — رعاية روتينية وتدفئة ومراقبة اعتيادية'; }
        else if (total >= 4) { ip.className = 'text-xs font-black text-amber-700'; ip.textContent = 'اكتئاب متوسط — يتطلب تحفيزاً وتنظيف المجرى الهوائي وأكسجة'; }
        else { ip.className = 'text-xs font-black text-rose-700'; ip.textContent = 'حرج / شديد — يتطلب إنعاشاً وليدياً فورياً وإبلاغ الطبيب'; }
      }
    }

    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      const themeBtn = t.closest('#v25-theme-picker .v25-theme-dot');
      if (themeBtn) { applyTheme(themeBtn.dataset.theme); return; }
      const frameBtn = t.closest('#v25-frame-picker button');
      if (frameBtn) {
        if (!isFrameUnlocked(frameBtn.dataset.frame)) {
          const hint = document.getElementById('v25-frame-hint');
          if (hint) hint.textContent = '🔒 يحتاج التزاماً أكبر أو توثيقاً';
          return;
        }
        applyFrame(frameBtn.dataset.frame); window.v25FireConfetti(); return;
      }
      if (t.closest('#btn-nav-apgar') || t.closest('#btn-v25-quick-apgar')) { renderApgar(); document.getElementById('student-apgar-modal')?.classList.remove('hidden'); bumpActivity(1); return; }
      if (t.closest('#btn-close-apgar') || t.closest('#btn-v25-apgar-done')) { document.getElementById('student-apgar-modal')?.classList.add('hidden'); return; }
      if (t.closest('#btn-v25-apgar-reset')) { Object.keys(apgarState).forEach(k => apgarState[k] = 2); renderApgar(); return; }
      const apgOpt = t.closest('[data-apgar-key]');
      if (apgOpt) { apgarState[apgOpt.dataset.apgarKey] = Number(apgOpt.dataset.apgarVal); renderApgar(); return; }
      if (t.closest('#btn-v25-gen-cert') || t.closest('#btn-v25-quick-cert')) { openCertificateCard(); return; }
      if (t.closest('#btn-close-cert-modal')) { document.getElementById('v25-cert-modal')?.classList.add('hidden'); return; }
      if (t.closest('#btn-v25-celebrate-cert')) { window.v25FireConfetti(); return; }
      if (t.closest('[data-claim-task]') || t.closest('.btn-claim-task')) {
        const btn = t.closest('button'); if (btn && !btn.disabled) { window.v25FireConfetti(); bumpActivity(1); }
      }
    });

    function init() {
      applyTheme(localStorage.getItem(THEME_KEY) || 'teal');
      if (!loadAct()[todayKey(0)]) bumpActivity(1);
      applyFrame(localStorage.getItem(FRAME_KEY) || 'classic');
      updateGreeting();
      renderHeatmap();
      renderApgar();
      // Keep greeting synchronized with time-of-day transitions every 5 minutes
      setInterval(updateGreeting, 5 * 60 * 1000);
      setTimeout(attachGreetingsSync, 2500);
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        try { window.lucide.createIcons(); } catch {}
      }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();
  