
  (function(){
    const TOTAL_CASES = 10000;
    const DAILY_BATCH = 20;
    const TODAY_STR = new Date().toISOString().slice(0, 10);
    const BASE_TEMPLATES = [
      { title: 'ألم صدري حاد (اشتباه احتشاء)', vitalsFn: (s)=>`BP ${88+s%22}/${55+s%15} • HR ${108+s%28} • RR ${22+s%8} • SpO2 ${88+s%6}%`, descFn:(p)=>`${p} وصل الإسعاف بألم صدري ضاغط ينتشر للذراع اليسرى مع تعرّق غزير وغثيان.`, opts:['مراقبته ساعة بدون تدخل','وضعية نصف جالس + أكسجين + طلب ECG فوري','تمارين تنفس عميق فقط','إعطاؤه ماء دافئ'], ans:1, why:'الأولوية عند الاشتباه باحتشاء عضلة القلب هي الأكسجين ووضعية نصف جالس وتخطيط القلب الفوري (ECG).' },
      { title: 'هبوط سكر الدم الحاد', vitalsFn: (s)=>`BP ${105+s%20}/${65+s%12} • HR ${102+s%24} • السكر ${38+s%22} mg/dL`, descFn:(p)=>`${p} مصاب بالسكري، واعٍ لكنه يعاني من رجفة، تعرّق بارد، ودوار مفاجئ.`, opts:['إعطاء أنسولين سريع','إعطاء 15 غ كربوهيدرات سريعة فموياً وإعادة الفحص بعد 15 دقيقة','تركه ينام','إيقاف السوائل'], ans:1, why:'قاعدة 15-15 لهبوط السكر عند المريض الواعي: 15 غ سكر سريع ثم إعادة القياس بعد 15 دقيقة.' },
      { title: 'اشتباه صدمة إنتانية (Sepsis)', vitalsFn: (s)=>`Temp ${(38.6+(s%18)*0.1).toFixed(1)}°C • HR ${115+s%28} • RR ${24+s%8} • BP ${78+s%14}/${48+s%10}`, descFn:(p)=>`${p} بعد عدوى أو عملية جراحية يعاني من تشوّش ذهني وحمى عالية وهبوط ضغط.`, opts:['خافض حرارة فقط','خط وريدي واسع + زرع دم + سوائل ومضاد حيوي سريع بأمر الطبيب','تقليل السوائل','تغطيته ببطانيات ثقيلة'], ans:1, why:'علامات الإنتان تتطلب حزمة التدخل السريع: خط وريدي، زرع دم، سوائل، ومضاد حيوي فوري.' },
      { title: 'فرط بوتاسيوم الدم', vitalsFn: (s)=>`K+ ${(5.9+(s%16)*0.1).toFixed(1)} mEq/L • HR ${46+s%16} غير منتظم`, descFn:(p)=>`${p} لديه قصور كلوي ويُظهر تخطيط القلب لديه موجات T عالية ومدببة.`, opts:['إعطاء سيروم بوتاسيوم','مراقبة القلب + إبلاغ الطبيب لتحضير كالسيوم غلوكونات وأنسولين','تأجيل الإجراء للغد','إعطاؤه عصير برتقال'], ans:1, why:'فرط البوتاسيوم مع تغيرات ECG يهدد بتوقف القلب؛ الكالسيوم يحمي القلب والأنسولين يدخل البوتاسيوم للخلايا.' },
      { title: 'صدمة تأقية (حساسية حادة)', vitalsFn: (s)=>`BP ${74+s%16}/${42+s%12} • HR ${122+s%25} • SpO2 ${85+s%8}%`, descFn:(p)=>`${p} أُصيب بعد دواء بطفح جلدي وتورم شفاه وصفير تنفسي وصعوبة بلع.`, opts:['إكمال الدواء ببطء','إيقاف المسبب فوراً + أكسجين + تحضير الأدرينالين العضلي STAT','كمادة باردة فقط','طلب تحليل بول'], ans:1, why:'التأق يهدد الحياة فوراً؛ يُوقف المسبب ويُعطى الأدرينالين العضلي والأكسجين مباشرة.' },
      { title: 'اشتباه سكتة دماغية حادة', vitalsFn: (s)=>`BP ${175+s%35}/${98+s%18} • ضعف طرف وثقل نطق`, descFn:(p)=>`${p} ظهرت لديه أعراض عصبية بؤرية مفاجئة خلال الساعة الأخيرة.`, opts:['إعطاؤه طعاماً للتقوية','تثبيت وقت بدء الأعراض + NPO + طلب CT دماغي إسعافي','خفض الضغط فوراً لـ 90/60','إرساله للمنزل'], ans:1, why:'الوقت حاسم في السكتة الدماغية؛ يجب منع الأكل خشية الاستنشاق وإجراء تصوير CT فوراً.' },
      { title: 'استرواح الصدر الضاغط', vitalsFn: (s)=>`BP ${76+s%14}/${44+s%10} • SpO2 ${80+s%7}% • انحراف رغامى`, descFn:(p)=>`${p} بعد رضّ صدري بغياب أصوات تنفس بجهة واحدة وتوسع وريدي وداجي.`, opts:['رفع القدمين فقط','إبلاغ الطبيب فوراً لإجراء تخفيف ضغط بالإبرة ثم تفجير الصدر','إعطاؤه مهدئاً','انتظار أشعة لساعة'], ans:1, why:'استرواح الصدر الضاغط قاتل سريعاً ويُشخص سريرياً ويتطلب تفريغ الهواء فوراً.' },
      { title: 'حماض كيتوني سكري (DKA)', vitalsFn: (s)=>`السكر ${390+s%160} • تنفس كوسماول • pH ${(7.08+(s%18)*0.01).toFixed(2)}`, descFn:(p)=>`${p} يعاني من غثيان، ألم بطني عميق، جفاف ورائحة أسيتون من الفم.`, opts:['إعطاء سوائل سكرية','بدء سوائل ملحية وريدية + تحضير أنسولين وريدي + مراقبة البوتاسيوم','منع السوائل','مسكن فقط'], ans:1, why:'العلاج الأساسي في DKA هو تعويض السوائل أولاً ثم الأنسولين الوريدي مع مراقبة K+ بدقة.' },
      { title: 'نوبة ربو شديدة', vitalsFn: (s)=>`SpO2 ${84+s%8}% • RR ${28+s%10} • أزيز منتشر`, descFn:(p)=>`${p} يعاني من ضيق نفس شديد ولا يستطيع إكمال جملة كاملة.`, opts:['استلقاء مسطّح','وضعية جلوس عالٍ + أكسجين + إرذاذ موسع قصبات سريع','مهدئ منوم','إيقاف الأكسجين'], ans:1, why:'الوضعية العالية وموسع القصبات السريع والأكسجين أولوية في النوبة الربوية الحادة.' },
      { title: 'تسمم بالباراسيتامول', vitalsFn: (s)=>`HR ${86+s%22} • BP ${112+s%20}/${70+s%12} • غثيان`, descFn:(p)=>`${p} تناول جرعة مفرطة من الباراسيتامول قبل بضع ساعات.`, opts:['إعطاء مسكن آخر','إبلاغ الطبيب وتحضير الترياق Acetylcysteine وفحص مستوى الدواء','انتظار اليرقان','شرب الحليب فقط'], ans:1, why:'أسيتيل سيستئين هو الترياق الفعّال لحماية الكبد عند التسمم بالباراسيتامول.' },
      { title: 'تسمم بالأفيونات', vitalsFn: (s)=>`RR ${5+s%4}/دقيقة • حدقات دبوسية • نعاس عميق`, descFn:(p)=>`${p} وُجد ببطء تنفس شديد بعد جرعة عالية من مسكن أفيوني.`, opts:['إعطاؤه قهوة','فتح مجرى الهواء + تهوية + إعطاء الترياق Naloxone بأمر الطبيب','تركه ينام','مهدئ إضافي'], ans:1, why:'تثبيط التنفس هو الخطر الأول؛ التهوية ونالوكسون يعاكسان مفعول الأفيونات فوراً.' },
      { title: 'نزف هضمي علوي', vitalsFn: (s)=>`BP ${82+s%16}/${50+s%12} • HR ${116+s%24} • قيء دموي`, descFn:(p)=>`${p} وصل بقيء دموي غزير وبراز أسود زفتي (ميلينا) وشحوب شديد.`, opts:['طعام صلب','خطان وريديان واسعان + NPO + سحب زمرة وتوافق دم','حقنة شرجية','أسبرين'], ans:1, why:'تأمين خطين وريديين واسعين وتحضير الدم ومنع الأكل والفم أولوية لإنقاذ المريض.' },
      { title: 'احتباس بول حاد', vitalsFn: (s)=>`BP ${140+s%22}/${85+s%14} • انتفاخ فوق العانة`, descFn:(p)=>`${p} لم يتبول منذ ساعات طويلة مع ألم شديد أسفل البطن وهياج.`, opts:['مدرّ بول وريدي','تقييم المثانة وتحضير قسطرة بولية بأمر الطبيب','منع الشرب يومين','مسكن فقط'], ans:1, why:'مدرّ البول مع انسداد يزيد الانتفاخ والألم؛ التفريغ بالقسطرة هو الحل الصحيح.' },
      { title: 'متلازمة الحيّز (Compartment)', vitalsFn: (s)=>`ألم شديد غير متناسب • شحوب وتنميل`, descFn:(p)=>`${p} بجبيرة على الطرف ويعاني من ألم متصاعد وبرودة أصابع.`, opts:['رفع الطرف فوق القلب وزيادة المسكن','إبلاغ الطبيب فوراً لفتح الجبيرة وتقييم التروية','وضع ثلج داخل الجبيرة','الانتظار للصباح'], ans:1, why:'الألم الشديد غير المتناسب وتبدل التروية ينذران بمتلازمة الحيّز التي قد تسبب نخراً سريعاً.' },
      { title: 'تفاعل نقل الدم', vitalsFn: (s)=>`Temp ${(38.5+(s%14)*0.1).toFixed(1)}°C • قشعريرة • ألم ظهر`, descFn:(p)=>`${p} ظهرت عليه حمى وقشعريرة وضيق نفس بعد بدء نقل الدم بدقائق.`, opts:['تقليل السرعة فقط','إيقاف نقل الدم فوراً + خط ملحي مستقل + إبلاغ الطبيب وبنك الدم','إعطاء خافض وإكمال الكيس','تجاهل الأعراض'], ans:1, why:'أول خطوة عند أي اشتباه بتفاعل نقل دم هي إيقاف النقل فوراً وإبقاء الوريد بملحي مستقل.' },
      { title: 'التهاب السحايا الحاد', vitalsFn: (s)=>`Temp ${(39.0+(s%12)*0.1).toFixed(1)}°C • صلابة نقرة`, descFn:(p)=>`${p} وصل بصداع شديد وقيء ورهاب ضوء وتيبس واضح في الرقبة.`, opts:['مسكن بغرفة مضيئة','عزل الرذاذ فوراً + تقليل الإضاءة + زرع دم ومضاد حيوي سريع','تمارين ثني الرقبة','عصير بارد'], ans:1, why:'عزل الرذاذ الفوري يحمي الطاقم والمرضى، والمضاد الحيوي السريع ينقذ الحياة.' },
      { title: 'أزمة ارتفاع الضغط', vitalsFn: (s)=>`BP ${205+s%30}/${115+s%18} • تشوش رؤية`, descFn:(p)=>`${p} أهمل دواء الضغط ووصل بأعراض أذية أعضاء هدفية.`, opts:['خفض الضغط خلال دقيقة لـ 90/60','مراقبة قلبية مستمرة + إبلاغ الطبيب لخفض تدريجي آمن وريدياً','إرساله للمنزل','سوائل ملحية كثيرة'], ans:1, why:'الخفظ السريع المفرط قد يسبب إقفاراً دماغياً أو كلوياً؛ الخفظ يجب أن يكون تدريجياً.' },
      { title: 'الانسداد الرئوي (PE)', vitalsFn: (s)=>`SpO2 ${83+s%8}% • HR ${118+s%24} • ألم جنبي`, descFn:(p)=>`${p} بعد جراحة طويلة أصيب بضيق نفس مفاجئ وألم حاد بالصدر.`, opts:['تدليك الساقين بقوة','وضعية نصف جالس + أكسجين + إبلاغ الطبيب فوراً للتقييم','المشي في الممر','تقليل الأكسجين'], ans:1, why:'تدليك الساق ممنوع خشية تحرير جلطة إضافية؛ الأولوية للأكسجين والتشخيص الفوري.' },
      { title: 'انبثاق الأحشاء (Evisceration)', vitalsFn: (s)=>`BP ${98+s%18}/${62+s%12} • انفتاح الجرح`, descFn:(p)=>`${p} بعد عملية بطنية سعل بقوة فانفتح الجرح وبرز جزء من الأمعاء.`, opts:['دفع الأمعاء للداخل','تغطية بشاش معقم رطب بملحي دافئ + ثني الركبتين + إبلاغ جراحي طارئ','تركها مكشوفة','شرب ماء'], ans:1, why:'ممنوع دفع الأحشاء للداخل؛ تُحمى بشاش معقم رطب حتى يتدخل الجراح فوراً.' },
      { title: 'تسرب دواء وريدي (Infiltration)', vitalsFn: (s)=>`انتفاخ وبرودة وشحوب موقع الكانيولا`, descFn:(p)=>`${p} أثناء التسريب الوريدي أصبح موقع القسطرة مؤلماً ومنتفخاً وبارداً.`, opts:['زيادة سرعة السيروم','إيقاف التسريب فوراً + إزالة الكانيولا + رفع الطرف وكمادة مناسبة','الضغط بقوة فوق الوريد','تركها لليوم التالي'], ans:1, why:'إيقاف التسريب وإزالة الكانيولا يمنعان أذية الأنسجة المجاورة.' }
    ];
    const PATIENTS = [
      'مريض عمره 24 سنة','مريضة عمرها 28 سنة','مريض عمره 35 سنة','مريضة عمرها 39 سنة','مريض عمره 42 سنة',
      'مريضة عمرها 46 سنة','مريض عمره 51 سنة','مريضة عمرها 55 سنة','مريض عمره 60 سنة','مريضة عمرها 63 سنة',
      'مريض عمره 67 سنة','مريضة عمرها 71 سنة','مريض عمره 74 سنة','مريض عمره 31 سنة','مريضة عمرها 33 سنة',
      'شاب عمره 20 سنة','شابة عمرها 22 سنة','مريض عمره 49 سنة','مريضة عمرها 58 سنة','مريض عمره 64 سنة',
      'مريضة عمرها 44 سنة','مريض عمره 53 سنة','مريضة عمرها 69 سنة','مريض عمره 78 سنة','مريضة عمرها 27 سنة'
    ];

    let remoteCfg = { startDate: TODAY_STR, customCases: [], editedCases: {} };
    let unsubCases = null;
    let idx = 0;
    let picked = null;

    function esc(v){ return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
    function getLocalStartDate() {
      const k = 'nursing_cases_start_date_v1';
      let s = '';
      try { s = localStorage.getItem(k) || ''; } catch {}
      if (!s) {
        s = TODAY_STR;
        try { localStorage.setItem(k, s); } catch {}
      }
      return s;
    }
    function daysBetween(aStr, bStr) {
      const a = new Date(aStr + 'T00:00:00Z').getTime();
      const b = new Date(bStr + 'T00:00:00Z').getTime();
      if (!isFinite(a) || !isFinite(b)) return 0;
      return Math.max(0, Math.floor((b - a) / 86400000));
    }
    // Deterministic permutation of 1..10000 using LCG so NO case repeats across 500 days
    function getCaseByGlobalIndex(posIdx) {
      const g = ((posIdx % TOTAL_CASES) + TOTAL_CASES) % TOTAL_CASES;
      const caseNum = ((g * 7919 + 104729) % TOTAL_CASES) + 1; // coprime permutation of 10,000
      const cid = 'CASE-' + String(caseNum).padStart(5, '0');
      if (remoteCfg.editedCases && remoteCfg.editedCases[cid]) {
        return { id: cid, ...remoteCfg.editedCases[cid] };
      }
      const tpl = BASE_TEMPLATES[caseNum % BASE_TEMPLATES.length];
      const pat = PATIENTS[Math.floor(caseNum / BASE_TEMPLATES.length) % PATIENTS.length];
      const seed = (caseNum * 31) % 1000;
      return {
        id: cid,
        title: `${tpl.title} (#${caseNum})`,
        vitals: tpl.vitalsFn(seed),
        desc: tpl.descFn(pat),
        opts: tpl.opts,
        ans: tpl.ans,
        why: tpl.why
      };
    }
    function getTodayBatch() {
      const start = remoteCfg.startDate || getLocalStartDate();
      const dayIdx = daysBetween(start, TODAY_STR) % Math.floor(TOTAL_CASES / DAILY_BATCH);
      const offset = dayIdx * DAILY_BATCH;
      const arr = [];
      for (let i = 0; i < DAILY_BATCH; i++) {
        if (i < (remoteCfg.customCases || []).length) {
          arr.push(remoteCfg.customCases[i]);
        } else {
          arr.push(getCaseByGlobalIndex(offset + i));
        }
      }
      const consumed = Math.min(TOTAL_CASES, (dayIdx + 1) * DAILY_BATCH);
      const remaining = Math.max(0, TOTAL_CASES - consumed);
      return { arr, remaining, dayNum: dayIdx + 1 };
    }
    function renderCase() {
      const box = document.getElementById('cases-body');
      const cnt = document.getElementById('cases-counter');
      if (!box) return;
      const { arr, remaining, dayNum } = getTodayBatch();
      const c = arr[idx] || arr[0];
      if (cnt) cnt.textContent = `حالات اليوم: ${idx + 1} / ${DAILY_BATCH}`;
      box.innerHTML = `
        <div class="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <div class="font-black text-rose-900 text-sm">${esc(c.title)}</div>
            <span class="px-2 py-0.5 rounded-lg bg-rose-200/70 text-rose-900 text-[10px] font-black shrink-0" dir="ltr">${esc(c.id || '')}</span>
          </div>
          <div class="inline-block px-2 py-0.5 rounded-lg bg-white border border-rose-200 text-[10px] font-extrabold text-rose-700" dir="ltr">${esc(c.vitals)}</div>
          <p class="font-bold text-slate-800 leading-relaxed pt-1">${esc(c.desc)}</p>
        </div>
        <div class="space-y-2">
          ${(c.opts || []).map((o, i) => {
            let cls = 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50';
            if (picked !== null) {
              if (i === c.ans) cls = 'bg-emerald-50 border-emerald-400 text-emerald-900';
              else if (i === picked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
              else cls = 'bg-slate-50 border-slate-200 text-slate-400';
            }
            return `<button type="button" data-case-opt="${i}" class="w-full p-3 rounded-xl border text-right font-bold transition ${cls}">${esc(o)}</button>`;
          }).join('')}
        </div>
        ${picked !== null ? `<div class="p-3 rounded-xl bg-teal-50 border border-teal-200 font-bold text-teal-900 leading-relaxed">💡 <b>التفسير:</b> ${esc(c.why)}</div>` : ''}
      `;
    }
    function startCasesListener() {
      if (unsubCases || typeof firestoreDb === 'undefined' || !firestoreDb) return;
      try {
        unsubCases = null; firestoreDb.collection('app_config').doc('clinical_cases_config').get().then((doc) => {
          if (doc.exists) {
            const d = doc.data() || {};
            if (d.startDate) remoteCfg.startDate = d.startDate;
            if (Array.isArray(d.customCases)) remoteCfg.customCases = d.customCases;
            if (d.editedCases && typeof d.editedCases === 'object') remoteCfg.editedCases = d.editedCases;
            if (!document.getElementById('student-cases-modal')?.classList.contains('hidden')) renderCase();
          }
        }).catch(() => {});
      } catch {}
    }

    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#btn-nav-cases')) {
        startCasesListener();
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        document.getElementById('student-cases-modal')?.classList.remove('hidden');
        picked = null; renderCase();
      } else if (t.closest('#btn-close-cases')) {
        document.getElementById('student-cases-modal')?.classList.add('hidden');
      } else if (t.closest('#btn-case-next')) {
        idx = (idx + 1) % DAILY_BATCH; picked = null; renderCase();
      } else if (t.closest('#btn-case-prev')) {
        idx = (idx - 1 + DAILY_BATCH) % DAILY_BATCH; picked = null; renderCase();
      } else if (t.closest('[data-case-opt]')) {
        if (picked !== null) return;
        picked = Number(t.closest('[data-case-opt]').getAttribute('data-case-opt'));
        renderCase();
      } else if (t.closest('#btn-nav-changelog')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        document.getElementById('student-changelog-modal')?.classList.remove('hidden');
      } else if (t.closest('#btn-close-changelog')) {
        document.getElementById('student-changelog-modal')?.classList.add('hidden');
      }
    });

    function injectSubjectProgressBars() {
      const grid = document.getElementById('subjects-grid');
      if (!grid) return;
      let progMap = {};
      try { progMap = JSON.parse(localStorage.getItem('nursing_student_progress_v1') || '{}') || {}; } catch {}
      const subjList = (typeof state !== 'undefined' && Array.isArray(state.subjects)) ? state.subjects : [];
      grid.querySelectorAll('[data-subject-id], button').forEach(card => {
        if (card.querySelector('.v17-mastery-bar')) return;
        const sid = card.getAttribute('data-subject-id');
        if (!sid) return;
        const sub = subjList.find(x => x.id === sid);
        const total = sub && Array.isArray(sub.questions) ? sub.questions.length : 0;
        if (!total) return;
        const solved = Number((progMap[sid] && progMap[sid].solved) || 0);
        const pct = Math.min(100, Math.round((solved / total) * 100));
        const rem = Math.max(0, total - solved);
        const bar = document.createElement('div');
        bar.className = 'v17-mastery-bar mt-2 pt-2 border-t border-slate-100 space-y-1';
        bar.innerHTML = `<div class="flex items-center justify-between text-[10px] font-extrabold text-slate-600"><span>إتقان قبل الامتحان</span><span class="${pct >= 80 ? 'text-emerald-700' : 'text-teal-700'}">${pct}% (متبقي ${rem})</span></div><div class="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden"><div class="h-full ${pct >= 80 ? 'bg-emerald-500' : 'bg-teal-500'}" style="width:${pct}%"></div></div>`;
        card.appendChild(bar);
      });
    }
    setInterval(injectSubjectProgressBars, 2500);
    setTimeout(startCasesListener, 1800);
  })();
  