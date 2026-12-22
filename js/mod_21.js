
  (function(){
    // ---------------------------------------------------------
    // 1. PURE-JS BINARY PDF GENERATOR (Arabic RTL via Canvas -> JPEG -> %PDF-1.4)
    //    Works 100% offline inside Android APK WebView & all browsers!
    // ---------------------------------------------------------
    function buildPdfFromJpegPages(pages) {
      // pages: [{ dataUrl, width, height }]
      const enc = new TextEncoder();
      const chunks = [];
      let offset = 0;
      const xref = [0];
      function pushBytes(u8) { chunks.push(u8); offset += u8.length; }
      function pushStr(s) { pushBytes(enc.encode(s)); }
      function markObj() { xref.push(offset); }

      function dataUrlToBytes(url) {
        const b64 = url.split(',')[1];
        const bin = atob(b64);
        const u8 = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        return u8;
      }

      pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

      // Obj 1: Catalog, Obj 2: Pages
      const kidsRefs = [];
      const pageObjsStart = 3; // Each page uses 3 objects: Page, Content, Image
      for (let i = 0; i < pages.length; i++) kidsRefs.push(`${pageObjsStart + i * 3} 0 R`);

      markObj(); pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
      markObj(); pushStr(`2 0 obj\n<< /Type /Pages /Kids [${kidsRefs.join(' ')}] /Count ${pages.length} >>\nendobj\n`);

      const pw = 595, ph = 842; // A4 points
      for (let i = 0; i < pages.length; i++) {
        const pObj = pageObjsStart + i * 3;
        const cObj = pObj + 1;
        const iObj = pObj + 2;
        const imgBytes = dataUrlToBytes(pages[i].dataUrl);
        const stream = `q\n${pw} 0 0 ${ph} 0 0 cm\n/Im${i} Do\nQ\n`;
        const sBytes = enc.encode(stream);

        markObj();
        pushStr(`${pObj} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im${i} ${iObj} 0 R >> >> /Contents ${cObj} 0 R >>\nendobj\n`);

        markObj();
        pushStr(`${cObj} 0 obj\n<< /Length ${sBytes.length} >>\nstream\n`);
        pushBytes(sBytes);
        pushStr('\nendstream\nendobj\n');

        markObj();
        pushStr(`${iObj} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pages[i].width} /Height ${pages[i].height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`);
        pushBytes(imgBytes);
        pushStr('\nendstream\nendobj\n');
      }

      const xrefPos = offset;
      pushStr(`xref\n0 ${xref.length}\n0000000000 65535 f \n`);
      for (let i = 1; i < xref.length; i++) {
        pushStr(String(xref[i]).padStart(10, '0') + ' 00000 n \n');
      }
      pushStr(`trailer\n<< /Size ${xref.length} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);
      return new Blob(chunks, { type: 'application/pdf' });
    }

    function collectActivationCodesForPdf() {
      const codes = [];
      // 1) Try reading from rendered activation code list in DOM
      document.querySelectorAll('#admin-codes-list [data-copy-code], #admin-codes-list .font-mono, #codes-print-sheet .font-mono').forEach((el) => {
        const txt = (el.textContent || el.getAttribute('data-copy-code') || '').trim();
        const m = txt.match(/NUR-[A-Z0-9]{4}-[A-Z0-9]{4}/i);
        if (m && !codes.some(c => c.code === m[0].toUpperCase())) {
          const card = el.closest('.rounded-xl, .rounded-2xl, tr, .border');
          const status = card && /معطّل|مستخدم|منتهي/.test(card.textContent || '') ? (card.textContent.match(/معطّل|مستخدم|منتهي|متاح/)?.[0] || 'مسجّل') : 'متاح';
          codes.push({ code: m[0].toUpperCase(), status });
        }
      });
      return codes;
    }

    async function fetchAllCodesFromFirestoreIfNeeded(domCodes) {
      if (domCodes.length > 0) return domCodes;
      if (typeof firestoreDb === 'undefined' || !firestoreDb) return domCodes;
      try {
        const snap = await firestoreDb.collection('activation_codes').limit(500).get();
        const list = [];
        snap.forEach((doc) => {
          const d = doc.data() || {};
          const code = String(d.code || doc.id || '').toUpperCase();
          if (!code.includes('NUR-')) return;
          const status = d.disabled ? 'معطّل' : (d.used ? 'مستخدم' : 'متاح');
          list.push({ code, status });
        });
        return list;
      } catch {
        return domCodes;
      }
    }

    async function downloadCodesPdfNow() {
      let codes = collectActivationCodesForPdf();
      codes = await fetchAllCodesFromFirestoreIfNeeded(codes);
      if (!codes.length) {
        (typeof showToast === 'function' ? showToast('لا توجد أكواد تفعيل حالياً لتحويلها إلى PDF.') : console.log('لا توجد أكواد تفعيل حالياً لتحويلها إلى PDF.'));
        return;
      }
      const perPage = 28; // 2 columns x 14 rows per A4 page
      const W = 1240, H = 1754;
      const pages = [];
      const totalPages = Math.ceil(codes.length / perPage);

      for (let p = 0; p < totalPages; p++) {
        const canvas = document.createElement('canvas');
        canvas.width = W; canvas.height = H;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);

        // Header bar
        ctx.fillStyle = '#0f766e';
        ctx.fillRect(0, 0, W, 130);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 42px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('بطاقات أكواد التفعيل - مكتبة الطلبة', W / 2, 62);
        ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = '#ccfbf1';
        ctx.fillText(`صفحة ${p + 1} من ${totalPages}  •  إجمالي الأكواد: ${codes.length}  •  ${new Date().toLocaleDateString('ar-SY')}`, W / 2, 106);

        const slice = codes.slice(p * perPage, (p + 1) * perPage);
        const colW = 550, rowH = 98, gapX = 40, gapY = 14;
        const startX = 50, startY = 165;

        for (let idx = 0; idx < slice.length; idx++) {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const x = startX + col * (colW + gapX);
          const y = startY + row * (rowH + gapY);
          const item = slice[idx];

          ctx.fillStyle = '#f8fafc';
          ctx.strokeStyle = '#99f6e4';
          ctx.lineWidth = 3;
          ctx.fillRect(x, y, colW, rowH);
          ctx.strokeRect(x, y, colW, rowH);

          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 34px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(item.code, x + colW / 2, y + 48);

          ctx.fillStyle = item.status === 'متاح' ? '#047857' : '#be123c';
          ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
          ctx.fillText(`الحالة: ${item.status}`, x + colW / 2, y + 82);
        }

        // Footer
        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('تطبيق مكتبتي  |  تصميم وتطوير التطبيق من قبل فريق مختص', W / 2, H - 30);

        pages.push({ dataUrl: canvas.toDataURL('image/jpeg', 0.9), width: W, height: H });
      }

      const blob = buildPdfFromJpegPages(pages);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `activation_codes_${new Date().toISOString().slice(0,10)}.pdf`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 2500);
    }

    // Bind instantly to print/PDF buttons in Admin!
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#btn-sheet-do-print') || t.closest('#btn-print-code-cards')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        downloadCodesPdfNow();
        return false;
      }
    }, true);

    // Rename button label clearly so admin knows it downloads PDF immediately
    setTimeout(() => {
      const b1 = document.getElementById('btn-print-code-cards');
      if (b1) {
        const sp = b1.querySelector('span');
        if (sp) sp.textContent = 'تنزيل الأكواد PDF فوراً';
      }
      const b2 = document.getElementById('btn-sheet-do-print');
      if (b2) b2.textContent = 'تنزيل ملف PDF فوراً';
    }, 500);

    // ---------------------------------------------------------
    // 2. ONLINE/OFFLINE PRESENCE DOT (🟢 / 🔴) IN ADMIN ACCOUNTS LIST
    // ---------------------------------------------------------
    async function decorateAdminPresenceDots() {
      if (typeof firestoreDb === 'undefined' || !firestoreDb) return;
      const btns = Array.from(document.querySelectorAll('[data-toggle-verify-dev]'));
      if (!btns.length) return;
      try {
        const snap = await firestoreDb.collection('student_profiles').limit(300).get();
        const now = Date.now();
        const map = {};
        snap.forEach((doc) => {
          const d = doc.data() || {};
          map[doc.id] = !!d.isOnline && (now - Number(d.lastSeen || 0)) < 5 * 60 * 1000;
        });
        btns.forEach((btn) => {
          const dev = btn.getAttribute('data-toggle-verify-dev');
          const card = btn.closest('.rounded-2xl, .rounded-xl, .border');
          if (!card || !dev || card.querySelector('.adm-v24-presence')) return;
          const online = !!map[dev];
          const badge = document.createElement('span');
          badge.className = 'adm-v24-presence inline-flex items-center justify-center shrink-0';
          badge.title = online ? 'متصل الآن' : 'غير متصل';
          badge.setAttribute('aria-label', online ? 'متصل الآن' : 'غير متصل');
          badge.innerHTML = `<span style="width:11px;height:11px;border-radius:9999px;background:${online ? '#10b981' : '#ef4444'};display:inline-block;box-shadow:0 0 0 2px #ffffff, 0 0 6px ${online ? 'rgba(16,185,129,0.55)' : 'rgba(239,68,68,0.45)'};"></span>`;
          btn.parentElement?.insertBefore(badge, btn);
        });
      } catch {}
    }
    setInterval(decorateAdminPresenceDots, 30000);
    setTimeout(decorateAdminPresenceDots, 2500);
    document.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('#tab-admin-accounts')) {
        setTimeout(decorateAdminPresenceDots, 700);
      }
    });
  })();
  