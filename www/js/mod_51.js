
(function(){
  function esc(s){ return String(s||'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function toast(m,t){ if (typeof showToast === 'function') showToast(m, t||'info'); }

  function formatWaPhone(raw){
    let p = String(raw||'').replace(/[^0-9]/g, '');
    if (!p) return '';
    if (p.startsWith('00')) p = p.slice(2);
    if (p.startsWith('09') && p.length === 10) p = '963' + p.slice(1);
    else if (p.startsWith('9') && p.length === 9) p = '963' + p;
    return p;
  }

  function getStudentRegFac(){
    try { return (localStorage.getItem('nursing_registered_faculty_v1') || localStorage.getItem('nursing_selected_faculty_v1') || '').trim(); } catch { return ''; }
  }
  function getMyName(){
    try {
      const p = JSON.parse(localStorage.getItem('nursing_student_profile_v1') || localStorage.getItem('nursing_student_profile') || '{}');
      return (p.fullName || p.name || '').trim();
    } catch { return ''; }
  }

  function getAmbassadorsWithWa(facId){
    const map = window.__ambassadorsMap || {};
    const out = [];
    for (const k in map) {
      const a = map[k];
      if (!a || !a.active) continue;
      if (a.allowStudentChat === false) continue;
      if (!formatWaPhone(a.whatsapp)) continue;
      if (facId && a.facultyId && a.facultyId !== facId && a.facultyName !== facId) continue;
      out.push(a);
    }
    return out;
  }

  function injectWaButtons(){
    const toolsBtn = document.querySelector('[data-v600-open-tools]');
    const dxBtn = document.getElementById('btn-v620-open-nurs-dx');
    const anchor = toolsBtn || dxBtn || document.querySelector('[data-v300-open-tasks]')?.closest('.grid');
    if (!anchor || !anchor.parentElement) return;
    const facId = (toolsBtn && toolsBtn.getAttribute('data-v600-open-tools'))
      || (document.querySelector('[data-v300-open-tasks]')?.getAttribute('data-v300-open-tasks'))
      || '';
    if (!facId) return;
    const regFac = getStudentRegFac();
    const ambs = getAmbassadorsWithWa(facId);
    const sameFac = Boolean(regFac && (regFac === facId || ambs.some(a => a.facultyName === regFac)));

    let box = document.getElementById('v630-amb-wa-box');
    if (!ambs.length || !sameFac) {
      if (box) box.remove();
      return;
    }
    if (!box) {
      box = document.createElement('div');
      box.id = 'v630-amb-wa-box';
      anchor.parentElement.insertBefore(box, anchor.nextSibling);
    }
    const myName = getMyName();
    box.className = 'mt-2 space-y-1.5';
    box.innerHTML = ambs.map(a => {
      const phone = formatWaPhone(a.whatsapp);
      const msg = encodeURIComponent(`مرحباً ${a.name || 'سفير الدفعة'}، أنا الطالب ${myName || ''} من ${a.facultyName || 'نفس الفرع'}، أود الاستفسار عن بعض الأمور الدراسية.`);
      return `<a href="https://wa.me/${phone}?text=${msg}" target="_blank" rel="noopener noreferrer" class="w-full p-3 rounded-2xl bg-gradient-to-l from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white text-xs font-black shadow-sm flex items-center justify-between gap-2 active:scale-[0.985] transition">
        <span class="flex items-center gap-2 min-w-0"><span>📲</span><span class="truncate">تواصل عبر تلغرام مع السفير: ${esc(a.name)}</span></span>
        <span class="px-2 py-0.5 rounded-full bg-white/20 text-[9px] font-black shrink-0">🏅 ${esc(a.badgeTitle || 'سفير الدفعة')}</span>
      </a>`;
    }).join('');
  }

  setInterval(injectWaButtons, 1400);
})();
