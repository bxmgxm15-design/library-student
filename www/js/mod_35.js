
  (function(){
    // =========================================================================
    // A. BOOKMARK (الشلرة / الشارة المرجعية) FOR EVERY QUESTION
    // =========================================================================
    const SQ_KEY = 'nursing_saved_questions_v1';
    function getSQ() {
      try { return JSON.parse(localStorage.getItem(SQ_KEY) || '[]') || []; } catch { return []; }
    }
    function saveSQ(arr) {
      try { localStorage.setItem(SQ_KEY, JSON.stringify(arr.slice(0, 300))); } catch {}
    }
    function esc(s) {
      return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
    }
    function toast(msg, bg) {
      const el = document.getElementById('v260-instant-toast');
      if (!el) return;
      el.textContent = msg;
      el.style.backgroundColor = bg || 'rgba(15,23,42,0.92)';
      el.classList.remove('hidden');
      clearTimeout(window.__v260ToastTimer);
      window.__v260ToastTimer = setTimeout(() => { el.classList.add('hidden'); el.style.backgroundColor = ''; }, 2200);
    }

    function toggleSaveQuestion(qText, srcLabel) {
      const clean = String(qText || '').replace(/🔖/g, '').replace(/\s+/g, ' ').trim();
      if (clean.length < 6) return false;
      const arr = getSQ();
      const idx = arr.findIndex(x => x.q === clean);
      if (idx !== -1) {
        arr.splice(idx, 1);
        saveSQ(arr);
        toast('تمت إزالة السؤال من المحفوظات', 'rgba(71,85,105,0.94)');
        renderSavedQModal();
        return false;
      }
      arr.unshift({ q: clean, src: srcLabel || 'بنك الأسئلة', ts: Date.now() });
      saveSQ(arr);
      toast('🔖 تم حفظ السؤال للرجوع إليه لاحقاً!', 'rgba(217,119,6,0.95)');
      renderSavedQModal();
      return true;
    }

    function renderSavedQModal() {
      const list = document.getElementById('v264-sq-list');
      const cnt = document.getElementById('v264-sq-count');
      const qInp = document.getElementById('v264-sq-search');
      const filter = String(qInp?.value || '').trim().toLowerCase();
      const all = getSQ();
      if (cnt) cnt.textContent = String(all.length);
      if (!list) return;
      const rows = filter ? all.filter(x => (x.q || '').toLowerCase().includes(filter) || (x.src || '').toLowerCase().includes(filter)) : all;
      if (!rows.length) {
        list.innerHTML = '<div class="text-center text-slate-500 font-bold py-10">لا توجد أسئلة محفوظة بعد.<br>اضغط على علامة 🔖 أمام أي سؤال لحفظه هنا.</div>';
        return;
      }
      list.innerHTML = rows.map((x, i) => `
        <div class="p-3 rounded-2xl bg-white/95 border border-amber-200 shadow-sm space-y-1.5">
          <div class="flex items-start justify-between gap-2">
            <span class="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-black">${esc(x.src)}</span>
            <button type="button" data-v264-del-sq="${i}" class="text-rose-600 text-[11px] font-black px-2 py-0.5 rounded-lg hover:bg-rose-50">حذف</button>
          </div>
          <div class="font-extrabold text-slate-800 leading-relaxed">${esc(x.q)}</div>
        </div>
      `).join('');
    }

    // Automatically attach 🔖 bookmark button beside question texts across all quiz views
    function attachBookmarkButtons() {
      const selectors = [
        { sel: '#v258-dq-text', src: 'السؤال اليومي' },
        { sel: '#rand-q-text', src: 'سؤال عشوائي' },
        { sel: '#case-q-text, #clinical-case-q, .case-question-text', src: 'الحالات السريرية' },
        { sel: '#mock-q-text, .mock-question-title, .quiz-question-text', src: 'اختبار تجريبي' },
        { sel: '#cq-q-text, .cq-question', src: 'اختبار سريع' }
      ];
      const savedSet = new Set(getSQ().map(x => x.q));
      selectors.forEach(({ sel, src }) => {
        document.querySelectorAll(sel).forEach(el => {
          const text = String(el.textContent || '').replace(/🔖/g, '').replace(/\s+/g, ' ').trim();
          if (text.length < 8 || text.includes('جاري تحميل')) return;
          let btn = el.querySelector('.v264-bm-btn');
          if (!btn) {
            btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'v264-bm-btn';
            btn.title = 'حفظ السؤال في المرجعية';
            btn.textContent = '🔖';
            btn.dataset.v264BmSrc = src;
            el.appendChild(btn);
          }
          btn.dataset.v264BmQ = text;
          btn.classList.toggle('saved', savedSet.has(text));
        });
      });
    }

    // =========================================================================
    // B. 300 DISTRIBUTED CLINICAL SKILLS (10 Specialties × 30 Skills Each)
    // =========================================================================
    const SKILLS_DONE_KEY = 'nursing_300_skills_done_v1';
    const SKILL_CATEGORIES = [
      { id: 'basic', name: 'أساسيات التمريض', icon: '🩺', items: [
        'غسل اليدين الجراحي والروتيني وفق معايير منظمة الصحة', 'ارتداء وخلع معدات الوقاية الشخصية (PPE)', 'قياس درجة الحرارة الفموية والإبطية والشرجية',
        'قياس النبض الكعبري والقمي بدقة', 'تقييم معدل ونمط التنفس', 'قياس ضغط الدم اليدوي بالسماعة والزئبق',
        'قياس إشباع الأكسجين (SpO2)', 'تقييم شدة الألم باستخدام المقياس الرقمي', 'ترتيب السرير الفارغ والمشغول بأمان',
        'تغيير وضعية المريض لمنع قرحات الفراش', 'نقل المريض من السرير إلى الكرسي المتحرك', 'مساعدة المريض على المشي بأمان',
        'تقديم حوض السرير والمبولة بخصوصية', 'العناية الفموية للمريض الواعي والغائب عن الوعي', 'الاستحمام الكامل للمريض في السرير',
        'غسل الشعر للمريض طريح الفراش', 'العناية بالعينين والأنف والأذنين', 'العناية بالقدمين لمرضى السكري',
        'العناية بالأظافر وتدليك الظهر الوقائي', 'تطبيق الكمادات الباردة والساخنة', 'استخدام الميزان الطبي وحساب BMI',
        'تسجيل العلامات الحيوية على المخطط اليومي', 'قياس مدخول ومخرج السوائل (I/O)', 'المساعدة في تناول الطعام ومنع الاستنشاق',
        'تقديم السوائل الآمنة للمريض عسير البلع', 'إجراء التوثيق التمريضي بصيغة SOAP', 'التسليم والاستلام التمريضي (SBAR)',
        'تحديد هوية المريض باستخدام المعرّفين', 'تأمين حواجز السرير ومنع السقوط', 'تحضير المريض للخروج وتعليمات المنزل'
      ]},
      { id: 'er', name: 'الطوارئ والإسعاف', icon: '🚑', items: [
        'تقييم ABCDE الأولي للمصاب', 'الإنعاش القلبي الرئوي (CPR) للبالغين', 'استخدام جهاز الصدمات الآلي (AED)',
        'مناورة فتح مجرى الهواء (إمالة الرأس ورفع الذقن)', 'مناورة دفع الفك لمصاب العمود الفقري', 'مناورة هيمليك لانسداد مجرى الهواء',
        'إيقاف النزيف الخارجي بالضغط المباشر', 'تطبيق الرباط الضاغط (Tourniquet) في النزيف الشديد', 'التعامل مع الصدمة التحسسية وإعطاء الإبينفرين',
        'وضع طوق تثبيت الرقبة لمصابي الحوادث', 'التعامل الأولي مع إصابات العمود الفقري', 'العناية الأولية بالحروق وتحديد نسبتها (قاعدة التسعات)',
        'إسعاف التسمم الدوائي والغذائي الأولي', 'التعامل مع ضربة الشمس وانخفاض الحرارة', 'تثبيت الكسور بالجبائر الأولية',
        'إسعاف الرعاف الحاد بأسلوب صحيح', 'التعامل مع النوبة الصرعية وحماية المريض', 'إسعاف هبوط سكر الدم الحاد',
        'التعامل مع ارتفاع سكر الدم والحماض الكيتوني', 'إعطاء الأكسجين بقناع عدم إعادة الاستنشاق', 'التعامل مع لدغات الأفاعي والعقارب',
        'سحب الجسم الغريب الظاهر من الجرح السطحي', 'التعامل مع الجرح الصدري المفتوح', 'التحقق من الوعي بمقياس AVPU',
        'تركيب قنية وريدية واسعة في الطوارئ', 'تحضير المريض لنقل الدم الإسعافي', 'إدارة التزاحم وفرز الإصابات (Triage)',
        'التعامل مع ذبحة صدرية حادة (بروتوكول MONA)', 'مراقبة المصاب بنزيف داخلي محتمل', 'تقييم الإصابات الرأسية ومقياس غلاسكو (GCS)'
      ]},
      { id: 'icu', name: 'العناية المركزة', icon: '❤️‍🩹', items: [
        'مراقبة تخطيط القلب المستمر وتمييز اضطرابات النظم', 'تحضير أنبوب الرغامي والمستلزمات للتنبيب', 'رعاية المريض الموضوع على المنفسة الآلية',
        'مصّ المفرزات من الأنبوب الرغامي بأسلوب عقيم', 'العناية الفموية الوقائية من ذات الرئة (VAP)', 'قياس الضغط الوريدي المركزي (CVP)',
        'مراقبة خط الضغط الشرياني الغازي (Art-Line)', 'تحضير وحساب جرعة النورإبينفرين عبر المضخة', 'ضبط مضخة الإعطاء الوريدي (Syringe Pump)',
        'تقييم عمق التخدير بمقياس RASS', 'سحب غازات الدم الشرياني (ABG) وتفسيرها الأولي', 'العناية بالقثطرة الوريدية المركزية (CVC)',
        'إجراء الوقاية من الخثار الوريدي العميق (DVT)', 'تقييم درجة الهذيان في العناية المركزة (CAM-ICU)', 'العناية بالمريض الموضّع بوضعية الانبطاح (Prone)',
        'مراقبة إنتاج البول الساعي في الصدمة', 'التعامل مع إنذارات المنفسة الآلية', 'قياس ضغط الكفة في الأنبوب الرغامي',
        'العناية بثغر الرغامي (Tracheostomy)', 'تطبيق التغذية المعوية عبر الأنبوب بدقة', 'مراقبة استقرار الديناميكا الدموية (MAP)',
        'المساعدة في فطم المريض عن المنفسة', 'العناية بالمرضى المصابين بالقصور الكلوي الحاد (CRRT)', 'تجنب قرحات الضغط في العناية المركزة',
        'تطبيق بروتوكول التحكم الصارم بسكر الدم', 'إدارة الألم والتهدئة المتوازنة', 'التعامل مع توقف القلب المفاجئ (Code Blue)',
        'توثيق مخطط العناية المركزة الساعي', 'التواصل الإنساني مع مريض العناية وعائلته', 'الوقاية من العدوى المرتبطة بالأجهزة الغازية'
      ]},
      { id: 'med', name: 'التمريض الباطني', icon: '💊', items: [
        'إعطاء الأدوية الفموية وفق القواعد العشر', 'قياس سكر الدم الشعري بجهاز الغلوكوميتر', 'تحضير وحقن الأنسولين تحت الجلد وتدوير المواقع',
        'العناية بمريض قصور القلب الاحتقاني', 'مراقبة الوذمات وتقييم وزن المريض اليومي', 'العناية بمريض السكتة الدماغية الحادة',
        'تطبيق الإرذاذ القصبي لمرضى الربو وCOPD', 'تعليم المريض استخدام البخاخ بالجرعة المحددة', 'العناية بمريض ارتفاع ضغط الدم الأساسي',
        'مراقبة علامات هبوط وارتفاع البوتاسيوم', 'تجهيز المريض لتنظير المعدة أو القولون', 'العناية بمريض القرحة الهضمية والنزيف الهضمي',
        'مراقبة مريض تشمع الكبد والاستسقاء', 'العناية بمريض الغسيل الكلوي الدموي', 'تقييم الشلل النصفي والمنعكسات العصبية',
        'إعطاء المحاليل الوريدية ومراقبة معدل التسريب', 'مراقبة تفاعلات نقل الدم ومشتقاته', 'العناية بمريض فقر الدم المنجلي أو الثلاسيميا',
        'التعامل مع مريض الحمى وتطبيق خافضات الحرارة', 'مراقبة مريض ذات الرئة وجمع عينة القشع', 'إجراء تخطيط القلب الكهربائي (ECG) بـ 12 مسرى',
        'تعليم مريض السكري كيفية الوقاية من المضاعفات', 'العناية بمريض التهاب المفاصل الروماتويدي', 'مراقبة علامات نقص التروية في الأطراف',
        'إدارة السوائل لمريض الفشل الكلوي المزمن', 'رعاية المريض المصاب بجلطة رئوية', 'إعطاء مضادات التخثر ومراقبة النزيف',
        'مراقبة علامات فرط أو قصور الدرقية', 'التثقيف الغذائي لمرضى القلب والكلى', 'مراقبة وظائف الكبد والكلى من التحاليل'
      ]},
      { id: 'surg', name: 'التمريض الجراحي', icon: '🔪', items: [
        'تحضير المريض نفسياً وجسدياً قبل العملية', 'التحقق من قائمة الأمان الجراحية (Checklist)', 'تحضير مكان العملية وإزالة الشعر بالماكينة',
        'تأكيد صيام المريض (NPO) قبل التخدير', 'تقييم المريض عند الخروج من غرفة الإفاقة', 'العناية بالجرح الجراحي النظيف وتغيير الضماد',
        'إزالة الغرز الجراحية والملاقط بأسلوب عقيم', 'العناية بمصرف الجروح المغلق (JP / Hemovac)', 'قياس وتفريغ مصرف الجروح المفتوح (Penrose)',
        'تقييم علامات إنتان أو انفتاق الجرح الجراحي', 'تشجيع المريض على تمارين التنفس العميق والسعال', 'استخدام جهاز قياس التنفس التحفيزي',
        'تطبيق الجوارب الضاغطة بعد الجراحة', 'تقييم أصوات الأمعاء بعد العمليات البطنية', 'إدارة الألم الجراحي وتقييم فعالية المسكنات',
        'العناية بفغرة الكولون أو الإيليوم (Stoma Care)', 'تبديل كيس الفغرة وتقييم لونها', 'العناية بالجبس والجبيرة الجراحية ومراقبة التروية',
        'العناية بمريض السحب العظمي (Traction)', 'إدخال القثطرة البولية (Foley) بأسلوب عقيم للذكور',
        'إدخال القثطرة البولية (Foley) بأسلوب عقيم للإناث', 'العناية بالقثطرة البولية وإزالتها بأمان', 'إدخال الأنبوب الأنفي المعدي (NG Tube)',
        'التحقق من موضع الأنبوب الأنفي المعدي', 'العناية بالأنبوب الصدري (Chest Tube) ومراقبة الفقاعات',
        'مراقبة العلامات المبكرة للنزيف بعد الجراحة', 'إعطاء التغذية الوريدية الكلية (TPN) بأمان', 'التعامل مع الغثيان والإقياء بعد التخدير',
        'مساعدة المريض على النهوض المبكر بعد الجراحة', 'شرح تعليمات العناية بالجرح عند الخروج'
      ]},
      { id: 'ped', name: 'تمريض الأطفال وحديثي الولادة', icon: '👶', items: [
        'إجراء تقييم APGAR لحديث الولادة (1 و5 دقائق)', 'الإنعاش الأولي لحديث الولادة وتدفئته', 'قياس الوزن والطول ومحيط الرأس والصدر',
        'العناية بالسرة لحديث الولادة لمنع الإنتان', 'تطبيق العلاج الضوئي لليرقان وحماية العينين', 'العناية بالطفل داخل الحاضنة وتنظيم الحرارة',
        'إعطاء فيتامين K وقطرات العين للوليد', 'تقييم المنعكسات البدائية (مورو، المص، القبض)', 'إعطاء اللقاحات الروتينية وحفظ سلسلة التبريد',
        'حساب جرعة الدواء حسب وزن الطفل (mg/kg)', 'إجراء الحقن العضلي للأطفال في العضلة المتسعة الوحشية', 'تقييم الجفاف عند الطفل ومعدل التبول',
        'التعامل مع الحمى والاختلاج الحراري عند الأطفال', 'إعطاء محلول الإماهة الفموية (ORS) بشكل صحيح', 'تقييم علامات الضائقة التنفسية (السحب الوربي)',
        'العناية بالطفل المصاب بالتهاب القصيبات أو الخناق', 'مراقبة نمو الطفل وتطوره عبر منحنيات النمو', 'تشجيع الرضاعة الطبيعية وتثبيت الوضعية الصحيحة',
        'إعداد الحليب الاصطناعي بأسس صحية آمنة', 'العناية بالطفل الخديج وتطبيق رعاية الكنغر', 'تقييم الألم عند الأطفال باستخدام مقياس الوجوه',
        'جمع عينة بول نظيفة من الرضيع', 'تركيب قنية وريدية لطيفة في أوردة الأطفال', 'مراقبة علامات التهاب السحايا عند الطفل',
        'التعامل مع حالات الإسهال والإقياء الحادة', 'تأمين بيئة آمنة للطفل داخل المستشفى', 'مراقبة الطفل بعد عملية استئصال اللوزتين',
        'التعرف على علامات الربو التحسسي عند الأطفال', 'إرشاد الأهل حول التغذية التكميلية الآمنة', 'التواصل اللطيف وتخفيف قلق الطفل والأم'
      ]},
      { id: 'obgyn', name: 'النسائية والتوليد', icon: '🤰', items: [
        'حساب موعد الولادة المتوقع بقاعدة نايغل', 'إجراء مناورات ليوبولد لتحديد وضعية الجنين', 'سماع نبض قلب الجنين (FHR) وتقييمه',
        'قياس ارتفاع قاع الرحم بالمتر', 'مراقبة التقلصات الرحمية (التكرار والشدة)', 'تقييم علامات الولادة الحقيقية والكاذبة',
        'دعم الحامل بالتنفس المهدئ أثناء المخاض', 'التحضير للولادة الطبيعية وتجهيز الصينية العقيمة', 'العناية بالمولود فوراً بعد الولادة (الجلد بالجلد)',
        'تقييم انفصال المشيمة والتأكد من اكتمالها', 'تدليك قاع الرحم للوقاية من نزيف ما بعد الولادة', 'تقييم النزيف المهبلي (Lochia) وتغيراته',
        'العناية بجرح شق العجان (Episiotomy)', 'العناية بجرح العملية القيصرية بعد الولادة', 'تقييم علامات ما قبل التسمم الحملي (البروتين والضغط)',
        'العناية بالحامل المصابة بسكري الحمل', 'التعرف على علامات الخطر أثناء الحمل', 'تقييم النزيف المهبلي في الثلث الأول والأخير',
        'المساعدة في إعطاء سلفات المغنيسيوم ومراقبة التسمم', 'فحص الثديين وتقييم الاحتقان أو التهاب الضرع', 'تثقيف الأم حول الرضاعة الطبيعية وإفراغ الثدي',
        'مراقبة اكتئاب ما بعد الولادة وتقديم الدعم', 'تقديم المشورة حول وسائل تنظيم الأسرة', 'تقييم الإفرازات المهبلية والتهابات الجهاز التناسلي',
        'تحضير المريضة لفحص عنق الرحم (Pap Smear)', 'العناية بالمريضة بعد عملية الكشط أو استئصال الرحم', 'مراقبة علامات الحمل خارج الرحم',
        'التحقق من توافق زمر الدم (Rh) وإعطاء Anti-D', 'العناية بالأم بعد الإجهاض نفسياً وجسدياً', 'شرح علامات الخطر للأم والمولود عند الخروج'
      ]},
      { id: 'ic', name: 'مكافحة العدوى والسلامة', icon: '🧼', items: [
        'تطبيق العزل التلامسي وفق البروتوكول المعتمد', 'تطبيق العزل الرذاذي (Droplet Precautions)', 'تطبيق العزل الهوائي (Airborne) باستخدام كمامة N95',
        'فرز النفايات الطبية الحادة وغير الحادة', 'التعامل الآمن مع الإبر وعدم إعادة تغطيتها', 'إدارة حوادث الوخز بالإبرة والإبلاغ الفوري',
        'تحضير المحاليل المعقمة والمطهرات بالتراكيز الصحيحة', 'تعقيم الأدوات الجراحية بالبخار (Autoclave)', 'التحقق من مؤشرات التعقيم البيولوجية والكيميائية',
        'تنظيف وتطهير الأسطح عالية التلامس', 'التعامل مع انسكابات الدم وسوائل الجسم', 'فتح الحزمة العقيمة والحفاظ على الحقل العقيم',
        'ارتداء القفازات العقيمة بالطريقة المفتوحة والمغلقة', 'مراقبة عدوى مجرى الدم المرتبطة بالقثطرة (CLABSI)', 'مراقبة عدوى المسالك المرتبطة بالقثطرة (CAUTI)',
        'تطبيق بروتوكول الحماية من عدوى موقع الجراحة (SSI)', 'تدقيق الامتثال لنظافة الأيدي داخل القسم', 'نقل عينات الدم والمختبر ضمن حافظات آمنة',
        'الوقاية من عدوى التهاب الكبد B وC', 'إرشاد الزوار حول قواعد الوقاية داخل القسم', 'التأكد من تهوية الغرف والضغط السلبي',
        'تطهير أجهزة الضغط والسماعات بين المرضى', 'حفظ الأدوية والمطاعيم وفق شروط الأمان', 'فحص تواريخ صلاحية المستلزمات الطبية دورياً',
        'إعداد تقرير عن تفشي عدوى داخل القسم', 'تطبيق إجراءات السلامة من الحريق (RACE/PASS)', 'التأكد من سلامة أسطوانات الأكسجين وتثبيتها',
        'التحقق من أمان الأجهزة الكهربائية الطبية', 'استخدام اللوحات التحذيرية للأسطح المبللة', 'الالتزام بتجهيز حقيبة الطوارئ والكوارث'
      ]},
      { id: 'psych', name: 'الصحة النفسية', icon: '🧠', items: [
        'بناء علاقة علاجية مهنية قائمة على الثقة', 'استخدام مهارات الإصغاء الفعّال والتعاطف', 'إجراء الفحص الأولي للحالة العقلية (MSE)',
        'تقييم خطر إيذاء النفس أو الانتحار بدقة', 'تطبيق إجراءات التهدئة اللفظية للمريض المهتاج', 'حماية المريض في نوبات الهلع الحادة',
        'دعم مريض الاكتئاب وتشجيع الأنشطة اليومية', 'التعامل العلاجي مع الهلاوس والأوهام دون جدال', 'مراقبة أعراض انسحاب الكحول والمواد المهدئة',
        'تقييم الآثار الجانبية للأدوية النفسية (EPS)', 'تطبيق تقنيات الاسترخاء والتنفس لتقليل القلق', 'مراقبة نوم المريض وتنظيم بيئة الراحة',
        'مساعدة الأسرة على فهم حالة المريض ودعمه', 'الالتزام بالسرية المهنية وأخلاقيات الصحة النفسية', 'توثيق السلوك والمزاج بدقة وموضوعية',
        'تقييم مريض الهوس ومراقبة طاقته وتغذيته', 'التعامل الإنساني مع مرضى الخرف وألزهايمر', 'إرشاد المريض حول الالتزام بالدواء النفسي',
        'تنظيم جلسات تثقيف جماعي قصيرة للمرضى', 'اكتشاف علامات الاحتراق النفسي لدى الطاقم', 'تقديم الدعم الأولي النفسي بعد الصدمات',
        'التعامل مع اضطرابات الأكل ومراقبة الوزن', 'حماية حقوق المريض وكرامته داخل القسم', 'التحقق من سلامة الغرفة وإزالة الأدوات الخطرة',
        'مراقبة تناول المريض للجرعة الدوائية كاملة', 'توجيه الأسئلة المفتوحة لجمع المعلومات النفسية', 'التعرف على علامات اضطراب ما بعد الصدمة',
        'مساعدة المريض على وضع أهداف علاجية بسيطة', 'تشجيع الاندماج الاجتماعي والتواصل الإيجابي', 'إعداد خطة متابعة نفسية بعد الخروج'
      ]},
      { id: 'comm', name: 'صحة المجتمع والتثقيف', icon: '🌍', items: [
        'إعداد جلسة تثقيف صحي مبسطة لمجموعة', 'تخطيط زيارة منزلية وتقييم بيئة السكن', 'تنفيذ حملات الكشف المبكر عن ارتفاع الضغط',
        'تنفيذ حملات الكشف المبكر عن السكري', 'التوعية بأهمية اللقاحات ومتابعة الجداول', 'تثقيف المجتمع حول الوقاية من الأمراض المنقولة بالماء',
        'إرشاد الأمهات حول التغذية المتوازنة للأطفال', 'توعية كبار السن حول الوقاية من السقوط المنزلي', 'تثقيف المراهقين حول أضرار التدخين والمخدرات',
        'تنفيذ مبادرات التوعية بالفحص الذاتي للثدي', 'تقييم الاحتياجات الصحية في الحي أو القرية', 'جمع البيانات الإحصائية الأساسية للأمراض الشائعة',
        'دعم برامج الإصحاح البيئي ومكافحة النواقل', 'تثقيف المرضى حول الاستخدام الرشيد للمضادات الحيوية', 'تعليم العائلة مهارات الإسعافات الأولية المنزلية',
        'رعاية المرضى المزمنين في المنازل ومتابعتهم', 'التنسيق مع المراكز الصحية للإحالة الآمنة', 'توعية الحوامل حول المتابعة الدورية أثناء الحمل',
        'إعداد منشورات صحية واضحة وسهلة القراءة', 'مكافحة سوء التغذية لدى الأطفال وكبار السن', 'تقديم الإرشاد الصحي للمدخنين للإقلاع',
        'دعم الصحة المدرسية والفحص الدوري للطلاب', 'تقييم جودة مياه الشرب والنظافة العامة', 'المشاركة في التثقيف الصحي خلال الأوبئة',
        'تقديم الدعم الصحي للمجتمعات المتضررة والأزمات', 'توجيه العائلات حول إدارة الحمى في المنزل', 'تعزيز ثقافة النشاط البدني والوقاية من السمنة',
        'تثقيف المرضى حول صحة الفم والأسنان', 'متابعة حالات التطعيم المتأخرة واستدعاؤها', 'تقييم أثر حملات التوعية الصحية المنفّذة'
      ]}
    ];

    function getSkillsDone() {
      try { return new Set(JSON.parse(localStorage.getItem(SKILLS_DONE_KEY) || '[]')); } catch { return new Set(); }
    }
    function saveSkillsDone(s) {
      try { localStorage.setItem(SKILLS_DONE_KEY, JSON.stringify(Array.from(s))); } catch {}
    }
    let activeSkillCat = 'basic';
    function render300Skills() {
      const tabsEl = document.getElementById('skills-procedure-tabs');
      const listEl = document.getElementById('skills-steps-list');
      const lbl = document.getElementById('skills-progress-label');
      const bar = document.getElementById('skills-progress-bar');
      if (!tabsEl || !listEl) return;

      const done = getSkillsDone();
      const totalAll = SKILL_CATEGORIES.reduce((a, c) => a + c.items.length, 0);

      // Search box injection
      let searchInp = document.getElementById('v264-skills-search');
      if (!searchInp && tabsEl.parentElement) {
        searchInp = document.createElement('input');
        searchInp.id = 'v264-skills-search';
        searchInp.type = 'text';
        searchInp.placeholder = 'ابحث ضمن 300 مهارة سريرية...';
        searchInp.className = 'w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold outline-none focus:ring-2 focus:ring-teal-500';
        tabsEl.parentElement.insertBefore(searchInp, tabsEl);
        searchInp.addEventListener('input', () => render300Skills());
      }
      const q = String(searchInp?.value || '').trim().toLowerCase();

      tabsEl.innerHTML = SKILL_CATEGORIES.map(c => `
        <button type="button" data-v264-skill-cat="${c.id}" class="px-2.5 py-1.5 rounded-xl text-[11px] font-black border transition ${!q && activeSkillCat === c.id ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-teal-50'}">${c.icon} ${c.name} (${c.items.length})</button>
      `).join('');

      let rows = [];
      if (q) {
        SKILL_CATEGORIES.forEach(c => {
          c.items.forEach((title, idx) => {
            if (title.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)) {
              rows.push({ id: `${c.id}_${idx}`, title, cat: c.name, icon: c.icon });
            }
          });
        });
      } else {
        const cat = SKILL_CATEGORIES.find(c => c.id === activeSkillCat) || SKILL_CATEGORIES[0];
        rows = cat.items.map((title, idx) => ({ id: `${cat.id}_${idx}`, title, cat: cat.name, icon: cat.icon }));
      }

      const catDone = rows.filter(r => done.has(r.id)).length;
      if (lbl) lbl.textContent = q ? `نتائج البحث: ${rows.length} (منجز: ${done.size}/${totalAll})` : `التقدّم: ${catDone}/${rows.length} • الإجمالي: ${done.size}/${totalAll}`;
      if (bar) bar.style.width = `${rows.length ? Math.round((catDone / rows.length) * 100) : 0}%`;

      listEl.innerHTML = rows.map((r, i) => {
        const ok = done.has(r.id);
        return `<div class="v264-skill-row ${ok ? 'done' : ''}" data-v264-toggle-skill="${r.id}">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-5 h-5 rounded-md flex items-center justify-center text-[11px] font-black shrink-0 ${ok ? 'bg-emerald-600 text-white' : 'bg-slate-100 border border-slate-300 text-transparent'}">✓</span>
            <span class="text-xs font-bold leading-snug ${ok ? 'line-through opacity-80' : ''}">${i + 1}. ${esc(r.title)}</span>
          </div>
          <span class="text-[10px] font-bold text-slate-400 shrink-0">${r.icon}</span>
        </div>`;
      }).join('');
    }

    // =========================================================================
    // C. SUSPICIOUS ACCOUNT AUTO-BAN + ADMIN ALERT + ANTI-TAMPER HARDENING
    // =========================================================================
    const SEC_KEY = 'nursing_sec_score_v1';
    const BAN_KEY = 'nursing_auto_banned_v1';
    let floodEvents = [];

    function getMyInfo() {
      let devId = '', fullName = 'طالب', studentId = '';
      try {
        devId = localStorage.getItem('nursing_device_id_v1') || localStorage.getItem('nursing_student_device_id') || '';
        const p = JSON.parse(localStorage.getItem('nursing_student_profile_v1') || localStorage.getItem('nursing_student_profile') || '{}') || {};
        if (p.fullName) fullName = String(p.fullName).trim();
        studentId = String(p.studentId || localStorage.getItem('nursing_student_id_v1') || '');
      } catch {}
      return { devId, fullName, studentId };
    }

    function showBanScreen(reason) {
      const ov = document.getElementById('v264-ban-overlay');
      const rEl = document.getElementById('v264-ban-reason');
      if (rEl && reason) rEl.textContent = reason;
      if (ov) ov.classList.remove('hidden');
    }

    async function reportSuspiciousActivity(reason) {
      const me = getMyInfo();
      const flagTsKey = 'nursing_susp_last_report_v1';
      try {
        const lastTs = Number(localStorage.getItem(flagTsKey) || 0) || 0;
        if (Date.now() - lastTs < 10 * 60 * 1000) return; // throttle: max 1 report / 10 min
        localStorage.setItem(flagTsKey, String(Date.now()));
      } catch {}
      // NOTE: Auto-ban is DISABLED. Flag only for manual Admin review inside "الحسابات المشبوهة".
      try {
        if (typeof firestoreDb !== 'undefined' && firestoreDb) {
          const alertPayload = {
            type: 'suspicious_review',
            studentName: me.fullName,
            studentId: me.studentId,
            deviceId: me.devId,
            reason: reason,
            message: `تم رصد نشاط مشبوه في حساب الطالب (${me.fullName}) للمراجعة الإدارية`,
            status: 'unread',
            createdAt: Date.now()
          };
          await firestoreDb.collection('security_alerts').add(alertPayload);
          if (me.devId) {
            await firestoreDb.collection('student_profiles').doc(me.devId).set({
              flaggedSuspicious: true,
              suspiciousReason: reason,
              suspiciousAt: Date.now()
            }, { merge: true }).catch(() => {});
          }
        }
      } catch {}
    }

    function addSuspicion(points, reason) {
      try {
        const cur = (Number(localStorage.getItem(SEC_KEY) || 0) || 0) + points;
        localStorage.setItem(SEC_KEY, String(cur));
        if (cur >= 100) {
          localStorage.setItem(SEC_KEY, '0');
          reportSuspiciousActivity(reason);
        }
      } catch {}
    }

    // Check existing ban status on startup & live push from Admin
    function initSecurityGuard() {
      // Rely on live Firestore status so unbanned accounts NEVER stay stuck on stale localStorage!
      try {
        if (localStorage.getItem(BAN_KEY) === '1') {
          const ov = document.getElementById('v264-ban-overlay');
          if (ov) ov.classList.add('hidden');
        }
      } catch {}
      const me = getMyInfo();
      if (me.devId && typeof firestoreDb !== 'undefined' && firestoreDb) {
        try {
          firestoreDb.collection('student_profiles').doc(me.devId).onSnapshot(snap => {
            if (!snap || !snap.exists) return;
            const d = snap.data() || {};
            if (d.banned === true) {
              try { localStorage.setItem(BAN_KEY, '1'); } catch {}
              showBanScreen(d.banReason || 'تم حظر هذا الحساب من قِبل الإدارة.');
            } else {
              try { localStorage.removeItem(BAN_KEY); localStorage.setItem(SEC_KEY, '0'); } catch {}
              document.getElementById('v264-ban-overlay')?.classList.add('hidden');
            }
          }, () => {});
        } catch {}
      }
      // Basic anti-inspection / shortcut protection
      document.addEventListener('keydown', (e) => {
        if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && ['I','J','C'].includes(e.key.toUpperCase())) || (e.ctrlKey && e.key.toUpperCase() === 'U')) {
          e.preventDefault();
          addSuspicion(20, 'محاولة فتح أدوات التطوير أو التلاعب بالكود');
        }
      }, true);
      // Rapid spam/flood detection on clicks/messages
      document.addEventListener('click', (e) => {
        if (e.target && e.target.closest && e.target.closest('#soc-room-send, [data-like-post], #comm-chat-form button')) {
          const now = Date.now();
          floodEvents = floodEvents.filter(t => now - t < 5000);
          floodEvents.push(now);
          if (floodEvents.length >= 14) {
            addSuspicion(45, 'إرسال متكرر ومشبوه (Spam / Flooding)');
            floodEvents = [];
          }
        }
      }, true);
    }

    // Event bindings
    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('#btn-v264-open-saved-q')) {
        document.getElementById('v260-more-hub-modal')?.classList.add('hidden');
        renderSavedQModal();
        document.getElementById('v264-saved-q-modal')?.classList.remove('hidden');
        return;
      }
      if (t.closest('#btn-close-v264-sq')) {
        document.getElementById('v264-saved-q-modal')?.classList.add('hidden');
        return;
      }
      const bm = t.closest('.v264-bm-btn');
      if (bm) {
        e.preventDefault(); e.stopPropagation();
        const saved = toggleSaveQuestion(bm.dataset.v264BmQ, bm.dataset.v264BmSrc);
        bm.classList.toggle('saved', saved);
        return;
      }
      const delSq = t.closest('[data-v264-del-sq]');
      if (delSq) {
        const idx = Number(delSq.dataset.v264DelSq);
        const arr = getSQ();
        arr.splice(idx, 1);
        saveSQ(arr);
        renderSavedQModal();
        attachBookmarkButtons();
        return;
      }
      if (t.closest('#btn-nav-skills')) {
        setTimeout(render300Skills, 60);
        return;
      }
      const sc = t.closest('[data-v264-skill-cat]');
      if (sc) {
        activeSkillCat = sc.dataset.v264SkillCat;
        const sInp = document.getElementById('v264-skills-search');
        if (sInp) sInp.value = '';
        render300Skills();
        return;
      }
      const ts = t.closest('[data-v264-toggle-skill]');
      if (ts) {
        const id = ts.dataset.v264ToggleSkill;
        const done = getSkillsDone();
        if (done.has(id)) done.delete(id); else done.add(id);
        saveSkillsDone(done);
        render300Skills();
        if (typeof window.v262MarkTaskActivity === 'function') window.v262MarkTaskActivity('skills');
        return;
      }
      if (t.closest('#btn-reset-current-skill')) {
        const cat = SKILL_CATEGORIES.find(c => c.id === activeSkillCat);
        if (cat) {
          const done = getSkillsDone();
          cat.items.forEach((_, idx) => done.delete(`${cat.id}_${idx}`));
          saveSkillsDone(done);
          render300Skills();
        }
        return;
      }
    }, true);

    document.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'v264-sq-search') renderSavedQModal();
    });

    function boot() {
      initSecurityGuard();
      setTimeout(attachBookmarkButtons, 500);
      setInterval(attachBookmarkButtons, 2200);
      setTimeout(initSecurityGuard, 2500);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  })();
  