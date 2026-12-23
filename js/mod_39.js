
  (function(){
    const UNIVERSITIES = [
      { id: 'aleppo',   name: 'جامعة حلب',          city: 'حلب',       icon: '🏛️', color: '#0f766e', bg: '#f0fdfa', border: '#99f6e4', primary: true }
    ];
    function getActiveUniId() {
      try {
        return localStorage.getItem('nursing_selected_university_v1') || 'aleppo';
      } catch { return 'aleppo'; }
    }
    function getActiveUniObj() {
      const id = getActiveUniId();
      return UNIVERSITIES.find(u => u.id === id) || UNIVERSITIES[0];
    }
    window.__v400GetUniversities = function() { return UNIVERSITIES.slice(); };
    window.__v400GetActiveUniversity = getActiveUniObj;

    function renderUniversitiesGrid() {
      navLevel = 'universities';
      activeCatId = null;
      const body = document.getElementById('v280-fac-body');
      const title = document.getElementById('v280-fac-title');
      const sub = document.getElementById('v280-fac-sub');
      const back = document.getElementById('btn-v280-fac-back');
      if (!body) return;
      if (title) title.textContent = '🏛️ الجامعات السورية';
      if (sub) sub.textContent = 'اختر جامعتك لعرض جميع الكليات والأقسام والمعاهد (25 فرعاً)';
      if (back) { back.classList.add('hidden'); back.classList.remove('inline-flex'); }
      const actUni = getActiveUniId();

      body.innerHTML = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 py-1">` +
        UNIVERSITIES.map(u => {
          const isAct = u.id === actUni;
          return `<button type="button" data-v400-open-uni="${esc(u.id)}" class="p-4 rounded-3xl border-2 text-right flex items-center justify-between gap-3 shadow-sm hover:shadow-md transition active:scale-[0.985]" style="background:${u.bg};border-color:${isAct ? u.color : u.border};">
            <div class="flex items-center gap-3 min-w-0">
              <span class="w-12 h-12 rounded-2xl bg-white/95 border border-white flex items-center justify-center text-2xl shrink-0 shadow-sm">${u.icon}</span>
              <div class="min-w-0">
                <div class="font-black text-sm sm:text-base text-slate-900 flex flex-wrap items-center gap-1.5">${esc(u.name)} ${isAct ? `<span class="px-1.5 py-0.5 rounded-full text-[9px] font-black text-white" style="background:${u.color};">جامعتك</span>` : ''}</div>
                <div class="text-[10.5px] font-bold text-slate-500 mt-0.5">5 واجهات • 25 فرعاً</div>
              </div>
            </div>
            <span class="font-black text-xl shrink-0" style="color:${u.color};">←</span>
          </button>`;
        }).join('') + `</div>`;
    }

    const FACULTY_CATEGORIES = [
      { id: 'medical',     name: 'الكليات الطبية',   icon: '🩺', color: '#0f766e', bg: '#f0fdfa', border: '#99f6e4', desc: 'التمريض • طب الأسنان • الصيدلة' },
      { id: 'engineering', name: 'الكليات الهندسية', icon: '🏗️', color: '#15803d', bg: '#f0fdf4', border: '#bbf7d0', desc: 'الهندسة الزراعية' },
      { id: 'science',     name: 'الكليات العلمية',  icon: '🔬', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', desc: 'العلوم • الرياضيات • الكيمياء • الفيزياء' },
      { id: 'literary',    name: 'الكليات الأدبية',  icon: '📖', color: '#b45309', bg: '#fffbeb', border: '#fde68a', desc: 'اللغة العربية • الحقوق • الاقتصاد' },
      { id: 'institutes',  name: 'المعاهد',          icon: '🏛️', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', desc: 'المعهد الطبي • إدارة الأعمال • المعهد الزراعي' }
    ];

    const FACULTIES = [
      // الكليات الطبية
      { id: 'nursing',   category: 'medical',     name: 'كلية التمريض',          years: 4, yearsLabel: '4 سنوات', icon: '🩺', color: '#0f766e', bg: '#f0fdfa', border: '#99f6e4', live: true },
      { id: 'dentistry', category: 'medical',     name: 'كلية طب الأسنان',       years: 5, yearsLabel: '5 سنوات', icon: '🦷', color: '#0284c7', bg: '#f0f9ff', border: '#bae6fd', live: false },
      { id: 'pharmacy',  category: 'medical',     name: 'كلية الصيدلة',          years: 5, yearsLabel: '5 سنوات', icon: '💊', color: '#0f766e', bg: '#f0fdfa', border: '#99f6e4', live: false },
      // الكليات الهندسية
      { id: 'agri_eng',  category: 'engineering', name: 'كلية الهندسة الزراعية', years: 5, yearsLabel: '5 سنوات', icon: '🌱', color: '#15803d', bg: '#f0fdf4', border: '#bbf7d0', live: false },
      { id: 'civil_eng', category: 'engineering', name: 'كلية الهندسة المدنية',  years: 5, yearsLabel: '5 سنوات', icon: '🏗️', color: '#0369a1', bg: '#f0f9ff', border: '#bae6fd', live: false },
      { id: 'arch_eng',  category: 'engineering', name: 'كلية الهندسة المعمارية', years: 5, yearsLabel: '5 سنوات', icon: '📐', color: '#b45309', bg: '#fffbeb', border: '#fde68a', live: false },
      { id: 'it_eng',    category: 'engineering', name: 'كلية الهندسة المعلوماتية', years: 5, yearsLabel: '5 سنوات', icon: '💻', color: '#4338ca', bg: '#eef2ff', border: '#c7d2fe', live: false },
      { id: 'elec_eng',  category: 'engineering', name: 'كلية الهندسة الكهربائية', years: 5, yearsLabel: '5 سنوات', icon: '⚡', color: '#ca8a04', bg: '#fefce8', border: '#fef08a', live: false },
      // الكليات العلمية
      { id: 'science',   category: 'science',     name: 'كلية العلوم',           years: 4, yearsLabel: '4 سنوات', icon: '🔬', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', live: false },
      { id: 'math',      category: 'science',     name: 'قسم الرياضيات',         years: 4, yearsLabel: '4 سنوات', icon: '➗', color: '#4338ca', bg: '#eef2ff', border: '#c7d2fe', live: false },
      { id: 'chemistry', category: 'science',     name: 'قسم الكيمياء',          years: 4, yearsLabel: '4 سنوات', icon: '⚗️', color: '#7e22ce', bg: '#faf5ff', border: '#e9d5ff', live: false },
      { id: 'physics',   category: 'science',     name: 'قسم الفيزياء',          years: 4, yearsLabel: '4 سنوات', icon: '⚛️', color: '#0369a1', bg: '#f0f9ff', border: '#bae6fd', live: false },
      // الكليات الأدبية
      { id: 'arabic',    category: 'literary',    name: 'قسم اللغة العربية',     years: 4, yearsLabel: '4 سنوات', icon: '📖', color: '#b45309', bg: '#fffbeb', border: '#fde68a', live: false },
      { id: 'law',       category: 'literary',    name: 'كلية الحقوق',           years: 4, yearsLabel: '4 سنوات', icon: '⚖️', color: '#1e40af', bg: '#eff6ff', border: '#bfdbfe', live: false },
      { id: 'economics', category: 'literary',    name: 'كلية الاقتصاد',         years: 4, yearsLabel: '4 سنوات', icon: '📈', color: '#047857', bg: '#ecfdf5', border: '#a7f3d0', live: false },
      { id: 'history',    category: 'literary',    name: 'قسم التاريخ',           years: 4, yearsLabel: '4 سنوات', icon: '🏺', color: '#92400e', bg: '#fffbeb', border: '#fcd34d', live: false },
      { id: 'geography',  category: 'literary',    name: 'قسم الجغرافيا',         years: 4, yearsLabel: '4 سنوات', icon: '🌍', color: '#0f766e', bg: '#f0fdfa', border: '#99f6e4', live: false },
      { id: 'philosophy', category: 'literary',    name: 'قسم الفلسفة',           years: 4, yearsLabel: '4 سنوات', icon: '🤔', color: '#6d28d9', bg: '#f5f3ff', border: '#ddd6fe', live: false },
      { id: 'counseling', category: 'literary',    name: 'قسم الإرشاد النفسي',    years: 4, yearsLabel: '4 سنوات', icon: '🧠', color: '#be185d', bg: '#fdf2f8', border: '#fbcfe8', live: false },
      { id: 'english',    category: 'literary',    name: 'قسم اللغة الإنجليزية',  years: 4, yearsLabel: '4 سنوات', icon: '🇬🇧', color: '#1d4ed8', bg: '#eff6ff', border: '#bfdbfe', live: false },
      { id: 'french',     category: 'literary',    name: 'قسم اللغة الفرنسية',    years: 4, yearsLabel: '4 سنوات', icon: '🇫🇷', color: '#be123c', bg: '#fff1f2', border: '#fecdd3', live: false },
      // المعاهد
      { id: 'med_inst',  category: 'institutes',  name: 'المعهد التقاني الطبي',   years: 2, yearsLabel: 'سنتان',   icon: '🏥', color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc', live: false },
      { id: 'bus_inst',  category: 'institutes',  name: 'معهد إدارة الأعمال',     years: 2, yearsLabel: 'سنتان',   icon: '💼', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', live: false },
      { id: 'agri_inst', category: 'institutes',  name: 'المعهد التقاني الزراعي', years: 2, yearsLabel: 'سنتان',   icon: '🌾', color: '#4d7c0f', bg: '#f7fee7', border: '#d9f99d', live: false },
      { id: 'dental_tech', category: 'institutes', name: 'معهد التعويضات السنية', years: 3, yearsLabel: '3 سنوات', icon: '🦷', color: '#0284c7', bg: '#f0f9ff', border: '#bae6fd', live: false }
    ];

    function applyDynamicFacultyStatus() {
      try {
        const st = JSON.parse(localStorage.getItem('nursing_faculties_status_v1') || '{}') || {};
        FACULTIES.forEach(f => {
          if (Object.prototype.hasOwnProperty.call(st, f.id)) {
            f.live = Boolean(st[f.id]);
          }
        });
      } catch {}
    }
    window.__v290ApplyFacStatus = function(mapObj) {
      try {
        if (mapObj && typeof mapObj === 'object') {
          localStorage.setItem('nursing_faculties_status_v1', JSON.stringify(mapObj));
        }
      } catch {}
      applyDynamicFacultyStatus();
      if (navLevel === 'categories') renderCategoriesGrid();
      else if (navLevel === 'faculties' && activeCatId) renderCategoryFaculties(activeCatId);
    };
    window.__v290GetFaculties = function() { return FACULTIES.slice(); };
    window.__v290GetCategories = function() { return FACULTY_CATEGORIES.slice(); };
    applyDynamicFacultyStatus();

    const YEAR_NAMES = ['', 'السنة الأولى', 'السنة الثانية', 'السنة الثالثة', 'السنة الرابعة', 'السنة الخامسة'];
    const YEAR_STYLES = {
      1: { icon: '🌱', badgeBg: '#ccfbf1', arrow: '#0d9488', smurf: true },
      2: { icon: '🩺', badgeBg: '#e0f2fe', arrow: '#0284c7', smurf: false },
      3: { icon: '💉', badgeBg: '#e0e7ff', arrow: '#4f46e5', smurf: false },
      4: { icon: '🎓', badgeBg: '#f3e8ff', arrow: '#7c3aed', smurf: false },
      5: { icon: '🏅', badgeBg: '#fef3c7', arrow: '#d97706', smurf: false }
    };

    let navLevel = 'categories'; // 'categories' | 'faculties' | 'years'
    let activeCatId = null;

    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
    }

    function getActiveFacId() {
      try {
        const direct = localStorage.getItem('nursing_selected_faculty_v1');
        if (direct) return direct;
        const p = JSON.parse(localStorage.getItem('nursing_student_profile_v1') || '{}') || {};
        return p.faculty || 'nursing';
      } catch { return 'nursing'; }
    }

    function syncRegYearsByFaculty() {
      const facSel = document.getElementById('auth-reg-faculty');
      const yrSel = document.getElementById('auth-reg-year');
      if (!facSel || !yrSel) return;
      const opt = facSel.options[facSel.selectedIndex];
      const maxY = Number(opt?.getAttribute('data-years') || 5);
      const prev = Number(yrSel.value || 0);
      yrSel.innerHTML = '<option value="">اختر السنة</option>' +
        Array.from({ length: maxY }, (_, i) => i + 1).map(y =>
          `<option value="${y}">${YEAR_NAMES[y]}</option>`
        ).join('');
      if (prev >= 1 && prev <= maxY) yrSel.value = String(prev);
    }

    function countLabel(n, catId) {
      if (catId === 'institutes') return n === 1 ? 'معهد واحد' : n === 2 ? 'معهدان' : `${n} معاهد`;
      if (catId === 'engineering') return n === 1 ? 'كلية واحدة' : n === 2 ? 'كليتان' : `${n} كليات`;
      return n === 1 ? 'فرع واحد' : n === 2 ? 'فرعان' : `${n} فروع`;
    }

    const __v665BaseFaculties = FACULTIES.slice();
    const __v665CatKeyMap = {
      'الكليات الطبية': 'medical',
      'الكليات الهندسية': 'engineering',
      'الكليات العلمية': 'science',
      'الكليات الأدبية': 'literary',
      'المعاهد': 'institutes',
      'medical': 'medical',
      'engineering': 'engineering',
      'science': 'science',
      'literary': 'literary',
      'institutes': 'institutes'
    };
    function __v665SyncAuthFacultySelect(items) {
      const sel = document.getElementById('auth-reg-faculty');
      if (!sel) return;
      const prevVal = sel.value;
      const oldGroup = document.getElementById('auth-reg-custom-optgroup');
      if (oldGroup) oldGroup.remove();
      const list = Array.isArray(items) ? items.filter(x => x && x.id && x.name && x.live !== false) : [];
      if (!list.length) return;
      const grp = document.createElement('optgroup');
      grp.id = 'auth-reg-custom-optgroup';
      grp.label = '✨ كليات ومعاهد مضافة';
      list.forEach(f => {
        if (sel.querySelector(`option[value="${f.id}"]`)) return;
        const opt = document.createElement('option');
        opt.value = f.id;
        opt.textContent = f.name;
        opt.setAttribute('data-years', String(Number(f.years) || 4));
        opt.setAttribute('data-custom-fac', '1');
        grp.appendChild(opt);
      });
      if (grp.children.length) sel.appendChild(grp);
      if (prevVal && sel.querySelector(`option[value="${prevVal}"]`)) sel.value = prevVal;
    }
    window.__v612MergeCustomFacs = function(items) {
      const list = Array.isArray(items) ? items : [];
      try { localStorage.setItem('maktabati_custom_facs_cache_v1', JSON.stringify(list)); } catch {}
      FACULTIES.length = 0;
      __v665BaseFaculties.forEach(f => FACULTIES.push(f));
      list.forEach(raw => {
        if (!raw || !raw.id || !raw.name) return;
        const cat = __v665CatKeyMap[raw.category] || __v665CatKeyMap[raw.cat] || 'medical';
        const yrs = Math.max(1, Math.min(7, Number(raw.years) || 4));
        const obj = {
          id: String(raw.id),
          category: cat,
          name: String(raw.name),
          years: yrs,
          yearsLabel: yrs === 1 ? 'سنة واحدة' : (yrs === 2 ? 'سنتان' : `${yrs} سنوات`),
          icon: raw.icon || '🎓',
          color: raw.color || '#0f766e',
          bg: raw.bg || '#f0fdfa',
          border: raw.border || '#99f6e4',
          live: raw.live !== false,
          custom: true
        };
        if (!FACULTIES.some(e => e.id === obj.id)) FACULTIES.push(obj);
        if (typeof window.__v665RegisterFacPrefix === 'function' && raw.prefix) {
          window.__v665RegisterFacPrefix(obj.id, raw.prefix);
        }
      });
      __v665SyncAuthFacultySelect(list);
      const modal = document.getElementById('v280-faculties-modal');
      if (modal && !modal.classList.contains('hidden')) {
        if (navLevel === 'categories') renderCategoriesGrid();
        else if (navLevel === 'branches' && activeCatId && typeof renderBranchesGrid === 'function') renderBranchesGrid(activeCatId);
      }
    };
    try {
      const _cachedCustom = JSON.parse(localStorage.getItem('maktabati_custom_facs_cache_v1') || '[]');
      if (Array.isArray(_cachedCustom) && _cachedCustom.length) window.__v612MergeCustomFacs(_cachedCustom);
    } catch {}

    function renderCategoriesGrid() {
      navLevel = 'categories';
      activeCatId = null;
      const body = document.getElementById('v280-fac-body');
      const title = document.getElementById('v280-fac-title');
      const sub = document.getElementById('v280-fac-sub');
      const back = document.getElementById('btn-v280-fac-back');
      if (!body) return;
      const _u = getActiveUniObj();
      if (title) title.textContent = `${_u.icon} ${_u.name} — الكليات والمعاهد`;
      if (sub) sub.textContent = 'اختر التصنيف لعرض الكليات أو المعاهد التابعة له';
      if (back) {
        back.textContent = '→ الجامعات';
        back.classList.remove('hidden');
        back.classList.add('inline-flex');
      }

      const activeFac = FACULTIES.find(x => x.id === getActiveFacId());
      const activeCat = activeFac ? activeFac.category : 'medical';

      body.innerHTML = `<div class="space-y-2.5 py-1">` +
        FACULTY_CATEGORIES.map(c => {
          const items = FACULTIES.filter(f => f.category === c.id);
          const isAct = c.id === activeCat;
          const previewNames = items.map(x => x.name.replace(/^كلية\s+|^قسم\s+/, '')).join(' • ');
          return `<button type="button" data-v280-open-cat="${esc(c.id)}" class="w-full p-4 rounded-3xl bg-white/95 border-2 shadow-sm hover:shadow-md active:scale-[0.985] transition flex items-center justify-between gap-3 text-right" style="border-color:${isAct ? c.color : c.border};background:${c.bg};">
            <div class="flex items-center gap-3.5 min-w-0">
              <span class="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 bg-white/90 border border-white shadow-sm">${c.icon}</span>
              <div class="min-w-0">
                <div class="text-base font-black text-slate-900 flex flex-wrap items-center gap-1.5">
                  <span>${esc(c.name)}</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-black" style="background:#ffffff;color:${c.color};border:1px solid ${c.border};">${countLabel(items.length, c.id)}</span>
                </div>
                <div class="text-[11px] font-bold text-slate-600 mt-0.5 truncate">${esc(previewNames || c.desc)}</div>
              </div>
            </div>
            <span class="font-black text-xl shrink-0" style="color:${c.color};">←</span>
          </button>`;
        }).join('') + `</div>`;
    }

    function renderCategoryFaculties(catId) {
      const cat = FACULTY_CATEGORIES.find(c => c.id === catId);
      if (!cat) { renderCategoriesGrid(); return; }
      navLevel = 'faculties';
      activeCatId = catId;
      const body = document.getElementById('v280-fac-body');
      const title = document.getElementById('v280-fac-title');
      const sub = document.getElementById('v280-fac-sub');
      const back = document.getElementById('btn-v280-fac-back');
      if (!body) return;
      const activeId = getActiveFacId();
      const items = FACULTIES.filter(f => f.category === catId);
      if (title) title.textContent = `${cat.icon} ${cat.name}`;
      if (sub) sub.textContent = `اختر فرعك لعرض السنوات الدراسية (${countLabel(items.length, catId)})`;
      if (back) {
        back.textContent = '→ التصنيفات';
        back.classList.remove('hidden');
        back.classList.add('inline-flex');
      }

      body.innerHTML = `<div class="space-y-2.5 py-1">` +
        items.map(f => {
          const isAct = f.id === activeId;
          const _regFac = (function(){ try { return localStorage.getItem('nursing_registered_faculty_v1') || ''; } catch { return ''; } })();
          const _isLockedOther = Boolean(_regFac && _regFac !== f.id);
          return `<button type="button" data-v280-open-fac="${esc(f.id)}" ${_isLockedOther ? 'data-v280-locked-other="1"' : ''} class="w-full text-right p-4 rounded-3xl border-2 transition flex items-center justify-between gap-3 shadow-sm ${_isLockedOther ? 'opacity-50 grayscale cursor-not-allowed' : 'active:scale-[0.985] hover:shadow-md'}" style="background:${f.bg};border-color:${isAct ? f.color : f.border};">
            <div class="flex items-center gap-3.5 min-w-0">
              <span class="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 bg-white/90 border border-white shadow-sm">${f.icon}</span>
              <div class="min-w-0 space-y-0.5">
                <div class="font-black text-base text-slate-900 flex flex-wrap items-center gap-1.5">${esc(f.name)} ${isAct ? `<span class="px-1.5 py-0.5 rounded-full text-[9px] font-black text-white" style="background:${f.color};">فرعك</span>` : ''}</div>
                <div class="text-[10px] font-bold text-slate-500">${f.live ? 'المناهج والمقررات متاحة بالكامل ✓' : 'تمت إضافة الفرع — جارٍ رفع المقررات'}</div>
              </div>
            </div>
            <span class="font-black text-xl shrink-0" style="color:${f.color};">←</span>
          </button>`;
        }).join('') + `</div>`;
    }

    function renderFacultyYears(facId) {
      const _bb = document.getElementById('btn-v280-fac-back'); if (_bb) _bb.removeAttribute('data-v280-back-to');
      const f = FACULTIES.find(x => x.id === facId);
      const body = document.getElementById('v280-fac-body');
      const title = document.getElementById('v280-fac-title');
      const sub = document.getElementById('v280-fac-sub');
      const back = document.getElementById('btn-v280-fac-back');
      if (!f || !body) return;
      navLevel = 'years';
      activeCatId = f.category;
      const cat = FACULTY_CATEGORIES.find(c => c.id === f.category);
      if (title) title.textContent = `${f.icon} ${f.name}`;
      if (sub) sub.textContent = 'اختر سنتك الدراسية';
      if (back) {
        back.textContent = cat ? `→ ${cat.name}` : '→ الكليات';
        back.classList.remove('hidden');
        back.classList.add('inline-flex');
      }

      const yearsHtml = Array.from({ length: f.years }, (_, i) => i + 1).map(y => {
        const st = YEAR_STYLES[y] || YEAR_STYLES[4];
        const yearIcon = (f.id === 'nursing' || f.id === 'med_inst' || f.id === 'dentistry')
          ? st.icon
          : (y === f.years ? '🎓' : (y === 1 ? '🌱' : f.icon));
        const smurfHtml = st.smurf ? `<svg class="inline-block w-6 h-6 shrink-0 align-middle" viewBox="0 0 64 64" aria-label="رمز السنة الأولى"><path d="M18 30 C16 14, 30 6, 40 10 C48 13, 47 22, 46 30 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2.2"/><path d="M36 9 C44 8, 50 14, 46 21 C41 18, 37 14, 36 9 Z" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="1.6"/><circle cx="32" cy="39" r="16" fill="#38bdf8" stroke="#0284c7" stroke-width="2.2"/><ellipse cx="26" cy="36" rx="3.2" ry="4.2" fill="#ffffff"/><ellipse cx="38" cy="36" rx="3.2" ry="4.2" fill="#ffffff"/><circle cx="26.5" cy="37" r="1.7" fill="#0f172a"/><circle cx="37.5" cy="37" r="1.7" fill="#0f172a"/><circle cx="32" cy="42" r="3.6" fill="#0ea5e9" stroke="#0284c7" stroke-width="1.5"/><path d="M25 47 Q32 52 39 47" fill="none" stroke="#0c4a6e" stroke-width="2.2" stroke-linecap="round"/></svg> ` : '';
        const _regYr = (function(){ try { return Number(localStorage.getItem('nursing_registered_year_v1') || 0); } catch { return 0; } })();
        const _isYrLocked = Boolean(_regYr >= 1 && y > _regYr);
        return `<button type="button" data-v280-pick-year="${y}" data-v280-fac-id="${esc(f.id)}" ${_isYrLocked ? 'data-v280-locked-yr="1"' : ''} class="w-full p-4 rounded-3xl bg-white/95 border border-slate-200/80 shadow-sm transition flex items-center justify-between gap-3 text-right ${_isYrLocked ? 'opacity-50 grayscale cursor-not-allowed' : 'hover:shadow-md active:scale-[0.985]'}">
          <div class="flex items-center gap-3.5 min-w-0">
            <span class="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0" style="background:${st.badgeBg};">${yearIcon}</span>
            <div class="min-w-0">
              <div class="text-base font-black text-slate-900 flex items-center gap-1.5">${smurfHtml}${YEAR_NAMES[y]}</div>
              <div class="text-[11px] font-bold ${_isYrLocked ? 'text-amber-700' : 'text-slate-500'} mt-0.5">${_isYrLocked ? ('🔒 معطّلة — حسابك مسجّل في ' + (YEAR_NAMES[_regYr] || ('السنة ' + _regYr))) : 'الفصل الأول • الفصل الثاني • المواد'}</div>
            </div>
          </div>
          <span class="font-black text-xl shrink-0" style="color:${st.arrow};">${_isYrLocked ? '🔒' : '←'}</span>
        </button>`;
      }).join('');

      body.innerHTML = `<div class="space-y-3 py-1" style="background:linear-gradient(180deg,rgba(240,253,250,0.65),rgba(239,246,255,0.55));border-radius:24px;padding:16px 12px;">
        <div class="text-center space-y-1 pb-1">
          <div class="text-lg font-black text-slate-900">السنوات الدراسية 🎓</div>
          <div class="text-xs font-bold text-slate-500">اختر سنتك الدراسية لعرض الفصول والمواد الدراسية</div>
        </div>
        <div class="space-y-2.5">${yearsHtml}</div>
        <div class="mt-3 p-3 rounded-2xl bg-white/95 border border-slate-200/80 shadow-sm text-center">
          <div class="text-xs font-black text-slate-900" style="color:${f.color};">${esc((typeof window.__v300GetWelcome === 'function') ? window.__v300GetWelcome(f.id) : ('أهلاً بك في ' + f.name + ' ✨'))}</div>
        </div>
        ${(f.id !== 'nursing' && f.id !== 'pharmacy') ? `<button type="button" data-v600-open-tools="${esc(f.id)}" class="mt-2.5 w-full p-3.5 rounded-2xl text-white font-black text-xs sm:text-sm shadow-sm active:scale-[0.985] transition flex items-center justify-between gap-2" style="background:linear-gradient(135deg,${f.color},#0f172a);"><span>🧰 أدوات وملحقات ${esc(f.name)} الخاصة</span><span class="text-base">←</span></button>` : ''}
        <div class="mt-2.5 grid grid-cols-2 gap-2">
          <button type="button" data-v300-open-tasks="${esc(f.id)}" class="p-3 rounded-2xl bg-emerald-50/95 hover:bg-emerald-100 border border-emerald-200 text-right flex items-center justify-between gap-2 transition active:scale-[0.98]">
            <div class="min-w-0">
              <div class="text-xs font-black text-slate-900 truncate">مهام الفرع</div>
              <div class="text-[10px] font-bold text-emerald-700 truncate">مهام مخصّصة يومية</div>
            </div>
            <span class="text-xl shrink-0">✅</span>
          </button>
          
        </div>
        <div class="mt-2 grid grid-cols-3 gap-2">
          <button type="button" data-v310-open-dq="${esc(f.id)}" class="p-2.5 rounded-2xl bg-sky-50/95 hover:bg-sky-100 border border-sky-200 text-center flex flex-col items-center gap-1 transition active:scale-[0.97]">
            <span class="text-lg">❓</span>
            <div class="text-[10px] font-black text-slate-900 leading-tight">سؤال اليوم للفرع</div>
          </button>
          <button type="button" data-v310-open-rand="${esc(f.id)}" class="p-2.5 rounded-2xl bg-violet-50/95 hover:bg-violet-100 border border-violet-200 text-center flex flex-col items-center gap-1 transition active:scale-[0.97]">
            <span class="text-lg">🎲</span>
            <div class="text-[10px] font-black text-slate-900 leading-tight">سؤال عشوائي</div>
          </button>
          <button type="button" data-v310-open-badges="${esc(f.id)}" class="p-2.5 rounded-2xl bg-amber-50/95 hover:bg-amber-100 border border-amber-200 text-center flex flex-col items-center gap-1 transition active:scale-[0.97]">
            <span class="text-lg">🏅</span>
            <div class="text-[10px] font-black text-slate-900 leading-tight">شارات الفرع</div>
          </button>
        </div>
        <div class="mt-2 grid grid-cols-3 gap-2">
          <button type="button" data-v320-open-exam="${esc(f.id)}" class="p-2.5 rounded-2xl bg-rose-50/95 hover:bg-rose-100 border border-rose-200 text-center flex flex-col items-center gap-1 transition active:scale-[0.97]">
            <span class="text-lg">⏱️</span>
            <div class="text-[10px] font-black text-slate-900 leading-tight">امتحان وتقرير</div>
          </button>
          <button type="button" data-v320-open-planner="${esc(f.id)}" class="p-2.5 rounded-2xl bg-teal-50/95 hover:bg-teal-100 border border-teal-200 text-center flex flex-col items-center gap-1 transition active:scale-[0.97]">
            <span class="text-lg">🗓️</span>
            <div class="text-[10px] font-black text-slate-900 leading-tight">مذاكرة ذكية</div>
          </button>
          <button type="button" data-v320-open-smart="${esc(f.id)}" class="p-2.5 rounded-2xl bg-indigo-50/95 hover:bg-indigo-100 border border-indigo-200 text-center flex flex-col items-center gap-1 transition active:scale-[0.97]">
            <span class="text-lg">⚡</span>
            <div class="text-[10px] font-black text-slate-900 leading-tight">المركز الذكي</div>
          </button>
        </div>
        ${f.id === 'nursing' ? `<div class="mt-3 p-3.5 rounded-3xl bg-white/95 border border-teal-200/90 shadow-sm space-y-2.5">
          <div class="flex items-center justify-between gap-2 px-1">
            <div class="text-xs sm:text-sm font-black text-teal-900">🩺 الإجراءات الطبية والتمريضية والحاسبات</div>
            <span class="px-2 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-[9px] font-black text-teal-700">كلية التمريض</span>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" data-v290-nursing-open="cases" class="p-2.5 rounded-2xl bg-teal-50/90 hover:bg-teal-100 border border-teal-200 text-right flex items-center justify-between gap-2 transition">
              <div class="min-w-0"><div class="text-xs font-black text-slate-900">الحالات السريرية</div><div class="text-[10px] font-bold text-slate-600">تدريب سريري</div></div>
              <span class="text-lg shrink-0">🩺</span>
            </button>
            <button type="button" data-v290-nursing-open="tools" class="p-2.5 rounded-2xl bg-sky-50/90 hover:bg-sky-100 border border-sky-200 text-right flex items-center justify-between gap-2 transition">
              <div class="min-w-0"><div class="text-xs font-black text-slate-900">أدوات وحاسبات</div><div class="text-[10px] font-bold text-slate-600">مخبر وإجراءات</div></div>
              <span class="text-lg shrink-0">🧰</span>
            </button>
            <button type="button" data-v300-nursing-trigger="#btn-nav-pocket" class="p-2.5 rounded-2xl bg-indigo-50/90 hover:bg-indigo-100 border border-indigo-200 text-right flex items-center justify-between gap-2 transition">
              <div class="min-w-0"><div class="text-xs font-black text-slate-900">أدلة الجيب و GCS</div><div class="text-[10px] font-bold text-slate-600">مرجع سريع</div></div>
              <span class="text-lg shrink-0">📋</span>
            </button>
            <button type="button" data-v300-nursing-trigger="#btn-nav-emg-meds" class="p-2.5 rounded-2xl bg-rose-50/90 hover:bg-rose-100 border border-rose-200 text-right flex items-center justify-between gap-2 transition">
              <div class="min-w-0"><div class="text-xs font-black text-slate-900">الأدوية الإسعافية</div><div class="text-[10px] font-bold text-slate-600">طوارئ وإنقاذ</div></div>
              <span class="text-lg shrink-0">💉</span>
            </button>
            <button type="button" data-v300-nursing-trigger="#btn-nav-apgar" class="col-span-2 p-2.5 rounded-2xl bg-amber-50/90 hover:bg-amber-100 border border-amber-200 text-right flex items-center justify-between gap-2 transition">
              <div class="min-w-0"><div class="text-xs font-black text-slate-900">مقياس APGAR لتقييم الوليد</div><div class="text-[10px] font-bold text-slate-600">حاسبة سريرية فورية</div></div>
              <span class="text-lg shrink-0">👶</span>
            </button>
          </div>
        </div>` : ''}
        ${f.id === 'pharmacy' ? `<div class="mt-3 p-3.5 rounded-3xl bg-gradient-to-l from-teal-600 to-emerald-600 text-white shadow-md">
          <button type="button" id="btn-v300-open-pharmacy" class="w-full flex items-center justify-between gap-3 text-right">
            <div class="min-w-0 space-y-0.5">
              <div class="text-sm font-black">💊 مكتبة التركيبات الدوائية</div>
              <div class="text-[11px] font-bold text-teal-50">10 واجهات تصنيفية مخصّصة • بحث فوري وتصفّح سريع</div>
            </div>
            <span class="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center text-2xl shrink-0">⚗️</span>
          </button>
        </div>` : ''}
        ${!f.live ? `<div class="mt-3 p-3.5 rounded-2xl bg-amber-50/95 border border-amber-200 text-xs font-bold text-amber-900 text-center space-y-2">
          <div>تم تفعيل فرع <b>${esc(f.name)}</b> بنجاح. سيتم إضافة المقررات والأسئلة تباعاً من قِبل الإدارة.</div>
          <button type="button" id="btn-v280-req-mat" class="px-4 py-2 rounded-xl bg-amber-600 text-white text-[11px] font-black">➕ طلب إضافة مادة لهذا الفرع</button>
        </div>` : ''}
      </div>`;
    }

    function renderBranchYearSemesters(f, yr) {
      const body = document.getElementById('v280-fac-body');
      const title = document.getElementById('v280-fac-title');
      const sub = document.getElementById('v280-fac-sub');
      const backBtn = document.getElementById('btn-v280-fac-back');
      if (!body) return;
      const uniObj = getActiveUniObj();
      if (title) title.textContent = f.name + ' — ' + (YEAR_NAMES[yr] || ('السنة ' + yr));
      if (sub) sub.textContent = (uniObj ? uniObj.name + ' • ' : '') + 'اختر الفصل الدراسي';
      if (backBtn) {
        backBtn.classList.remove('hidden');
        backBtn.setAttribute('data-v280-back-to', 'fac:' + f.id);
      }

      const sems = [
        { key: '1', label: 'الفصل الأول', desc: 'مقررات ومحاضرات وملخصات الفصل الأول', icon: '📘', bg: '#e0f2fe', color: '#0369a1' },
        { key: '2', label: 'الفصل الثاني', desc: 'مقررات ومحاضرات وملخصات الفصل الثاني', icon: '📗', bg: '#dcfce7', color: '#15803d' }
      ];

      body.innerHTML = `<div class="space-y-3 py-1">
        <div class="text-center space-y-1 pb-1">
          <div class="text-lg font-black text-slate-900">الفصول الدراسية 📚</div>
          <div class="text-xs font-bold text-slate-500">${esc(f.name)} • ${esc(YEAR_NAMES[yr] || ('السنة ' + yr))}</div>
        </div>
        <div class="space-y-2.5">
          ${sems.map(s => `<button type="button" data-v280-open-sem="${s.key}" data-v280-fac-id="${esc(f.id)}" data-v280-yr="${yr}" class="w-full p-4 rounded-3xl bg-white/95 border border-slate-200/80 shadow-sm hover:shadow-md active:scale-[0.985] transition flex items-center justify-between gap-3 text-right">
            <div class="flex items-center gap-3.5 min-w-0">
              <span class="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0" style="background:${s.bg};">${s.icon}</span>
              <div class="min-w-0">
                <div class="text-base font-black text-slate-900">${s.label}</div>
                <div class="text-[11px] font-bold text-slate-500 mt-0.5">${s.desc}</div>
              </div>
            </div>
            <span class="font-black text-xl shrink-0" style="color:${s.color};">←</span>
          </button>`).join('')}
        </div>
        <div class="grid grid-cols-2 gap-2 pt-2">
          <button type="button" data-v320-open-exam="${esc(f.id)}" class="p-3 rounded-2xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-black transition">⏱️ امتحان وتقرير الفرع</button>
          
        </div>
      </div>`;
    }

    function renderBranchSemesterDetail(facId, yr, semKey) {
      const f = FACULTIES.find(x => x.id === facId);
      const body = document.getElementById('v280-fac-body');
      const title = document.getElementById('v280-fac-title');
      const sub = document.getElementById('v280-fac-sub');
      const backBtn = document.getElementById('btn-v280-fac-back');
      if (!f || !body) return;

      const semNames = { '1': 'الفصل الأول', '2': 'الفصل الثاني', 'exams': 'المواد' };
      const semName = semNames[semKey] || 'الفصل الدراسي';
      if (title) title.textContent = f.name + ' • ' + semName;
      if (sub) sub.textContent = YEAR_NAMES[yr] || ('السنة ' + yr);
      if (backBtn) {
        backBtn.classList.remove('hidden');
        backBtn.setAttribute('data-v280-back-to', 'sem:' + f.id + ':' + yr);
      }

      // Show only subjects that actually belong to this exact faculty & year (never cross-branch Nursing subjects!)
      const allSubs = (typeof state !== 'undefined' && Array.isArray(state.subjects)) ? state.subjects : [];
      const activeUniId = getActiveUniId();
      const matchingSubs = allSubs.filter(s => {
        const sUni = String(s.university || 'aleppo').trim();
        if (sUni !== activeUniId) return false;
        const sFac = String(s.faculty || 'nursing').trim();
        if (sFac !== f.id) return false;
        if (Number(s.year || 0) !== Number(yr)) return false;
        if (semKey === 'exams') return false;
        return !s.semester || String(s.semester) === String(semKey);
      });

      if (matchingSubs.length > 0) {
        body.innerHTML = `<div class="space-y-2.5 py-1">
          <div class="text-xs font-black text-slate-600 px-1">المواد المتاحة (${matchingSubs.length})</div>
          ${matchingSubs.map(s => `<div class="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="text-sm font-black text-slate-900 truncate">${esc(s.title || s.name || 'مادة دراسية')}</div>
              <div class="text-[11px] font-bold text-slate-500 mt-0.5">${esc(f.name)} • ${esc(YEAR_NAMES[yr] || ('السنة ' + yr))}${s.section === 'practical' ? ' • عملي' : (s.section === 'exams' ? ' • مراجعات' : ' • نظري')}</div>
            </div>
            <span class="px-2.5 py-1 rounded-xl bg-sky-50 text-sky-700 text-[10px] font-black shrink-0">${esc(semName)}</span>
          </div>`).join('')}
        </div>`;
        return;
      }

      body.innerHTML = `<div class="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm text-center space-y-3 my-2">
        <div class="text-4xl">📂</div>
        <div class="text-base font-black text-slate-900">${esc(semName)} — ${esc(f.name)}</div>
        <p class="text-xs font-bold text-slate-500 leading-relaxed">تم فتح ${esc(semName)} لـ ${esc(YEAR_NAMES[yr] || ('السنة ' + yr))} بنجاح. المقررات والملفات الخاصة بهذا الفصل قيد التجهيز والرفع حالياً، ويمكنك المساهمة أو استخدام أدوات فرعك مباشرةً:</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <button type="button" id="btn-v280-req-mat" class="w-full py-2.5 px-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black transition">📤 طلب أو إرسال ملف</button>
          <button type="button" data-v320-open-exam="${esc(f.id)}" class="w-full py-2.5 px-3 rounded-2xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-black transition">⏱️ امتحان مؤقّت للفرع</button>
        </div>
        <button type="button" data-v280-open-fac="${esc(f.id)}" class="text-xs font-black text-slate-500 hover:text-slate-800 pt-1">← العودة إلى السنوات الدراسية</button>
      </div>`;
    }

    function openFacultiesModal() {
      renderCategoriesGrid();
      document.getElementById('v280-faculties-modal')?.classList.remove('hidden');
    }
    window.__v280OpenActiveFacultyYears = function() {
      const activeId = getActiveFacId();
      const target = FACULTIES.some(x => x.id === activeId) ? activeId : 'nursing';
      renderFacultyYears(target);
      document.getElementById('v280-faculties-modal')?.classList.remove('hidden');
    };

    document.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'auth-reg-faculty') syncRegYearsByFaculty();
      if (e.target && e.target.id === 'auth-reg-university') { try { localStorage.setItem('nursing_selected_university_v1', e.target.value); } catch {} }
    });

    document.addEventListener('click', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('#btn-home-open-faculties')) {
        openFacultiesModal();
        return;
      }
      if (t.closest('#btn-close-v280-fac')) {
        document.getElementById('v280-faculties-modal')?.classList.add('hidden');
        return;
      }
      if (t.closest('#btn-v280-fac-back')) {
        if (navLevel === 'years' && activeCatId) renderCategoryFaculties(activeCatId);
        else if (navLevel === 'faculties') renderCategoriesGrid();
        else renderUniversitiesGrid();
        return;
      }
      const openUni = t.closest('[data-v400-open-uni]');
      if (openUni) {
        const uid = openUni.getAttribute('data-v400-open-uni');
        const uObj = UNIVERSITIES.find(u => u.id === uid);
        if (uObj) {
          try {
            localStorage.setItem('nursing_selected_university_v1', uObj.id);
            localStorage.setItem('nursing_selected_university_name_v1', uObj.name);
          } catch {}
        }
        renderCategoriesGrid();
        return;
      }
      const openCat = t.closest('[data-v280-open-cat]');
      if (openCat) {
        renderCategoryFaculties(openCat.getAttribute('data-v280-open-cat'));
        return;
      }
      const backEl = t.closest('#btn-v280-fac-back');
      if (backEl) {
        const bto = backEl.getAttribute('data-v280-back-to') || '';
        if (bto.startsWith('sem:')) {
          const parts = bto.split(':');
          const bf = FACULTIES.find(x => x.id === parts[1]);
          if (bf) { renderBranchYearSemesters(bf, Number(parts[2] || 1)); return; }
        }
        if (bto.startsWith('fac:')) {
          const fid = bto.slice(4);
          backEl.removeAttribute('data-v280-back-to');
          renderFacultyYears(fid);
          return;
        }
      }
      const openSem = t.closest('[data-v280-open-sem]');
      if (openSem) {
        renderBranchSemesterDetail(
          openSem.getAttribute('data-v280-fac-id'),
          Number(openSem.getAttribute('data-v280-yr') || 1),
          openSem.getAttribute('data-v280-open-sem')
        );
        return;
      }
      const openFac = t.closest('[data-v280-open-fac]');
      if (openFac) {
        if (openFac.getAttribute('data-v280-locked-other') === '1') {
          const rf = FACULTIES.find(x => x.id === (localStorage.getItem('nursing_registered_faculty_v1') || ''));
          if (typeof showToast === 'function') showToast('🔒 هذا الفرع معطّل — حسابك مسجّل في ' + (rf ? rf.name : 'كليتك فقط'));
          return;
        }
        renderFacultyYears(openFac.getAttribute('data-v280-open-fac'));
        return;
      }
      const pickYr = t.closest('[data-v280-pick-year]');
      if (pickYr) {
        if (pickYr.getAttribute('data-v280-locked-yr') === '1') {
          const _ry = Number((function(){ try { return localStorage.getItem('nursing_registered_year_v1') || 0; } catch { return 0; } })());
          if (typeof showToast === 'function') showToast('🔒 هذه السنة معطّلة — حسابك مسجّل في ' + (YEAR_NAMES[_ry] || ('السنة ' + _ry)) + ' فقط');
          return;
        }
        const facId = pickYr.getAttribute('data-v280-fac-id');
        const yr = Number(pickYr.getAttribute('data-v280-pick-year') || 1);
        const f = FACULTIES.find(x => x.id === facId);
        if (!f) return;
        try {
          localStorage.setItem('nursing_selected_faculty_v1', f.id);
          localStorage.setItem('nursing_selected_faculty_name_v1', f.name);
        } catch {}
        if (f.live) {
          document.getElementById('v280-faculties-modal')?.classList.add('hidden');
          try {
            document.querySelectorAll('main > section[id^="view-"]').forEach(sec => sec.classList.add('hidden'));
            if (typeof state !== 'undefined') {
              state.view = 'courses';
              state.selectedYear = yr;
              state.selectedSubjectId = null;
            }
            const vc = document.getElementById('view-courses');
            if (vc) {
              vc.classList.remove('hidden');
              vc.classList.remove('v259-picking-year');
              vc.setAttribute('data-year-bg', String(yr));
            }
            if (typeof renderNavigation === 'function') renderNavigation();
            if (typeof renderCoursesView === 'function') renderCoursesView();
            if (vc) {
              vc.classList.remove('hidden');
              vc.classList.remove('v259-picking-year');
            }
            const yb = document.getElementById('student-years-bar');
            if (yb) yb.classList.add('v252-hidden-bar');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } catch (err) { console.error('Year open error:', err); }
          if (typeof showToast === 'function') showToast(`تم فتح ${f.name} — ${YEAR_NAMES[yr]}`);
        } else {
          renderBranchYearSemesters(f, yr);
        }
        return;
      }
      if (t.closest('#btn-v280-req-mat')) {
        document.getElementById('v280-faculties-modal')?.classList.add('hidden');
        document.getElementById('btn-nav-request-mat')?.click();
        return;
      }
    });
  })();
  