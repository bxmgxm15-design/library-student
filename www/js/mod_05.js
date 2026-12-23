
  (function () {
    function escapeHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function readJson(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    }

    function getNotesList() {
      const all = readJson('nursing_personal_notes_v1', {});
      const out = [];
      if (all && typeof all === 'object') {
        Object.keys(all).forEach(k => {
          const v = all[k];
          if (typeof v === 'string' && v.trim()) {
            out.push({ title: k, text: v.trim() });
          } else if (Array.isArray(v)) {
            v.forEach(item => {
              const t = typeof item === 'string' ? item : (item?.text || item?.note || item?.content || '');
              if (String(t).trim()) out.push({ title: item?.subject || k, text: String(t).trim() });
            });
          } else if (v && typeof v === 'object') {
            const t = v.text || v.note || v.content || '';
            if (String(t).trim()) out.push({ title: v.subject || k, text: String(t).trim() });
          }
        });
      }
      return out;
    }

    function renderCram() {
      const list = document.getElementById('cram-content-list');
      if (!list) return;
      const wrongs = readJson('nursing_wrong_bank_v1', []);
      const notes = getNotesList();
      let html = '';

      html += '<div class="rounded-2xl border border-rose-200 bg-rose-50/70 p-3 space-y-2">';
      html += '<div class="font-black text-rose-900">❌ أخطاؤك السابقة (' + (Array.isArray(wrongs) ? wrongs.length : 0) + ')</div>';
      if (Array.isArray(wrongs) && wrongs.length > 0) {
        html += wrongs.slice(-20).reverse().map(w => {
          const q = typeof w === 'string' ? w : (w.question || w.q || w.prompt || 'سؤال');
          const a = typeof w === 'string' ? '' : (w.correctText || w.correctAnswer || w.answer || (Array.isArray(w.options) && typeof w.correct === 'number' ? w.options[w.correct] : ''));
          return '<div class="p-2.5 rounded-xl bg-white border border-rose-100 space-y-1">'
            + '<div class="font-bold text-slate-800 leading-relaxed">' + escapeHtml(q) + '</div>'
            + (a ? '<div class="text-[11px] font-extrabold text-emerald-700">الإجابة الصحيحة: ' + escapeHtml(a) + '</div>' : '')
            + '</div>';
        }).join('');
      } else {
        html += '<div class="text-[11px] font-bold text-rose-700/80">لا توجد أخطاء مسجلة حالياً — استمر بهذا المستوى الرائع!</div>';
      }
      html += '</div>';

      html += '<div class="rounded-2xl border border-amber-200 bg-amber-50/70 p-3 space-y-2">';
      html += '<div class="font-black text-amber-900">📝 ملاحظاتك الخاصة (' + notes.length + ')</div>';
      if (notes.length > 0) {
        html += notes.slice(0, 20).map(n =>
          '<div class="p-2.5 rounded-xl bg-white border border-amber-100">'
          + '<div class="text-[11px] font-bold text-slate-700 leading-relaxed whitespace-pre-wrap">' + escapeHtml(n.text) + '</div>'
          + '</div>'
        ).join('');
      } else {
        html += '<div class="text-[11px] font-bold text-amber-800/80">لم تحفظ أي ملاحظات بعد. يمكنك إضافة ملاحظاتك من قائمة «ملاحظاتي الخاصة».</div>';
      }
      html += '</div>';

      list.innerHTML = html;
    }

    function getStudentStats() {
      const prog = readJson('nursing_student_progress_v1', {}) || {};
      const totalCorrect = Number(prog.totalCorrect || 0);
      const totalAnswered = Number(prog.totalAnswered || 0);
      const streakObj = readJson('nursing_streak_v1', {}) || {};
      const streak = Number(streakObj.count || streakObj.streak || streakObj.days || 0);
      const notesCount = getNotesList().length;
      const prof = readJson('nursing_student_profile_v1', null);
      const rankObj = readJson('nursing_rank_15d_v2', {}) || {};
      return { totalCorrect, totalAnswered, streak, notesCount, prof, rankObj };
    }

    function renderBadges() {
      const grid = document.getElementById('badges-grid');
      const verifiedBanner = document.getElementById('badges-verified-banner');
      const statusEl = document.getElementById('share-badge-status');
      if (statusEl) statusEl.classList.add('hidden');
      const st = getStudentStats();
      if (verifiedBanner) {
        verifiedBanner.classList.toggle('hidden', !(st.prof && st.prof.verified));
      }
      if (!grid) return;

      const badges = [
        { icon: '🔰', title: 'البداية الأولى', desc: 'حل سؤال واحد أو أكثر', ok: st.totalAnswered >= 1 },
        { icon: '🔥', title: 'مثابرة يومية', desc: 'سلسلة 3 أيام دراسة', ok: st.streak >= 3 },
        { icon: '🎯', title: 'صائد الإجابات', desc: '20 إجابة صحيحة', ok: st.totalCorrect >= 20 },
        { icon: '🏆', title: 'متمرس تمريض', desc: '50 إجابة صحيحة', ok: st.totalCorrect >= 50 },
        { icon: '📝', title: 'كاتب الملاحظات', desc: 'حفظ ملاحظة واحدة', ok: st.notesCount >= 1 },
        { icon: '👑', title: 'نخبة التمريض', desc: '100 إجابة صحيحة', ok: st.totalCorrect >= 100 },
      ];

      grid.innerHTML = badges.map(b =>
        '<div class="p-3 rounded-2xl border text-center ' + (b.ok ? 'bg-violet-50 border-violet-300 text-violet-950' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-75') + '">'
        + '<div class="text-2xl mb-1">' + b.icon + '</div>'
        + '<div class="font-black text-xs">' + b.title + '</div>'
        + '<div class="text-[10px] font-bold mt-0.5">' + b.desc + '</div>'
        + '<div class="text-[10px] font-black mt-1 ' + (b.ok ? 'text-emerald-600' : 'text-slate-400') + '">' + (b.ok ? 'مكتسبة ✓' : 'مقفلة') + '</div>'
        + '</div>'
      ).join('');
    }

    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;

      if (t.closest('#btn-nav-dosage')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        document.getElementById('student-dosage-modal')?.classList.remove('hidden');
      } else if (t.closest('#btn-nav-cram')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        renderCram();
        document.getElementById('student-cram-modal')?.classList.remove('hidden');
      } else if (t.closest('#btn-nav-badges')) {
        document.getElementById('student-nav-menu')?.classList.add('hidden');
        renderBadges();
        document.getElementById('student-badges-modal')?.classList.remove('hidden');
      } else if (t.closest('#btn-calc-dosage')) {
        const wt = parseFloat(document.getElementById('dos-wt')?.value || '');
        const mgkg = parseFloat(document.getElementById('dos-mgkg')?.value || '');
        const doses = parseInt(document.getElementById('dos-doses')?.value || '1', 10);
        const res = document.getElementById('dos-result');
        if (!res) return;
        if (!(wt > 0) || !(mgkg > 0) || !(doses >= 1)) {
          res.textContent = 'يرجى إدخال الوزن والجرعة وعدد الجرعات بشكل صحيح.';
          res.classList.remove('hidden');
          return;
        }
        const daily = wt * mgkg;
        const single = daily / doses;
        res.innerHTML = 'الجرعة اليومية الكلية: <span class="text-cyan-700">' + daily.toFixed(1) + ' mg/يوم</span><br>'
          + 'كل جرعة (' + doses + ' مرات/يوم): <span class="text-teal-700">' + single.toFixed(1) + ' mg/جرعة</span>';
        res.classList.remove('hidden');
      } else if (t.closest('#btn-calc-iv')) {
        const vol = parseFloat(document.getElementById('dos-iv-vol')?.value || '');
        const hrs = parseFloat(document.getElementById('dos-iv-hrs')?.value || '');
        const drop = parseFloat(document.getElementById('iv-drop')?.value || '20');
        const res = document.getElementById('dos-iv-result');
        if (!res) return;
        if (!(vol > 0) || !(hrs > 0) || !(drop > 0)) {
          res.textContent = 'يرجى إدخال الحجم والمدة الزمنية بشكل صحيح.';
          res.classList.remove('hidden');
          return;
        }
        const mlHr = vol / hrs;
        const gttMin = (vol * drop) / (hrs * 60);
        res.innerHTML = 'معدل التقطير: <span class="text-teal-700">' + Math.round(gttMin) + ' قطرة/دقيقة</span> (' + gttMin.toFixed(1) + ')<br>'
          + 'المعدل بالساعة: <span class="text-cyan-700">' + mlHr.toFixed(1) + ' mL/ساعة</span>';
        res.classList.remove('hidden');
      } else if (t.closest('#btn-share-achievement-card')) {
        const st = getStudentStats();
        const name = (st.prof && (st.prof.fullName || st.prof.name)) ? (st.prof.fullName || st.prof.name) : 'طالب تمريض';
        const acc = st.totalAnswered > 0 ? Math.round((st.totalCorrect / st.totalAnswered) * 100) : 0;
        const msg = '🏅 بطاقة إنجازي في تطبيق مكتبتي\n'
          + 'الاسم: ' + name + '\n'
          + 'الإجابات الصحيحة: ' + st.totalCorrect + ' من ' + st.totalAnswered + ' (' + acc + '%)\n'
          + 'سلسلة الدراسة: ' + st.streak + ' يوم\n'
          + 'الملاحظات المحفوظة: ' + st.notesCount;
        const statusEl = document.getElementById('share-badge-status');
        if (navigator.share) {
          navigator.share({ title: 'إنجازي في مكتبتي', text: msg }).then(() => {
            if (statusEl) { statusEl.textContent = 'تمت مشاركة بطاقة إنجازك بنجاح ✓'; statusEl.classList.remove('hidden'); }
          }).catch(() => {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(msg).then(() => {
            if (statusEl) { statusEl.textContent = 'تم نسخ بطاقة إنجازك للحافظة ✓'; statusEl.classList.remove('hidden'); }
          }).catch(() => {
            if (statusEl) { statusEl.textContent = msg; statusEl.classList.remove('hidden'); }
          });
        } else if (statusEl) {
          statusEl.textContent = msg;
          statusEl.classList.remove('hidden');
        }
      }
    });
  })();
  