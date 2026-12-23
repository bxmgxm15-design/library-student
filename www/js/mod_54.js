
(function(){
  function enforceCleanHome(){
    const home = document.getElementById('view-home');
    const vc = document.getElementById('view-courses');
    const yb = document.getElementById('student-years-bar');
    if (home) home.classList.remove('hidden');
    if (vc) vc.classList.add('hidden');
    if (yb) yb.classList.add('hidden');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(enforceCleanHome, 80));
  else setTimeout(enforceCleanHome, 80);
})();
