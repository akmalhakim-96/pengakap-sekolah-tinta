// Kepala, menu bawah telefon dan kaki setiap laman. Skrip biasa (bukan modul) supaya tiada kelipan.
(function () {
  var I = {
    utama: '<path d="M4 20 12 5l8 15M12 5V3M9.5 20 12 15l2.5 5"/>',
    lencana: '<path d="m12 3 8 9-8 9-8-9z"/><path d="m12 8.5 3.2 3.5-3.2 3.5L8.8 12z"/>',
    aktiviti: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="m4 16 4.5-4.5 4 4 2.5-2.5 5 5"/><circle cx="15.5" cy="9.3" r="1.2"/>',
    takwim: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>',
    sijil: '<circle cx="12" cy="9" r="5.5"/><path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7M9.8 9l1.6 1.6 2.9-3"/>',
    info: '<path d="M5 4.5h10.5a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3zM5 16.5a3 3 0 0 1 3-3h10.5"/>'
  };
  var M = [['index.html', 'Utama', 'utama'], ['lencana.html', 'Lencana', 'lencana'], ['aktiviti.html', 'Aktiviti', 'aktiviti'], ['takwim.html', 'Takwim', 'takwim'], ['sijil/', 'Sijil', 'sijil'], ['info.html', 'Info', 'info']];
  var kini = document.body.dataset.laman;
  var menu = M.map(function (m) {
    return '<a href="' + m[0] + '"' + (m[2] === kini ? ' aria-current="page"' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true">' + I[m[2]] + '</svg><span>' + m[1] + '</span></a>';
  }).join('');
  window.kepala = '<a class="langkau" href="#isi">Terus ke kandungan</a><header class="kepala"><div class="bekas"><a class="jenama" href="index.html"><img src="assets/img/logo.webp" width="44" height="44" alt=""><span><b>Pengakap Sekolah Tinta</b><small>Kumpulan 115, Petaling Perdana</small></span></a><nav class="menu" aria-label="Menu utama">' + menu + '</nav></div></header>';
  window.kaki = '<div class="skaf" aria-hidden="true"></div><footer class="kaki"><div class="bekas"><div><b>Pengakap Sekolah Tinta</b><p>1, Jalan Kajibumi U1/70, Temasya Niaga, Glenmarie, 40150 Shah Alam, Selangor</p><p><a href="https://www.google.com/maps/search/?api=1&query=Sekolah+Tinta+Glenmarie+Shah+Alam" target="_blank" rel="noopener">Buka dalam Google Maps</a></p></div><div><b>Ikuti sekolah</b><p><a href="https://www.instagram.com/sekolahtinta/" target="_blank" rel="noopener">Instagram</a> <a href="https://www.facebook.com/sekolahtinta.edu.my" target="_blank" rel="noopener">Facebook</a> <a href="https://www.youtube.com/c/SEKOLAHTINTA" target="_blank" rel="noopener">YouTube</a> <a href="https://twitter.com/sekolah_tinta" target="_blank" rel="noopener">X</a></p></div><div><b>Diselenggara oleh Sir Akmal</b><p id="dikemas"></p></div></div></footer>';
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches && document.querySelector('link[href*="gerak.css"]')) document.documentElement.classList.add('gerak');
  document.currentScript.insertAdjacentHTML('afterend', window.kepala);
  document.addEventListener('DOMContentLoaded', function () { document.body.insertAdjacentHTML('beforeend', window.kaki); });
})();
