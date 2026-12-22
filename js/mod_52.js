
(function(){
  const TRIVIAL_RE = /(مدرس المادة|أستاذ المادة|استاذ المادة|دكتور المادة|إعداد\s*:|اعداد\s*:|تأليف|إشراف|اشراف|جامعة\s+|كلية\s+|قسم\s+ال|العام الدراسي|السنة الدراسية|الفصل الدراسي|جدول المحتويات|الفهرس|صفحة الغلاف|جميع الحقوق محفوظة|حقوق الطبع|بسم الله)/i;
  window.__isTrivialAcademicText = (t) => !t || TRIVIAL_RE.test(String(t));
  window.__fixArabicSpelling = function(str){
    return String(str||'').replace(/[\u0640]+/g,'').replace(/\s+/g,' ').replace(/\s+([،؛.:؟!])/g,'$1')
      .replace(/\bالى\b/g,'إلى').replace(/\bالتى\b/g,'التي').replace(/\bالذى\b/g,'الذي')
      .replace(/\bهى\b/g,'هي').replace(/\bفى\b/g,'في').replace(/\bمسؤلية\b/g,'مسؤولية')
      .replace(/\bاخطاء\b/g,'أخطاء').replace(/\bادارة\b/g,'إدارة').replace(/\bاضافة\b/g,'إضافة').trim();
  };
})();
