
  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('#btn-close-account-verified')) {
      document.getElementById('account-verified-modal')?.classList.add('hidden');
    }
  });
  