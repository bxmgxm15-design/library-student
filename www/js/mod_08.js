
  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('#btn-header-activate')) {
      document.getElementById('student-nav-menu')?.classList.add('hidden');
    }
  });
