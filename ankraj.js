// Giydirme cephe bağlantıları: döşemeye ankraj (sabit / kayar), konsol, dübel, dikme eki
(function (AP) {
  var $ = AP.$, esc = AP.esc, r1 = AP.r1;
  var S = function () { return AP.state(); };
  var DEF = { konsol: 'L konsol (çelik, galvaniz)', dubel: 'Kimyasal dübel M12', dubelAdet: 2, civata: 'M12 cıvata + somun + pul', plaka: '150 × 120 × 8', kenar: 100, ofset: 150, cepheMesafe: 120, ped: true };
  function ank() { var g = S().gc; g.ank = Object.assign({}, DEF, g.ank || {}); return g.ank; }

  // Ankraj noktaları: her dikme parçası üst döşemeye SABİT (taşıyıcı) asılır, alt uçta KAYAR (yönlendirici) bağlantı + ek manşonu
  AP.ankrajHesap = function (res) {
    var a = ank(), H = res.H, pts = [], y = 0;
    var dosemeler = [0]; res.segs.forEach(function (L) { y += L; dosemeler.push(Math.min(y, H)); });
    res.ax.forEach(function (x, i) {
      var yy = 0;
      res.segs.forEach(function (L, j) {
        var ust = Math.min(yy + L, H), alt = yy;
        pts.push({ x: x, y: ust - a.ofset, tip: 'S', aks: i + 1, kat: j + 1 });
        pts.push({ x: x, y: alt + a.ofset, tip: 'K', aks: i + 1, kat: j + 1, zemin: j === 0 });
        yy += L;
      });
    });
    var nS = pts.filter(function (p) { return p.tip === 'S'; }).length, nK = pts.length - nS;
    var ek = res.ax.length * Math.max(0, res.segs.length - 1);
    var mal = {};
    mal['Ankraj konsolu – sabit (' + a.konsol + ')'] = nS;
    mal['Ankraj konsolu – kayar, oval delikli (' + a.konsol + ')'] = nK;
    mal['Ankraj plakası ' + a.plaka + ' mm'] = nS + nK;
    mal[a.dubel] = (nS + nK) * (+a.dubelAdet || 2);
    mal[a.civata + ' (konsol–dikme)'] = (nS + nK) * 2;
    if (ek) mal['Dikme ek manşonu (dilatasyon ' + res.dil + ' mm)'] = ek;
    if (a.ped) mal['EPDM / poliamid izolasyon pedi'] = nS + nK;
    mal['Ayar şimi (plastik, 1–5 mm takım)'] = nS + nK;
    return { pts: pts, nS: nS, nK: nK, ek: ek, mal: mal, dosemeler: dosemeler };
  };

  // Aksesuar listesine ve föye ekle
  var eskiCalc = AP.calcCephe;
  AP.calcCephe = function (c, seri) {
    var res = eskiCalc(c, seri);
    try { var h = AP.ankrajHesap(res); Object.keys(h.mal).forEach(function (k) { res.acc[k] = (res.acc[k] || 0) + h.mal[k]; }); res.ankraj = h; } catch (e) { console.warn(e); }
    return res;
  };

  // Görünüşe ankraj sembolleri ve döşeme çizgileri
  var eskiDraw = AP.drawCephe;
  AP.drawCephe = function (res, c) {
    var s = eskiDraw(res, c); if (!res.ankraj) return s;
    var H = res.H, W = res.W, z = Math.max(W, H) / 70, ek = '';
    res.ankraj.dosemeler.forEach(function (y, i) { if (i === 0) return; ek += '<line x1="' + (-W * 0.04) + '" y1="' + (H - y) + '" x2="' + (W * 1.04) + '" y2="' + (H - y) + '" style="stroke:var(--ink);stroke-width:1.2;stroke-dasharray:14 6 3 6;opacity:.55"/><text x="' + (-W * 0.045) + '" y="' + (H - y) + '" dy="-.4em" text-anchor="start" style="font-size:.7em;fill:var(--mute)" transform="translate(' + (W * 1.06) + ' 0)">döşeme ' + i + '</text>'; });
    res.ankraj.pts.forEach(function (p) {
      var cx = p.x, cy = H - p.y;
      ek += p.tip === 'S' ? '<rect x="' + (cx - z) + '" y="' + (cy - z) + '" width="' + 2 * z + '" height="' + 2 * z + '" style="fill:#e8251a;stroke:#fff;stroke-width:1"/><text x="' + cx + '" y="' + cy + '" dy=".35em" text-anchor="middle" style="font-size:' + (1.3 * z) + 'px;fill:#fff;font-weight:700">S</text>'
        : '<rect x="' + (cx - z) + '" y="' + (cy - z) + '" width="' + 2 * z + '" height="' + 2 * z + '" style="fill:var(--pn2);stroke:#e8251a;stroke-width:1.5"/><text x="' + cx + '" y="' + cy + '" dy=".35em" text-anchor="middle" style="font-size:' + (1.3 * z) + 'px;fill:#e8251a;font-weight:700">K</text>';
    });
    return s.replace(/<\/svg>\s*$/, ek + '</svg>');
  };

  // Bağlantı detayı (şematik)
  function detay(a, res) {
    var dD = res.dD || 150, dG = res.dG || 50, cm = +a.cepheMesafe || 120, kn = +a.kenar || 100;
    var sx = 2.2, W = 760, Hh = 420, ox = 60, oy = 60;
    var slabX = ox, slabW = 300, cepheX = ox + slabW + cm * sx * 0.5;
    var s = '<svg class="draw" viewBox="0 0 ' + W + ' ' + Hh + '" style="max-height:460px" role="img" aria-label="Ankraj bağlantı detayı, plan">';
    s += '<text x="20" y="30" class="ttl">PLAN — döşeme kenarında dikme bağlantısı (şematik)</text>';
    s += '<rect x="' + slabX + '" y="' + oy + '" width="' + slabW + '" height="300" style="fill:light-dark(#e3e0da,#3a3833);stroke:var(--ink)"/><text x="' + (slabX + 20) + '" y="' + (oy + 30) + '" class="lbl">betonarme döşeme</text>';
    var kx = slabX + slabW - kn * sx * 0.6, ky = oy + 120;
    s += '<rect x="' + kx + '" y="' + ky + '" width="' + (cepheX - kx + 10) + '" height="14" style="fill:#e8251a;opacity:.85"/>';
    s += '<rect x="' + (cepheX - 4) + '" y="' + (ky - 46) + '" width="14" height="106" style="fill:#e8251a;opacity:.85"/>';
    [0, 1].forEach(function (i) { var dx = kx + 30 + i * 70; s += '<circle cx="' + dx + '" cy="' + (ky + 7) + '" r="7" style="fill:none;stroke:var(--ink);stroke-width:2"/><line x1="' + dx + '" y1="' + (ky + 7) + '" x2="' + dx + '" y2="' + (ky + 70) + '" style="stroke:var(--ink);stroke-dasharray:4 3"/>'; });
    s += '<text x="' + (kx + 10) + '" y="' + (ky + 92) + '" class="lbl">' + esc(a.dubel) + ' ×' + esc(a.dubelAdet) + '</text>';
    s += '<rect x="' + (kx + 120) + '" y="' + (ky + 2) + '" width="40" height="10" rx="5" style="fill:none;stroke:var(--ink)"/><text x="' + (kx + 112) + '" y="' + (ky - 8) + '" class="lbl">oval delik (ayar)</text>';
    var dx0 = cepheX + 10;
    s += '<rect x="' + dx0 + '" y="' + (ky - dG * 0.9) + '" width="' + dD * 1.1 + '" height="' + dG * 1.8 + '" class="kasa"/><text x="' + (dx0 + 10) + '" y="' + (ky - dG) + '" class="lbl">dikme ' + dG + '×' + dD + '</text>';
    s += '<line x1="' + (cepheX - 6) + '" y1="' + (ky - 20) + '" x2="' + (dx0 + 30) + '" y2="' + (ky - 20) + '" style="stroke:var(--ink);stroke-width:3"/><line x1="' + (cepheX - 6) + '" y1="' + (ky + 30) + '" x2="' + (dx0 + 30) + '" y2="' + (ky + 30) + '" style="stroke:var(--ink);stroke-width:3"/><text x="' + (cepheX + 22) + '" y="' + (ky + 62) + '" class="lbl">' + esc(a.civata) + ' ×2</text>';
    if (a.ped) s += '<rect x="' + (cepheX + 10) + '" y="' + (ky - 46) + '" width="4" height="106" style="fill:#2f8f4e"/><text x="' + (cepheX + 22) + '" y="' + (ky + 80) + '" class="lbl" style="fill:#2f8f4e">izolasyon pedi</text>';
    s += '<rect x="' + (dx0 + dD * 1.1) + '" y="' + (ky - 30) + '" width="12" height="60" class="cam"/><text x="' + (dx0 + dD * 1.1 + 18) + '" y="' + (ky + 4) + '" class="lbl">cam</text>';
    s += AP.svgDimH(slabX + slabW, cepheX, oy + 260, Math.round(cm) + ' mm (döşeme–cephe)', 'dim sub');
    s += '<text x="20" y="' + (Hh - 16) + '" class="lbl">Şematik gösterim. Konsol, dübel ve cıvata çapı statik hesap ve dübel üreticisinin onaylı değerleriyle teyit edilmeli.</text>';
    return s + '</svg>';
  }

  function render() {
    var el = $('cAnk'); if (!el) return;
    var a = ank(), res = AP.calcCephe(Object.assign({}, S().gc, { acilir: String(S().gc.acilir || '').split(/[;, ]+/).filter(Boolean) }), AP.SERILER.find(function (x) { return x.id === S().gc.seri; }) || { p: {} });
    var h = res.ankraj;
    var f = function (k, lab, list) { return '<label>' + lab + (list ? '<select data-ank="' + k + '">' + list.map(function (o) { return '<option' + (String(a[k]) === String(o) ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>' : '<input data-ank="' + k + '" value="' + esc(a[k]) + '">') + '</label>'; };
    var out = '<div class="info">Her dikme parçası üst döşemeye <b>sabit (S)</b> ankrajla asılır, alt ucu <b>kayar (K)</b> ankrajla yönlendirilir. Kat aralarında dikme eki manşonla yapılır, ' + res.dil + ' mm dilatasyon bırakılır. Kat yüksekliğini Ölçüler kartından gir.</div>';
    out += '<div class="row3">' + f('konsol', 'Konsol tipi', ['L konsol (çelik, galvaniz)', 'U konsol (çelik, galvaniz)', 'Alüminyum ankraj (sisteme özel)']) + f('dubel', 'Dübel', ['Kimyasal dübel M12', 'Kimyasal dübel M16', 'Çelik genleşmeli dübel M12', 'Ankraj kanalı (HTA) + T cıvata']) + f('dubelAdet', 'Konsol başına dübel', ['2', '3', '4']) + '</div>';
    out += '<div class="row3 mt">' + f('plaka', 'Ankraj plakası (mm)') + f('cepheMesafe', 'Döşeme kenarı – cephe (mm)') + f('ofset', 'Ankrajın döşemeden mesafesi (mm)') + '</div>';
    out += '<label class="mt" style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-ank="ped"' + (a.ped ? ' checked' : '') + ' style="width:auto;min-height:0"> Konsol–dikme arasına izolasyon pedi (galvanik korozyona karşı)</label>';
    out += '<div class="kpis mt"><div class="kpi k"><span>Sabit ankraj</span><b>' + h.nS + '</b></div><div class="kpi"><span>Kayar ankraj</span><b>' + h.nK + '</b></div><div class="kpi"><span>Dikme eki</span><b>' + h.ek + '</b></div><div class="kpi"><span>Dübel</span><b>' + (h.nS + h.nK) * (+a.dubelAdet || 2) + '</b></div></div>';
    out += detay(a, res);
    out += '<h3 class="mt">Bağlantı malzemesi</h3><table><tbody>' + Object.keys(h.mal).map(function (k) { return '<tr><td>' + esc(k) + '</td><td class="n">' + h.mal[k] + '</td></tr>'; }).join('') + '</tbody></table>';
    out += '<h3 class="mt">Ankraj listesi</h3><div class="scroll" style="max-height:260px;overflow:auto"><table><thead><tr><th>Aks</th><th>Kat</th><th>Tip</th><th class="n">Kot (mm, alttan)</th></tr></thead><tbody>' + h.pts.map(function (p) { return '<tr><td>' + p.aks + '</td><td>' + p.kat + '</td><td>' + (p.tip === 'S' ? 'Sabit' : 'Kayar') + '</td><td class="n">' + Math.round(p.y) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    el.innerHTML = out;
    el.querySelectorAll('[data-ank]').forEach(function (inp) {
      inp.addEventListener('change', function () { var aa = ank(); aa[inp.dataset.ank] = inp.type === 'checkbox' ? inp.checked : inp.value; AP.persist(); render(); });
    });
  }

  // Alt sekme ekle
  var sub = $('cSub'); if (!sub) return;
  var b = document.createElement('button'); b.dataset.p = 'ank'; b.textContent = 'Ankraj / bağlantı'; sub.querySelector('[data-p="aks"]').after(b);
  var pane = document.createElement('div'); pane.className = 'pane'; pane.dataset.p = 'ank'; pane.innerHTML = '<div id="cAnk"></div>';
  var aksPane = sub.parentElement.querySelector(':scope > .pane[data-p="aks"]'); aksPane.after(pane);
  sub.addEventListener('click', function (e) { var t = e.target.closest('button[data-p]'); if (t && t.dataset.p === 'ank') setTimeout(render, 0); });
  document.getElementById('v-gc').addEventListener('change', function (e) { if (pane.classList.contains('on') && !e.target.dataset.ank) setTimeout(render, 0); });
  AP.renderAnkraj = render;
})(window.AP);
