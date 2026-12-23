
(function(){
  const TOOLS_CATALOG = [
    { id:'dentistry',   cat:'medical',     icon:'🦷', name:'كلية طب الأسنان',       desc:'الترقيم العالمي للأسنان • حاسبة التخدير • حالات سريرية', color:'#0284c7' },
    { id:'med_inst',    cat:'institutes',  icon:'🧪', name:'المعهد الطبي',          desc:'فاحص القيم المخبرية • مرجع التحاليل',      color:'#0f766e' },
    { id:'dental_tech', cat:'institutes',  icon:'⚙️', name:'معهد التعويضات السنية',  desc:'خطوات العمل المخبري للتعويضات',           color:'#0369a1' },
    { id:'civil_eng',   cat:'engineering', icon:'🏗️', name:'الهندسة المدنية',        desc:'حجم البيتون • وزن حديد التسليح • القوانين', color:'#d97706' },
    { id:'arch_eng',    cat:'engineering', icon:'📐', name:'الهندسة المعمارية',      desc:'حاسبة الدرج (بلونديل) • أبعاد قياسية',     color:'#7c3aed' },
    { id:'it_eng',      cat:'engineering', icon:'💻', name:'الهندسة المعلوماتية',    desc:'محوّل أنظمة العد • Big-O • أوامر SQL/Git', color:'#4f46e5' },
    { id:'elec_eng',    cat:'engineering', icon:'⚡', name:'الهندسة الكهربائية',     desc:'قانون أوم والقدرة • ألوان المقاومات',      color:'#ca8a04' },
    { id:'agri_eng',    cat:'engineering', icon:'🌱', name:'الهندسة الزراعية',       desc:'حاسبة التسميد NPK • آفات المحاصيل',        color:'#059669' },
    { id:'agri_inst',   cat:'institutes',  icon:'🌾', name:'المعهد الزراعي',         desc:'حاسبة التسميد NPK • آفات المحاصيل',        color:'#15803d' },
    { id:'chemistry',   cat:'science',     icon:'⚗️', name:'قسم الكيمياء',           desc:'حاسبة التخفيف C₁V₁=C₂V₂ • الجدول الدوري', color:'#0891b2' },
    { id:'math',        cat:'science',     icon:'➗', name:'قسم الرياضيات',          desc:'حل المعادلة التربيعية • المتطابقات',       color:'#4338ca' },
    { id:'physics',     cat:'science',     icon:'🌊', name:'قسم الفيزياء',           desc:'حاسبة سرعة الموجة • الثوابت الفيزيائية',   color:'#6d28d9' },
    { id:'science',     cat:'science',     icon:'🔬', name:'كلية العلوم',            desc:'معجم المصطلحات • مقارنة النوى',            color:'#7e22ce' },
    { id:'arabic',      cat:'literary',    icon:'📜', name:'قسم اللغة العربية',      desc:'البحور العروضية • قواعد الإعراب والبلاغة', color:'#b45309' },
    { id:'english',     cat:'literary',    icon:'🇬🇧', name:'قسم اللغة الإنجليزية',   desc:'الأفعال الشاذة • الأزمنة الأساسية',        color:'#2563eb' },
    { id:'french',      cat:'literary',    icon:'🇫🇷', name:'قسم اللغة الفرنسية',     desc:'تصريف أهم الأفعال (Présent)',              color:'#1d4ed8' },
    { id:'law',         cat:'literary',    icon:'⚖️', name:'كلية الحقوق',            desc:'فهرس الفروع القانونية الأساسية',           color:'#334155' },
    { id:'economics',   cat:'literary',    icon:'💰', name:'كلية الاقتصاد',          desc:'الفائدة المركّبة • نقطة التعادل',          color:'#047857' },
    { id:'bus_inst',    cat:'institutes',  icon:'📊', name:'المعهد التجاري',         desc:'الفائدة المركّبة • نقطة التعادل',          color:'#0f766e' },
    { id:'history',     cat:'literary',    icon:'🏛️', name:'قسم التاريخ',            desc:'خط زمني لأبرز الحقب التاريخية',            color:'#92400e' },
    { id:'geography',   cat:'literary',    icon:'🌍', name:'قسم الجغرافيا',          desc:'الأقاليم المناخية والطبيعية في سوريا',     color:'#0284c7' },
    { id:'philosophy',  cat:'literary',    icon:'🧠', name:'قسم الفلسفة',            desc:'أبرز المدارس والتيارات الفلسفية',          color:'#6b21a8' },
    { id:'counseling',  cat:'literary',    icon:'🤝', name:'قسم الإرشاد النفسي',     desc:'مهارات المقابلة الإرشادية الأساسية',       color:'#be185d' }
  ];
  let activeCat = 'all';
  let query = '';

  function renderGrid(){
    const grid = document.getElementById('v667-at-grid');
    if (!grid) return;
    const q = query.trim().toLowerCase();
    const list = TOOLS_CATALOG.filter(item => {
      if (activeCat !== 'all' && item.cat !== activeCat) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.desc.toLowerCase().includes(q)) return false;
      return true;
    });
    if (!list.length) {
      grid.innerHTML = '<div class="sm:col-span-2 text-center py-10 text-xs font-bold text-slate-400">لا توجد نتائج مطابقة للبحث.</div>';
      return;
    }
    grid.innerHTML = list.map(item => `
      <button type="button" data-v600-open-tools="${item.id}" class="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 shadow-sm text-right flex items-start justify-between gap-2.5 transition active:scale-[0.985]">
        <div class="min-w-0 flex items-start gap-2.5">
          <span class="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0" style="background:${item.color}18;border:1px solid ${item.color}33;">${item.icon}</span>
          <div class="min-w-0">
            <div class="text-xs sm:text-sm font-black text-slate-900 truncate">${item.name}</div>
            <div class="text-[11px] font-bold text-slate-500 mt-0.5 leading-snug">${item.desc}</div>
          </div>
        </div>
        <span class="font-black text-base shrink-0 mt-1" style="color:${item.color};">←</span>
      </button>
    `).join('');
  }

  document.addEventListener('click', (e) => {
    const t = e.target; if (!t || !t.closest) return;
    if (t.closest('[data-v667-open-all-tools]')) {
      document.getElementById('v260-more-hub-modal')?.classList.add('hidden');
      document.getElementById('v667-all-tools-modal')?.classList.remove('hidden');
      renderGrid();
      return;
    }
    if (t.closest('#btn-v667-at-close')) {
      document.getElementById('v667-all-tools-modal')?.classList.add('hidden');
      return;
    }
    const cb = t.closest('[data-v667-cat]');
    if (cb) {
      activeCat = cb.getAttribute('data-v667-cat') || 'all';
      document.querySelectorAll('#v667-at-cats [data-v667-cat]').forEach(btn => {
        const on = btn.getAttribute('data-v667-cat') === activeCat;
        btn.className = on
          ? 'px-3 py-1.5 rounded-xl bg-teal-600 text-white text-[11px] font-black'
          : 'px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-[11px] font-black';
      });
      renderGrid();
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'v667-at-search') {
      query = e.target.value || '';
      renderGrid();
    }
  });
})();
