
  (function(){
    function esc(s){ return String(s||'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
    function card(title, html){
      return `<div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"><div class="text-sm font-black text-slate-900">${title}</div>${html}</div>`;
    }
    function table(headers, rows){
      return `<div class="overflow-x-auto"><table class="w-full text-right border-collapse text-xs"><thead><tr class="bg-white border-b border-slate-200">${headers.map(h=>`<th class="p-2 font-black text-slate-700">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr class="border-b border-slate-100">${r.map(c=>`<td class="p-2 font-bold text-slate-700">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }

    function renderTool(facId){
      const titleEl = document.getElementById('v600-bt-title');
      const bodyEl = document.getElementById('v600-bt-body');
      if (!bodyEl) return;

      const names = {
        dentistry:'كلية طب الأسنان', med_inst:'المعهد الطبي', dental_tech:'معهد التعويضات السنية',
        civil_eng:'الهندسة المدنية', arch_eng:'الهندسة المعمارية', it_eng:'الهندسة المعلوماتية',
        elec_eng:'الهندسة الكهربائية', agri_eng:'الهندسة الزراعية', agri_inst:'المعهد الزراعي',
        chemistry:'قسم الكيمياء', math:'قسم الرياضيات', physics:'قسم الفيزياء', science:'كلية العلوم',
        arabic:'قسم اللغة العربية', english:'قسم اللغة الإنجليزية', french:'قسم اللغة الفرنسية',
        law:'كلية الحقوق', economics:'كلية الاقتصاد', bus_inst:'المعهد التجاري',
        history:'قسم التاريخ', geography:'قسم الجغرافيا', philosophy:'قسم الفلسفة', counseling:'قسم الإرشاد النفسي'
      };
      if (titleEl) titleEl.textContent = '🧰 أدوات ' + (names[facId] || 'الفرع') + ' الخاصة';

      let html = '';

      if (facId === 'dentistry') {
        const upper = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16];
        const lower = [32,31,30,29,28,27,26,25,24,23,22,21,20,19,18,17];
        const btnT = n => `<button type="button" data-fdi="${n}" class="px-1.5 py-1 rounded-lg bg-white border border-sky-200 hover:bg-sky-100 text-[10px] font-black text-sky-900">${n}</button>`;
        html += card('🦷 مخطط الترقيم العالمي للأسنان (1–32)', `<div class="space-y-1.5 text-center" dir="ltr"><div class="flex flex-wrap justify-center gap-1">${upper.map(btnT).join('')}</div><div class="border-t border-dashed border-sky-300 my-1"></div><div class="flex flex-wrap justify-center gap-1">${lower.map(btnT).join('')}</div></div><div id="v600-fdi-info" class="p-2 rounded-xl bg-white border border-sky-200 text-xs font-bold text-sky-900 text-center">اضغط على أي سن لعرض اسمه ونوعه</div>`);
        html += card('💉 حاسبة الجرعة القصوى للتخدير الموضعي', `<div class="grid grid-cols-2 gap-2"><input id="v600-dn-wt" type="number" placeholder="وزن المريض (كغ)" class="px-3 py-2 rounded-xl border bg-white font-bold text-xs"/><select id="v600-dn-drug" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"><option value="4.4">ليدوكائين بدون أدرينالين (4.4 mg/kg)</option><option value="7">ليدوكائين مع أدرينالين (7 mg/kg)</option><option value="7">أرتيكائين (7 mg/kg)</option></select></div><button type="button" id="v600-dn-calc" class="w-full py-2 rounded-xl bg-sky-600 text-white font-black text-xs">احسب الجرعة القصوى</button><div id="v600-dn-res" class="text-xs font-black text-teal-700 text-center"></div>`);
        html += card('🩺 حالات سريرية سنية سريعة', table(['الحالة','العرض المميز','التدبير الأولي'],[['التهاب لب عكوس','ألم حاد مع البارد يزول ثوانٍ','إزالة النخر + حماية لب'],['التهاب لب غير عكوس','ألم نابض ليلي مستمر','معالجة لبية (RCT)'],['خراج ذروي حاد','ألم بالقرع وتورم','تفجير + مضاد حيوي عند الحاجة']]));
      }
      else if (facId === 'med_inst') {
        html += card('🧪 فاحص القيم المخبرية الطبيعية', `<div class="grid grid-cols-2 gap-2"><select id="v600-lab-sel" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"><option value="hb">الهيموغلوبين Hb (12-17 g/dL)</option><option value="wbc">الكريات البيض WBC (4-11 K/µL)</option><option value="plt">الصفيحات PLT (150-400 K/µL)</option><option value="glu">سكر صيامي (70-100 mg/dL)</option><option value="cr">كرياتينين (0.6-1.3 mg/dL)</option><option value="k">بوتاسيوم K+ (3.5-5.1 mEq/L)</option><option value="na">صوديوم Na+ (136-145 mEq/L)</option></select><input id="v600-lab-val" type="number" step="0.1" placeholder="أدخل القيمة" class="px-3 py-2 rounded-xl border bg-white font-bold text-xs"/></div><button type="button" id="v600-lab-calc" class="w-full py-2 rounded-xl bg-teal-600 text-white font-black text-xs">فحص النتيجة</button><div id="v600-lab-res" class="text-xs font-black text-center"></div>`);
        html += card('📋 مرجع القيم الطبيعية', table(['الفحص','المجال الطبيعي'],[['Hb','12–17 g/dL'],['WBC','4–11 ×10³/µL'],['PLT','150–400 ×10³/µL'],['Glucose','70–100 mg/dL'],['Creatinine','0.6–1.3 mg/dL'],['Na+','136–145 mEq/L'],['K+','3.5–5.1 mEq/L']]));
      }
      else if (facId === 'dental_tech') {
        html += card('⚙️ خطوات العمل المخبري للتعويضات', table(['المرحلة','الهدف الأساسي','مادة شائعة'],[['1. الطبعة','نقل تفاصيل الفم','ألجينات / سيليكون'],['2. الصب','إنتاج المثال الجبسي','جبس حجري Type III/IV'],['3. التشميع','تشكيل التعويض بالشمع','شمع صب / نمذجة'],['4. الكساء والصب','تحويل الشمع لمعدن/أكريل','مواد كساء / Cr-Co'],['5. التلبيس والتلميع','مطابقة اللون واللمعة','خزف Porcelain']]));
      }
      else if (facId === 'civil_eng') {
        html += card('🏗️ حاسبة حجم البيتون ووزن حديد التسليح', `<div class="grid grid-cols-3 gap-2"><input id="v600-cv-l" type="number" step="0.1" placeholder="الطول (م)" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/><input id="v600-cv-w" type="number" step="0.1" placeholder="العرض (م)" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/><input id="v600-cv-h" type="number" step="0.01" placeholder="السمك (م)" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/></div><div class="grid grid-cols-2 gap-2"><input id="v600-cv-d" type="number" placeholder="قطر القضيب (مم)" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/><input id="v600-cv-rl" type="number" placeholder="طول الحديد الكلي (م)" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/></div><button type="button" id="v600-cv-calc" class="w-full py-2 rounded-xl bg-amber-600 text-white font-black text-xs">احسب الكميات</button><div id="v600-cv-res" class="text-xs font-black text-amber-800 text-center"></div>`);
        html += card('📐 قوانين مقاومة المواد السريعة', `<ul class="list-disc pr-4 space-y-1 text-xs font-bold"><li>الإجهاد العمودي: σ = F / A</li><li>عزم الانعطاف: M = q·L² / 8 (جائز بسيط بحمل منتظم)</li><li>وزن المتر الطولي للحديد: W = d² / 162 (كغ/م)</li></ul>`);
      }
      else if (facId === 'arch_eng') {
        html += card('📐 حاسبة الدرج (قاعدة بلونديل 2R + T ≈ 63 سم)', `<div class="grid grid-cols-2 gap-2"><input id="v600-ar-h" type="number" placeholder="ارتفاع الطابق (سم) مثلاً 300" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/><input id="v600-ar-r" type="number" placeholder="ارتفاع القائمة (سم) مثلاً 17" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/></div><button type="button" id="v600-ar-calc" class="w-full py-2 rounded-xl bg-purple-600 text-white font-black text-xs">احسب عدد الدرجات والنائمة</button><div id="v600-ar-res" class="text-xs font-black text-purple-800 text-center"></div>`);
        html += card('🏛️ أبعاد معمارية قياسية (Neufert مصغّر)', table(['العنصر','البعد الشائع'],[['باب غرفة','80–90 × 210 سم'],['باب رئيسي','100–120 × 220 سم'],['ارتفاع طابق سكني','280–320 سم'],['عرض ممر داخلي','100–120 سم'],['نسبة النوافذ للأرضية','15%–20%']]));
      }
      else if (facId === 'it_eng') {
        html += card('💻 محوّل أنظمة العد الفوري', `<div class="grid grid-cols-2 gap-2"><input id="v600-it-dec" type="number" placeholder="أدخل عدداً عشرياً (Decimal)" class="px-3 py-2 rounded-xl border bg-white font-bold text-xs" dir="ltr"/><button type="button" id="v600-it-conv" class="py-2 rounded-xl bg-indigo-600 text-white font-black text-xs">تحويل فوري</button></div><div id="v600-it-res" class="text-xs font-black text-indigo-800 text-center" dir="ltr"></div>`);
        html += card('⚡ تعقيد الخوارزميات (Big-O)', table(['الرمز','المعنى','مثال'],[['O(1)','ثابت','الوصول لمصفوفة'],['O(log n)','لوغاريتمي','Binary Search'],['O(n)','خطي','حلقة واحدة'],['O(n log n)','خطي لوغاريتمي','Merge/Quick Sort'],['O(n²)','تربيعي','حلقات متداخلة']]));
        html += card('🛠️ أوامر SQL / Git / Linux السريعة', `<div class="space-y-1 text-[11px] font-bold" dir="ltr"><div>• SQL: SELECT * FROM users WHERE active = 1;</div><div>• Git: git status | git add . | git commit -m "msg" | git push</div><div>• Linux: ls -la | cd | pwd | mkdir | grep -rn "text" .</div></div>`);
      }
      else if (facId === 'elec_eng') {
        html += card('⚡ حاسبة قانون أوم والقدرة (1-Phase / 3-Phase)', `<div class="grid grid-cols-3 gap-2"><input id="v600-el-v" type="number" placeholder="الجهد V" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/><input id="v600-el-i" type="number" placeholder="التيار I (A)" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/><input id="v600-el-pf" type="number" step="0.01" value="0.85" placeholder="cosφ" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/></div><button type="button" id="v600-el-calc" class="w-full py-2 rounded-xl bg-yellow-600 text-white font-black text-xs">احسب المقاومة والقدرة</button><div id="v600-el-res" class="text-xs font-black text-slate-900 text-center"></div>`);
        html += card('🎨 ألوان المقاومات (الأرقام القياسية)', table(['اللون','القيمة','اللون','القيمة'],[['أسود','0','أخضر','5'],['بني','1','أزرق','6'],['أحمر','2','بنفسجي','7'],['برتقالي','3','رمادي','8'],['أصفر','4','أبيض','9']]));
      }
      else if (facId === 'agri_eng' || facId === 'agri_inst') {
        html += card('🌱 حاسبة مساحة الزراعة والتسميد (NPK)', `<div class="grid grid-cols-2 gap-2"><input id="v600-ag-area" type="number" placeholder="المساحة (دونم = 1000 م²)" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/><input id="v600-ag-rate" type="number" placeholder="معدل السماد (كغ/دونم)" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/></div><button type="button" id="v600-ag-calc" class="w-full py-2 rounded-xl bg-emerald-600 text-white font-black text-xs">احسب الكمية المطلوبة</button><div id="v600-ag-res" class="text-xs font-black text-emerald-800 text-center"></div>`);
        html += card('🪲 آفات وأمراض محاصيل شائعة في سوريا', table(['المحصول','الآفة / المرض','المكافحة الأولية'],[['الزيتون','ذبابة ثمار الزيتون','مصائد غذائية ومبيد مرخّص'],['القمح','الصدأ الأصفر','أصناف مقاومة + مبيد فطري'],['البندورة','توتا أبسلوتا','مصائد فرمونية وشباك حماية']]));
      }
      else if (facId === 'chemistry') {
        html += card('⚗️ حاسبة التخفيف (C₁V₁ = C₂V₂)', `<div class="grid grid-cols-3 gap-2"><input id="v600-ch-c1" type="number" step="0.01" placeholder="C₁ (mol/L)" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/><input id="v600-ch-c2" type="number" step="0.01" placeholder="C₂ (mol/L)" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/><input id="v600-ch-v2" type="number" step="0.1" placeholder="V₂ (mL)" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/></div><button type="button" id="v600-ch-calc" class="w-full py-2 rounded-xl bg-cyan-600 text-white font-black text-xs">احسب الحجم V₁</button><div id="v600-ch-res" class="text-xs font-black text-cyan-800 text-center"></div>`);
        html += card('⚛️ أبرز عناصر الجدول الدوري', table(['العنصر','الرمز','العدد الذري','الكتلة'],[['هيدروجين','H','1','1.008'],['كربون','C','6','12.01'],['نيتروجين','N','7','14.01'],['أوكسجين','O','8','16.00'],['صوديوم','Na','11','22.99'],['كلور','Cl','17','35.45'],['حديد','Fe','26','55.85']]));
      }
      else if (facId === 'math') {
        html += card('➗ حل المعادلة التربيعية (ax² + bx + c = 0)', `<div class="grid grid-cols-3 gap-2"><input id="v600-ma-a" type="number" value="1" placeholder="a" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/><input id="v600-ma-b" type="number" placeholder="b" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/><input id="v600-ma-c" type="number" placeholder="c" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/></div><button type="button" id="v600-ma-calc" class="w-full py-2 rounded-xl bg-indigo-600 text-white font-black text-xs">احسب الجذور</button><div id="v600-ma-res" class="text-xs font-black text-indigo-800 text-center" dir="ltr"></div>`);
        html += card('∫ متطابقات واشتقاقات سريعة', `<ul class="list-disc pr-4 space-y-1 text-xs font-bold" dir="ltr"><li>(xⁿ)' = n·xⁿ⁻¹</li><li>(sin x)' = cos x | (cos x)' = -sin x</li><li>(eˣ)' = eˣ | (ln x)' = 1/x</li><li>sin²x + cos²x = 1</li></ul>`);
      }
      else if (facId === 'physics') {
        html += card('🌌 أبرز الثوابت الفيزيائية', table(['الثابت','الرمز','القيمة'],[['سرعة الضوء','c','3×10⁸ m/s'],['تسارع الجاذبية','g','9.81 m/s²'],['ثابت بلانك','h','6.626×10⁻³⁴ J·s'],['عدد أفوغادرو','Nₐ','6.022×10²³ mol⁻¹']]));
        html += card('🌊 حاسبة سرعة الموجة (v = λ·f)', `<div class="grid grid-cols-2 gap-2"><input id="v600-ph-l" type="number" step="0.01" placeholder="الطول الموجي λ (م)" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/><input id="v600-ph-f" type="number" step="0.01" placeholder="التردد f (Hz)" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/></div><button type="button" id="v600-ph-calc" class="w-full py-2 rounded-xl bg-violet-600 text-white font-black text-xs">احسب السرعة v</button><div id="v600-ph-res" class="text-xs font-black text-violet-800 text-center" dir="ltr"></div>`);
      }
      else if (facId === 'science') {
        html += card('🔬 معجم مصطلحات علمية سريع', table(['المصطلح','الترجمة','المعنى المختصر'],[['Mitosis','الانقسام الخيطي','انقسام خلوي ينتج خليتين متطابقتين'],['Osmosis','التناضح','انتقال الماء عبر غشاء شبه نفوذ'],['Homeostasis','الاستتباب','حفظ ثبات البيئة الداخلية'],['Enzyme','إنزيم','محفّز حيوي بروتيني']]));
        html += card('🧬 مقارنة بدائية vs حقيقية النوى', table(['الصفة','بدائية','حقيقية'],[['النواة','غير محاطة بغلاف','محاطة بغلاف نووي'],['العضيات الغشائية','غير موجودة','موجودة'],['أمثلة','البكتيريا','النبات والحيوان']]));
      }
      else if (facId === 'arabic') {
        html += card('📜 أبرز البحور العروضية وتفعيلاتها', table(['البحر','التفعيلة الأساسية'],[['الطويل','فعولن مفاعيلن فعولن مفاعلن'],['الكامل','متفاعلن متفاعلن متفاعلن'],['الوافر','مفاعلتن مفاعلتن فعولن'],['المتقارب','فعولن فعولن فعولن فعولن'],['البسيط','مستفعلن فاعلن مستفعلن فاعلن']]));
        html += card('✍️ قواعد إعراب وبلاغة سريعة', `<ul class="list-disc pr-4 space-y-1 text-xs font-bold"><li>إنّ وأخواتها تنصب الاسم وترفع الخبر؛ وكان وأخواتها عكسها.</li><li>التشبيه البليغ: حذف الأداة ووجه الشبه (العلم نور).</li><li>الاستعارة المكنية: حذف المشبّه به وبقاء صفة من صفاته.</li></ul>`);
      }
      else if (facId === 'english') {
        html += card('🇬🇧 أشهر الأفعال الشاذة (Irregular Verbs)', table(['Base','Past','Past Participle'],[['go','went','gone'],['write','wrote','written'],['take','took','taken'],['see','saw','seen'],['speak','spoke','spoken'],['begin','began','begun']]));
        html += card('⏱️ الأزمنة الأساسية (Tenses)', table(['الزمن','الصيغة'],[['Present Simple','S + V(s/es)'],['Present Continuous','S + am/is/are + V-ing'],['Past Simple','S + V₂'],['Present Perfect','S + have/has + V₃']]));
      }
      else if (facId === 'french') {
        html += card('🇫🇷 تصريف أهم الأفعال (Présent)', table(['الضمير','être','avoir','aller'],[['Je','suis','ai','vais'],['Tu','es','as','vas'],['Il/Elle','est','a','va'],['Nous','sommes','avons','allons'],['Vous','êtes','avez','allez'],['Ils/Elles','sont','ont','vont']]));
      }
      else if (facId === 'law') {
        html += card('⚖️ فهرس الفروع القانونية الأساسية', table(['الفرع','نطاقه'],[['القانون المدني','العقود، الملكية، الالتزامات، المسؤولية'],['القانون الجزائي','الجرائم والعقوبات والإجراءات'],['القانون التجاري','التجار، الشركات، الأوراق التجارية'],['القانون الإداري','علاقة الإدارة العامة بالأفراد']]));
      }
      else if (facId === 'economics' || facId === 'bus_inst') {
        html += card('💰 حاسبة الفائدة المركّبة ونقطة التعادل', `<div class="grid grid-cols-3 gap-2"><input id="v600-ec-p" type="number" placeholder="رأس المال" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/><input id="v600-ec-r" type="number" step="0.1" placeholder="الفائدة %" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/><input id="v600-ec-t" type="number" placeholder="السنوات" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/></div><button type="button" id="v600-ec-calc" class="w-full py-2 rounded-xl bg-emerald-600 text-white font-black text-xs">احسب المبلغ النهائي</button><div id="v600-ec-res" class="text-xs font-black text-emerald-800 text-center"></div>`);
        html += card('📊 نقطة التعادل', `<div class="grid grid-cols-3 gap-2"><input id="v600-ec-fc" type="number" placeholder="تكاليف ثابتة" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/><input id="v600-ec-sp" type="number" placeholder="سعر البيع" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/><input id="v600-ec-vc" type="number" placeholder="تكلفة متغيرة" class="px-2 py-2 rounded-xl border bg-white font-bold text-xs"/></div><button type="button" id="v600-ec-be" class="w-full py-2 rounded-xl bg-sky-600 text-white font-black text-xs">احسب نقطة التعادل</button><div id="v600-ec-beres" class="text-xs font-black text-sky-800 text-center"></div>`);
      }
      else if (facId === 'history') {
        html += card('🏛️ خط زمني سريع لأبرز الحقب', table(['الحقبة','أبرز المحطات'],[['العصور القديمة','حضارات إيبلا وماري وأوغاريت'],['العصر الإسلامي','الأمويون في دمشق، العباسيون، الأيوبيون'],['العصر الحديث','الثورة الصناعية، استقلال سوريا 1946']]));
      }
      else if (facId === 'geography') {
        html += card('🌍 الأقاليم المناخية والطبيعية في سوريا', table(['الإقليم','المميزات'],[['الساحلي','متوسطي رطب معتدل شتاءً'],['الداخلي','شبه قاري قليل الأمطار'],['الجبلي','معتدل صيفاً وبارد مثلج شتاءً'],['البادية','جاف صحراوي وشبه صحراوي']]));
      }
      else if (facId === 'philosophy') {
        html += card('🧠 أبرز المدارس والتيارات الفلسفية', table(['المدرسة','أبرز الفلاسفة','الفكرة الجوهرية'],[['اليونانية','سقراط، أفلاطون، أرسطو','العقل والفضيلة والمُثُل'],['العقلانية','ديكارت، سبينوزا','العقل مصدر اليقين'],['التجريبية','لوك، هيوم','الحواس والتجربة مصدر المعرفة'],['الوجودية','سارتر، كيركغارد','الحرية والمسؤولية الفردية']]));
      }
      else if (facId === 'counseling') {
        html += card('🤝 مهارات المقابلة الإرشادية الأساسية', `<ul class="list-disc pr-4 space-y-1 text-xs font-bold"><li>الإنصات الفعّال وتجنّب المقاطعة أو إصدار الأحكام.</li><li>التقمّص العاطفي (Empathy) وعكس المشاعر بدقة.</li><li>الأسئلة المفتوحة لتشجيع المسترشد على التعبير.</li><li>السرّية المهنية وبناء علاقة ثقة آمنة.</li></ul>`);
      }
      else {
        html += card('✨ أدوات الفرع', `<div class="text-xs font-bold text-slate-600">الأدوات التفاعلية لهذا الفرع قيد التحديث.</div>`);
      }

      bodyEl.innerHTML = html;
      document.getElementById('v600-branch-tools-modal')?.classList.remove('hidden');
    }

    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('#btn-v600-bt-close')) { document.getElementById('v600-branch-tools-modal')?.classList.add('hidden'); return; }
      const ob = t.closest('[data-v600-open-tools]');
      if (ob) { renderTool(ob.getAttribute('data-v600-open-tools')); return; }

      const fdi = t.closest('[data-fdi]');
      if (fdi) {
        const n = Number(fdi.getAttribute('data-fdi'));
        const names = ['قاطع مركزي','قاطع جانبي','ناب','ضاحك أول','ضاحك ثانٍ','رحى أولى','رحى ثانية','رحى ثالثة (عقل)'];
        let qName = '', pos = 0;
        if (n >= 1 && n <= 8)       { qName = 'علوي أيمن'; pos = 9 - n; }
        else if (n >= 9 && n <= 16) { qName = 'علوي أيسر'; pos = n - 8; }
        else if (n >= 17 && n <= 24){ qName = 'سفلي أيسر'; pos = 25 - n; }
        else if (n >= 25 && n <= 32){ qName = 'سفلي أيمن'; pos = n - 24; }
        const pName = names[pos - 1] || '';
        const el = document.getElementById('v600-fdi-info');
        if (el) el.textContent = `السن #${n}: ${pName} — ${qName}`;
        return;
      }
      if (t.closest('#v600-dn-calc')) {
        const w = _pNum('v600-dn-wt');
        const sel = document.getElementById('v600-dn-drug');
        const m = parseFloat(sel?.value || '4.4') || 4.4;
        const optTxt = (sel?.options?.[sel.selectedIndex]?.text || '');
        const out = document.getElementById('v600-dn-res');
        if (!out) return;
        if (!(w > 0)) { out.textContent = 'أدخل وزناً صحيحاً أكبر من 0 كغ'; return; }
        const isArti = /أرتيكائين|articaine/i.test(optTxt);
        const maxCeil = isArti ? 500 : (m >= 7 ? 500 : 300);
        const maxMg = Math.min(w * m, maxCeil);
        const mgPerCart = isArti ? 72 : 36; // Articaine 4% (72mg/1.8mL), Lidocaine 2% (36mg/1.8mL)
        const maxCart = Math.floor((maxMg / mgPerCart) * 10) / 10;
        out.textContent = `الجرعة القصوى: ${maxMg.toFixed(1)} mg  •  الحد الأقصى للخرطوشات (1.8 mL): ${maxCart} خرطوشة`;
      }
      if (t.closest('#v600-lab-calc')) {
        const k = document.getElementById('v600-lab-sel')?.value;
        const v = _pNum('v600-lab-val');
        const ranges = {hb:[12,17],wbc:[4,11],plt:[150,400],glu:[70,100],cr:[0.6,1.3],k:[3.5,5.1],na:[136,145]};
        const r = ranges[k]; const out = document.getElementById('v600-lab-res');
        if (!out) return;
        if (!Number.isFinite(v)) { out.textContent = 'أدخل قيمة رقمية صحيحة'; return; }
        if (r) out.textContent = v<r[0] ? `⚠️ منخفض عن الطبيعي (${r[0]}–${r[1]})` : (v>r[1] ? `⚠️ مرتفع عن الطبيعي (${r[0]}–${r[1]})` : `✅ ضمن المجال الطبيعي (${r[0]}–${r[1]})`);
      }
      function _pNum(id){
        const raw = String(document.getElementById(id)?.value || '')
          .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 1632))
          .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 1776))
          .replace(/[,،]/g, '.')
          .trim();
        const n = parseFloat(raw);
        return Number.isFinite(n) ? n : NaN;
      }
      if (t.closest('#v600-cv-calc')) {
        const l=_pNum('v600-cv-l'), w=_pNum('v600-cv-w'), h=_pNum('v600-cv-h');
        const d=_pNum('v600-cv-d'), rl=_pNum('v600-cv-rl');
        const out=document.getElementById('v600-cv-res');
        if (!out) return;
        const vol = (l>0 && w>0 && h>0) ? (l*w*h) : 0;
        const wt = (d>0 && rl>0) ? (((d*d)/162.2)*rl) : 0;
        const bars = (rl>0) ? Math.ceil(rl/12) : 0;
        out.textContent = `حجم الخرسانة: ${vol.toFixed(2)} م³  •  وزن الحديد: ${wt.toFixed(2)} كغ  •  عدد قضبان 12م: ${bars}`;
      }
      if (t.closest('#v600-ar-calc')) {
        let H=_pNum('v600-ar-h'), R=_pNum('v600-ar-r');
        const out=document.getElementById('v600-ar-res');
        if (!out) return;
        if (!(H>0)) { out.textContent='أدخل ارتفاع الطابق بشكل صحيح'; return; }
        if (H > 0 && H <= 10) H = H * 100; // Auto-convert meters -> cm
        if (!(R>0)) R = 17;
        const n = Math.max(1, Math.round(H / R));
        const ar = H / n;
        const tr = 63 - 2 * ar;
        out.textContent = `عدد القوائم: ${n}  •  ارتفاع القائمة: ${ar.toFixed(1)} سم  •  عرض النائمة (بلونديل): ${tr.toFixed(1)} سم`;
      }
      if (t.closest('#v600-it-conv')) {
        const n = Math.trunc(_pNum('v600-it-dec'));
        const out=document.getElementById('v600-it-res');
        if (!out) return;
        if (!Number.isFinite(n)) { out.textContent='أدخل عدداً عشرياً صحيحاً'; return; }
        out.textContent = `BIN: ${n.toString(2)}  |  OCT: ${n.toString(8)}  |  HEX: ${n.toString(16).toUpperCase()}`;
      }
      if (t.closest('#v600-el-calc')) {
        const v=_pNum('v600-el-v'), i=_pNum('v600-el-i');
        let pf=_pNum('v600-el-pf');
        const out=document.getElementById('v600-el-res');
        if (!out) return;
        if (!Number.isFinite(pf) || pf<=0 || pf>1) pf = 0.85;
        if (!(v>0) || !(i>0)) { out.textContent='أدخل قيماً موجبة للجهد (V) والتيار (I)'; return; }
        out.textContent = `R = ${(v/i).toFixed(2)} Ω  •  P₁ = ${(v*i*pf).toFixed(1)} W  •  P₃ = ${(Math.sqrt(3)*v*i*pf).toFixed(1)} W`;
      }
      if (t.closest('#v600-ag-calc')) {
        const a=_pNum('v600-ag-area'), r=_pNum('v600-ag-rate');
        const out=document.getElementById('v600-ag-res');
        if (!out) return;
        if (!(a>0) || !(r>0)) { out.textContent='أدخل المساحة والمعدل بقيم موجبة'; return; }
        out.textContent = `إجمالي الكمية المطلوبة: ${(a*r).toFixed(2)} كغ`;
      }
      if (t.closest('#v600-ch-calc')) {
        const c1=_pNum('v600-ch-c1'), c2=_pNum('v600-ch-c2'), v2=_pNum('v600-ch-v2');
        const out=document.getElementById('v600-ch-res');
        if (!out) return;
        if (!(c1>0) || !(c2>0) || !(v2>0)) { out.textContent='أدخل قيماً موجبة لكل من C₁ و C₂ و V₂'; return; }
        const v1 = (c2*v2)/c1;
        out.textContent = c2 > c1 ? `تنبيه: C₂ أكبر من C₁ (غير قابل للتخفيف)` : `V₁ المطلوب = ${v1.toFixed(2)} mL  •  حجم المذيب المضاف: ${(v2-v1).toFixed(2)} mL`;
      }
      if (t.closest('#v600-ma-calc')) {
        const a=_pNum('v600-ma-a'), b=_pNum('v600-ma-b'), c=_pNum('v600-ma-c');
        const out=document.getElementById('v600-ma-res');
        if (!out) return;
        if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) { out.textContent='أدخل المعاملات a و b و c بشكل صحيح'; return; }
        if (a === 0) { out.textContent = b !== 0 ? `معادلة خطية: x = ${(-c/b).toFixed(3)}` : 'معادلة غير صالحة (a=0 و b=0)'; return; }
        const D = b*b - 4*a*c;
        if (D < 0) out.textContent = `Δ = ${D.toFixed(2)} (لا توجد جذور حقيقية)`;
        else if (D === 0) out.textContent = `Δ = 0 | جذر مضاعف: x = ${(-b/(2*a)).toFixed(3)}`;
        else out.textContent = `Δ = ${D.toFixed(2)} | x₁ = ${((-b+Math.sqrt(D))/(2*a)).toFixed(3)} | x₂ = ${((-b-Math.sqrt(D))/(2*a)).toFixed(3)}`;
      }
      if (t.closest('#v600-ph-calc')) {
        const l=_pNum('v600-ph-l'), f=_pNum('v600-ph-f');
        const out=document.getElementById('v600-ph-res');
        if (!out) return;
        if (!(l>0) || !(f>0)) { out.textContent='أدخل قيماً موجبة للطول الموجي (λ) والتردد (f)'; return; }
        out.textContent = `v = ${(l*f).toFixed(3)} m/s`;
      }
      if (t.closest('#v600-ec-calc')) {
        const p=_pNum('v600-ec-p'), r=_pNum('v600-ec-r')/100, t2=_pNum('v600-ec-t');
        const out=document.getElementById('v600-ec-res');
        if (!out) return;
        if (!(p>0) || !Number.isFinite(r) || !(t2>=0)) { out.textContent='أدخل قيماً صحيحة لرأس المال والنسبة والمدة'; return; }
        const finalAmt = p * Math.pow(1+r, t2);
        out.textContent = `المبلغ النهائي: ${finalAmt.toFixed(2)}  •  الأرباح: ${(finalAmt-p).toFixed(2)}`;
      }
      if (t.closest('#v600-ec-be')) {
        const fc=_pNum('v600-ec-fc'), sp=_pNum('v600-ec-sp'), vc=_pNum('v600-ec-vc');
        const out=document.getElementById('v600-ec-beres');
        if (!out) return;
        if (!(fc>=0) || !(sp>0) || !(vc>=0)) { out.textContent='أدخل قيماً مالية صحيحة'; return; }
        out.textContent = sp>vc ? `نقطة التعادل: ${Math.ceil(fc/(sp-vc))} وحدة` : 'سعر البيع يجب أن يتجاوز التكلفة المتغيرة';
      }
    });
  })();
  