
(function(){
  function getOv(){ return document.getElementById('v620-offline-overlay'); }
  function getSt(){ return document.getElementById('v620-offline-status'); }
  function showOffline(){
    const ov = getOv();
    if (ov) ov.classList.remove('hidden');
  }
  function hideOffline(){
    const ov = getOv();
    if (ov) ov.classList.add('hidden');
  }
  function checkNow(manual){
    if (!navigator.onLine) {
      const s = getSt();
      if (s && manual) s.textContent = 'ما زال الجهاز غير متصل — فعّل Wi-Fi أو بيانات الهاتف.';
      showOffline();
      return;
    }
    hideOffline();
  }
  window.addEventListener('offline', showOffline);
  window.addEventListener('online', () => {
    const s = getSt();
    if (s) s.textContent = 'تمت استعادة الاتصال بالإنترنت!';
    setTimeout(hideOffline, 350);
  });
  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('#btn-v620-retry-net')) checkNow(true);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => checkNow(false));
  else checkNow(false);
  setInterval(() => { if (!navigator.onLine) showOffline(); }, 3500);
})();
