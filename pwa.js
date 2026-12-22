// Kurulabilir uygulama + çevrimdışı önbellek
(function () {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').then(function (r) { r.update(); }).catch(function () {});
  var b = document.getElementById('bInst'), ev = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ev = e; if (b) b.hidden = false; });
  if (b) b.onclick = function () { if (ev) { ev.prompt(); ev = null; b.hidden = true; } };
  window.addEventListener('appinstalled', function () { if (b) b.hidden = true; });
})();
