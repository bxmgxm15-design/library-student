
  document.addEventListener('change', (e) => {
    if (e.target && e.target.id === 'code-type-select') {
      document.getElementById('code-group-size-wrap')?.classList.toggle('hidden', e.target.value !== 'group');
    }
  });
  