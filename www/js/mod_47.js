
(function(){
  let started = false;
  function start(){
    if (started || typeof firestoreDb === 'undefined' || !firestoreDb) {
      if (!started) setTimeout(start, 1400);
      return;
    }
    started = true;
    firestoreDb.collection('app_config').doc('custom_faculties').onSnapshot(snap => {
      const items = (snap && snap.exists && Array.isArray(snap.data().items)) ? snap.data().items : [];
      if (typeof window.__v612MergeCustomFacs === 'function') window.__v612MergeCustomFacs(items);
    }, () => {});
  }
  setTimeout(start, 1100);
})();
