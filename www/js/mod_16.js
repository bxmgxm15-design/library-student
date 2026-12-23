
  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('#btn-deleted-to-login')) {
      document.getElementById('student-deleted-modal')?.classList.add('hidden');
      document.getElementById('student-auth-gate')?.classList.remove('hidden');
    }
  });
  