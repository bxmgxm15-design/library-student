
(function(){
  function isVisible(id){
    const el = document.getElementById(id);
    return Boolean(el && !el.classList.contains('hidden'));
  }
  function updateScrollLock(){
    const onAuth = isVisible('student-auth-gate');
    const onHome = isVisible('view-home') && !isVisible('view-courses') && !isVisible('view-tools') && !isVisible('view-notifications');
    const shouldLock = onAuth || onHome;
    document.documentElement.classList.toggle('v669-no-scroll', shouldLock);
    document.body.classList.toggle('v669-no-scroll', shouldLock);
    if (shouldLock && window.scrollY !== 0) window.scrollTo(0, 0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateScrollLock);
  else updateScrollLock();
  const obs = new MutationObserver(updateScrollLock);
  ['student-auth-gate', 'view-home', 'view-courses', 'view-tools', 'view-notifications'].forEach(id => {
    const el = document.getElementById(id);
    if (el) obs.observe(el, { attributes: true, attributeFilter: ['class'] });
  });
  setInterval(updateScrollLock, 600);
})();
