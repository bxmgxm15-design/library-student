
    function escapeHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    (function(){
      function hideSplash(){
        var el=document.getElementById('instant-boot-splash');
        if(!el)return;
        el.style.opacity='0';
        el.style.pointerEvents='none';
        setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},260);
      }
      if(document.readyState==='interactive'||document.readyState==='complete'){setTimeout(hideSplash,120);}
      else{document.addEventListener('DOMContentLoaded',function(){setTimeout(hideSplash,80);});}
      setTimeout(hideSplash,950);
    })();
  